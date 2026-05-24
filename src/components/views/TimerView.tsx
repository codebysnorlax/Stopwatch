import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useTimerStore } from '../../store/useTimerStore';
import TimeDisplay from '../TimeDisplay';
import { Play, Pause, Square, Settings, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';
import { soundManager } from '../../utils/sounds';

export default function TimerView() {
  const { status, targetDuration, setDuration, start, pause, reset, tick } = useTimerStore();
  const [displayTime, setDisplayTime] = useState(() => tick(Date.now()));
  
  const [isEditing, setIsEditing] = useState(false);
  const [isRinging, setIsRinging] = useState(false);
  const [editH, setEditH] = useState(0);
  const [editM, setEditM] = useState(0);
  const [editS, setEditS] = useState(0);

  useEffect(() => {
    setEditH(Math.floor(targetDuration / 3600000));
    setEditM(Math.floor((targetDuration % 3600000) / 60000));
    setEditS(Math.floor((targetDuration % 60000) / 1000));
  }, [targetDuration]);

  const handleSaveSettings = () => {
    setDuration((editH * 3600 + editM * 60 + editS) * 1000);
    setIsEditing(false);
  };
  const reqRef = useRef<number>(0);
  const lastCompletedRef = useRef<boolean>(false);

  useEffect(() => {
    const loop = () => {
      const remaining = tick(Date.now());
      setDisplayTime(remaining);
      
      if (remaining === 0 && status === 'running') {
        if (!lastCompletedRef.current) {
          soundManager.startAlarm();
          setIsRinging(true);
          lastCompletedRef.current = true;
        }
      } else if (remaining > 0) {
        lastCompletedRef.current = false;
      }
      
      reqRef.current = requestAnimationFrame(loop);
    };
    
    if (status === 'running') {
      reqRef.current = requestAnimationFrame(loop);
    } else if (status === 'paused') {
      setDisplayTime(tick(Date.now()));
    } else {
      setDisplayTime(targetDuration);
    }
    return () => cancelAnimationFrame(reqRef.current);
  }, [status, tick, targetDuration]);

  useEffect(() => {
    return () => {
      soundManager.stopAlarm();
    };
  }, []);

  const stopAlarmAndReset = () => {
    soundManager.stopAlarm();
    setIsRinging(false);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleSpace = () => {
      stopAlarmAndReset();
      if (tick(Date.now()) === 0 && status === 'stopped') {
        if (targetDuration > 0) {
          reset();
          start();
          soundManager.playStart();
        }
        return;
      }
      if (status === 'running') { pause(); soundManager.playPause(); }
      else { start(); soundManager.playStart(); }
    };
    const handleR = () => { stopAlarmAndReset(); reset(); soundManager.playReset(); };

    window.addEventListener('timer-action-space', handleSpace);
    window.addEventListener('timer-action-r', handleR);
    return () => {
      window.removeEventListener('timer-action-space', handleSpace);
      window.removeEventListener('timer-action-r', handleR);
    };
  }, [status, start, pause, reset]);

  // Calculate Progress
  const progress = Math.max(0, Math.min(1, 1 - (displayTime / Math.max(1, targetDuration))));
  const radius = 190;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = Math.max(0, circumference - (progress * circumference));

  const h = Math.floor(targetDuration / 3600000);
  const m = Math.floor((targetDuration % 3600000) / 60000);
  const s = Math.floor((targetDuration % 60000) / 1000);

  const modifyDuration = (type: 'h' | 'm' | 's', change: number) => {
    if (status !== 'stopped') return;
    let newH = h;
    let newM = m;
    let newS = s;
    if (type === 'h') newH = Math.max(0, h + change);
    if (type === 'm') {
      newM += change;
      if (newM >= 60) { newH++; newM = 0; }
      if (newM < 0) { if (newH > 0) { newH--; newM = 59; } else { newM = 0; } }
    }
    if (type === 's') {
      newS += change;
      if (newS >= 60) { newM++; newS = 0; if (newM >= 60) { newH++; newM = 0; } }
      if (newS < 0) { if (newM > 0) { newM--; newS = 59; } else { newS = 0; } }
    }
    setDuration((newH * 3600 + newM * 60 + newS) * 1000);
  };

  return (
    <div className="w-full px-4 sm:px-8 flex flex-col md:flex-row landscape:flex-row items-center justify-center gap-8 md:gap-12 lg:gap-20">
      <div className="relative flex items-center justify-center shrink-0 w-full max-w-[280px] sm:max-w-[340px] lg:max-w-[420px] aspect-square">
        {isEditing ? (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0a0a0b]/80 backdrop-blur-xl rounded-full border border-white/10 p-8 shadow-2xl">
            <h3 className="text-white/50 text-sm tracking-widest font-medium uppercase mb-6">Timer Setup</h3>
            
            <div className="w-full space-y-4 max-w-[200px]">
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/70">Hours</span>
                <input type="number" min="0" max="99" value={editH} onChange={e => setEditH(Number(e.target.value))} className="w-16 bg-white/5 border border-white/10 rounded px-2 py-1 text-white text-right outline-none focus:border-indigo-500" />
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/70">Minutes</span>
                <input type="number" min="0" max="59" value={editM} onChange={e => setEditM(Number(e.target.value))} className="w-16 bg-white/5 border border-white/10 rounded px-2 py-1 text-white text-right outline-none focus:border-indigo-500" />
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/70">Seconds</span>
                <input type="number" min="0" max="59" value={editS} onChange={e => setEditS(Number(e.target.value))} className="w-16 bg-white/5 border border-white/10 rounded px-2 py-1 text-white text-right outline-none focus:border-indigo-500" />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={() => setIsEditing(false)} className="px-4 py-2 rounded-lg text-sm text-white/50 hover:text-white transition-colors">Cancel</button>
              <button 
                onClick={handleSaveSettings} 
                disabled={editH === 0 && editM === 0 && editS === 0}
                className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* SVG Ring */}
            <svg className="absolute w-full h-full -rotate-90 pointer-events-none overflow-visible" viewBox="0 0 400 400">
              <circle
                cx="200"
                cy="200"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                className="text-white/5"
              />
              <circle
                cx="200"
                cy="200"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
                className="text-indigo-500"
                style={{
                  strokeDasharray: circumference,
                  strokeDashoffset: dashoffset,
                  filter: 'drop-shadow(0 0 12px rgba(99,102,241,0.6))',
                  transition: status === 'running' ? 'none' : 'stroke-dashoffset 0.3s ease-out',
                }}
              />
            </svg>

            {status === 'stopped' && !isRinging ? (
              <div className="flex items-center text-[clamp(2.5rem,5.5vw,4.5rem)] font-mono tabular-nums text-white z-10 justify-center select-none font-light">
                <TimeAdjuster value={h} onChange={(c) => modifyDuration('h', c)} suffix="hours" />
                <span className="text-white/20 mx-1 lg:mx-2 pb-2 lg:pb-3">:</span>
                <TimeAdjuster value={m} onChange={(c) => modifyDuration('m', c)} suffix="minutes" />
                <span className="text-white/20 mx-1 lg:mx-2 pb-2 lg:pb-3">:</span>
                <TimeAdjuster value={s} onChange={(c) => modifyDuration('s', c)} suffix="seconds" />
              </div>
            ) : (
              <TimeDisplay timeMs={isRinging ? 0 : displayTime} showMs={false} className="z-10 text-center" />
            )}
          </>
        )}
      </div>

      <div className="flex flex-col items-center gap-6 lg:gap-8 min-w-[200px]">
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            onClick={() => { stopAlarmAndReset(); reset(); soundManager.playReset(); }}
            disabled={status === 'stopped'}
            className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center rounded-full border border-white/10 text-white/50 hover:text-white hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Square size={20} className={cn(status !== 'stopped' && 'fill-current')} />
          </button>

          <button
            onClick={() => {
              stopAlarmAndReset();
              if (displayTime === 0 && status === 'stopped') {
                if (targetDuration > 0) {
                  reset();
                  start();
                  soundManager.playStart();
                }
                return;
              }
              if (status === 'running') { pause(); soundManager.playPause(); }
              else { start(); soundManager.playStart(); }
            }}
            disabled={targetDuration === 0 && status === 'stopped'}
            className={cn(
              "w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center rounded-full transition-transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed",
              isRinging ? "text-white bg-red-500 animate-pulse" : "text-black bg-white"
            )}
            style={{ boxShadow: status === 'running' && !isRinging ? undefined : isRinging ? '0 0 60px rgba(239,68,68,0.6)' : `0 0 40px rgba(99,102,241,0.4)` }}
          >
            {status === 'running' ? <Pause size={32} className="fill-current" /> : <Play size={32} className="fill-current ml-1" />}
          </button>

          <button
            onClick={() => {
              stopAlarmAndReset();
              if (status !== 'stopped') { reset(); }
              setDuration(0);
            }}
            disabled={targetDuration === 0 && status === 'stopped'}
            className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center rounded-full border border-red-500/10 text-red-500/50 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-xs uppercase font-bold tracking-wider"
          >
            Clear
          </button>
        </div>

        {status === 'stopped' && !isEditing && !isRinging && (
          <button 
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 text-sm text-white/30 hover:text-white/70 transition-colors px-4 py-2"
          >
            <Settings size={14} />
            Configure
          </button>
        )}
        
        {status === 'stopped' && !isEditing && !isRinging && (
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 w-full max-w-[300px]">
            {[1, 5, 15, 30].map(mins => (
              <button
                key={mins}
                onClick={() => setDuration(targetDuration + mins * 60000)}
                className="px-3 sm:px-4 min-h-[44px] rounded-full border border-white/10 bg-white/5 text-white/50 hover:text-white hover:bg-white/10 text-xs uppercase tracking-wider font-bold transition-all flex items-center justify-center"
              >
                +{mins}m
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TimeAdjuster({ value, onChange, suffix }: { value: number; onChange: (delta: number) => void; suffix: string }) {
  return (
    <div className="flex flex-col items-center group relative">
      <button 
        onClick={() => onChange(1)} 
        className="absolute -top-[45px] sm:-top-[50px] lg:-top-[60px] opacity-100 lg:opacity-0 lg:group-hover:opacity-100 bg-white/5 hover:bg-white/10 rounded-lg p-1.5 sm:p-2 transition-all text-neutral-400 hover:text-white flex items-center justify-center min-w-[36px] sm:min-w-[44px] min-h-[36px] sm:min-h-[44px] z-20 shadow-lg"
        aria-label={`Increase ${suffix}`}
      >
        <ChevronUp size={24} className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>
      
      <span className="leading-none select-none">{value.toString().padStart(2, '0')}</span>
      <span className="absolute -bottom-5 sm:-bottom-6 lg:-bottom-7 text-[10px] sm:text-xs text-white/30 font-sans uppercase tracking-widest">{suffix}</span>

      <button 
        onClick={() => onChange(-1)} 
        className="absolute -bottom-[45px] sm:-bottom-[50px] lg:-bottom-[60px] opacity-100 lg:opacity-0 lg:group-hover:opacity-100 bg-white/5 hover:bg-white/10 rounded-lg p-1.5 sm:p-2 transition-all text-neutral-400 hover:text-white flex items-center justify-center min-w-[36px] sm:min-w-[44px] min-h-[36px] sm:min-h-[44px] z-20 shadow-lg"
        aria-label={`Decrease ${suffix}`}
      >
        <ChevronDown size={24} className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>
    </div>
  );
}
