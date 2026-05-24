import React, { useEffect, useRef, useState } from 'react';
import { usePomodoroStore } from '../../store/usePomodoroStore';
import TimeDisplay from '../TimeDisplay';
import { Play, Pause, Square, SkipForward, Settings } from 'lucide-react';
import { cn } from '../../utils/cn';
import { soundManager } from '../../utils/sounds';

export default function PomodoroView() {
  const { 
    status, phase, sessionCount, sessionsBeforeLongBreak,
    focusDuration, shortBreakDuration, longBreakDuration,
    start, pause, reset, skipPhase, tick 
  } = usePomodoroStore();
  
  const [isEditing, setIsEditing] = useState(false);
  const [displayTime, setDisplayTime] = useState(() => tick(Date.now()));
  const [editFocus, setEditFocus] = useState(focusDuration / 60000);
  const [editShort, setEditShort] = useState(shortBreakDuration / 60000);
  const [editLong, setEditLong] = useState(longBreakDuration / 60000);

  const handleSaveSettings = () => {
    usePomodoroStore.getState().setDurations(editFocus * 60000, editShort * 60000, editLong * 60000);
    setIsEditing(false);
  };

  useEffect(() => {
    setEditFocus(focusDuration / 60000);
    setEditShort(shortBreakDuration / 60000);
    setEditLong(longBreakDuration / 60000);
  }, [focusDuration, shortBreakDuration, longBreakDuration]);
  const reqRef = useRef<number>(0);
  const lastPhaseRef = useRef(phase);

  useEffect(() => {
    const loop = () => {
      const remaining = tick(Date.now());
      setDisplayTime(remaining);
      reqRef.current = requestAnimationFrame(loop);
    };
    if (status === 'running') {
      reqRef.current = requestAnimationFrame(loop);
    } else {
      setDisplayTime(tick(Date.now()));
    }
    return () => cancelAnimationFrame(reqRef.current);
  }, [status, tick]);

  useEffect(() => {
    if (phase !== lastPhaseRef.current) {
      soundManager.playComplete();
      lastPhaseRef.current = phase;
    }
  }, [phase]);

  // Keyboard
  useEffect(() => {
    const handleSpace = () => {
      if (status === 'running') { pause(); soundManager.playPause(); }
      else { start(); soundManager.playStart(); }
    };
    const handleR = () => { reset(); soundManager.playReset(); };
    const handleL = () => { skipPhase(); soundManager.playLap(); };

    window.addEventListener('timer-action-space', handleSpace);
    window.addEventListener('timer-action-r', handleR);
    window.addEventListener('timer-action-l', handleL);
    return () => {
      window.removeEventListener('timer-action-space', handleSpace);
      window.removeEventListener('timer-action-r', handleR);
      window.removeEventListener('timer-action-l', handleL);
    };
  }, [status, start, pause, reset, skipPhase]);

  const targetDuration = phase === 'focus' ? focusDuration : phase === 'shortBreak' ? shortBreakDuration : longBreakDuration;
  const progress = Math.max(0, Math.min(1, 1 - (displayTime / Math.max(1, targetDuration))));
  const radius = 190;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = Math.max(0, circumference - (progress * circumference));

  const phaseColors = {
    focus: '#6366f1', // indigo-500
    shortBreak: '#10b981', // emerald-500
    longBreak: '#3b82f6', // blue-500
  };

  const currentColor = phaseColors[phase];

  return (
    <div className="w-full px-4 sm:px-8 flex flex-col md:flex-row landscape:flex-row items-center justify-center gap-8 md:gap-12 lg:gap-20">
      <div className="flex flex-col items-center justify-center shrink-0 w-full max-w-[280px] sm:max-w-[340px] lg:max-w-[420px]">
      {/* Session Indicators */}
      <div className="mb-6 lg:mb-12 flex items-center justify-center gap-3">
        {Array.from({ length: sessionsBeforeLongBreak }).map((_, i) => (
          <div 
            key={i} 
            className={cn(
              "w-2 h-2 rounded-full transition-all duration-500",
              i < (sessionCount % sessionsBeforeLongBreak) 
                ? "bg-white scale-125 shadow-[0_0_8px_rgba(255,255,255,0.8)]" 
                : "bg-white/10"
            )}
          />
        ))}
      </div>

      <div className="relative w-full aspect-square flex flex-col items-center justify-center group shrink-0">
        {isEditing ? (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0a0a0b]/80 backdrop-blur-xl rounded-full border border-white/10 p-8 shadow-2xl">
            <h3 className="text-white/50 text-sm tracking-widest font-medium uppercase mb-6">Settings</h3>
            
            <div className="w-full space-y-4 max-w-[200px]">
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/70">Focus</span>
                <input type="number" min="1" max="120" value={editFocus} onChange={e => setEditFocus(Number(e.target.value))} className="w-16 bg-white/5 border border-white/10 rounded px-2 py-1 text-white text-right outline-none focus:border-indigo-500" />
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/70">Short Break</span>
                <input type="number" min="1" max="60" value={editShort} onChange={e => setEditShort(Number(e.target.value))} className="w-16 bg-white/5 border border-white/10 rounded px-2 py-1 text-white text-right outline-none focus:border-emerald-500" />
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/70">Long Break</span>
                <input type="number" min="1" max="60" value={editLong} onChange={e => setEditLong(Number(e.target.value))} className="w-16 bg-white/5 border border-white/10 rounded px-2 py-1 text-white text-right outline-none focus:border-blue-500" />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={() => setIsEditing(false)} className="px-4 py-2 rounded-lg text-sm text-white/50 hover:text-white transition-colors">Cancel</button>
              <button onClick={handleSaveSettings} className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-sm font-medium transition-colors">Save</button>
            </div>
          </div>
        ) : (
          <>
            {/* SVG Ring */}
            <svg className="absolute w-full h-full -rotate-90 pointer-events-none overflow-visible" viewBox="0 0 400 400">
              <circle cx="200" cy="200" r={radius} fill="none" stroke="currentColor" strokeWidth="6" className="text-white/5" />
              <circle
                cx="200" cy="200" r={radius} fill="none" stroke={currentColor} strokeWidth="6" strokeLinecap="round"
                style={{
                  strokeDasharray: circumference,
                  strokeDashoffset: dashoffset,
                  filter: `drop-shadow(0 0 12px ${currentColor}99)`,
                  transition: status === 'running' ? 'none' : 'stroke-dashoffset 0.3s ease-out',
                }}
              />
            </svg>

            {/* Phase Badge */}
            <div className="absolute top-1/4 sm:top-1/4 -mt-4 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold tracking-[0.2em] uppercase z-10" style={{ color: currentColor }}>
              {phase === 'focus' ? 'Focus Session' : phase === 'shortBreak' ? 'Short Break' : 'Long Break'}
            </div>

            <TimeDisplay timeMs={displayTime} showMs={false} className="z-10 mt-6" />
          </>
        )}
      </div>
      </div>

      <div className="flex flex-col items-center gap-6 lg:gap-8 min-w-[200px]">
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            onClick={() => { reset(); soundManager.playReset(); }}
            disabled={status === 'stopped' && displayTime === targetDuration}
            className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center rounded-full border border-white/10 text-white/50 hover:text-white hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Square size={20} className={cn(status !== 'stopped' && 'fill-current')} />
          </button>

          <button
            onClick={() => {
              if (status === 'running') { pause(); soundManager.playPause(); }
              else { start(); soundManager.playStart(); }
            }}
            className={cn(
              "w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center rounded-full transition-transform hover:scale-105",
              status === 'running' 
                ? "bg-white text-black"
                : "bg-white text-black"
            )}
            style={{ boxShadow: status === 'running' ? undefined : `0 0 40px ${currentColor}60` }}
          >
            {status === 'running' ? <Pause size={32} className="fill-current" /> : <Play size={32} className="fill-current ml-1" />}
          </button>

          <button
            onClick={() => { skipPhase(); soundManager.playLap(); }}
            className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center rounded-full border border-white/10 text-white/50 hover:text-white hover:bg-white/5 transition-all"
          >
            <SkipForward size={20} className="fill-current" />
          </button>
        </div>

        {status === 'stopped' && !isEditing && (
          <button 
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 text-sm text-white/30 hover:text-white/70 transition-colors px-4 py-2"
          >
            <Settings size={14} />
            Configure
          </button>
        )}
      </div>

    </div>
  );
}
