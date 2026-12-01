import { useEffect, useState } from 'react';
import Button from '@/components/ui/Button';
import { CheckIcon } from '@/components/ui/icons';
import { useOnboarding } from '@/context/OnboardingContext';
import { AUTO_APPLIED, OWNER, REVIEW_ITEMS } from '../data';
import type { Tier } from '../types';
import ContinueElsewhere from './ContinueElsewhere';
import TierPill from './TierPill';
import s from './Panels.module.css';

const TIERS: Tier[] = ['critical', 'missing', 'high', 'medium', 'done'];
const LEAVE_MS = 1400;
const JUST_MS = 3000;

export default function SidePanel() {
  const { decisions, openItems, doneItems } = useOnboarding();
  const [, rerender] = useState(0);
  const now = Date.now();
  const leaving = doneItems.filter((i) => now - decisions[i.id].at < LEAVE_MS);

  // Re-render once the strike-through has played so the row moves to DONE.
  useEffect(() => {
    if (!leaving.length) return;
    const t = window.setTimeout(() => rerender((n) => n + 1), LEAVE_MS + 50);
    return () => window.clearTimeout(t);
  }, [leaving.length, decisions]);

  const todo = REVIEW_ITEMS.filter((i) => !decisions[i.id] || leaving.includes(i));
  const resolved = doneItems
    .filter((i) => !leaving.includes(i))
    .sort((a, b) => decisions[b.id].at - decisions[a.id].at);
  const count = (t: Tier) =>
    t === 'done' ? AUTO_APPLIED.length + doneItems.length : openItems.filter((i) => i.tier === t).length;

  return (
    <div className={s.stack}>
      <section className={s.panel} aria-label="Review progress">
        <ul className={s.counts}>
          {TIERS.map((t) => (
            <li key={t} className={s.countRow}>
              <TierPill tier={t} />
              <span className={s.count}>{count(t)}</span>
            </li>
          ))}
        </ul>

        {todo.length > 0 && (
          <div className={s.group}>
            <h2 className={s.label}>To do</h2>
            <ul className={s.list}>
              {todo.map((i) => {
                const struck = leaving.includes(i);
                return (
                  <li key={i.id} className={struck ? s.struck : ''}>
                    <a className={s.todoLink} href={`#item-${i.id}`}>
                      <span className={s.circle} aria-hidden>{struck && <CheckIcon size={11} />}</span>
                      <span className={struck ? s.strikeText : ''}>{i.title}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className={s.group}>
          <h2 className={s.label}>Done</h2>
          <ul className={s.list}>
            {resolved.map((i) => (
              <li key={i.id} className={`${s.doneRow} ${now - decisions[i.id].at < JUST_MS ? s.just : ''}`}>
                <span className={`${s.circle} ${s.circleDone}`} aria-hidden><CheckIcon size={11} /></span>
                <span>{i.title}</span>
              </li>
            ))}
            <li className={s.doneRow}>
              <span className={`${s.circle} ${s.circleDone}`} aria-hidden><CheckIcon size={11} /></span>
              <span>{AUTO_APPLIED.length} low-risk settings applied</span>
            </li>
            <li className={s.doneRow}>
              <span className={`${s.circle} ${s.circleDone}`} aria-hidden><CheckIcon size={11} /></span>
              <span>Read your Booking.com listing and website (simulated)</span>
            </li>
          </ul>
        </div>
      </section>

      <TeamCard />
    </div>
  );
}

function TeamCard() {
  const [invited, setInvited] = useState(false);
  return (
    <section className={s.panel} aria-label="Setting up with">
      <h2 className={s.label}>Setting up with</h2>
      <ul className={s.list}>
        <li className={s.person}>
          <span className={s.avatar} aria-hidden>{OWNER.firstName[0]}{OWNER.lastName[0]}</span>
          <span>
            <span className={s.personName}>{OWNER.firstName} {OWNER.lastName} (you)</span>
            <span className={s.personRole}>Owner · rates and taxes</span>
          </span>
        </li>
      </ul>
      <div className={s.panelActions}>
        <Button variant="text" onClick={() => setInvited(true)}>
          {invited ? 'Invite sent (simulated)' : 'Invite your manager'}
        </Button>
        <ContinueElsewhere target="phone" />
      </div>
    </section>
  );
}
