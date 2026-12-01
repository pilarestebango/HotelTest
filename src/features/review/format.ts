import { money } from '@/utils/money';
import { REVIEW_ITEMS } from './data';
import type { Choice, Decision, PriceContext, RawValue, ReviewItem } from './types';

export type Decisions = Record<string, Decision>;

export function rawFor(item: ReviewItem, decisions: Decisions): RawValue | undefined {
  return decisions[item.id]?.value ?? item.initial;
}

function itemById(id: string): ReviewItem {
  const item = REVIEW_ITEMS.find((i) => i.id === id);
  if (!item) throw new Error(`Unknown review item: ${id}`);
  return item;
}

export function priceContext(decisions: Decisions): PriceContext {
  return {
    currency: String(rawFor(itemById('currency'), decisions) ?? 'AUD'),
    rate: Number(rawFor(itemById('rate'), decisions) ?? 0),
    tax: Number(rawFor(itemById('taxPercent'), decisions) ?? 0),
  };
}

function choicesOf(item: ReviewItem): Choice[] | undefined {
  return item.choices ?? (item.editor?.kind === 'select' ? item.editor.choices : undefined);
}

/** Human-readable value for an item, or undefined when nothing is set yet. */
export function displayValue(item: ReviewItem, raw: RawValue | undefined, price: PriceContext): string | undefined {
  if (raw === undefined) return undefined;
  const choice = choicesOf(item)?.find((c) => c.id === raw);
  if (choice) return choice.label;
  const ed = item.editor;
  if (ed?.kind === 'number') {
    const n = Number(raw);
    if (ed.currency) return money(n, price.currency);
    return `${Number.isInteger(n) ? n : n.toFixed(2)}${ed.suffix ?? ''}`;
  }
  if (ed?.kind === 'times' && Array.isArray(raw)) return `Check-in ${raw[0]} · Check-out ${raw[1]}`;
  return String(raw);
}

export function choiceDetail(choice: Choice, price: PriceContext): string | undefined {
  return typeof choice.detail === 'function' ? choice.detail(price) : choice.detail;
}

export function timeAgo(at: number): string {
  const seconds = (Date.now() - at) / 1000;
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  return new Date(at).toLocaleString(undefined, { weekday: 'short', hour: '2-digit', minute: '2-digit' });
}
