import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size: number) => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true,
});

export const CheckIcon = ({ size = 16, ...p }: P) => (
  <svg {...base(size)} strokeWidth={2.4} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const ChevronLeftIcon = ({ size = 22, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M15 5l-7 7 7 7" /></svg>
);
export const ArrowRightIcon = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const HelpIcon = ({ size = 22, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 015 0c0 1.7-2.5 2-2.5 4" /><path d="M12 17h.01" /></svg>
);
export const LaptopIcon = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}><rect x="4" y="5" width="16" height="11" rx="2" /><path d="M2 19h20" /></svg>
);
export const PhoneIcon = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></svg>
);
export const SendIcon = ({ size = 18, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M5 12h13M12 5l7 7-7 7" /></svg>
);
export const CloseIcon = ({ size = 20, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const CrossIcon = ({ size = 14, ...p }: P) => (
  <svg {...base(size)} strokeWidth={2.4} {...p}><path d="M7 7l10 10M17 7L7 17" /></svg>
);

/** 4-point sparkle used on AI source tags. */
export const SparkleIcon = ({ size = 14, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden {...p}>
    <path fill="currentColor" d="M12 2c.6 4.6 2.4 7.4 10 10-7.6 2.6-9.4 5.4-10 10-.6-4.6-2.4-7.4-10-10 7.6-2.6 9.4-5.4 10-10z" />
  </svg>
);

/** Mia's bot mark: blue tile, white sparkle, small secondary spark. Clearly an AI, not a person. */
export const BotIcon = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden>
    <rect width="28" height="28" rx="8" fill="var(--accent)" />
    <path fill="#fff" d="M13 6c.4 3.4 1.7 5.4 7 7.2-5.3 1.8-6.6 3.8-7 7.2-.4-3.4-1.7-5.4-7-7.2 5.3-1.8 6.6-3.8 7-7.2z" />
    <path fill="#fff" d="M20.5 4.5c.2 1.3.7 2 2.5 2.6-1.8.6-2.3 1.3-2.5 2.6-.2-1.3-.7-2-2.5-2.6 1.8-.6 2.3-1.3 2.5-2.6z" />
  </svg>
);
