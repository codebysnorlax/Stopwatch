import React, { useEffect, useRef, useState } from 'react';
import { useIntervalStore } from '../../store/useIntervalStore';
import TimeDisplay from '../TimeDisplay';
import { Play, Pause, Square, SkipForward, Settings } from 'lucide-react';
import { cn } from '../../utils/cn';
import { soundManager } from '../../utils/sounds';

export default function IntervalView() {
  const { 
    status, phase, currentCycle, totalCycles,
    workDuration, restDuration, prepareDuration,
    start, pause, reset, skipPhase, tick 
  } = useIntervalStore();
  
  const [isEditing, setIsEditing] = useState(false);
  const [displayTime, setDisplayTime] = useState(() => tick(Date.now()));
  const [editWork, setEditWork] = useState(workDuration / 1000);
  const [editRest, setEditRest] = useState(restDuration / 1000);
  const [editCycles, setEditCycles] = useState(totalCycles);

  const handleSaveSettings = () => {
    useIntervalStore.getState().setSettings(editWork * 1000, editRest * 1000, editCycles);
    setIsEditing(false);
  };

  useEffect(() => {
    setEditWork(workDuration / 1000);
    setEditRest(restDuration / 1000);
    setEditCycles(totalCycles);
  }, [workDuration, restDuration, totalCycles]);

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

  useEffect(() => {
    if (phase !== lastPhaseRef.current && status === 'running') {
      soundManager.playComplete();
      lastPhaseRef.current = phase;
    }
  }, [phase, status]);

  const targetDuration = phase === 'work' ? workDuration : phase === 'rest' ? restDuration : prepareDuration;
  const progress = Math.max(0, Math.min(1, 1 - (displayTime / Math.max(1, targetDuration))));
  const radius = 190;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = Math.max(0, circumference - (progress * circumference));

  const phaseColors = {
    work: '#ef4444', // red-500
    rest: '#10b981', // emerald-500
    prepare: '#6366f1', // indigo-500
  };

  const currentColor = phaseColors[phase];

  return (
    <div className="w-full px-4 sm:px-8 flex flex-col md:flex-row landscape:flex-row items-center justify-center gap-8 md:gap-12 lg:gap-20">
      <div className="flex flex-col items-center justify-center shrink-0 w-full max-w-[280px] sm:max-w-[340px] lg:max-w-[420px]">
      
      <div className="mb-6 lg:mb-12 flex flex-col items-center gap-1">
        <div className="tracking-[0.2em] text-[10px] uppercase font-bold text-white/40">Cycle</div>
        <div className="font-mono text-2xl font-medium text-white">{currentCycle.toString().padStart(2, '0')} <span className="text-white/20">/</span> {totalCycles.toString().padStart(2, '0')}</div>
      </div>

      <div className="relative w-full aspect-square flex flex-col items-center justify-center group shrink-0">
        {isEditing ? (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0a0a0b]/80 backdrop-blur-xl rounded-full border border-white/10 p-8 shadow-2xl">
            <h3 className="text-white/50 text-sm tracking-widest font-medium uppercase mb-6">Settings</h3>
            
            <div className="w-full space-y-4 max-w-[200px]">
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/70">Work (sec)</span>
                <input type="number" min="1" max="600" value={editWork} onChange={e => setEditWork(Number(e.target.value))} className="w-16 bg-white/5 border border-white/10 rounded px-2 py-1 text-white text-right outline-none focus:border-red-500" />
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/70">Rest (sec)</span>
                <input type="number" min="1" max="600" value={editRest} onChange={e => setEditRest(Number(e.target.value))} className="w-16 bg-white/5 border border-white/10 rounded px-2 py-1 text-white text-right outline-none focus:border-emerald-500" />
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/70">Cycles</span>
                <input type="number" min="1" max="100" value={editCycles} onChange={e => setEditCycles(Number(e.target.value))} className="w-16 bg-white/5 border border-white/10 rounded px-2 py-1 text-white text-right outline-none focus:border-indigo-500" />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={() => setIsEditing(false)} className="px-4 py-2 rounded-lg text-sm text-white/50 hover:text-white transition-colors">Cancel</button>
              <button onClick={handleSaveSettings} className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-sm font-medium transition-colors">Save</button>
            </div>
          </div>
        ) : (
          <>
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

            <div className="absolute top-1/4 sm:top-1/4 -mt-4 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold tracking-[0.2em] uppercase z-10" style={{ color: currentColor }}>
              {phase === 'work' ? 'Work' : phase === 'rest' ? 'Rest' : 'Prepare'}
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
