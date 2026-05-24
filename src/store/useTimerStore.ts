import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface TimerState {
  status: 'stopped' | 'running' | 'paused';
  startTime: number | null;
  targetDuration: number;
  accumulatedTime: number; // For when it's paused
  
  setDuration: (ms: number) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  tick: (now: number) => number; // Returns remaining time
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      status: 'stopped',
      startTime: null,
      targetDuration: 25 * 60 * 1000, // Default 25 minutes
      accumulatedTime: 0,
      
      setDuration: (ms) => {
        set({ targetDuration: ms, status: 'stopped', startTime: null, accumulatedTime: 0 });
      },
      
      start: () => {
        const { status, targetDuration, accumulatedTime } = get();
        if (status === 'running') return;
        if (accumulatedTime >= targetDuration) return; // Already finished
        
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
      
      reset: () => set({ status: 'stopped', startTime: null, accumulatedTime: 0 }),
      
      tick: (now: number) => {
        const { status, startTime, accumulatedTime, targetDuration } = get();
        
        let elapsed = accumulatedTime;
        if (status === 'running' && startTime) {
          elapsed += (now - startTime);
        }
        
        const remaining = Math.max(0, targetDuration - elapsed);
        
        if (status === 'running' && remaining === 0) {
          set({ status: 'stopped', startTime: null, accumulatedTime: targetDuration });
        }
        
        return remaining;
      }
    }),
    {
      name: 'productivity-timer',
    }
  )
);
