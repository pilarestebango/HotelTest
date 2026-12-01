import Button from '@/components/ui/Button';
import { useOnboarding } from '@/context/OnboardingContext';
import { OWNER, REVIEW_ITEMS } from '../data';
import s from './Panels.module.css';

/** Returning owner: progress was kept, pick up at the exact item. */
export default function ResumeBanner({ onContinue }: { onContinue?: () => void }) {
  const { returning, dismissReturning, doneItems } = useOnboarding();
  if (!returning) return null;
  return (
    <div className={s.resume} role="status">
      <p>
        <strong>Welcome back, {OWNER.firstName}.</strong> Your progress was saved: {doneItems.length} of{' '}
        {REVIEW_ITEMS.length} decisions done.
      </p>
      <div className={s.resumeActions}>
        <Button variant="text" onClick={dismissReturning}>Dismiss</Button>
        {onContinue && <Button onClick={onContinue}>Pick up where you left off</Button>}
      </div>
    </div>
  );
}
