import { CheckIcon } from '@/components/ui/icons';
import s from './Panels.module.css';

const STEPS = ['Connect', 'Import', 'Review', 'Preview', 'Go live'];

export default function Stepper({ current }: { current: number }) {
  return (
    <ol className={s.stepper} aria-label="Setup steps">
      {STEPS.map((step, i) => (
        <li
          key={step}
          className={`${s.step} ${i < current ? s.stepDone : i === current ? s.stepCurrent : ''}`}
          aria-current={i === current ? 'step' : undefined}
        >
          <span className={s.stepDot} aria-hidden>{i < current ? <CheckIcon size={12} /> : i + 1}</span>
          {step}
        </li>
      ))}
    </ol>
  );
}
