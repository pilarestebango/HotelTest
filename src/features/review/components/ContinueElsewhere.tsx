import { useEffect, useRef, useState, type ReactElement } from 'react';
import Button, { type ButtonVariant } from '@/components/ui/Button';
import { CloseIcon, LaptopIcon, PhoneIcon } from '@/components/ui/icons';
import { OWNER } from '../data';
import s from './Overlays.module.css';

const LINK = 'littlehotelier.example/continue/HH-4821';

interface Props {
  /** Where the owner wants to continue. */
  target: 'laptop' | 'phone';
  variant?: ButtonVariant;
  size?: 'md' | 'lg';
  /** Shorter label for tight spots like the mobile action bar. */
  short?: boolean;
  /** Icon-only trigger, e.g. in a compact header. */
  iconOnly?: boolean;
}

/** Principle 4: start on the phone, continue on the laptop (or back) with the same saved state. */
export default function ContinueElsewhere({ target, variant = 'text', size = 'md', short = false, iconOnly = false }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [emailed, setEmailed] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const Icon = target === 'laptop' ? LaptopIcon : PhoneIcon;

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`https://${LINK}`);
    } catch {
      /* clipboard may be unavailable; still show the link */
    }
    setCopied(true);
  }

  return (
    <>
      {iconOnly ? (
        <button className={s.iconBtn} aria-label={`Continue on ${target}`} onClick={() => setOpen(true)}>
          <Icon size={20} />
        </button>
      ) : (
        <Button variant={variant} size={size} onClick={() => setOpen(true)}>
          <Icon /> {short ? `On ${target}` : `Continue on ${target}`}
        </Button>
      )}
      {open && (
        <div className={s.backdrop} onClick={() => setOpen(false)}>
          <div
            className={s.sheet}
            role="dialog"
            aria-modal="true"
            aria-labelledby="continue-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={s.sheetHead}>
              <h2 id="continue-title">Pick up on your {target}</h2>
              <button ref={closeRef} className={s.iconBtn} aria-label="Close" onClick={() => setOpen(false)}>
                <CloseIcon />
              </button>
            </div>
            <p>
              Your progress is saved. Open this link on your {target} and you'll land exactly where you are now.
            </p>
            {target === 'phone' ? (
              <div className={s.qrRow}>
                <MockQr />
                <p className={s.muted}>Scan with your phone's camera.</p>
              </div>
            ) : (
              <Button variant="secondary" size="lg" onClick={() => setEmailed(true)} disabled={emailed}>
                {emailed ? `Link sent to ${OWNER.email}` : `Email me the link`}
              </Button>
            )}
            <div className={s.linkRow}>
              <code>{LINK}</code>
              <Button variant="text" onClick={copy}>{copied ? 'Copied' : 'Copy'}</Button>
            </div>
            <p className={s.muted}>Simulated: in the product this link opens the same saved setup.</p>
          </div>
        </div>
      )}
    </>
  );
}

/** Decorative QR-like pattern; not a real code. */
function MockQr() {
  const n = 21;
  const finder = (x: number, y: number) => {
    const corners = [[0, 0], [n - 7, 0], [0, n - 7]];
    for (const [cx, cy] of corners) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) {
        const ring = dx === 0 || dy === 0 || dx === 6 || dy === 6;
        const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
        return ring || core ? 1 : 0;
      }
    }
    return -1;
  };
  const cells: ReactElement[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const f = finder(x, y);
      const on = f === -1 ? (x * 7 + y * 13 + x * y) % 5 < 2 : f === 1;
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  }
  return (
    <svg className={s.qr} viewBox={`-1 -1 ${n + 2} ${n + 2}`} aria-hidden>
      <rect x="-1" y="-1" width={n + 2} height={n + 2} fill="#fff" />
      <g fill="var(--ink)">{cells}</g>
    </svg>
  );
}
