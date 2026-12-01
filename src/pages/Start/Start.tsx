import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomBar from '@/components/ui/BottomBar';
import Button from '@/components/ui/Button';
import { CheckIcon, SparkleIcon } from '@/components/ui/icons';
import { useOnboarding } from '@/context/OnboardingContext';
import ContinueElsewhere from '@/features/review/components/ContinueElsewhere';
import ResumeBanner from '@/features/review/components/ResumeBanner';
import { JOURNEY_STEPS, OWNER, PROPERTY, SALES } from '@/features/review/data';
import { track } from '@/services/analytics';
import s from './Start.module.css';

/**
 * Step 1 of 7 · Accept: the sales-to-setup handoff.
 * Alex (sales) pre-filled the trial account; the owner only accepts the terms.
 */
export default function Start() {
  const navigate = useNavigate();
  const { trial, startTrial, allDone, reset, dismissReturning } = useOnboarding();
  const [terms, setTerms] = useState(!!trial);
  const [marketing, setMarketing] = useState(trial?.marketingOptIn ?? false);
  const [termsError, setTermsError] = useState(false);
  const [askedAlex, setAskedAlex] = useState(false);

  function start() {
    if (!trial) {
      if (!terms) {
        setTermsError(true);
        track('field_validation_error', { field_id: 'terms_accepted' });
        return;
      }
      startTrial(marketing);
    }
    dismissReturning();
    navigate(allDone ? '/preview' : '/review');
  }

  function askAlex() {
    setAskedAlex(true);
    track('support_contact', { channel: 'sales', with: SALES.name });
  }

  const rows = [
    { label: 'Name', value: `${OWNER.firstName} ${OWNER.lastName}` },
    { label: 'Email', value: OWNER.email },
    { label: 'Sign-in', value: 'Email link · verified' },
    { label: 'Hotel', value: `${PROPERTY.name} · ${PROPERTY.rooms} rooms` },
  ];

  return (
    <div className={s.page}>
      <div className={s.top}>
        <header className={s.header}>
          <span className={s.spacer} aria-hidden />
          <span className={s.headerTitle}>
            <span className={s.title}>{PROPERTY.name} setup</span>
            <span className={s.trial}>14 days free · no card</span>
          </span>
          <ContinueElsewhere target="laptop" iconOnly />
        </header>
        <div className={s.progress}>
          <div className={s.progressRow}>
            <span>Step 1 of {JOURNEY_STEPS.length} · {JOURNEY_STEPS[0]}</span>
            <span className={s.safe}><CheckIcon size={14} />{trial ? 'Saved' : 'Nothing to lose'}</span>
          </div>
          <div className={s.segments} aria-hidden>
            {JOURNEY_STEPS.map((step, i) => (
              <span key={step} className={`${s.segment} ${i === 0 ? s.segCurrent : ''}`} />
            ))}
          </div>
        </div>
      </div>

      <main className={s.main}>
        <ResumeBanner onContinue={start} />

        <p className={s.greeting}>Hi {OWNER.firstName}, {SALES.name} from Little Hotelier invited you</p>
        <h1 className={s.h1}>Try Little Hotelier free for 14 days</h1>
        <div className={s.chips}>
          <span className={s.chip}>No card needed</span>
          <span className={s.chip}>Nothing to pay today</span>
        </div>

        <dl className={s.card}>
          {rows.map((r) => (
            <div key={r.label} className={s.row}>
              <dt>{r.label}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
        <span className={s.source}><SparkleIcon />Filled in by {SALES.name} · simulated</span>

        {trial ? (
          <p className={s.accepted}>
            <span className={s.tick} aria-hidden><CheckIcon size={12} /></span>
            Trial started · terms accepted
          </p>
        ) : (
          <div className={s.checks}>
            <label className={`${s.check} ${termsError ? s.checkError : ''}`}>
              <input
                type="checkbox"
                checked={terms}
                onChange={(e) => { setTerms(e.target.checked); setTermsError(false); }}
                aria-invalid={termsError}
                aria-describedby={termsError ? 'terms-error' : undefined}
              />
              <span>I accept the trial terms</span>
            </label>
            {termsError && (
              <span id="terms-error" role="alert" className={s.error}>
                Accept the trial terms to start. It's the only thing we need.
              </span>
            )}
            <label className={s.check}>
              <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
              <span>Send me tips and offers <span className={s.optional}>(optional)</span></span>
            </label>
          </div>
        )}

        <p className={s.terms}>
          After 14 days, pick Starter (AUD 100/month) or Plus (AUD 150/month). We'll ask before you pay anything.
        </p>
        {askedAlex && (
          <p className={s.note} role="status">{SALES.name} will call you back today (simulated).</p>
        )}

        <button className={s.reset} onClick={() => { reset(); setTerms(false); setMarketing(false); }}>
          Reset demo
        </button>
      </main>

      <BottomBar>
        <Button variant="secondary" size="lg" onClick={askAlex}>Ask {SALES.name}</Button>
        <Button size="lg" onClick={start}>{trial ? 'Continue setup' : 'Start free trial'}</Button>
      </BottomBar>
    </div>
  );
}
