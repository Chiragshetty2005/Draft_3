import React from 'react';
import { YuvexaProvider, useYuvexa } from './engine/context';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { WhoSection } from './components/WhoSection';
import { DayStorySection } from './components/DayStorySection';
import { PipelineSplitSection } from './components/PipelineSplitSection';
import { ValidationSection } from './components/ValidationSection';
import { QuestionsSection } from './components/QuestionsSection';
import { GetSection } from './components/GetSection';
import { Footer } from './components/Footer';

const StageCanvasLayer: React.FC = () => {
  const { stageRef } = useYuvexa();
  return <canvas ref={stageRef} className="stage-canvas" aria-hidden="true" />;
};

export function App() {
  return (
    <YuvexaProvider>
      <div className="app-shell">
        <StageCanvasLayer />
        <Navbar />
        <main className="page-flow">
          <HeroSection />
          <WhoSection />
          <DayStorySection />
          <PipelineSplitSection />
          <ValidationSection />
          <QuestionsSection />
          <GetSection />
        </main>
        <Footer />
      </div>
    </YuvexaProvider>
  );
}

export default App;
