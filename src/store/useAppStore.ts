import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TimerMode } from '../types';

interface AppState {
  activeMode: TimerMode;
  setActiveMode: (mode: TimerMode) => void;
  isFocusMode: boolean;
  setFocusMode: (val: boolean) => void;
  isMuted: boolean;
  setMuted: (val: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeMode: 'stopwatch',
      setActiveMode: (mode) => set({ activeMode: mode }),
      isFocusMode: false,
      setFocusMode: (val) => set({ isFocusMode: val }),
      isMuted: false,
      setMuted: (val) => set({ isMuted: val }),
    }),
    {
      name: 'productivity-timer-settings',
      partialize: (state) => ({ activeMode: state.activeMode, isMuted: state.isMuted }), // Don't persist focusMode
    }
  )
);
