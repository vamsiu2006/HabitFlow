
export type Frequency = 'daily' | 'weekly' | 'monthly';

export type LogStatus = 'completed' | 'missed' | 'skipped';

export interface HabitLog {
  date: string; // ISO date string YYYY-MM-DD
  status: LogStatus;
}

export interface GoalConfig {
  targetDays?: number; // Total number of days to reach (e.g. Challenge: 100 days)
  frequencyType: 'daily' | 'specific' | 'flexible'; // specific = Mon/Wed/Fri, flexible = 3x/week
  specificDays?: number[]; // 0 = Sun, 1 = Mon, ... 6 = Sat
  weeklyTarget?: number; // e.g. 3 times per week
}

export interface Habit {
  id: string;
  name: string;
  description?: string;
  frequency: Frequency;
  category: string;
  color: string;
  logs: HabitLog[];
  archived: boolean;
  createdAt: string;
  goalConfig?: GoalConfig;
}

export interface UserSettings {
  darkMode: boolean;
  emailNotifications: boolean;
  userName: string;
}

export const CATEGORIES = ['Health', 'Fitness', 'Work', 'Learning', 'Mindfulness', 'Other'];
export const COLORS = ['#14b8a6', '#f43f5e', '#8b5cf6', '#f59e0b', '#3b82f6', '#10b981'];
