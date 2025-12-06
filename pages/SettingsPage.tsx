import React, { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useHabit } from '../contexts/HabitContext';
import { useUser } from '../contexts/UserContext';
import { Moon, Sun, Download, Bell, User, Trash2, Edit2, Check, X } from 'lucide-react';

const SettingsPage: React.FC = () => {
  const { isDark, toggleTheme } = useTheme();
  const { exportData, clearAllData } = useHabit();
  const { profile, updateProfile } = useUser();
  
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState(profile);

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all data? This cannot be undone.')) {
      clearAllData();
      alert('All data has been cleared.');
    }
  };

  const handleSaveProfile = () => {
    updateProfile(editForm);
    setIsEditingProfile(false);
  };

  const handleCancelEdit = () => {
    setEditForm(profile);
    setIsEditingProfile(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-3xl">
      <h1 className="text-2xl font-bold dark:text-white">Settings</h1>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
        
        {/* Profile Section */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold dark:text-white">Profile</h2>
            {!isEditingProfile && (
              <button 
                onClick={() => setIsEditingProfile(true)}
                className="text-sm text-teal-600 dark:text-teal-400 hover:text-teal-700 flex items-center gap-1 font-medium"
              >
                <Edit2 size={16} /> Edit
              </button>
            )}
          </div>

          <div className="flex items-start gap-6">
            <div className="w-20 h-20 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-teal-600 dark:text-teal-400 flex-shrink-0">
               <User size={40} />
            </div>
            
            <div className="flex-1 w-full">
              {isEditingProfile ? (
                <div className="space-y-4 max-w-md animate-in fade-in slide-in-from-left-2 duration-200">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Display Name</label>
                    <input 
                      type="text" 
                      value={editForm.name}
                      onChange={(e) => setEditForm(prev => ({...prev, name: e.target.value}))}
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Email / Title</label>
                    <input 
                      type="text" 
                      value={editForm.email}
                      onChange={(e) => setEditForm(prev => ({...prev, email: e.target.value}))}
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button 
                      onClick={handleSaveProfile}
                      className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors text-sm font-medium shadow-sm"
                    >
                      <Check size={16} /> Save Changes
                    </button>
                    <button 
                      onClick={handleCancelEdit}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                    >
                      <X size={16} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-1">
                  <h3 className="text-xl font-bold dark:text-white">{profile.name}</h3>
                  <p className="text-gray-500 dark:text-gray-400">{profile.email}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="p-6">
          <h2 className="text-lg font-semibold mb-4 dark:text-white">Preferences</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                   {isDark ? <Moon size={20} /> : <Sun size={20} />}
                </div>
                <div>
                  <p className="font-medium">Dark Mode</p>
                  <p className="text-xs text-gray-500">Easier on the eyes at night</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={isDark} onChange={toggleTheme} />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 dark:peer-focus:ring-teal-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-teal-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                   <Bell size={20} />
                </div>
                <div>
                  <p className="font-medium">Email Notifications</p>
                  <p className="text-xs text-gray-500">Get daily reminders at 9:00 AM</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 dark:peer-focus:ring-teal-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-teal-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="p-6">
          <h2 className="text-lg font-semibold mb-4 dark:text-white">Data & Storage</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                   <Download size={20} />
                </div>
                <div>
                  <p className="font-medium">Export Data</p>
                  <p className="text-xs text-gray-500">Download your habits as JSON/CSV</p>
                </div>
              </div>
              <button 
                onClick={exportData}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg transition-colors font-medium text-sm"
              >
                Export
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-3 text-red-600 dark:text-red-400">
                <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                   <Trash2 size={20} />
                </div>
                <div>
                  <p className="font-medium">Reset App</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Clear all habits and history</p>
                </div>
              </div>
              <button 
                onClick={handleReset}
                className="px-4 py-2 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg transition-colors font-medium text-sm"
              >
                Clear Data
              </button>
            </div>
          </div>
        </div>

      </div>

      <div className="text-center text-sm text-gray-400 mt-8">
        <p>HabitFlow v1.0.0</p>
        <p>Designed with ❤️ using React & Tailwind</p>
      </div>
    </div>
  );
};

export default SettingsPage;