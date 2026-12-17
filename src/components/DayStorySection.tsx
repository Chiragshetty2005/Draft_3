import React from 'react';
import { DAY_STORIES } from '../data/yuvexa';

export const DayStorySection: React.FC = () => {
  return (
    <div className="stories">
      {DAY_STORIES.map((story, idx) => {
        const flip = idx % 2 === 1;
        return (
          <section
            key={story.stop}
            id={story.stop}
            data-stop={story.stop}
            className={`day ${flip ? 'day--flip' : ''}`}
          >
            <div className="wall day__wall" aria-hidden="true">
              {story.wallWord}
            </div>

            <div className="day__grid">
              <div className="day__stage">
                <div
                  className="day__anchor"
                  data-anchor={story.stop}
                  aria-hidden="true"
                />
              </div>

              <div className="day__copy">
                <span className="eyebrow">{story.tag}</span>
                <div className="day__ask">{story.ask}</div>
                <h2>{story.heading}</h2>
                <p className="day__body">{story.body}</p>
                <div className="day__result">
                  <span className="day__result-dot" aria-hidden="true" />
                  {story.result}
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
};
