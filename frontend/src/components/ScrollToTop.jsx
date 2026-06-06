import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Scroll to top on every route change (public site + admin). */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const adminMain = document.querySelector('.admin-main');
    if (adminMain) adminMain.scrollTop = 0;
  }, [pathname]);

  return null;
}
