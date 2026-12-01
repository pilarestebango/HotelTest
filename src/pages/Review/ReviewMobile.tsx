import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomBar from '@/components/ui/BottomBar';
import Button from '@/components/ui/Button';
import { CheckIcon, ChevronLeftIcon, HelpIcon } from '@/components/ui/icons';
import { useOnboarding } from '@/context/OnboardingContext';
import { OWNER, PROPERTY, REVIEW_ITEMS } from '@/features/review/data';
import { displayValue, rawFor } from '@/features/review/format';
import AskMia from '@/features/review/components/AskMia';
import AutoAppliedCard from '@/features/review/components/AutoAppliedCard';
import ContinueElsewhere from '@/features/review/components/ContinueElsewhere';
import PreviewBanner from '@/features/review/components/PreviewBanner';
import ResumeBanner from '@/features/review/components/ResumeBanner';
import ReviewCard from '@/features/review/components/ReviewCard';
import SavedIndicator from '@/features/review/components/SavedIndicator';
import SegmentBar from '@/features/review/components/SegmentBar';
import s from './ReviewMobile.module.css';

type Step = 'intro' | 'final' | string;
const ADVANCE_MS = 900;

export default function ReviewMobile() {
  const navigate = useNavigate();
  const { decisions, openItems, readiness, settingsTotal, price, dismissReturning } = useOnboarding();
  const [step, setStep] = useState<Step>(() =>
    Object.keys(decisions).length ? (openItems[0]?.id ?? 'final') : 'intro',
  );
  const [miaOpen, setMiaOpen] = useState(false);

  // Latest decisions for the auto-advance timer.
  const decisionsRef = useRef(decisions);
  decisionsRef.current = decisions;
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const index = REVIEW_ITEMS.findIndex((i) => i.id === step);
  const item = index >= 0 ? REVIEW_ITEMS[index] : undefined;
  const total = REVIEW_ITEMS.length;

  function nextOpenAfter(id?: string): Step {
    const start = id ? REVIEW_ITEMS.findIndex((i) => i.id === id) + 1 : 0;
    const ordered = [...REVIEW_ITEMS.slice(start), ...REVIEW_ITEMS.slice(0, start)];
    return ordered.find((i) => !decisionsRef.current[i.id])?.id ?? 'final';
  }

  function onResolved(id: string) {
    dismissReturning();
    window.clearTimeout(timer.current);
    // Let the celebration play, then move to the next unresolved decision.
    timer.current = window.setTimeout(() => setStep(nextOpenAfter(id)), ADVANCE_MS);
  }

  function back() {
    window.clearTimeout(timer.current);
    if (step === 'intro') navigate('/');
    else if (step === 'final') setStep(REVIEW_ITEMS[total - 1].id);
    else setStep(index > 0 ? REVIEW_ITEMS[index - 1].id : 'intro');
  }

  const progressLabel =
    step === 'intro' ? `${total} quick decisions` : step === 'final' ? 'All decisions done' : `Decision ${index + 1} of ${total}`;

  return (
    <div className={s.page}>
      <header className={s.header}>
        <button className={s.iconBtn} aria-label="Back" onClick={back}>
          <ChevronLeftIcon />
        </button>
        <p className={s.headerTitle}>Review your setup</p>
        <button className={s.iconBtn} aria-label="Ask Mia for help" onClick={() => setMiaOpen(true)}>
          <HelpIcon />
        </button>
      </header>

      <div className={s.progress}>
        <div className={s.progressRow}>
          <span>{progressLabel}</span>
          <span className={s.ready}>{readiness}% ready</span>
        </div>
        <SegmentBar currentId={item?.id} />
      </div>
      <PreviewBanner compact />

      <main className={s.content} key={step}>
        {step === 'intro' && (
          <>
            <ResumeBanner />
            <p className={s.greeting}>Time to review, {OWNER.firstName}</p>
            <section className={s.hero}>
              <p>We've drafted</p>
              <p className={s.heroNumber}>{settingsTotal}</p>
              <p>settings for {PROPERTY.name}</p>
            </section>
            <ul className={s.sources}>
              <li><span className={s.tick} aria-hidden><CheckIcon size={12} /></span>Booking.com listing (simulated)</li>
              <li><span className={s.tick} aria-hidden><CheckIcon size={12} /></span>Your website (simulated)</li>
            </ul>
            <p className={s.lead}>
              <strong>{total} quick decisions</strong> need you · about {total} minutes. Rates and tax always need a
              person.
            </p>
            <AutoAppliedCard variant="screen" />
            <SavedIndicator />
            <BottomBar>
              <ContinueElsewhere target="laptop" variant="secondary" size="lg" short />
              <Button size="lg" onClick={() => setStep(nextOpenAfter())}>Start</Button>
            </BottomBar>
          </>
        )}

        {item && (
          <>
            <ReviewCard
              key={item.id}
              item={item}
              variant="screen"
              onResolved={onResolved}
              onNext={() => setStep(nextOpenAfter(item.id))}
              onHelp={() => setMiaOpen(true)}
            />
            <SavedIndicator />
          </>
        )}

        {step === 'final' && (
          <>
            <h1 className={s.h1}>You're ready to preview</h1>
            <p className={s.lead}>
              All {total} decisions are done. Nothing has changed on Booking.com or your website.
            </p>
            <ul className={s.summary}>
              {REVIEW_ITEMS.map((i) => (
                <li key={i.id}>
                  <button className={s.summaryRow} onClick={() => setStep(i.id)}>
                    <span>
                      <span className={s.summaryTitle}>{i.title}</span>
                      <span className={s.summaryValue}>
                        {decisions[i.id] ? displayValue(i, rawFor(i, decisions), price) : 'Still to confirm'}
                      </span>
                    </span>
                    <span className={s.change}>Change</span>
                  </button>
                </li>
              ))}
            </ul>
            <SavedIndicator />
            <BottomBar>
              <ContinueElsewhere target="laptop" variant="secondary" size="lg" short />
              <Button size="lg" onClick={() => navigate('/preview')}>Preview</Button>
            </BottomBar>
          </>
        )}
      </main>

      <AskMia open={miaOpen} onOpenChange={setMiaOpen} context={item?.title} showPill={false} />
    </div>
  );
}
