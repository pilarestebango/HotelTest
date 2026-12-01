export type Tier = 'critical' | 'missing' | 'high' | 'medium' | 'done';
export type OpenTier = Exclude<Tier, 'done'>;

/** 1–3 = confidence dots; 'conflict' = sources disagree; 'none' = not found anywhere. */
export type Match = 1 | 2 | 3 | 'conflict' | 'none';

export type RawValue = string | string[];

export interface PriceContext {
  currency: string;
  rate: number;
  tax: number;
}

export interface Choice {
  id: string;
  label: string;
  detail?: string | ((price: PriceContext) => string);
}

export type Editor =
  | { kind: 'number'; label: string; min: number; max: number; decimals: number; currency?: boolean; suffix?: string; error: string }
  | { kind: 'select'; label: string; choices: Choice[] }
  | { kind: 'times'; labels: [string, string]; error: string };

/** One AI-prefilled value the owner confirms: the "Confirm what we found" pattern. */
export interface ReviewItem {
  id: string;
  /** Field ids from the field contract this item covers. */
  fieldIds: string[];
  tier: OpenTier;
  /** Card title in hotel language. */
  title: string;
  /** Mobile title: the same thing as a question. */
  question: string;
  /** Value found by the simulated import (value items only). */
  initial?: RawValue;
  unit?: string;
  /** Plain sentence for missing or conflicting data. */
  sentence?: string;
  compare?: { label: string; value: string }[];
  /** Decide by choosing (missing / conflict items). */
  choices?: Choice[];
  /** "Change" opens this editor (value items). */
  editor?: Editor;
  source: { label: string; date?: string };
  match: Match;
  /** Critical only: why a person must confirm. */
  why?: string;
}

export interface Decision {
  value: RawValue;
  at: number;
  by: string;
}

export interface AutoField {
  id: string;
  label: string;
  value: string;
  source: string;
}
