import React from 'react';
import { useHabit } from '../contexts/HabitContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { Trophy, Award, TrendingUp } from 'lucide-react';

const AnalyticsPage: React.FC = () => {
  const { habits, getHabitStreak, getCompletionRate } = useHabit();

  // --- Prepare Data for Line Chart (Completion over last 7 days) ---
  const today = new Date();
  const last7Days = eachDayOfInterval({
    start: subDays(today, 6),
    end: today
  });

  const lineData = last7Days.map(date => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const totalHabits = habits.filter(h => !h.archived).length;
    const completedCount = habits.reduce((acc, habit) => {
      const log = habit.logs.find(l => l.date === dateStr);
      return acc + (log?.status === 'completed' ? 1 : 0);
    }, 0);
    
    return {
      day: format(date, 'EEE'), // Mon, Tue...
      completion: totalHabits > 0 ? Math.round((completedCount / totalHabits) * 100) : 0
    };
  });

  // --- Prepare Data for Pie Chart (Category Distribution) ---
  const categoryCount: Record<string, number> = {};
  habits.forEach(h => {
    if (!h.archived) {
      categoryCount[h.category] = (categoryCount[h.category] || 0) + 1;
    }
  });
  const pieData = Object.keys(categoryCount).map(cat => ({
    name: cat,
    value: categoryCount[cat]
  }));
  const COLORS = ['#14b8a6', '#f43f5e', '#8b5cf6', '#f59e0b', '#3b82f6', '#10b981'];

  // --- Milestones ---
  const activeHabits = habits.filter(h => !h.archived);
  const bestStreak = activeHabits.reduce((max, h) => Math.max(max, getHabitStreak(h.id)), 0);
  const avgCompletion = activeHabits.length > 0 
    ? Math.round(activeHabits.reduce((acc, h) => acc + getCompletionRate(h.id), 0) / activeHabits.length)
    : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <h1 className="text-3xl font-bold dark:text-white">Analytics</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 text-orange-600 rounded-xl flex items-center justify-center">
            <FlameIcon size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Best Streak</p>
            <p className="text-2xl font-bold dark:text-white">{bestStreak} Days</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl flex items-center justify-center">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Avg. Completion</p>
            <p className="text-2xl font-bold dark:text-white">{avgCompletion}%</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-xl flex items-center justify-center">
            <Trophy size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Habits</p>
            <p className="text-2xl font-bold dark:text-white">{activeHabits.length}</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Line Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-bold mb-6 dark:text-white">Weekly Progress</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#9ca3af'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af'}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#14b8a6' }}
                />
                <Line type="monotone" dataKey="completion" stroke="#14b8a6" strokeWidth={3} dot={{r: 4, fill: '#14b8a6'}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-bold mb-6 dark:text-white">Habit Categories</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* Badges Section */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-lg font-bold mb-6 dark:text-white">Achievements</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Badge title="7 Day Streak" achieved={bestStreak >= 7} icon={FlameIcon} />
          <Badge title="30 Day Streak" achieved={bestStreak >= 30} icon={Trophy} />
          <Badge title="Perfect Week" achieved={lineData.every(d => d.completion === 100)} icon={Award} />
          <Badge title="Habit Master" achieved={habits.length >= 5} icon={StarIcon} />
        </div>
      </div>
    </div>
  );
};

const Badge: React.FC<{ title: string; achieved: boolean; icon: any }> = ({ title, achieved, icon: Icon }) => (
  <div className={`p-4 rounded-xl border flex flex-col items-center justify-center text-center gap-2 ${achieved ? 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-800' : 'bg-gray-50 dark:bg-gray-700/50 border-gray-100 dark:border-gray-700 opacity-50 grayscale'}`}>
    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${achieved ? 'bg-yellow-100 text-yellow-600' : 'bg-gray-200 text-gray-400'}`}>
      <Icon size={20} />
    </div>
    <span className={`text-sm font-semibold ${achieved ? 'text-yellow-800 dark:text-yellow-400' : 'text-gray-500'}`}>{title}</span>
  </div>
);

// Helper Icons
const FlameIcon = (props: any) => <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-2.246-3.64-3.43-4.4A5.5 5.5 0 0 1 12 18c0 2.5-2 3.8-4.5 4a3.001 3.001 0 0 1-2.937-2.732C4.512 18.298 4.5 18.15 4.5 18a5.498 5.498 0 0 1 4-3.5Z"/><path d="M15.5 14.5A2.5 2.5 0 0 0 18 12c0-1.38-.5-2-1-3-1.072-2.143-2.246-3.64-3.43-4.4A5.5 5.5 0 0 1 19 18c0 2.5-2 3.8-4.5 4a3.001 3.001 0 0 1-2.937-2.732C11.512 18.298 11.5 18.15 11.5 18a5.498 5.498 0 0 1 4-3.5Z"/></svg>;
const StarIcon = (props: any) => <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;

export default AnalyticsPage;