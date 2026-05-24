import React, { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useStopwatchStore } from '../store/useStopwatchStore';
import { useTimerStore } from '../store/useTimerStore';
import { usePomodoroStore } from '../store/usePomodoroStore';
import { useIntervalStore } from '../store/useIntervalStore';
import { Maximize2, Minimize2 } from 'lucide-react';
import gsap from 'gsap';
import { formatTime } from '../utils/formatTime';
import { cn } from '../utils/cn';

export default function FocusModeOverlay() {
  const { activeMode, setFocusMode } = useAppStore();
  const overlayRef = useRef<HTMLDivElement>(null);
  const [controlsVisible, setControlsVisible] = useState(true);
  const timeoutRef = useRef<NodeJS.Timeout>();

  // Fullscreen API
  useEffect(() => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch (e) {}
    
    return () => {
      try {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      } catch (e) {}
    };
  }, []);

  // GSAP Entrance
  useEffect(() => {
    if (overlayRef.current) {
      gsap.fromTo(overlayRef.current, 
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 0.8, ease: 'power3.out' }
      );
    }
  }, []);

  // Mouse idle hide controls
  useEffect(() => {
    const handleMouseMove = () => {
      setControlsVisible(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setControlsVisible(false);
      }, 3000);
    };

    window.addEventListener('mousemove', handleMouseMove);
    handleMouseMove();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleExit = () => {
    if (overlayRef.current) {
      gsap.to(overlayRef.current, {
        opacity: 0, scale: 1.05, duration: 0.6, ease: 'power3.inOut',
        onComplete: () => setFocusMode(false)
      });
    } else {
      setFocusMode(false);
    }
  };

  const getBgClass = () => {
    if (activeMode === 'pomodoro') {
      const p = usePomodoroStore.getState().phase;
      if (p === 'focus') return 'bg-[#1e1b4b]'; // indigo-950
      if (p === 'shortBreak') return 'bg-[#022c22]'; // emerald-950
      if (p === 'longBreak') return 'bg-[#172554]'; // blue-950
    }
    if (activeMode === 'interval') {
      const p = useIntervalStore.getState().phase;
      if (p === 'work') return 'bg-[#1e1b4b]';
      if (p === 'rest') return 'bg-[#022c22]';
      if (p === 'prepare') return 'bg-[#451a03]'; // amber-950
    }
    return 'bg-[#070708]';
  };

  return (
    <div 
      ref={overlayRef}
      className={cn(
        "fixed inset-0 z-50 flex flex-col items-center justify-center transition-colors duration-1000",
        getBgClass()
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/50 pointer-events-none" />
      
      <button 
        onClick={handleExit}
        className={cn(
          "absolute top-8 right-8 text-neutral-500 hover:text-white transition-opacity duration-500 z-10",
          controlsVisible ? "opacity-100" : "opacity-0"
        )}
      >
        <Minimize2 size={32} />
      </button>

      <div className={cn("transition-opacity duration-1000", controlsVisible ? 'opacity-100' : 'opacity-30')}>
        <FocusDisplay mode={activeMode} />
      </div>
      
      <div className={cn(
        "absolute bottom-12 text-neutral-600 text-sm tracking-widest font-mono uppercase transition-opacity duration-500",
        controlsVisible ? "opacity-100" : "opacity-0"
      )}>
        Press Space to toggle • Esc to exit
      </div>
    </div>
  );
}

function FocusDisplay({ mode }: { mode: string }) {
  const [displayTime, setDisplayTime] = useState(0);
  const reqRef = useRef<number>(0);
  
  const stopwatch = useStopwatchStore();
  const timer = useTimerStore();
  const pomodoro = usePomodoroStore();
  const interval = useIntervalStore();

  useEffect(() => {
    const loop = () => {
      const now = Date.now();
      if (mode === 'stopwatch') setDisplayTime(stopwatch.tick(now));
      else if (mode === 'timer') setDisplayTime(timer.tick(now));
      else if (mode === 'pomodoro') setDisplayTime(pomodoro.tick(now));
      else if (mode === 'interval') setDisplayTime(interval.tick(now));
      
      reqRef.current = requestAnimationFrame(loop);
    };
    reqRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(reqRef.current);
  }, [mode, stopwatch, timer, pomodoro, interval]);

  const showMs = mode === 'stopwatch';
  const timeStr = formatTime(displayTime, showMs);
  const parts = timeStr.split('.');
  const mainTime = parts[0];
  const msPart = parts[1];

  return (
    <div className="font-mono tracking-tighter tabular-nums text-center drop-shadow-2xl">
      <div className="text-[15vw] md:text-[12vw] font-medium leading-none text-white inline-block">
        {mainTime}
      </div>
      {showMs && msPart !== undefined && (
        <div className="text-[8vw] md:text-[6vw] font-medium leading-none text-neutral-600 inline-block ml-4">
          .{msPart}
        </div>
      )}
    </div>
  );
}

