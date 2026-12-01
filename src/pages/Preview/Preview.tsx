import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClass } from '@/components/ui/Button';
import Button from '@/components/ui/Button';
import Logo, { TrialChip } from '@/components/ui/Logo';
import { ChevronLeftIcon } from '@/components/ui/icons';
import { BREAKPOINTS } from '@/constants/breakpoints';
import { useOnboarding } from '@/context/OnboardingContext';
import { CHANNEL_CURRENT, PROPERTY, REVIEW_ITEMS } from '@/features/review/data';
import { displayValue, rawFor } from '@/features/review/format';
import PreviewBanner from '@/features/review/components/PreviewBanner';
import bits from '@/features/review/components/bits.module.css';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { track } from '@/services/analytics';
import s from './Preview.module.css';

type Channel = 'booking' | 'website';
const CHANNELS: { id: Channel; name: string }[] = [
  { id: 'booking', name: 'Booking.com' },
  { id: 'website', name: 'Your website booking engine' },
];

/** First value: see how Little Hotelier would work with the existing setup. Nothing goes live. */
export default function Preview() {
  const { decisions, price, openItems } = useOnboarding();
  const wide = useMediaQuery(BREAKPOINTS.md);
  useEffect(() => {
    track('booking_preview_opened');
  }, []);

  const rows = REVIEW_ITEMS.map((item) => ({
    id: item.id,
    label: item.title,
    yours: displayValue(item, rawFor(item, decisions), price),
    current: CHANNEL_CURRENT[item.id] ?? {},
  }));
  const differences = rows.filter((r) => r.yours && r.current.booking && r.current.booking !== r.yours).length;

  const cell = (current: string | undefined, yours: string | undefined) => {
    if (!current) return <span className={s.muted}>Not listed</span>;
    if (!yours) return <span>{current}</span>;
    if (current === yours) return <span>{current}<span className={s.same}>Same</span></span>;
    return (
      <span>
        {current}
        <span className={s.change}><span className={`${bits.pill} ${bits.high}`}>Differs</span> only changes if you connect</span>
      </span>
    );
  };

  return (
    <div className={s.page}>
      <header className={s.header}>
        <div className={`container ${s.headerInner}`}>
          <Link to="/review" className={s.back} aria-label="Back to review"><ChevronLeftIcon /></Link>
          <Logo />
          <TrialChip />
        </div>
      </header>
      <PreviewBanner compact={!wide} />

      <main className={`container ${s.main}`}>
        <div className={s.intro}>
          <h1 className={s.h1}>Here's how Little Hotelier works with your current setup</h1>
          <p className={s.lead}>
            {PROPERTY.name} keeps selling on Booking.com and your website exactly as today. This preview shows what
            Little Hotelier would use, and what would differ, <strong>before anything changes</strong>.
          </p>
          {openItems.length > 0 && (
            <p className={s.notice}>
              {openItems.length} decision{openItems.length === 1 ? '' : 's'} still open. <Link to="/review">Finish review</Link>
            </p>
          )}
        </div>

        <section className={s.card} aria-labelledby="sim-title">
          <div className={s.cardHead}>
            <h2 id="sim-title" className={s.h2}>Your setup, side by side</h2>
            <span className={s.caption}>Simulated</span>
          </div>
          {wide ? (
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col">Setting</th>
                  <th scope="col">Little Hotelier (your choices)</th>
                  {CHANNELS.map((c) => <th scope="col" key={c.id}>{c.name} today</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <th scope="row">{r.label}</th>
                    <td className={s.yours}>{r.yours ?? <span className={s.muted}>Not set yet</span>}</td>
                    {CHANNELS.map((c) => <td key={c.id}>{cell(r.current[c.id], r.yours)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <ul className={s.rows}>
              {rows.map((r) => (
                <li key={r.id} className={s.row}>
                  <span className={s.rowLabel}>{r.label}</span>
                  <span className={s.yours}>{r.yours ?? <span className={s.muted}>Not set yet</span>}</span>
                  {CHANNELS.map((c) => (
                    <span key={c.id} className={s.rowChannel}>
                      <span className={s.muted}>{c.name}: </span>
                      {cell(r.current[c.id], r.yours)}
                    </span>
                  ))}
                </li>
              ))}
            </ul>
          )}
          <p className={s.muted}>
            {differences > 0
              ? `${differences} setting${differences === 1 ? '' : 's'} differ from Booking.com. They only change if you connect, and we'll show each change for you to approve first.`
              : 'Everything matches Booking.com today.'}
          </p>
        </section>

        <section className={s.connections} aria-labelledby="conn-title">
          <h2 id="conn-title" className={s.h2}>Your connection choices</h2>
          <BookingConnection />
          <div className={s.card}>
            <div className={s.cardHead}>
              <h3 className={s.h3}>Your website booking engine</h3>
              <span className={`${bits.pill} ${bits.missing}`}>No change</span>
            </div>
            <p>
              Keeps running as it is. Little Hotelier doesn't replace it. If your provider supports it, you can
              connect it later, and we'll check with you before anything changes.
            </p>
          </div>
        </section>

        <section className={`${s.card} ${s.trial}`} aria-labelledby="trial-title">
          <h2 id="trial-title" className={s.h2}>Your free trial: 14 days, no card</h2>
          <p>
            You're not paying today. When you're ready, choose <strong>Starter (AUD 100/month)</strong> or{' '}
            <strong>Plus (AUD 150/month)</strong>. You'll see the price, start date and terms before you pay anything.
          </p>
          <div className={s.trialActions}>
            <Link to="/review" className={buttonClass('text')}>Back to review</Link>
            <Link to="/" className={buttonClass('primary', 'lg')}>Done for now</Link>
          </div>
        </section>
      </main>
    </div>
  );
}

type Status = 'not_connected' | 'pending' | 'failed' | 'connected';

/** Simulated Booking.com authorisation: covers pending and failure states. No credentials asked. */
function BookingConnection() {
  const [status, setStatus] = useState<Status>('not_connected');
  const set = (next: Status) => {
    setStatus(next);
    if (next !== 'not_connected') track('channel_connection_status', { channel: 'Booking.com', status: next });
  };

  const pill = {
    not_connected: <span className={`${bits.pill} ${bits.missing}`}>Not connected</span>,
    pending: <span className={`${bits.pill} ${bits.medium}`}>Pending</span>,
    failed: <span className={`${bits.pill} ${bits.critical}`}>Failed</span>,
    connected: <span className={`${bits.pill} ${bits.done}`}>Connected</span>,
  }[status];

  return (
    <div className={s.card} aria-live="polite">
      <div className={s.cardHead}>
        <h3 className={s.h3}>Booking.com</h3>
        {pill}
      </div>
      {status === 'not_connected' && (
        <>
          <p>
            Optional. Connect so rates and availability are managed from one place. You authorise it inside
            Booking.com, so we never ask for your password. Skip it for now and your listing keeps selling as it is.
          </p>
          <div className={s.actions}>
            <Button variant="secondary" onClick={() => set('pending')}>Connect Booking.com (simulated)</Button>
          </div>
        </>
      )}
      {status === 'pending' && (
        <>
          <p>Waiting for Booking.com to approve. This usually takes 24–72 hours. Your listing keeps selling as it is.</p>
          <div className={s.actions}>
            <Button variant="text" onClick={() => set('failed')}>Simulate a failure</Button>
            <Button variant="secondary" onClick={() => set('connected')}>Simulate approval</Button>
          </div>
        </>
      )}
      {status === 'failed' && (
        <>
          <p>
            <strong>Booking.com didn't confirm the connection.</strong> Nothing changed: your listing, rates and
            bookings are exactly as before.
          </p>
          <div className={s.actions}>
            <Button variant="text" onClick={() => set('not_connected')}>Skip for now</Button>
            <Button variant="secondary" onClick={() => set('pending')}>Try again</Button>
          </div>
        </>
      )}
      {status === 'connected' && (
        <p>
          Connected (simulated). Nothing syncs yet: before any update reaches Booking.com, we'll show you each change
          for you to approve.
        </p>
      )}
    </div>
  );
}
