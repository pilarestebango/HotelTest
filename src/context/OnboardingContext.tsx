import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AUTO_APPLIED, OWNER, REVIEW_ITEMS, SETTINGS_TOTAL } from '@/features/review/data';
import { priceContext, type Decisions } from '@/features/review/format';
import type { PriceContext, RawValue, ReviewItem } from '@/features/review/types';
import { track } from '@/services/analytics';

const STORAGE_KEY = 'lh-onboarding-v1';

interface Trial {
  startedAt: number;
  marketingOptIn: boolean;
}

interface Stored {
  decisions: Decisions;
  trial?: Trial;
  savedAt?: number;
  visits: number;
}

function load(): Stored {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Stored;
  } catch {
    /* ignore corrupt storage */
  }
  return { decisions: {}, visits: 0 };
}

interface OnboardingValue {
  decisions: Decisions;
  resolve: (id: string, value: RawValue) => void;
  undo: (id: string) => void;
  reset: () => void;
  /** Trial account created: terms accepted, optional marketing choice. */
  trial?: Trial;
  startTrial: (marketingOptIn: boolean) => void;
  openItems: ReviewItem[];
  doneItems: ReviewItem[];
  allDone: boolean;
  /** 0–100: settings done (auto-applied + confirmed) over all settings. */
  readiness: number;
  settingsTotal: number;
  price: PriceContext;
  savedAt?: number;
  /** True when an owner comes back to a partly finished setup. */
  returning: boolean;
  dismissReturning: () => void;
}

const OnboardingContext = createContext<OnboardingValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<Stored>(load);
  const [returning, setReturning] = useState(false);
  const counted = useRef(false);

  // Count the visit once and detect a returning owner (principle 3: leaving is safe).
  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    const s = load();
    const progress = Object.keys(s.decisions).length;
    if (progress > 0 && progress < REVIEW_ITEMS.length && s.visits > 0) {
      setReturning(true);
      track('setup_resumed', { decisions_done: progress });
    }
    setStored({ ...s, visits: s.visits + 1 });
  }, []);

  // Autosave every change.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  }, [stored]);

  const resolve = useCallback((id: string, value: RawValue) => {
    const now = Date.now();
    setStored((s) => ({ ...s, decisions: { ...s.decisions, [id]: { value, at: now, by: OWNER.firstName } }, savedAt: now }));
    track('setup_saved', { item: id });
  }, []);

  const undo = useCallback((id: string) => {
    setStored((s) => {
      const next = { ...s.decisions };
      delete next[id];
      return { ...s, decisions: next, savedAt: Date.now() };
    });
  }, []);

  const startTrial = useCallback((marketingOptIn: boolean) => {
    const now = Date.now();
    setStored((s) => ({ ...s, trial: { startedAt: now, marketingOptIn }, savedAt: now }));
    track('account_start', { terms_accepted: true, marketing_opt_in: marketingOptIn });
  }, []);

  const reset = useCallback(() => {
    setStored({ decisions: {}, visits: 1 });
    setReturning(false);
  }, []);

  const value = useMemo<OnboardingValue>(() => {
    const { decisions } = stored;
    const openItems = REVIEW_ITEMS.filter((i) => !decisions[i.id]);
    const doneItems = REVIEW_ITEMS.filter((i) => decisions[i.id]);
    const doneFields = AUTO_APPLIED.length + doneItems.reduce((n, i) => n + i.fieldIds.length, 0);
    return {
      decisions,
      resolve,
      undo,
      reset,
      trial: stored.trial,
      startTrial,
      openItems,
      doneItems,
      allDone: openItems.length === 0,
      readiness: Math.round((doneFields / SETTINGS_TOTAL) * 100),
      settingsTotal: SETTINGS_TOTAL,
      price: priceContext(decisions),
      savedAt: stored.savedAt,
      returning,
      dismissReturning: () => setReturning(false),
    };
  }, [stored, returning, resolve, undo, reset, startTrial]);

  // First bookable room saved = every decision made.
  const wasDone = useRef(value.allDone);
  useEffect(() => {
    if (value.allDone && !wasDone.current) track('room_saved', { property: 'Harbour House' });
    wasDone.current = value.allDone;
  }, [value.allDone]);

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding(): OnboardingValue {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return ctx;
}
