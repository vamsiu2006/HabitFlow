import React, { useState } from 'react';
import { useHabit } from '../contexts/HabitContext';
import HabitCard from '../components/HabitCard';
import { 
  format, addDays, subDays, isSameDay, 
  startOfMonth, endOfMonth, eachDayOfInterval, 
  isSameMonth, getDay 
} from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar, PlusCircle, LayoutList, Grid } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LogStatus, Habit } from '../types';

const Dashboard: React.FC = () => {
  const { habits, toggleHabitLog, getHabitStreak } = useHabit();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const navigate = useNavigate();

  const dateStr = format(selectedDate, 'yyyy-MM-dd');
  const isToday = isSameDay(selectedDate, new Date());

  // Logic to determine if a habit is "due" on the selected date
  const isHabitDue = (habit: Habit, date: Date) => {
    if (habit.archived) return false;
    
    // If it has a goal config with specific days
    if (habit.goalConfig?.frequencyType === 'specific' && habit.goalConfig.specificDays) {
      const dayIndex = getDay(date); // 0 = Sun, 1 = Mon...
      return habit.goalConfig.specificDays.includes(dayIndex);
    }
    
    // Daily and Flexible show up every day
    // (Flexible implies you can do it any day, so we show it)
    return true;
  };

  const activeHabits = habits.filter(h => !h.archived);
  
  // For List View: Filter to only show what is due today
  const dueHabits = activeHabits.filter(h => isHabitDue(h, selectedDate));

  // Stats for the selected day (List View)
  const total = dueHabits.length;
  const completed = dueHabits.filter(h => 
    h.logs.some(l => l.date === dateStr && l.status === 'completed')
  ).length;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  // Grid View Data Calculation
  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const cycleStatus = (habitId: string, date: string, currentStatus?: LogStatus) => {
    let nextStatus: LogStatus = 'completed';
    if (currentStatus === 'completed') nextStatus = 'missed';
    else if (currentStatus === 'missed') nextStatus = 'skipped';
    else if (currentStatus === 'skipped') {
      toggleHabitLog(habitId, date, 'skipped'); // Removes log
      return;
    }
    toggleHabitLog(habitId, date, nextStatus);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-[calc(100vh-100px)] flex flex-col">
      
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 flex-shrink-0">
        <div>
          <h1 className="text-3xl font-bold dark:text-white">
            {viewMode === 'list' 
              ? (isToday ? "Today's Focus" : format(selectedDate, 'EEEE, MMM d'))
              : format(selectedDate, 'MMMM yyyy')}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            {total === 0 
              ? (viewMode === 'list' && activeHabits.length > 0 ? "No habits scheduled for this day." : "Start your journey by adding a habit!") 
              : viewMode === 'list'
                ? `You've completed ${completed} of ${total} scheduled habits.`
                : "Track your consistency across the month."}
          </p>
        </div>

        <div className="flex gap-4">
          {/* View Toggle */}
          <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-xl flex items-center border border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 text-teal-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
              title="List View"
            >
              <LayoutList size={20} />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-gray-700 text-teal-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
              title="Grid View"
            >
              <Grid size={20} />
            </button>
          </div>

          {/* Date Navigation */}
          <div className="flex items-center bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm border border-gray-100 dark:border-gray-700">
            <button 
              onClick={() => {
                if (viewMode === 'list') setSelectedDate(subDays(selectedDate, 1));
                else setSelectedDate(subDays(monthStart, 1)); // Go to previous month
              }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-400"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="px-4 flex items-center gap-2 font-medium text-gray-700 dark:text-gray-200 min-w-[100px] justify-center">
               <Calendar size={16} className="text-teal-500" />
               <span>
                 {viewMode === 'list' 
                   ? (isToday ? 'Today' : format(selectedDate, 'MMM d')) 
                   : format(selectedDate, 'MMM yyyy')}
               </span>
            </div>
            <button 
              onClick={() => {
                if (viewMode === 'list') setSelectedDate(addDays(selectedDate, 1));
                else setSelectedDate(addDays(monthEnd, 1)); // Go to next month
              }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-400"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* VIEW: LIST (Cards) */}
      {viewMode === 'list' && (
        <div className="space-y-8 overflow-y-auto">
          {/* Progress Ring */}
          <div className="bg-gradient-to-r from-teal-500 to-emerald-600 rounded-3xl p-6 text-white shadow-xl shadow-teal-500/20 relative overflow-hidden flex-shrink-0">
            <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl"></div>
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <p className="text-teal-100 font-medium mb-1">Daily Progress</p>
                <div className="text-4xl font-bold flex items-baseline gap-2">
                  {progress}% <span className="text-lg font-normal opacity-80">completed</span>
                </div>
              </div>
              <div className="w-16 h-16 rounded-full border-4 border-white/30 flex items-center justify-center">
                 <div className="w-12 h-12 rounded-full bg-white text-teal-600 flex items-center justify-center font-bold text-sm">
                   {completed}/{total}
                 </div>
              </div>
            </div>
            <div className="mt-6 bg-black/20 rounded-full h-2 w-full overflow-hidden">
              <div 
                className="h-full bg-white transition-all duration-1000 ease-out" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-8">
            {dueHabits.map(habit => (
              <HabitCard key={habit.id} habit={habit} date={dateStr} />
            ))}
            {dueHabits.length === 0 && (
              <EmptyState navigate={navigate} activeCount={activeHabits.length} />
            )}
          </div>
        </div>
      )}

      {/* VIEW: GRID (Spreadsheet) */}
      {viewMode === 'grid' && (
        <div className="flex-1 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col">
          {activeHabits.length === 0 ? (
             <div className="p-8">
               <EmptyState navigate={navigate} activeCount={0} />
             </div>
          ) : (
            <div className="overflow-auto flex-1 custom-scrollbar">
              <table className="w-full border-collapse">
                <thead className="bg-gray-50 dark:bg-gray-900/50 sticky top-0 z-10">
                  <tr>
                    <th className="sticky left-0 z-20 bg-gray-50 dark:bg-gray-900/95 p-4 text-left min-w-[200px] border-b border-r border-gray-100 dark:border-gray-700 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Habit</span>
                    </th>
                    {daysInMonth.map(day => {
                      const isWeekend = getDay(day) === 0 || getDay(day) === 6;
                      const isDayToday = isSameDay(day, new Date());
                      return (
                        <th key={day.toString()} className={`p-2 text-center min-w-[40px] border-b border-gray-100 dark:border-gray-700 ${isDayToday ? 'bg-teal-50 dark:bg-teal-900/20' : ''}`}>
                          <div className="flex flex-col items-center">
                            <span className={`text-[10px] uppercase mb-1 ${isWeekend ? 'text-red-400' : 'text-gray-400'}`}>
                              {format(day, 'EEEEE')}
                            </span>
                            <span className={`text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full ${isDayToday ? 'bg-teal-500 text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                              {format(day, 'd')}
                            </span>
                          </div>
                        </th>
                      );
                    })}
                    <th className="p-4 text-center min-w-[80px] border-b border-gray-100 dark:border-gray-700">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Stats</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {activeHabits.map(habit => {
                    const streak = getHabitStreak(habit.id);
                    const monthLogs = habit.logs.filter(l => isSameMonth(new Date(l.date), selectedDate) && l.status === 'completed');
                    const monthRate = Math.round((monthLogs.length / daysInMonth.length) * 100);

                    return (
                      <tr key={habit.id} className="group hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="sticky left-0 z-10 bg-white dark:bg-gray-800 group-hover:bg-gray-50 dark:group-hover:bg-gray-800/50 p-4 border-r border-gray-100 dark:border-gray-700">
                          <div className="flex flex-col">
                             <span className="font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">{habit.name}</span>
                             <div className="flex items-center gap-2 mt-1">
                               <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                                {habit.goalConfig?.frequencyType === 'specific' ? 'Specific' : habit.goalConfig?.frequencyType === 'flexible' ? `${habit.goalConfig.weeklyTarget}x/week` : 'Daily'}
                               </span>
                               <div className="flex items-center text-[10px] text-orange-500 gap-0.5">
                                 <span role="img" aria-label="fire">🔥</span> {streak}
                               </div>
                             </div>
                          </div>
                        </td>
                        {daysInMonth.map(day => {
                          const dateKey = format(day, 'yyyy-MM-dd');
                          const log = habit.logs.find(l => l.date === dateKey);
                          const status = log?.status;
                          
                          // Check if this day is relevant for the habit
                          const isScheduled = isHabitDue(habit, day);

                          // Styling for cells
                          let cellContent = isScheduled 
                            ? <div className="w-2 h-2 rounded-full bg-gray-200 dark:bg-gray-700 group-hover:bg-gray-300 transition-colors" />
                            : <div className="w-1 h-1 rounded-full bg-gray-100 dark:bg-gray-800" />;
                            
                          let cellClass = isScheduled 
                            ? "cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700/50" 
                            : "bg-gray-50/50 dark:bg-gray-900/30 cursor-default";
                          
                          if (status === 'completed') {
                            cellContent = <div className="w-6 h-6 bg-green-500 rounded-md shadow-sm shadow-green-500/30 flex items-center justify-center text-white"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></div>;
                          } else if (status === 'missed') {
                            cellContent = <div className="w-6 h-6 bg-red-100 dark:bg-red-900/30 rounded-md flex items-center justify-center text-red-500"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></div>;
                          } else if (status === 'skipped') {
                            cellContent = <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-md flex items-center justify-center text-gray-400"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg></div>;
                          }

                          return (
                            <td 
                              key={dateKey} 
                              className={`p-1 text-center border-r border-dashed border-gray-100 dark:border-gray-800 transition-colors ${cellClass}`}
                              onClick={() => isScheduled && cycleStatus(habit.id, dateKey, status)}
                            >
                              <div className="flex items-center justify-center h-full w-full py-2">
                                {cellContent}
                              </div>
                            </td>
                          );
                        })}
                        <td className="p-4 text-center border-l border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/20">
                          <div className="flex flex-col items-center">
                            <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{monthRate}%</span>
                            <div className="w-10 h-1 bg-gray-200 rounded-full mt-1 overflow-hidden">
                              <div className="h-full bg-teal-500" style={{ width: `${monthRate}%` }} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const EmptyState: React.FC<{ navigate: any, activeCount: number }> = ({ navigate, activeCount }) => (
  <button 
    onClick={() => navigate('/habits')}
    className="col-span-full py-16 flex flex-col items-center justify-center bg-white dark:bg-gray-800 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-teal-500 dark:hover:border-teal-500 transition-colors group cursor-pointer w-full"
  >
     <div className="w-16 h-16 bg-teal-50 dark:bg-teal-900/30 text-teal-500 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
       <PlusCircle size={32} />
     </div>
     <h3 className="text-lg font-bold text-gray-900 dark:text-white">
        {activeCount === 0 ? "Create your first habit" : "No habits scheduled"}
     </h3>
     <p className="text-gray-500 dark:text-gray-400 mt-1">
        {activeCount === 0 ? "Track your goals and build your streak." : "Enjoy your free time or add a new habit!"}
     </p>
  </button>
);

export default Dashboard;