import React, { useState, useRef, useEffect } from 'react';
import { Habit, LogStatus } from '../types';
import { Check, X, Minus, Flame, MoreVertical, Trash2, Edit2, Target, Calendar } from 'lucide-react';
import { useHabit } from '../contexts/HabitContext';
import { format, isSameWeek, parseISO } from 'date-fns';
import HabitForm from './HabitForm';
import ConfirmDialog from './ConfirmDialog';

interface HabitCardProps {
  habit: Habit;
  date: string; // The date this card is representing
}

const HabitCard: React.FC<HabitCardProps> = ({ habit, date }) => {
  const { toggleHabitLog, getHabitStreak, deleteHabit, updateHabit } = useHabit();
  const [showConfetti, setShowConfetti] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const log = habit.logs.find(l => l.date === date);
  const status = log?.status;
  const streak = getHabitStreak(habit.id);

  // Stats Calculations
  const totalCompleted = habit.logs.filter(l => l.status === 'completed').length;
  
  // Weekly Progress (if flexible or specific)
  let weeklyProgress = null;
  if (habit.goalConfig?.frequencyType === 'flexible' && habit.goalConfig.weeklyTarget) {
    const thisWeekLogs = habit.logs.filter(l => 
      l.status === 'completed' && 
      isSameWeek(parseISO(l.date), parseISO(date), { weekStartsOn: 0 })
    );
    weeklyProgress = {
      current: thisWeekLogs.length,
      target: habit.goalConfig.weeklyTarget
    };
  }

  const handleStatusChange = (newStatus: LogStatus) => {
    if (newStatus === 'completed' && status !== 'completed') {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2000);
    }
    toggleHabitLog(habit.id, date, newStatus);
  };

  const handleDeleteClick = () => {
    setShowMenu(false);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    deleteHabit(habit.id);
    setShowDeleteDialog(false);
  };

  const handleUpdate = (data: Omit<Habit, 'id' | 'logs' | 'createdAt'>) => {
    updateHabit(habit.id, data);
    setIsEditing(false);
  };

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 transition-all hover:shadow-md relative overflow-visible group flex flex-col h-full">
        
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10 overflow-hidden rounded-2xl">
             <div className="confetti-piece left-1/4 top-0 bg-yellow-400" style={{animationDelay: '0.1s'}}></div>
             <div className="confetti-piece left-1/2 top-0 bg-red-400" style={{animationDelay: '0.3s'}}></div>
             <div className="confetti-piece left-3/4 top-0 bg-blue-400" style={{animationDelay: '0.0s'}}></div>
             <div className="confetti-piece left-1/3 top-0 bg-green-400" style={{animationDelay: '0.5s'}}></div>
          </div>
        )}

        <div className="flex justify-between items-start mb-3 relative">
          <div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 mb-2 inline-block">
              {habit.category}
            </span>
            <h3 className="font-bold text-lg text-gray-800 dark:text-white leading-tight pr-6">{habit.name}</h3>
          </div>
          
          <div className="flex items-center gap-1">
            <div className="flex items-center space-x-1 text-orange-500 bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-lg">
              <Flame size={14} fill="currentColor" />
              <span className="text-xs font-bold">{streak}</span>
            </div>
            
            <div className="relative" ref={menuRef}>
              <button 
                onClick={() => setShowMenu(!showMenu)}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <MoreVertical size={16} />
              </button>
              
              {showMenu && (
                <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                  <button 
                    onClick={() => { setIsEditing(true); setShowMenu(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
                  >
                    <Edit2 size={14} /> Edit
                  </button>
                  <button 
                    onClick={handleDeleteClick}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Description or Goal Info */}
        <div className="flex-1 min-h-[20px]">
          {habit.description && <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-2">{habit.description}</p>}
          
          {/* Goal Progress Display */}
          <div className="space-y-2 mt-2">
            {habit.goalConfig?.targetDays && (
              <div>
                <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                  <span className="flex items-center gap-1"><Target size={10} /> Total Goal</span>
                  <span>{totalCompleted} / {habit.goalConfig.targetDays}</span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((totalCompleted / habit.goalConfig.targetDays) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}
            
            {weeklyProgress && (
               <div>
                <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                  <span className="flex items-center gap-1"><Calendar size={10} /> This Week</span>
                  <span>{weeklyProgress.current} / {weeklyProgress.target}</span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((weeklyProgress.current / weeklyProgress.target) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-50 dark:border-gray-700/50">
          <div className="flex space-x-2">
             <button
               onClick={() => handleStatusChange('completed')}
               className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-200 ${status === 'completed' ? 'bg-green-500 border-green-500 text-white shadow-lg shadow-green-500/30 scale-110' : 'border-gray-200 dark:border-gray-700 hover:border-green-400 text-gray-300'}`}
               title="Complete"
             >
               <Check size={20} />
             </button>
             
             <button
               onClick={() => handleStatusChange('missed')}
               className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-200 ${status === 'missed' ? 'bg-red-500 border-red-500 text-white shadow-lg shadow-red-500/30' : 'border-gray-200 dark:border-gray-700 hover:border-red-400 text-gray-300'}`}
               title="Missed"
             >
               <X size={16} />
             </button>

             <button
               onClick={() => handleStatusChange('skipped')}
               className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-200 ${status === 'skipped' ? 'bg-gray-400 border-gray-400 text-white' : 'border-gray-200 dark:border-gray-700 hover:border-gray-400 text-gray-300'}`}
               title="Skip"
             >
               <Minus size={16} />
             </button>
          </div>
          
          {status === 'completed' && (
               <span className="text-xs font-bold text-green-600 dark:text-green-400 animate-pulse bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-md">Done!</span>
          )}
        </div>
      </div>

      {isEditing && (
        <HabitForm
          initialData={habit}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditing(false)}
        />
      )}

      <ConfirmDialog 
        isOpen={showDeleteDialog}
        title="Delete Habit"
        message={`Are you sure you want to delete "${habit.name}"? This will permanently remove all progress and streak data associated with this habit.`}
        confirmText="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </>
  );
};

export default HabitCard;