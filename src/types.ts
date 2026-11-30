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

export interface Countdown {
  id: string;
  title: string;
  targetDate: string; // ISO datetime string
  startDate?: string; // ISO datetime string
  note?: string;
  color?: string;
  isPinned?: boolean;
  createdAt?: any;
  userId?: string;
}
