import React from 'react';
import { useYuvexa } from '../engine/context';

export const Footer: React.FC = () => {
  const { scrollToStop } = useYuvexa();

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <img
            src="./yuvexa-logo.png"
            alt=""
            width={26}
            height={26}
            className="footer__logo"
          />
          <strong>Yuvexa</strong>
          <span>Bridging Talent. Building Careers.</span>
        </div>

        <div className="footer__links">
          <button type="button" onClick={() => scrollToStop('be')}>
            Home
          </button>
          <button type="button" onClick={() => scrollToStop('who')}>
            Roles
          </button>
          <button type="button" onClick={() => scrollToStop('team')}>
            Pipeline
          </button>
          <button type="button" onClick={() => scrollToStop('boss')}>
            Shortlist
          </button>
          <button type="button" onClick={() => scrollToStop('questions')}>
            FAQ
          </button>
        </div>

        <p className="footer__copy">
          Industry-Driven Talent &amp; Hiring Solutions
        </p>
      </div>
    </footer>
  );
};
