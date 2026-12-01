import { useState } from 'react';
import Button from '@/components/ui/Button';
import { AUTO_APPLIED } from '../data';
import TierPill from './TierPill';
import card from './ReviewCard.module.css';
import bits from './bits.module.css';
import s from './Panels.module.css';

/** Low-risk settings applied automatically: collapsed, with a spot-check. */
export default function AutoAppliedCard({ variant = 'card' }: { variant?: 'card' | 'screen' }) {
  const [open, setOpen] = useState(false);
  return (
    <section className={card.card} aria-labelledby="auto-title">
      <div className={card.top}>
        <TierPill tier="done" />
        <span className={bits.match}>Auto-applied · low risk</span>
      </div>
      <h3 id="auto-title" className={card.title}>{AUTO_APPLIED.length} settings already set up</h3>
      <p className={card.why}>
        Name, address and time zone from your Booking.com listing (simulated). Spot-check them any time.
      </p>
      {open && (
        <dl className={s.autoList}>
          {AUTO_APPLIED.map((f) => (
            <div key={f.id} className={s.autoRow}>
              <dt>{f.label}</dt>
              <dd>
                {f.value}
                <span className={s.autoSource}>{f.source}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
      <div className={variant === 'card' ? card.actions : ''}>
        <Button variant="text" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Hide' : 'Spot-check'}
        </Button>
      </div>
    </section>
  );
}
