import React, { useRef } from 'react';
import { ROLES } from '../data/yuvexa';
import { useYuvexa } from '../engine/context';
import { sound } from '../engine/chimes';
import { BuddyAvatar } from './BuddyAvatar';

export const WhoSection: React.FC = () => {
  const { reel, selectReelRole, activeRole } = useYuvexa();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const centerCard = (idx: number) => {
    const wrapped = ((idx % ROLES.length) + ROLES.length) % ROLES.length;
    const node = cardRefs.current[wrapped];
    node?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  const handleCardClick = (
    idx: number,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    sound.wake();
    const rect = e.currentTarget.getBoundingClientRect();
    selectReelRole(idx, {
      x: rect.left + rect.width * 0.5,
      y: rect.top + rect.height * 0.5,
    });
    centerCard(idx);
  };

  const handleStep = (delta: number) => {
    sound.wake();
    const next = ((reel.index + delta) % ROLES.length + ROLES.length) % ROLES.length;
    selectReelRole(next);
    centerCard(next);
  };

  return (
    <section id="who" data-stop="who" className="who">
      <div className="wall who__wall" aria-hidden="true">
        {activeRole.word}
      </div>

      <div className="who__head">
        <div className="who__copy">
          <span className="eyebrow">Built For Employer Requirements</span>
          <h2>Not generic courses. Cohorts trained for specific jobs.</h2>
          <p>
            Select any hiring track below. Every cohort aligns directly to live tools, workflows,
            and role-specific evaluation criteria set with employers.
          </p>
        </div>

        <div className="who__companion">
          <div className="who__anchor" data-anchor="who" aria-hidden="true" />
        </div>
      </div>

      <div className="reel">
        <div className="reel__bar">
          <span className="reel__count">
            {String(reel.index + 1).padStart(2, '0')} / {String(ROLES.length).padStart(2, '0')} roles
          </span>
          <div className="reel__nav">
            <button
              type="button"
              className="reel__btn"
              onClick={() => handleStep(-1)}
              aria-label="Previous role"
            >
              &larr;
            </button>
            <button
              type="button"
              className="reel__btn"
              onClick={() => handleStep(1)}
              aria-label="Next role"
            >
              &rarr;
            </button>
          </div>
        </div>

        <div ref={trackRef} className="cards" role="list">
          {ROLES.map((r, idx) => {
            const isSelected = idx === reel.index || r.id === activeRole.id;
            return (
              <button
                key={r.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                role="listitem"
                className={`card ${isSelected ? 'is-selected' : ''}`}
                onClick={(e) => handleCardClick(idx, e)}
              >
                <div className="card__avatar">
                  <BuddyAvatar role={r} active={isSelected} size={152} />
                </div>
                <div className="card__meta">
                  <h3>{r.word}</h3>
                  <p>{r.does}</p>
                  <div className="card__skills">
                    {r.skills.slice(0, 2).map((sk) => (
                      <span key={sk} className="card__chip">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
