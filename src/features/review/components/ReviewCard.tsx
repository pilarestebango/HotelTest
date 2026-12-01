import { useState, type FormEvent } from 'react';
import Button from '@/components/ui/Button';
import BottomBar from '@/components/ui/BottomBar';
import { CheckIcon } from '@/components/ui/icons';
import { useOnboarding } from '@/context/OnboardingContext';
import { track } from '@/services/analytics';
import { choiceDetail, displayValue, timeAgo } from '../format';
import type { Choice, RawValue, ReviewItem } from '../types';
import MatchIndicator from './MatchIndicator';
import SourceTag from './SourceTag';
import TierPill from './TierPill';
import s from './ReviewCard.module.css';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

interface Props {
  item: ReviewItem;
  /** 'card' = desktop list; 'screen' = mobile, one decision per screen with a sticky bar. */
  variant?: 'card' | 'screen';
  onResolved?: (id: string) => void;
  /** Mobile: move on from a decision that is already done. */
  onNext?: () => void;
  /** Mobile: "Ask a person" in the bar for choice items. */
  onHelp?: () => void;
}

/**
 * The reusable pattern: "Confirm what we found".
 * Tier pill left, match right, value, compare, source, why, one action row; Done state with Undo.
 */
export default function ReviewCard({ item, variant = 'card', onResolved, onNext, onHelp }: Props) {
  const { decisions, resolve, undo, price } = useOnboarding();
  const decision = decisions[item.id];
  const raw = decision?.value ?? item.initial;
  const shown = displayValue(item, raw, price);
  const screen = variant === 'screen';
  const Heading = screen ? 'h1' : 'h3';

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<RawValue>(raw ?? '');
  const [error, setError] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const formId = `form-${item.id}`;
  const errorId = `error-${item.id}`;

  function commit(value: RawValue) {
    resolve(item.id, value);
    setEditing(false);
    setError(null);
    setCelebrate(true);
    onResolved?.(item.id);
  }

  function startEdit() {
    setDraft(raw ?? '');
    setError(null);
    setEditing(true);
  }

  function fail(message: string, fieldId: string) {
    setError(message);
    track('field_validation_error', { field_id: fieldId });
  }

  function save(e?: FormEvent) {
    e?.preventDefault();
    const ed = item.editor;
    if (!ed) return;
    if (ed.kind === 'number') {
      const n = Number(String(draft).replace(',', '.'));
      if (String(draft).trim() === '' || !Number.isFinite(n) || n < ed.min || n > ed.max) return fail(ed.error, item.fieldIds[0]);
      commit(n.toFixed(ed.decimals));
    } else if (ed.kind === 'times') {
      const [inT, outT] = draft as string[];
      if (!TIME.test(inT ?? '')) return fail(ed.error, 'check_in_time');
      if (!TIME.test(outT ?? '')) return fail(ed.error, 'check_out_time');
      commit([inT, outT]);
    } else {
      commit(draft);
    }
  }

  // ---------- Done ----------
  if (decision && !editing) {
    return (
      <article
        id={`item-${item.id}`}
        className={`${s.card} ${s.done} ${screen ? s.screen : ''} ${celebrate ? s.celebrate : ''}`}
      >
        <div className={s.top}>
          <TierPill tier="done" className={celebrate ? s.pop : ''} />
          <span className={s.tick} aria-hidden>
            <CheckIcon />
            {celebrate && (
              <>
                <span className={s.ring} />
                <span className={`${s.ring} ${s.ring2}`} />
              </>
            )}
          </span>
        </div>
        <Heading className={s.title}>{item.title}</Heading>
        <p className={s.result} role="status">
          <strong>{shown}</strong> · Confirmed by {decision.by} · {timeAgo(decision.at)}
        </p>
        <div className={s.doneActions}>
          <Button variant="text" onClick={() => { undo(item.id); setCelebrate(false); }}>
            Undo
          </Button>
        </div>
        {screen && onNext && (
          <BottomBar single>
            <Button size="lg" onClick={onNext}>Next</Button>
          </BottomBar>
        )}
      </article>
    );
  }

  // ---------- Open ----------
  const isChoice = !!item.choices && !editing;
  const primaryLabel = item.tier === 'critical' ? 'Confirm' : 'Looks right';
  const ed = item.editor;

  const optionButtons = (choices: Choice[], onPick: (id: string) => void, selected?: RawValue) => (
    <div className={s.options} role="group" aria-label={item.title}>
      {choices.map((c) => {
        const detail = choiceDetail(c, price);
        return (
          <Button key={c.id} variant="option" aria-pressed={selected === undefined ? undefined : selected === c.id} onClick={() => onPick(c.id)}>
            <span className={s.optionLabel}>{c.label}</span>
            {detail && <span className={s.optionDetail}>{detail}</span>}
          </Button>
        );
      })}
    </div>
  );

  const editor = editing && ed && (
    <form id={formId} className={s.form} onSubmit={save} noValidate>
      {ed.kind === 'number' && (
        <label className={s.field}>
          <span className={s.fieldLabel}>{ed.label}</span>
          <span className={`${s.inputWrap} ${error ? s.invalid : ''}`}>
            {ed.currency && <span className={s.affix}>{price.currency}</span>}
            <input
              autoFocus
              inputMode="decimal"
              value={String(draft)}
              onChange={(e) => { setDraft(e.target.value); setError(null); }}
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
            />
            {ed.suffix && <span className={s.affix}>{ed.suffix}</span>}
          </span>
        </label>
      )}
      {ed.kind === 'times' && (
        <div className={s.fields}>
          {ed.labels.map((label, i) => (
            <label key={label} className={s.field}>
              <span className={s.fieldLabel}>{label}</span>
              <span className={`${s.inputWrap} ${error ? s.invalid : ''}`}>
                <input
                  autoFocus={i === 0}
                  type="time"
                  value={(draft as string[])[i] ?? ''}
                  onChange={(e) => {
                    const next = [...(draft as string[])];
                    next[i] = e.target.value;
                    setDraft(next);
                    setError(null);
                  }}
                  aria-invalid={!!error}
                  aria-describedby={error ? errorId : undefined}
                />
              </span>
            </label>
          ))}
        </div>
      )}
      {ed.kind === 'select' && optionButtons(ed.choices, (id) => setDraft(id), draft)}
      {error && <p id={errorId} className={s.error} role="alert">{error}</p>}
    </form>
  );

  // Actions: desktop = one row in the card; mobile = sticky bar
  let actions;
  if (isChoice) {
    actions = screen ? (
      <>
        {optionButtons(item.choices!, (id) => commit(id))}
        {onHelp && (
          <BottomBar single>
            <Button variant="secondary" size="lg" onClick={onHelp}>Ask a person</Button>
          </BottomBar>
        )}
      </>
    ) : (
      <div className={s.actions}>{optionButtons(item.choices!, (id) => commit(id))}</div>
    );
  } else if (editing) {
    const cancel = <Button variant={screen ? 'secondary' : 'text'} size={screen ? 'lg' : 'md'} onClick={() => setEditing(false)}>Cancel</Button>;
    const submit = <Button type="submit" form={formId} size={screen ? 'lg' : 'md'}>Save</Button>;
    actions = screen ? <BottomBar>{cancel}{submit}</BottomBar> : <div className={s.actions}>{cancel}{submit}</div>;
  } else {
    const change = ed && (
      <Button variant={screen ? 'secondary' : 'text'} size={screen ? 'lg' : 'md'} onClick={startEdit}>Change</Button>
    );
    const confirm = <Button size={screen ? 'lg' : 'md'} onClick={() => raw !== undefined && commit(raw)}>{primaryLabel}</Button>;
    actions = screen ? <BottomBar single={!change}>{change}{confirm}</BottomBar> : <div className={s.actions}>{change}{confirm}</div>;
  }

  return (
    <article id={`item-${item.id}`} className={`${s.card} ${screen ? s.screen : ''}`} aria-labelledby={`title-${item.id}`}>
      <div className={s.top}>
        <TierPill tier={item.tier} />
        <MatchIndicator match={item.match} />
      </div>
      <Heading id={`title-${item.id}`} className={s.title}>{screen ? item.question : item.title}</Heading>

      {editing ? editor : item.choices ? (
        item.sentence && <p className={s.sentence}>{item.sentence}</p>
      ) : (
        shown && (
          <p className={s.value}>
            {shown}
            {item.unit && <span className={s.unit}>{item.unit}</span>}
          </p>
        )
      )}

      {item.compare && !editing && (
        <div className={s.compare}>
          {item.compare.map((c) => (
            <div key={c.label} className={s.compareBox}>
              <span className={s.compareLabel}>{c.label}</span>
              <span className={s.compareValue}>{c.value}</span>
            </div>
          ))}
        </div>
      )}

      <SourceTag item={item} />
      {item.why && <p className={s.why}>{item.why}</p>}
      {actions}
    </article>
  );
}
