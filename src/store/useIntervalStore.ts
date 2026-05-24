import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type IntervalPhase = 'work' | 'rest' | 'prepare';

interface IntervalState {
  status: 'stopped' | 'running' | 'paused';
  phase: IntervalPhase;
  currentCycle: number;
  totalCycles: number;
  
  workDuration: number;
  restDuration: number;
  prepareDuration: number;
  
  startTime: number | null;
  accumulatedTime: number;
  
  start: () => void;
  pause: () => void;
  reset: () => void;
  skipPhase: () => void;
  tick: (now: number) => number;
  setSettings: (work: number, rest: number, cycles: number) => void;
}

export const useIntervalStore = create<IntervalState>()(
  persist(
    (set, get) => ({
      status: 'stopped',
      phase: 'prepare',
      currentCycle: 1,
      totalCycles: 5,
      
      workDuration: 60 * 1000,
      restDuration: 30 * 1000,
      prepareDuration: 10 * 1000,
      
      startTime: null,
      accumulatedTime: 0,
      
      setSettings: (work, rest, cycles) => {
        set({ workDuration: work, restDuration: rest, totalCycles: cycles });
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
      
      reset: () => set({ status: 'stopped', startTime: null, accumulatedTime: 0, phase: 'prepare', currentCycle: 1 }),
      
      skipPhase: () => {
        const { phase, currentCycle, totalCycles } = get();
        let nextPhase: IntervalPhase = 'work';
        let newCycle = currentCycle;
        
        if (phase === 'prepare') {
          nextPhase = 'work';
        } else if (phase === 'work') {
          if (currentCycle >= totalCycles) {
            // Finished all cycles
            set({ status: 'stopped', startTime: null, accumulatedTime: 0, phase: 'prepare', currentCycle: 1 });
            return;
          }
          nextPhase = 'rest';
        } else if (phase === 'rest') {
          nextPhase = 'work';
          newCycle++;
        }
        
        set({
          status: 'stopped', // Better to pause on skip, or keep running? Let's stop.
          startTime: null,
          accumulatedTime: 0,
          phase: nextPhase,
          currentCycle: newCycle
        });
      },
      
      tick: (now: number) => {
        const state = get();
        const { status, startTime, accumulatedTime, phase } = state;
        
        const targetDuration = 
          phase === 'prepare' ? state.prepareDuration :
          phase === 'work' ? state.workDuration :
          state.restDuration;
          
        let elapsed = accumulatedTime;
        if (status === 'running' && startTime) {
          elapsed += (now - startTime);
        }
        
        const remaining = Math.max(0, targetDuration - elapsed);
        
        if (status === 'running' && remaining === 0) {
          // Auto skip phase when complete
          let nextPhase: IntervalPhase = 'work';
          let newCycle = state.currentCycle;
          
          if (phase === 'prepare') {
            nextPhase = 'work';
          } else if (phase === 'work') {
            if (state.currentCycle >= state.totalCycles) {
              set({ status: 'stopped', startTime: null, accumulatedTime: 0, phase: 'prepare', currentCycle: 1 });
              return 0; // finished
            }
            nextPhase = 'rest';
          } else if (phase === 'rest') {
            nextPhase = 'work';
            newCycle++;
          }
          
          set({
            startTime: Date.now(),
            accumulatedTime: 0,
            phase: nextPhase,
            currentCycle: newCycle
          });
          
          return nextPhase === 'work' ? state.workDuration : state.restDuration;
        }
        
        return remaining;
      }
    }),
    {
      name: 'productivity-interval',
    }
  )
);
