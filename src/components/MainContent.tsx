import React, { useRef, useEffect, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import StopwatchView from './views/StopwatchView';
import TimerView from './views/TimerView';
import PomodoroView from './views/PomodoroView';
import IntervalView from './views/IntervalView';
import MobileNav from './MobileNav';
import gsap from 'gsap';

export default function MainContent() {
  const activeMode = useAppStore(state => state.activeMode);
  const containerRef = useRef<HTMLDivElement>(null);
  const [displayMode, setDisplayMode] = useState(activeMode);

  useEffect(() => {
    if (activeMode !== displayMode) {
      const modeOrder = ['stopwatch', 'timer', 'pomodoro', 'interval'];
      const currentIndex = modeOrder.indexOf(displayMode);
      const nextIndex = modeOrder.indexOf(activeMode);
      const direction = nextIndex > currentIndex ? 1 : -1;

      if (containerRef.current) {
        gsap.to(containerRef.current, {
          opacity: 0,
          x: -50 * direction,
          filter: "blur(4px)",
          duration: 0.2,
          ease: 'power2.in',
          onComplete: () => {
            setDisplayMode(activeMode);
            gsap.fromTo(containerRef.current, 
              { opacity: 0, x: 50 * direction, filter: "blur(4px)" }, 
              { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.4, ease: 'power3.out', clearProps: 'all' }
            );
          }
        });
      } else {
        setDisplayMode(activeMode);
      }
    }
  }, [activeMode, displayMode]);

  return (
    <main className="flex-1 relative overflow-y-auto overflow-x-hidden flex flex-col min-h-0">
      {/* Subtle background glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[100px] mix-blend-screen transition-all duration-1000" />
      </div>

      <div className="flex-1 flex w-full min-h-0 z-10 overflow-y-auto custom-scrollbar">
        <div ref={containerRef} className="w-full max-w-[1200px] mx-auto px-4 sm:px-8 md:px-12 flex flex-col items-center min-h-full pb-24 md:pb-8 pt-8 md:pt-12 shrink-0 transition-all duration-300">
          <div className="my-auto w-full">
            {displayMode === 'stopwatch' && <StopwatchView />}
            {displayMode === 'timer' && <TimerView />}
            {displayMode === 'pomodoro' && <PomodoroView />}
            {displayMode === 'interval' && <IntervalView />}
          </div>
        </div>
      </div>

      <MobileNav />
    </main>
  );
}
