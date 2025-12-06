import React, { useState } from 'react';
import { CATEGORIES, COLORS, Habit, Frequency, GoalConfig } from '../types';
import { X, Calendar, Hash, Target } from 'lucide-react';

interface HabitFormProps {
  initialData?: Habit;
  onSubmit: (data: Omit<Habit, 'id' | 'logs' | 'createdAt'>) => void;
  onCancel: () => void;
}

const HabitForm: React.FC<HabitFormProps> = ({ initialData, onSubmit, onCancel }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [category, setCategory] = useState(initialData?.category || CATEGORIES[0]);
  const [color, setColor] = useState(initialData?.color || COLORS[0]);

  // Goal & Schedule State
  const [targetDays, setTargetDays] = useState<string>(initialData?.goalConfig?.targetDays?.toString() || '');
  const [frequencyType, setFrequencyType] = useState<GoalConfig['frequencyType']>(initialData?.goalConfig?.frequencyType || 'daily');
  const [specificDays, setSpecificDays] = useState<number[]>(initialData?.goalConfig?.specificDays || [1, 2, 3, 4, 5]); // Default Mon-Fri
  const [weeklyTarget, setWeeklyTarget] = useState<string>(initialData?.goalConfig?.weeklyTarget?.toString() || '3');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let frequency: Frequency = 'daily';
    if (frequencyType === 'specific' || frequencyType === 'flexible') frequency = 'weekly';
    
    // Construct goal config
    const goalConfig: GoalConfig = {
      frequencyType,
      targetDays: targetDays ? parseInt(targetDays) : undefined,
      specificDays: frequencyType === 'specific' ? specificDays : undefined,
      weeklyTarget: frequencyType === 'flexible' ? parseInt(weeklyTarget) : undefined,
    };

    onSubmit({
      name,
      description,
      category,
      frequency,
      color,
      archived: false,
      goalConfig
    });
  };

  const toggleDay = (dayIndex: number) => {
    setSpecificDays(prev => 
      prev.includes(dayIndex) 
        ? prev.filter(d => d !== dayIndex) 
        : [...prev, dayIndex].sort()
    );
  };

  const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
          <h2 className="text-xl font-bold dark:text-white">{initialData ? 'Edit Habit' : 'New Habit'}</h2>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto custom-scrollbar flex-1">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Habit Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                placeholder="e.g., Read 10 pages"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-700 pt-4 space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Calendar size={16} /> Schedule & Frequency
            </h3>
            
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFrequencyType('daily')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${frequencyType === 'daily' ? 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 ring-2 ring-teal-500' : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100'}`}
              >
                Daily
              </button>
              <button
                type="button"
                onClick={() => setFrequencyType('specific')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${frequencyType === 'specific' ? 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 ring-2 ring-teal-500' : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100'}`}
              >
                Specific Days
              </button>
              <button
                type="button"
                onClick={() => setFrequencyType('flexible')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${frequencyType === 'flexible' ? 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 ring-2 ring-teal-500' : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100'}`}
              >
                Flexible
              </button>
            </div>

            {frequencyType === 'specific' && (
              <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl">
                <label className="block text-xs font-medium text-gray-500 mb-2 uppercase">Repeat On</label>
                <div className="flex justify-between gap-1">
                  {daysOfWeek.map((day, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleDay(idx)}
                      className={`w-8 h-8 rounded-full text-xs font-bold transition-all ${specificDays.includes(idx) ? 'bg-teal-500 text-white shadow-md' : 'bg-white dark:bg-gray-800 text-gray-400 hover:bg-gray-100'}`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {frequencyType === 'flexible' && (
              <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Days per week</label>
                <div className="flex items-center gap-3">
                   <button type="button" onClick={() => setWeeklyTarget(prev => String(Math.max(1, parseInt(prev) - 1)))} className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center font-bold text-gray-500">-</button>
                   <span className="font-bold w-4 text-center dark:text-white">{weeklyTarget}</span>
                   <button type="button" onClick={() => setWeeklyTarget(prev => String(Math.min(7, parseInt(prev) + 1)))} className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center font-bold text-gray-500">+</button>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 dark:border-gray-700 pt-4 space-y-4">
             <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Target size={16} /> Goal Settings
            </h3>
            <div className="flex gap-4">
               <div className="flex-1">
                 <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Total Target (Days)</label>
                 <input
                  type="number"
                  min="1"
                  value={targetDays}
                  onChange={e => setTargetDays(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                  placeholder="Optional (e.g. 100)"
                />
               </div>
               <div className="flex-1">
                 <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Color Tag</label>
                 <div className="flex gap-2 items-center h-[42px]">
                    {COLORS.map(c => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        className={`w-6 h-6 rounded-full transition-transform ${color === c ? 'scale-125 ring-2 ring-offset-2 ring-teal-500 dark:ring-offset-gray-800' : 'hover:scale-110'}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                 </div>
               </div>
            </div>
          </div>

          <div className="pt-4 flex gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-3 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 rounded-xl bg-teal-600 text-white font-medium hover:bg-teal-700 shadow-lg shadow-teal-500/30 transition-all hover:scale-[1.02]"
            >
              {initialData ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HabitForm;