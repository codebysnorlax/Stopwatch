import React, { useEffect, useRef, useState } from 'react';
import { useStopwatchStore } from '../../store/useStopwatchStore';
import TimeDisplay from '../TimeDisplay';
import { Play, Pause, Square, Flag } from 'lucide-react';
import { cn } from '../../utils/cn';
import { soundManager } from '../../utils/sounds';
import { formatTime } from '../../utils/formatTime';

export default function StopwatchView() {
  const { status, start, pause, reset, lap, tick, laps } = useStopwatchStore();
  const [displayTime, setDisplayTime] = useState(() => tick(Date.now()));
  const reqRef = useRef<number>(0);

  useEffect(() => {
    const loop = () => {
      setDisplayTime(tick(Date.now()));
      reqRef.current = requestAnimationFrame(loop);
    };
    if (status === 'running') {
      reqRef.current = requestAnimationFrame(loop);
    } else {
      setDisplayTime(tick(Date.now())); // Ensure it's up to date immediately when paused/stopped
    }
    return () => cancelAnimationFrame(reqRef.current);
  }, [status, tick]);

  // Window event listeners for shortcuts
  useEffect(() => {
    const handleSpace = () => {
      if (status === 'running') { pause(); soundManager.playPause(); }
      else { start(); soundManager.playStart(); }
    };
    const handleR = () => { reset(); soundManager.playReset(); };
    const handleL = () => { if (status === 'running') { lap(); soundManager.playLap(); } };

    window.addEventListener('timer-action-space', handleSpace);
    window.addEventListener('timer-action-r', handleR);
    window.addEventListener('timer-action-l', handleL);
    
    return () => {
      window.removeEventListener('timer-action-space', handleSpace);
      window.removeEventListener('timer-action-r', handleR);
      window.removeEventListener('timer-action-l', handleL);
    };
  }, [status, start, pause, reset, lap]);

  return (
    <div className="w-full flex flex-col md:flex-row landscape:flex-row items-center justify-center gap-8 md:gap-12 lg:gap-20 md:min-h-[400px]">
      <div className="flex flex-col items-center shrink-0 w-full max-w-[280px] sm:max-w-[420px] lg:max-w-[500px] justify-center">
        <TimeDisplay timeMs={displayTime} showMs={true} className="mb-8 md:mb-12" />
        
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            onClick={() => { reset(); soundManager.playReset(); }}
          disabled={status === 'stopped' && displayTime === 0}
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
        >
          {status === 'running' ? <Pause size={32} className="fill-current" /> : <Play size={32} className="fill-current ml-1" />}
        </button>

        <button
          onClick={() => { lap(); soundManager.playLap(); }}
          disabled={status !== 'running'}
          className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center rounded-full border border-white/10 text-white/50 hover:text-white hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <Flag size={20} />
        </button>
      </div>
      </div>

      {laps.length > 0 && (
        <div className="flex flex-col items-center w-full md:w-auto md:min-w-[320px] lg:min-w-[380px]">
          <div className="w-full max-w-md md:w-80 lg:w-96 h-64 md:h-[400px] overflow-y-auto pr-2 custom-scrollbar md:fade-mask-y">
            <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-white/40 border-b border-white/5 text-xs uppercase tracking-widest">
                <th className="pb-3 font-semibold">Lap</th>
                <th className="pb-3 font-semibold">Lap Times</th>
                <th className="pb-3 font-semibold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {laps.map((l, i) => {
                const num = laps.length - i;
                return (
                  <tr key={l.id} className="text-white">
                    <td className="py-4 font-mono text-white/30 text-xs">{num.toString().padStart(2, '0')}</td>
                    <td className="py-4 font-mono text-sm">{formatTime(l.lapTime, true)}</td>
                    <td className="py-4 font-mono text-right text-white/50 text-sm">{formatTime(l.totalTime, true)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </div>
      )}
    </div>
  );
}
