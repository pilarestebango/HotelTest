import { Outlet } from 'react-router-dom';

/** Onboarding pages own their chrome (mobile and desktop headers differ). */
export default function Layout() {
  return <Outlet />;
}
