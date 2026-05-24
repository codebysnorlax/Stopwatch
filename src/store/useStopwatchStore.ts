import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Lap } from '../types';

interface StopwatchState {
  status: 'stopped' | 'running' | 'paused';
  startTime: number | null;
  accumulatedTime: number;
  laps: Lap[];
  start: () => void;
  pause: () => void;
  reset: () => void;
  lap: () => void;
  tick: (now: number) => number;
}

export const useStopwatchStore = create<StopwatchState>()(
  persist(
    (set, get) => ({
      status: 'stopped',
      startTime: null,
      accumulatedTime: 0,
      laps: [],
      
      start: () => {
        const { status } = get();
        if (status === 'running') return;
        set({ 
          status: 'running', 
          startTime: Date.now() 
        });
      },
      
      pause: () => {
        const { status, startTime, accumulatedTime } = get();
        if (status !== 'running' || !startTime) return;
        const now = Date.now();
        const elapsed = now - startTime;
        set({ 
          status: 'paused', 
          startTime: null,
          accumulatedTime: accumulatedTime + elapsed 
        });
      },
      
      reset: () => {
        set({
          status: 'stopped',
          startTime: null,
          accumulatedTime: 0,
          laps: []
        });
      },
      
      lap: () => {
        const { status, startTime, accumulatedTime, laps } = get();
        if (status !== 'running' || !startTime) return;
        
        const now = Date.now();
        const currentTotal = accumulatedTime + (now - startTime);
        const previousTotal = laps.length > 0 ? laps[0].totalTime : 0;
        const lapTime = currentTotal - previousTotal;
        
        const newLap: Lap = {
          id: Math.random().toString(36).substring(2, 9),
          totalTime: currentTotal,
          lapTime: lapTime
        };
        
        set({ laps: [newLap, ...laps] });
      },
      
      tick: (now: number) => {
        const { status, startTime, accumulatedTime } = get();
        if (status === 'running' && startTime) {
          return accumulatedTime + (now - startTime);
        }
        return accumulatedTime;
      }
    }),
    {
      name: 'productivity-stopwatch',
    }
  )
);
