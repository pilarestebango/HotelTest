import { money } from '@/utils/money';
import type { AutoField, ReviewItem } from './types';

/**
 * Simulated import for the assessment: a fictional 12-room property.
 * Nothing here comes from a real API; every value is labelled and confirmed by the owner.
 */
export const OWNER = { firstName: 'Sam', lastName: 'Example', email: 'owner@example.test' };
export const PROPERTY = { name: 'Harbour House', city: 'Melbourne', rooms: 12 };
/** The Little Hotelier salesperson who sent the invite (sales-to-setup handoff). */
export const SALES = { name: 'Alex' };
/** The setup journey shown as "Step n of 7". */
export const JOURNEY_STEPS = ['Accept', 'Connect', 'Import', 'Review', 'Bookings', 'Preview', 'Go live'];
export const IMPORT_DATE = '28 Nov';

/** Low-risk settings applied automatically; owner can spot-check them. */
export const AUTO_APPLIED: AutoField[] = [
  { id: 'property_name', label: 'Property name', value: 'Harbour House', source: 'Booking.com' },
  { id: 'property_type', label: 'Property type', value: 'Guesthouse', source: 'Booking.com' },
  { id: 'room_type_name', label: 'Room type', value: 'Double room', source: 'Booking.com' },
  { id: 'property_address_line_1', label: 'Address', value: '10 Example Street', source: 'Booking.com' },
  { id: 'property_city', label: 'City', value: 'Melbourne', source: 'Booking.com' },
  { id: 'property_region', label: 'State', value: 'VIC', source: 'Booking.com' },
  { id: 'property_postcode', label: 'Postcode', value: '3000', source: 'Booking.com' },
  { id: 'property_country', label: 'Country', value: 'Australia', source: 'Booking.com' },
  { id: 'property_timezone', label: 'Time zone', value: 'Australia/Melbourne', source: 'Worked out from your address' },
];

/** Decisions for the owner, in review order (tier first). */
export const REVIEW_ITEMS: ReviewItem[] = [
  {
    id: 'rooms',
    fieldIds: ['total_rooms', 'room_type_quantity'],
    tier: 'critical',
    title: 'How many Double rooms you have',
    question: 'How many Double rooms do you have?',
    sentence: 'Your website says 12 rooms. Booking.com lists 11.',
    compare: [
      { label: 'Booking.com', value: '11 rooms' },
      { label: 'Your website', value: '12 rooms' },
    ],
    choices: [
      { id: '12', label: '12 rooms', detail: 'Matches your website' },
      { id: '11', label: '11 rooms', detail: 'Matches Booking.com' },
    ],
    source: { label: 'Booking.com and your website', date: IMPORT_DATE },
    match: 'conflict',
    why: 'Rooms must add up to your total, or you could be overbooked.',
  },
  {
    id: 'rate',
    fieldIds: ['base_nightly_rate'],
    tier: 'critical',
    title: 'Base nightly rate · Double room',
    question: 'Is AUD 150.00 your base nightly rate for a Double room?',
    initial: '150.00',
    unit: 'per night',
    editor: { kind: 'number', label: 'Nightly rate', min: 0.01, max: 10000, decimals: 2, currency: true, error: 'Enter a nightly rate above 0, like 150.00.' },
    source: { label: 'Booking.com listing', date: IMPORT_DATE },
    match: 3,
    why: 'This is what guests pay. A person always confirms rates, however sure we are.',
  },
  {
    id: 'currency',
    fieldIds: ['billing_currency'],
    tier: 'critical',
    title: 'Currency for your prices',
    question: 'Do you charge guests in Australian dollars?',
    initial: 'AUD',
    editor: {
      kind: 'select',
      label: 'Currency',
      choices: [
        { id: 'AUD', label: 'AUD', detail: 'Australian dollar' },
        { id: 'EUR', label: 'EUR', detail: 'Euro' },
      ],
    },
    source: { label: 'Booking.com listing', date: IMPORT_DATE },
    match: 3,
    why: 'Every price uses this currency, and it stays the same through your trial.',
  },
  {
    id: 'taxPercent',
    fieldIds: ['tax_percent'],
    tier: 'critical',
    title: 'Tax on rooms (GST)',
    question: 'Do you charge 10% tax on rooms?',
    initial: '10',
    editor: { kind: 'number', label: 'Tax rate', min: 0, max: 30, decimals: 2, suffix: '%', error: 'Enter a tax rate between 0 and 30.' },
    source: { label: 'Booking.com tax settings', date: IMPORT_DATE },
    match: 2,
    why: "Not tax advice. If you're unsure, check with your accountant.",
  },
  {
    id: 'taxDisplay',
    fieldIds: ['tax_display'],
    tier: 'missing',
    title: 'How guests see tax',
    question: 'How do guests see tax in your prices?',
    sentence: "We couldn't find this on Booking.com or your website.",
    choices: [
      { id: 'inclusive', label: 'Included in the price', detail: (p) => `Guests see ${money(p.rate, p.currency)} in total` },
      {
        id: 'exclusive',
        label: 'Added at checkout',
        detail: (p) => `Guests see ${money(p.rate, p.currency)} + ${money((p.rate * p.tax) / 100, p.currency)} tax`,
      },
    ],
    source: { label: 'Booking.com and your website' },
    match: 'none',
  },
  {
    id: 'occupancy',
    fieldIds: ['maximum_occupancy'],
    tier: 'high',
    title: 'Maximum guests · Double room',
    question: 'How many guests can stay in a Double room?',
    sentence: 'Your website says 3 guests. Booking.com says 2.',
    compare: [
      { label: 'Booking.com', value: '2 guests' },
      { label: 'Your website', value: '3 guests' },
    ],
    choices: [
      { id: '2', label: '2 guests', detail: 'Matches Booking.com' },
      { id: '3', label: '3 guests', detail: 'Matches your website' },
    ],
    source: { label: 'Booking.com and your website', date: IMPORT_DATE },
    match: 'conflict',
  },
  {
    id: 'cancellation',
    fieldIds: ['cancellation_policy'],
    tier: 'high',
    title: 'Cancellation policy',
    question: 'Can guests cancel for free up to 24 hours before arrival?',
    initial: 'flexible_24h',
    editor: {
      kind: 'select',
      label: 'Cancellation policy',
      choices: [
        { id: 'flexible_24h', label: 'Free cancellation up to 24 hours before arrival' },
        { id: 'non_refundable', label: 'Non-refundable' },
      ],
    },
    source: { label: 'Booking.com listing', date: IMPORT_DATE },
    match: 3,
  },
  {
    id: 'times',
    fieldIds: ['check_in_time', 'check_out_time'],
    tier: 'medium',
    title: 'Check-in and check-out',
    question: 'Is check-in from 14:00 and check-out by 10:00?',
    initial: ['14:00', '10:00'],
    editor: { kind: 'times', labels: ['Check-in from', 'Check-out by'], error: 'Use 24-hour time, like 14:00.' },
    source: { label: 'Your website', date: IMPORT_DATE },
    match: 3,
  },
];

/** What each channel shows today (simulated), used by the preview to flag what would change. */
export const CHANNEL_CURRENT: Record<string, { booking?: string; website?: string }> = {
  rooms: { booking: '11 rooms', website: '12 rooms' },
  rate: { booking: 'AUD 150.00' },
  currency: { booking: 'AUD' },
  taxPercent: { booking: '10%' },
  occupancy: { booking: '2 guests', website: '3 guests' },
  cancellation: { booking: 'Free cancellation up to 24 hours before arrival' },
  times: { website: 'Check-in 14:00 · Check-out 10:00' },
};

export const SETTINGS_TOTAL =
  AUTO_APPLIED.length + REVIEW_ITEMS.reduce((sum, item) => sum + item.fieldIds.length, 0);
