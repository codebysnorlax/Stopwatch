import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';

interface PomodoroState {
  status: 'stopped' | 'running' | 'paused';
  phase: PomodoroPhase;
  sessionCount: number;
  
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  sessionsBeforeLongBreak: number;
  
  startTime: number | null;
  accumulatedTime: number;
  
  start: () => void;
  pause: () => void;
  reset: () => void;
  skipPhase: () => void;
  tick: (now: number) => number; // Returns remaining
  setDurations: (focus: number, short: number, long: number) => void;
}

export const usePomodoroStore = create<PomodoroState>()(
  persist(
    (set, get) => ({
      status: 'stopped',
      phase: 'focus',
      sessionCount: 0,
      
      focusDuration: 25 * 60 * 1000,
      shortBreakDuration: 5 * 60 * 1000,
      longBreakDuration: 15 * 60 * 1000,
      sessionsBeforeLongBreak: 4,
      
      startTime: null,
      accumulatedTime: 0,
      
      setDurations: (focus, short, long) => {
        set({ focusDuration: focus, shortBreakDuration: short, longBreakDuration: long });
      },
      
      start: () => {
        const { status } = get();
        if (status === 'running') return;
        set({ status: 'running', startTime: Date.now() });
      },
      
      pause: () => {
        const { status, startTime, accumulatedTime } = get();
        if (status !== 'running' || !startTime) return;
        const elapsed = Date.now() - startTime;
        set({ status: 'paused', startTime: null, accumulatedTime: accumulatedTime + elapsed });
      },
      
      reset: () => set({ status: 'stopped', startTime: null, accumulatedTime: 0, phase: 'focus', sessionCount: 0 }),
      
      skipPhase: () => {
        const { phase, sessionCount, sessionsBeforeLongBreak } = get();
        let nextPhase: PomodoroPhase = 'focus';
        let newCount = sessionCount;
        
        if (phase === 'focus') {
          newCount += 1;
          if (newCount % sessionsBeforeLongBreak === 0) {
            nextPhase = 'longBreak';
          } else {
            nextPhase = 'shortBreak';
          }
        }
        
        set({
          status: 'stopped',
          startTime: null,
          accumulatedTime: 0,
          phase: nextPhase,
          sessionCount: newCount
        });
      },
      
      tick: (now: number) => {
        const state = get();
        const { status, startTime, accumulatedTime, phase } = state;
        
        const targetDuration = 
          phase === 'focus' ? state.focusDuration :
          phase === 'shortBreak' ? state.shortBreakDuration :
          state.longBreakDuration;
          
        let elapsed = accumulatedTime;
        if (status === 'running' && startTime) {
          elapsed += (now - startTime);
        }
        
        const remaining = Math.max(0, targetDuration - elapsed);
        
        if (status === 'running' && remaining === 0) {
          // Auto skip phase when complete
          state.skipPhase();
          // Also might want to automatically start next phase or wait. Usually wait.
        }
        
        return remaining;
      }
    }),
    {
      name: 'productivity-pomodoro',
    }
  )
);
