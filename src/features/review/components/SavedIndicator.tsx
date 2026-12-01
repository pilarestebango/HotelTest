import { CheckIcon } from '@/components/ui/icons';
import { useOnboarding } from '@/context/OnboardingContext';
import { timeAgo } from '../format';
import s from './Panels.module.css';

/** Principle 3: every decision autosaves, and the owner can see it. */
export default function SavedIndicator() {
  const { savedAt } = useOnboarding();
  return (
    <span className={s.saved} role="status" aria-live="polite">
      <span className={s.savedTick} aria-hidden><CheckIcon size={10} /></span>
      {savedAt ? `Saved ${timeAgo(savedAt)} · leave anytime` : 'Saves as you go · leave anytime'}
    </span>
  );
}
