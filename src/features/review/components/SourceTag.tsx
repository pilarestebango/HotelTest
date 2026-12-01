import { SparkleIcon } from '@/components/ui/icons';
import type { ReviewItem } from '../types';
import s from './bits.module.css';

/** Where a value came from. Imports are always labelled as simulated (principle 1). */
export default function SourceTag({ item }: { item: ReviewItem }) {
  const { label, date } = item.source;
  const text = item.match === 'none' ? `Checked ${label}` : `Simulated import · ${label}${date ? ` · ${date}` : ''}`;
  return (
    <span className={s.source}>
      <SparkleIcon />
      <span>{text}</span>
    </span>
  );
}
