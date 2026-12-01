import type { Match } from '../types';
import s from './bits.module.css';

const LABEL = { 1: 'Low match', 2: 'Good match', 3: 'High match', conflict: 'Sources disagree', none: 'Not found' } as const;

export default function MatchIndicator({ match }: { match: Match }) {
  const filled = typeof match === 'number' ? match : match === 'conflict' ? 3 : 0;
  const onClass = match === 'conflict' ? s.dotConflict : s.dotOn;
  return (
    <span className={s.match}>
      {LABEL[match]}
      <span className={s.dots} aria-hidden>
        {[1, 2, 3].map((n) => (
          <span key={n} className={`${s.dot} ${n <= filled ? onClass : ''}`} />
        ))}
      </span>
    </span>
  );
}
