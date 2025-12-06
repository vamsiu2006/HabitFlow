import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CheckSquare, ArrowRight, UserPlus, LogIn } from 'lucide-react';

const LoginPage: React.FC = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Username cannot be empty');
      return;
    }

    if (isRegistering) {
      const success = register(username);
      if (success) {
        navigate('/dashboard');
      } else {
        setError('Username already exists. Please choose another.');
      }
    } else {
      const success = login(username);
      if (success) {
        navigate('/dashboard');
      } else {
        setError('Username not found. Please register first.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="bg-teal-600 p-8 text-center text-white">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <CheckSquare size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2">HabitFlow</h1>
          <p className="text-teal-100">Build better habits, one day at a time.</p>
        </div>

        {/* Form */}
        <div className="p-8 flex-1">
          <div className="flex gap-4 mb-8 bg-gray-100 dark:bg-gray-700 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => { setIsRegistering(false); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${!isRegistering ? 'bg-white dark:bg-gray-600 text-teal-600 dark:text-teal-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => { setIsRegistering(true); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${isRegistering ? 'bg-white dark:bg-gray-600 text-teal-600 dark:text-teal-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                placeholder={isRegistering ? "Choose a unique username" : "Enter your username"}
              />
              {error && (
                <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                  <span className="inline-block w-1 h-1 rounded-full bg-red-500"></span>
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-teal-500/30 flex items-center justify-center gap-2"
            >
              {isRegistering ? (
                <>Create Account <UserPlus size={20} /></>
              ) : (
                <>Login <LogIn size={20} /></>
              )}
            </button>
          </form>
        </div>
        
        <div className="p-4 text-center bg-gray-50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-400">
          Data is stored locally on your device.
        </div>
      </div>
    </div>
  );
};

export default LoginPage;