import React, { useState } from 'react';
import { useYuvexa } from '../engine/context';
import { sound } from '../engine/chimes';

type AudienceTab = 'company' | 'college' | 'student';

const TAB_COPY: Record<
  AudienceTab,
  {
    label: string;
    heading: string;
    placeholder: string;
    cta: string;
    perk: string;
  }
> = {
  company: {
    label: 'For Companies',
    heading: 'Share your next hiring requirement and role count.',
    placeholder: 'e.g. Need 15 Junior SOC Analysts skilled in Splunk & phishing triage...',
    cta: 'Request Talent Pipeline',
    perk: 'Receive pre-trained, lab-evaluated shortlists aligned to your exact stack.',
  },
  college: {
    label: 'For Colleges',
    heading: 'Connect your final-year batches to live industry demand.',
    placeholder: 'e.g. 120 final-year B.Tech students open for Cloud & Cyber sprints...',
    cta: 'Partner Your Campus',
    perk: 'Stronger placement outcomes via employer-backed 6–8 week specialized cohorts.',
  },
  student: {
    label: 'For Students',
    heading: 'Train toward confirmed job specifications, not random courses.',
    placeholder: 'e.g. Final-year CS student targeting CloudOps or Backend roles...',
    cta: 'Join a Job Cohort',
    perk: 'Mentor guidance, practical simulations, and direct interviews with partner firms.',
  },
};

export const GetSection: React.FC = () => {
  const { cheerCore } = useYuvexa();
  const [tab, setTab] = useState<AudienceTab>('company');
  const [brief, setBrief] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const info = TAB_COPY[tab];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sound.wake();
    if (!email.trim() && !brief.trim()) return;
    sound.done();
    cheerCore();
    setSubmitted(true);
  };

  return (
    <section id="get" data-stop="get" className="get">
      <div className="wall get__wall" aria-hidden="true">
        Start Now
      </div>

      <div className="get__inner">
        <div className="get__companion">
          <div className="get__anchor" data-anchor="get" aria-hidden="true" />
        </div>

        <div className="get__card">
          <div className="get__tabs" role="tablist" aria-label="Partner category">
            {(['company', 'college', 'student'] as AudienceTab[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={`get__tab ${tab === key ? 'is-active' : ''}`}
                onClick={() => {
                  setTab(key);
                  setSubmitted(false);
                  sound.poke(1.1);
                }}
              >
                {TAB_COPY[key].label}
              </button>
            ))}
          </div>

          <h2>{info.heading}</h2>
          <p className="get__perk">{info.perk}</p>

          {submitted ? (
            <div className="get__confirmed">
              <strong>Cohort brief logged!</strong>
              <p>
                Our placement &amp; curriculum team has noted your{' '}
                {info.label.toLowerCase()} details and will reach out to align on your
                exact timeline.
              </p>
              <button
                type="button"
                className="get__reset"
                onClick={() => {
                  setSubmitted(false);
                  setBrief('');
                  setEmail('');
                }}
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <form className="get__form" onSubmit={handleSubmit}>
              <input
                type="text"
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder={info.placeholder}
                aria-label="Role or batch details"
              />
              <div className="get__row">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Work or college email"
                  aria-label="Email address"
                />
                <button type="submit" className="get__submit">
                  {info.cta}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
