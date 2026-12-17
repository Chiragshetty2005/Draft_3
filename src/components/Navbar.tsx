import React, { useEffect, useState } from 'react';
import { useYuvexa } from '../engine/context';

const NAV_LINKS: readonly { id: string; label: string }[] = [
  { id: 'be', label: 'Meet Vex' },
  { id: 'who', label: 'Roles' },
  { id: 'story-1', label: 'Model' },
  { id: 'team', label: 'Pipeline' },
  { id: 'boss', label: 'Shortlist' },
  { id: 'questions', label: 'FAQ' },
];

export const Navbar: React.FC = () => {
  const { activeStop, activeRole, scrollToStop } = useYuvexa();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpTo = (id: string) => {
    setMenuOpen(false);
    scrollToStop(id);
  };

  return (
    <header className="nav-wrap">
      <nav
        className={`nav ${scrolled ? 'is-scrolled' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="nav__left">
          <button
            type="button"
            className="nav__brand"
            onClick={() => jumpTo('be')}
            aria-label="Yuvexa home"
          >
            <img
              src="./yuvexa-logo.png"
              alt=""
              width={36}
              height={36}
              className="nav__logo-img"
            />
            <span className="nav__wordmark">Yuvexa</span>
          </button>

          <span className="nav__divider" aria-hidden="true" />

          <span className="nav__status-pill" aria-hidden="true">
            <span className="nav__status-dot" />
            {activeRole.id === 'default'
              ? 'Talent Pipeline'
              : activeRole.word}
          </span>
        </div>

        <ul className="nav__links" role="menubar">
          {NAV_LINKS.map((item) => {
            const isCurrent =
              activeStop === item.id ||
              (item.id === 'story-1' && activeStop.startsWith('story-'));
            return (
              <li key={item.id} role="none">
                <button
                  type="button"
                  role="menuitem"
                  className={`nav__link ${isCurrent ? 'is-active' : ''}`}
                  onClick={() => jumpTo(item.id)}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="nav__actions">
          <button
            type="button"
            className="nav__mobile-btn"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              {menuOpen ? (
                <>
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </>
              ) : (
                <>
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </>
              )}
            </svg>
          </button>

          <button
            type="button"
            className="nav__cta"
            onClick={() => jumpTo('get')}
          >
            <span>Start Cohort</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="nav__sheet" role="menu" aria-label="Mobile navigation">
          {NAV_LINKS.map((item) => {
            const isCurrent =
              activeStop === item.id ||
              (item.id === 'story-1' && activeStop.startsWith('story-'));
            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                className={`nav__sheet-item ${isCurrent ? 'is-active' : ''}`}
                onClick={() => jumpTo(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
