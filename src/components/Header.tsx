import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SITE_CONFIG } from '../config/site';
import { useContent } from '../context/ContentContext';

export const Header: React.FC = () => {
  const { setKeywordOpen } = useContent();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  return (
    <header className={`topbar ${scrolled || !isHome ? 'is-scrolled' : ''}`}>
      <Link to="/" className="wordmark">
        <span className="wordmark-dot" aria-hidden="true" />
        <span>{SITE_CONFIG.brandName}</span>
      </Link>

      <nav className="topnav" aria-label="Primary">
        <a href={isHome ? '#videos' : '/#videos'}>Videos</a>
        <a href={isHome ? '#work' : '/#work'} className="topnav-hide-sm">
          Work
        </a>
        <a href={isHome ? '#drops' : '/#drops'}>Links</a>
        <button type="button" onClick={() => setKeywordOpen(true)}>
          Search
        </button>
        <a href={isHome ? '#contact' : '/#contact'} className="topnav-hide-sm">
          Contact
        </a>
      </nav>

      <div
        className="scroll-progress"
        style={{ width: `${progress}%` }}
        aria-hidden="true"
      />
    </header>
  );
};
