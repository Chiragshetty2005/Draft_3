import React, { useState } from 'react';
import { FAQS } from '../data/yuvexa';
import { useYuvexa } from '../engine/context';
import { sound } from '../engine/chimes';

export const QuestionsSection: React.FC = () => {
  const { cheerCore } = useYuvexa();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggle = (idx: number) => {
    sound.wake();
    const opening = openIdx !== idx;
    setOpenIdx(opening ? idx : null);
    if (opening) {
      sound.poke(1.1);
      cheerCore();
    }
  };

  return (
    <section id="questions" data-stop="questions" className="questions">
      <div className="wall questions__wall" aria-hidden="true">
        Answers
      </div>

      <div className="questions__grid">
        <div className="questions__side">
          <span className="eyebrow">How Yuvexa Works</span>
          <h2>Straight answers for employers, campuses, and talent.</h2>
          <p>
            Everything about our company-first training model, college integration, and
            role-specific evaluations.
          </p>
          <div
            className="questions__anchor"
            data-anchor="questions"
            aria-hidden="true"
          />
        </div>

        <div className="faq-list">
          {FAQS.map(([q, a], idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={q}
                className={`faq-item ${isOpen ? 'is-open' : ''}`}
              >
                <button
                  type="button"
                  className="faq-item__q"
                  aria-expanded={isOpen}
                  onClick={() => toggle(idx)}
                >
                  <span>{q}</span>
                  <span className="faq-item__plus" aria-hidden="true">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && <div className="faq-item__a">{a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
