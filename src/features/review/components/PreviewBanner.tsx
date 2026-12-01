import s from './Panels.module.css';

/** Principle 5: the not-live state is impossible to miss. Stays until go-live. */
export default function PreviewBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`${s.banner} ${compact ? s.compact : ''}`} role="note">
      <div className={compact ? s.bannerInner : `container ${s.bannerInner}`}>
        <span className={s.bannerDot} aria-hidden />
        <p>
          <strong>Preview mode.</strong>{' '}
          {compact
            ? 'Booking.com and your website keep running as they are.'
            : 'Nothing changes on Booking.com or your website. Your bookings keep running as they are.'}
        </p>
      </div>
    </div>
  );
}
