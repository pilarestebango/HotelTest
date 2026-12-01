import type { ReactNode } from 'react';
import styles from './BottomBar.module.css';

/** Sticky mobile action bar: one row, secondary + primary at double width. */
export default function BottomBar({ children, single = false }: { children: ReactNode; single?: boolean }) {
  return <div className={`${styles.bar} ${single ? styles.single : ''}`}>{children}</div>;
}
