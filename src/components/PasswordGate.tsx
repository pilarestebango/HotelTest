import { useState, type FormEvent, type ReactNode } from 'react';
import s from './PasswordGate.module.css';

/**
 * Simple password screen for sharing the prototype.
 * Client-side only: it keeps casual visitors out, it is not real security.
 * Only a SHA-256 hash of the password is stored in the code.
 */
const PASSWORD_HASH = 'f0fc83e4de5d9af02261e29a90b76d6026861bad1765a752d32d7d9dd0466409';
const KEY = 'lh-unlocked';

async function sha256(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

export default function PasswordGate({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(() => localStorage.getItem(KEY) === PASSWORD_HASH);
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if ((await sha256(value)) === PASSWORD_HASH) {
      localStorage.setItem(KEY, PASSWORD_HASH);
      setUnlocked(true);
    } else {
      setError(true);
    }
  }

  if (unlocked) return <>{children}</>;

  return (
    <main className={s.page}>
      <form className={s.form} onSubmit={submit}>
        <label htmlFor="password" className={s.label}>Password</label>
        <input
          id="password"
          type="password"
          className={s.input}
          value={value}
          autoFocus
          autoComplete="current-password"
          onChange={(e) => { setValue(e.target.value); setError(false); }}
          aria-invalid={error}
          aria-describedby={error ? 'password-error' : undefined}
        />
        <button type="submit" className={s.button}>Enter</button>
        {error && <p id="password-error" role="alert" className={s.error}>Wrong password. Try again.</p>}
      </form>
    </main>
  );
}
