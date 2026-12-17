import React, { useState } from 'react';
import { useYuvexa } from '../engine/context';
import { sound } from '../engine/chimes';

export const HeroSection: React.FC = () => {
  const {
    activeRole,
    pieceCount,
    soundOn,
    heroAutoPlay,
    toggleHeroAutoPlay,
    toggleSound,
    submitHeroPrompt,
    clearPieces,
  } = useYuvexa();

  const [query, setQuery] = useState('');
  const [hintMsg, setHintMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sound.wake();
    const ok = submitHeroPrompt(query);
    if (!ok) {
      setHintMsg('Try any role like SOC Analyst, CloudOps, Full-Stack Dev, or AI.');
      return;
    }
    setHintMsg(null);
    setQuery('');
  };

  return (
    <section id="be" data-stop="be" className="hero">
      <div className="hero__inner">
        <div className="hero__eyebrow">
          <h1 className="hero__headline">What role should Vex train for?</h1>
          <p className="hero__sub">
            Yuvexa partners with hiring companies first, then shapes cohorts of college
            talent for their exact job role.
          </p>
        </div>

        <div className="hero__stage-wrap">
          <div className="hero__anchor" data-anchor="be" aria-hidden="true" />
        </div>

        <div className="hero__controls">
          <form className="prompt prompt--dark" onSubmit={handleSubmit}>
            <span className="prompt__prefix">Make Vex</span>
            <input
              type="text"
              className="prompt__input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="a junior SOC analyst"
              aria-label="Enter a target job role"
            />
            <button type="submit" className="prompt__btn prompt__btn--light">
              Swap
            </button>
          </form>
          {hintMsg && <p className="prompt__error">{hintMsg}</p>}
        </div>
      </div>

      <div className="hero__corners">
        <div className="hero__credit">
          {pieceCount > 0 ? (
            <button type="button" className="piece-pill" onClick={clearPieces}>
              {pieceCount} mini Vex out · Merge
            </button>
          ) : (
            <span>
              Yuvexa ·{' '}
              <strong>
                {activeRole.id === 'default' ? 'Meet Vex' : activeRole.say ?? activeRole.word}
              </strong>
            </span>
          )}
        </div>

        <div className="hero__corner-actions">
          <button
            type="button"
            className="corner-icon"
            onClick={() => {
              sound.wake();
              toggleHeroAutoPlay();
            }}
            aria-label={heroAutoPlay ? 'Pause role auto-cycle' : 'Play role auto-cycle'}
            title={heroAutoPlay ? 'Pause showcase cycle' : 'Resume showcase cycle'}
          >
            {heroAutoPlay ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1.5" />
                <rect x="14" y="4" width="4" height="16" rx="1.5" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="corner-icon"
            onClick={toggleSound}
            aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
            title={soundOn ? 'Sound on' : 'Sound muted'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              {soundOn ? (
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              ) : (
                <line x1="22" y1="9" x2="16" y2="15" />
              )}
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};
