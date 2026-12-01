import type { Tier } from '../types';
import s from './bits.module.css';

const LABEL: Record<Tier, string> = {
  critical: 'Critical',
  missing: 'Missing',
  high: 'High',
  medium: 'Medium',
  done: 'Done',
};

export default function TierPill({ tier, className = '' }: { tier: Tier; className?: string }) {
  return <span className={`${s.pill} ${s[tier]} ${className}`}>{LABEL[tier]}</span>;
}
