import { Link } from 'react-router-dom';
import { buttonClass } from '@/components/ui/Button';
import { ArrowRightIcon } from '@/components/ui/icons';
import { useOnboarding } from '@/context/OnboardingContext';
import SegmentBar from './SegmentBar';
import s from './Panels.module.css';

export default function ReadinessCard() {
  const { readiness, openItems, allDone } = useOnboarding();
  const left = openItems.length;
  return (
    <section className={s.readiness} aria-label="Setup readiness">
      <p className={s.label}>Setup readiness</p>
      <p className={s.percent}>
        {readiness}
        <span>%</span>
      </p>
      <SegmentBar />
      <div>
        <p className={s.readyMeta}>
          {allDone ? 'All decisions done' : `${left} decision${left === 1 ? '' : 's'} left · about ${left} min`}
        </p>
        <p className={s.reassure}>Nothing goes live until you go live</p>
      </div>
      {allDone && (
        <Link to="/preview" className={buttonClass('primary', 'lg')}>
          Preview how it works <ArrowRightIcon />
        </Link>
      )}
    </section>
  );
}
