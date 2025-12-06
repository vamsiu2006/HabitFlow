import React, { createContext, useContext, useState, useEffect } from 'react';
import { Habit, HabitLog, LogStatus } from '../types';
import { format, differenceInCalendarDays, differenceInCalendarWeeks, differenceInCalendarMonths, isSameDay, subDays } from 'date-fns';
import { useAuth } from './AuthContext';

interface HabitContextType {
  habits: Habit[];
  addHabit: (habit: Omit<Habit, 'id' | 'logs' | 'createdAt'>) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitLog: (habitId: string, date: string, status: LogStatus) => void;
  getHabitStreak: (habitId: string) => number;
  getCompletionRate: (habitId: string) => number;
  exportData: () => void;
  clearAllData: () => void;
}

const HabitContext = createContext<HabitContextType | undefined>(undefined);

export const HabitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load habits when user changes
  useEffect(() => {
    setIsLoaded(false);
    if (user) {
      const key = `habitflow_user_${user}_habits`;
      const saved = localStorage.getItem(key);
      setHabits(saved ? JSON.parse(saved) : []);
      setIsLoaded(true);
    } else {
      setHabits([]);
    }
  }, [user]);

  // Save habits when habits state changes, but only if loaded and user exists
  useEffect(() => {
    if (user && isLoaded) {
      const key = `habitflow_user_${user}_habits`;
      localStorage.setItem(key, JSON.stringify(habits));
    }
  }, [habits, user, isLoaded]);

  const addHabit = (newHabitData: Omit<Habit, 'id' | 'logs' | 'createdAt'>) => {
    const newHabit: Habit = {
      ...newHabitData,
      id: crypto.randomUUID(),
      logs: [],
      createdAt: new Date().toISOString(),
      archived: false
    };
    setHabits(prev => [...prev, newHabit]);
  };

  const updateHabit = (id: string, updates: Partial<Habit>) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h));
  };

  const deleteHabit = (id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  const toggleHabitLog = (habitId: string, date: string, status: LogStatus) => {
    setHabits(prev => prev.map(h => {
      if (h.id !== habitId) return h;
      
      const existingLogIndex = h.logs.findIndex(l => l.date === date);
      let newLogs = [...h.logs];

      if (existingLogIndex >= 0) {
        if (newLogs[existingLogIndex].status === status) {
          newLogs.splice(existingLogIndex, 1);
        } else {
          newLogs[existingLogIndex] = { date, status };
        }
      } else {
        newLogs.push({ date, status });
      }
      return { ...h, logs: newLogs };
    }));
  };

  const getHabitStreak = (habitId: string): number => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return 0;
    
    const sortedLogs = [...habit.logs]
      .filter(l => l.status === 'completed')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (sortedLogs.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const latestLogDate = new Date(sortedLogs[0].date);
    latestLogDate.setHours(0, 0, 0, 0);
    
    const diffDays = differenceInCalendarDays(today, latestLogDate);
    
    if (diffDays > 1) return 0; 

    streak = 1;
    for (let i = 0; i < sortedLogs.length - 1; i++) {
      const current = new Date(sortedLogs[i].date);
      const next = new Date(sortedLogs[i+1].date);
      const diff = differenceInCalendarDays(current, next);
      
      if (diff === 1) streak++;
      else break;
    }
    return streak;
  };

  const getCompletionRate = (habitId: string): number => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return 0;
    
    const completed = habit.logs.filter(l => l.status === 'completed').length;
    const start = new Date(habit.createdAt);
    const now = new Date();

    let periodsPassed = 1;

    if (habit.frequency === 'daily') {
       periodsPassed = Math.max(1, differenceInCalendarDays(now, start) + 1);
    } else if (habit.frequency === 'weekly') {
       periodsPassed = Math.max(1, differenceInCalendarWeeks(now, start) + 1);
    } else if (habit.frequency === 'monthly') {
       periodsPassed = Math.max(1, differenceInCalendarMonths(now, start) + 1);
    }
    
    return Math.min(100, Math.round((completed / periodsPassed) * 100));
  };

  const exportData = () => {
    const dataStr = JSON.stringify(habits, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `habit-flow-${user}-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const clearAllData = () => {
    setHabits([]);
    if (user) {
      localStorage.removeItem(`habitflow_user_${user}_habits`);
    }
  };

  return (
    <HabitContext.Provider value={{ 
      habits, 
      addHabit, 
      updateHabit, 
      deleteHabit, 
      toggleHabitLog,
      getHabitStreak,
      getCompletionRate,
      exportData,
      clearAllData
    }}>
      {children}
    </HabitContext.Provider>
  );
};

export const useHabit = () => {
  const context = useContext(HabitContext);
  if (!context) throw new Error('useHabit must be used within a HabitProvider');
  return context;
};