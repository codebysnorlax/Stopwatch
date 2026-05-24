export type TimerMode = 'stopwatch' | 'timer' | 'pomodoro' | 'interval';

export interface Lap {
  id: string;
  totalTime: number;
  lapTime: number;
}

export interface SessionInfo {
  id: string;
  mode: TimerMode;
  duration: number;
  date: number;
}
