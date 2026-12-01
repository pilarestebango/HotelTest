import styles from './Logo.module.css';

export default function Logo() {
  return (
    <span className={styles.logo}>
      <span className={styles.dot} aria-hidden />
      Little Hotelier
    </span>
  );
}

export function TrialChip() {
  return <span className={styles.trial}>14 days free · no card</span>;
}
