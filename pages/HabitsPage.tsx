import React, { useState } from 'react';
import { useHabit } from '../contexts/HabitContext';
import HabitForm from '../components/HabitForm';
import ConfirmDialog from '../components/ConfirmDialog';
import { Plus, Trash2, Archive, Edit2, Target } from 'lucide-react';
import { Habit } from '../types';

const HabitsPage: React.FC = () => {
  const { habits, addHabit, updateHabit, deleteHabit } = useHabit();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | undefined>(undefined);
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null);

  const handleCreate = (data: Omit<Habit, 'id' | 'logs' | 'createdAt'>) => {
    addHabit(data);
    setIsFormOpen(false);
  };

  const handleUpdate = (data: Omit<Habit, 'id' | 'logs' | 'createdAt'>) => {
    if (editingHabit) {
      updateHabit(editingHabit.id, data);
      setEditingHabit(undefined);
      setIsFormOpen(false);
    }
  };

  const startEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setIsFormOpen(true);
  };

  const confirmDelete = (habit: Habit) => {
    setHabitToDelete(habit);
  };

  const handleFinalDelete = () => {
    if (habitToDelete) {
      deleteHabit(habitToDelete.id);
      setHabitToDelete(null);
    }
  };

  const getScheduleText = (habit: Habit) => {
    const config = habit.goalConfig;
    if (!config) return 'Daily';
    
    if (config.frequencyType === 'daily') return 'Daily';
    if (config.frequencyType === 'flexible') return `${config.weeklyTarget} days / week`;
    if (config.frequencyType === 'specific' && config.specificDays) {
      const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
      return config.specificDays.map(d => days[d]).join(', ');
    }
    return 'Weekly';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold dark:text-white">Manage Habits</h1>
        <button
          onClick={() => { setEditingHabit(undefined); setIsFormOpen(true); }}
          className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl transition-all shadow-lg shadow-teal-500/20"
        >
          <Plus size={20} />
          <span className="hidden sm:inline">New Habit</span>
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Schedule</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Goal</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {habits.map((habit) => (
                <tr key={habit.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: habit.color }} />
                      <div>
                        <p className="font-medium dark:text-white">{habit.name}</p>
                        {habit.description && <p className="text-xs text-gray-500">{habit.description}</p>}
                        <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-[10px] rounded text-gray-600 dark:text-gray-400 mt-1 inline-block">
                           {habit.category}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                      {getScheduleText(habit)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {habit.goalConfig?.targetDays ? (
                      <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                        <Target size={14} className="text-teal-500" />
                        {habit.goalConfig.targetDays} Days
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">No Target</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => startEdit(habit)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => updateHabit(habit.id, { archived: !habit.archived })}
                        className={`p-2 rounded-lg transition-colors ${habit.archived ? 'text-orange-500 bg-orange-50' : 'text-gray-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20'}`}
                        title={habit.archived ? "Unarchive" : "Archive"}
                      >
                        <Archive size={18} />
                      </button>
                      <button
                        onClick={() => confirmDelete(habit)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {habits.length === 0 && (
                <tr>
                   <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                     No habits found. Create one to get started!
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <HabitForm
          initialData={editingHabit}
          onSubmit={editingHabit ? handleUpdate : handleCreate}
          onCancel={() => { setIsFormOpen(false); setEditingHabit(undefined); }}
        />
      )}

      <ConfirmDialog
        isOpen={!!habitToDelete}
        title="Delete Habit"
        message={`Are you sure you want to delete "${habitToDelete?.name}"? All progress and history will be lost forever.`}
        confirmText="Delete"
        onConfirm={handleFinalDelete}
        onCancel={() => setHabitToDelete(null)}
      />
    </div>
  );
};

export default HabitsPage;