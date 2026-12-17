import React from 'react';
import { VALIDATION_PROMPTS, VOWS } from '../data/yuvexa';
import { useYuvexa } from '../engine/context';

export const ValidationSection: React.FC = () => {
  const { validationIdx, validationState, cycleValidation, decideValidation } =
    useYuvexa();
  const prompt = VALIDATION_PROMPTS[validationIdx] ?? VALIDATION_PROMPTS[0];

  const reactionCopy =
    validationState === 'approved'
      ? `${prompt.yes[0]} — ${prompt.yes[1]}`
      : validationState === 'rejected'
      ? `${prompt.no[0]} — ${prompt.no[1]}`
      : 'Waiting on your hiring panel verification';

  return (
    <section id="boss" data-stop="boss" className="boss">
      <div className="wall boss__wall" aria-hidden="true">
        Verified
      </div>

      <div className="boss__inner">
        <div className="boss__top">
          <div className="boss__copy">
            <span className="eyebrow">Hands-On Proof Before Interviews</span>
            <h2>Zero unverified resumes. Every shortlist is lab-checked.</h2>
            <p>
              Companies review scored practical assignments and realistic simulations before a
              single interview slot is scheduled.
            </p>
          </div>

          <div className="boss__interactive">
            <div className="boss__stage">
              <div className="boss__anchor" data-anchor="boss" aria-hidden="true" />
            </div>

            <div className="boss__card" role="region" aria-label="Candidate validation check">
              <div className="boss__card-top">
                <span className="boss__tag">
                  Case {validationIdx + 1} / {VALIDATION_PROMPTS.length}
                </span>
                <button
                  type="button"
                  className="boss__next"
                  onClick={() => cycleValidation()}
                >
                  Next benchmark &rarr;
                </button>
              </div>

              <h3 className="boss__ask">{prompt.ask}</h3>

              <div className={`boss__verdict is-${validationState}`}>
                {reactionCopy}
              </div>

              <div className="boss__actions">
                <button
                  type="button"
                  className="boss__btn boss__btn--yes"
                  onClick={() => decideValidation('approved')}
                >
                  Approve Shortlist
                </button>
                <button
                  type="button"
                  className="boss__btn boss__btn--no"
                  onClick={() => decideValidation('rejected')}
                >
                  Send Back to Lab
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="vows">
          {VOWS.map(([title, desc]) => (
            <div key={title} className="vow">
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
