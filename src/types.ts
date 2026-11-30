export interface Habit {
  id: string;
  name: string;
  progress: number;
  color: string;
  textColor: string;
  subtitle: string;
  streak?: number;
  type: 'ritual' | 'pattern';
  icon?: any;
  completed?: boolean;
  isArchived?: boolean;
  order?: number;
  timerDuration?: number; // in seconds
  timerRemaining?: number; // in seconds
  reminderFrequency?: 'daily' | 'weekly' | 'monthly';
  reminderTime?: string; // e.g., "08:00"
  reminderDayOfWeek?: number; // 0-6 (Sunday-Saturday)
  reminderDayOfMonth?: number; // 1-31
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  time: string;
  icon: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: any;
}

export interface Timer {
  id: string;
  title: string;
  duration: number; // Total duration in seconds
  remaining: number; // Remaining time in seconds
  isRunning: boolean;
  isPinned?: boolean;
  createdAt?: any;
  userId?: string;
}

export interface StopwatchLap {
  lapNumber: number;
  splitMs: number;
  totalMs: number;
}

export interface StopwatchSession {
  id: string;
  title: string;
  elapsedMs: number;
  laps: StopwatchLap[];
  recordedAt: string; // ISO datetime string
  createdAt?: any;
  userId?: string;
}
