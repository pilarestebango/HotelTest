import { useOnboarding } from '@/context/OnboardingContext';
import { REVIEW_ITEMS } from '../data';
import s from './bits.module.css';

/** One segment per decision: black = done, blue = current, grey = empty. */
export default function SegmentBar({ currentId }: { currentId?: string }) {
  const { decisions, openItems } = useOnboarding();
  const current = currentId ?? openItems[0]?.id;
  return (
    <div className={s.segments} aria-hidden>
      {REVIEW_ITEMS.map((item) => (
        <span
          key={item.id}
          className={`${s.segment} ${decisions[item.id] ? s.segDone : item.id === current ? s.segCurrent : ''}`}
        />
      ))}
    </div>
  );
}
