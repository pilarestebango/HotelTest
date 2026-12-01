import { BREAKPOINTS } from '@/constants/breakpoints';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import ReviewDesktop from './ReviewDesktop';
import ReviewMobile from './ReviewMobile';

/** Same saved state, two layouts: one decision per screen on phones, full list on laptops. */
export default function Review() {
  const isDesktop = useMediaQuery(BREAKPOINTS.lg);
  return isDesktop ? <ReviewDesktop /> : <ReviewMobile />;
}
