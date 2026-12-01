import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BotIcon, CloseIcon, SendIcon } from '@/components/ui/icons';
import { track } from '@/services/analytics';
import s from './Overlays.module.css';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Title of the item the owner is looking at, so Mia already knows the step. */
  context?: string;
  /** Desktop: floating pill. Mobile: opened from the header help button. */
  showPill?: boolean;
}

/** AI help in context: a floating pill, never a chat thread. Clearly an AI, not a person. */
export default function AskMia({ open, onOpenChange, context, showPill = true }: Props) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [callback, setCallback] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onOpenChange(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  useEffect(() => {
    setAnswer(null);
  }, [context]);

  function send(e: FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    setAnswer(
      `(Simulated reply) ${context ? `For “${context}”, I` : 'I'} compared your Booking.com listing with your website. ` +
        "I can explain the difference or suggest a fix. You approve anything before it's saved.",
    );
    setQuestion('');
  }

  function requestCallback() {
    setCallback(true);
    track('support_contact', { channel: 'callback', context });
  }

  return (
    <>
      {open && (
        <div className={`${s.mia} ${showPill ? '' : s.miaSheet}`} role="dialog" aria-label="Ask Mia, AI setup assistant">
          <div className={s.miaHead}>
            <BotIcon />
            <div>
              <p className={s.miaName}>Mia · AI setup assistant</p>
              <p className={s.miaSub}>Knows your setup and sources</p>
            </div>
            {!showPill && (
              <button className={s.iconBtn} aria-label="Close" onClick={() => onOpenChange(false)}>
                <CloseIcon />
              </button>
            )}
          </div>
          <p className={s.miaMsg}>
            {answer ??
              (context
                ? `Stuck on “${context}”? Ask me. I'll explain it, or suggest a fix for you to approve.`
                : "Stuck on a rate or a room match? Ask me. I'll explain it, or suggest a fix for you to approve.")}
          </p>
          <form className={s.miaForm} onSubmit={send}>
            <label className="visually-hidden" htmlFor="mia-input">Ask Mia a question</label>
            <input
              id="mia-input"
              ref={inputRef}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about this step…"
            />
            <button type="submit" className={s.miaSend} aria-label="Send">
              <SendIcon />
            </button>
          </form>
          <button className={s.miaHuman} onClick={requestCallback} disabled={callback}>
            {callback ? 'A specialist will call you back (simulated)' : 'Prefer a person? Request a callback'}
          </button>
        </div>
      )}
      {showPill && (
        <button className={s.pill} aria-expanded={open} onClick={() => onOpenChange(!open)}>
          {open ? <CloseIcon /> : <BotIcon size={26} />}
          <span>{open ? 'Close' : 'Ask Mia'}</span>
        </button>
      )}
    </>
  );
}
