import React, { useState } from 'react';
import { PIPELINE_SEVEN, TEAM_PODS, TEAM_STAGES } from '../data/yuvexa';
import { useYuvexa } from '../engine/context';
import { sound } from '../engine/chimes';

export const PipelineSplitSection: React.FC = () => {
  const { activePodIdx, cheerPod } = useYuvexa();
  const [manualStep, setManualStep] = useState<number | null>(null);

  const stageMeta = TEAM_STAGES[activePodIdx] ?? TEAM_STAGES[0];
  const scrollDrivenStep = Math.min(PIPELINE_SEVEN.length - 1, activePodIdx * 2);
  const currentStep = manualStep ?? scrollDrivenStep;
  const activeMilestone = PIPELINE_SEVEN[currentStep] ?? PIPELINE_SEVEN[0];
  const relayPct = (activePodIdx / Math.max(1, TEAM_PODS.length - 1)) * 100;

  return (
    <section id="team" data-stop="team" className="team">
      <div className="team__sticky">
        <div className="wall team__wall" aria-hidden="true">
          Pipeline
        </div>

        <div className="team__head">
          <span className="eyebrow">Yuvexa Talent Pipeline Program</span>
          <h2>One hiring mandate. Four synchronized squads.</h2>
          <div className="team__stage-readout">
            <span className="team__stage-badge">{stageMeta[0]}</span>
            <span className="team__stage-desc">{stageMeta[1]}</span>
          </div>
        </div>

        <div className="team__relay">
          <div className="relay-rail" aria-hidden="true">
            <div className="relay-rail__fill" style={{ width: `${relayPct}%` }} />
          </div>

          <div className="team__pods">
            {TEAM_PODS.map((pod, idx) => {
              const isActive = idx === activePodIdx;
              const isDone = idx < activePodIdx;
              return (
                <button
                  key={pod.id}
                  type="button"
                  className={`team__pod ${isActive ? 'is-active' : ''} ${
                    isDone ? 'is-done' : ''
                  }`}
                  onClick={() => {
                    sound.wake();
                    setManualStep(null);
                    cheerPod(idx);
                  }}
                >
                  <div
                    className="pod__plinth"
                    data-pod={pod.id}
                    aria-hidden="true"
                  />
                  <div className="pod__pill">
                    <span className="pod__num">{pod.num}</span>
                    <div className="pod__text">
                      <h3>{pod.title}</h3>
                      <p>{pod.doing}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="team__seven" aria-label="Seven-stage SOC analyst example pipeline">
          <div className="team__seven-bar">
            <span className="seven-bar__case">
              Live Example · <strong>15 Junior SOC Analysts</strong>
            </span>
            <span className="seven-bar__detail">
              <strong>
                {activeMilestone[0]} {activeMilestone[1]}:
              </strong>{' '}
              {activeMilestone[2]}
            </span>
          </div>

          <ol className="seven-track">
            {PIPELINE_SEVEN.map(([num, title, desc], i) => {
              const isCurrent = i === currentStep;
              const isLit = i <= currentStep;
              return (
                <li
                  key={num}
                  className={`seven-step ${isLit ? 'is-lit' : ''} ${
                    isCurrent ? 'is-current' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="seven-step__btn"
                    title={desc}
                    onClick={() => {
                      sound.wake();
                      sound.poke(1.0 + i * 0.05);
                      setManualStep(i);
                      cheerPod(Math.min(3, Math.floor(i / 2)));
                    }}
                  >
                    <span className="seven-step__num">{num}</span>
                    <span className="seven-step__name">{title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
};
