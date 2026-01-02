
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const data = [
  { name: 'Mon', hours: 4, tasks: 12 },
  { name: 'Tue', hours: 3, tasks: 8 },
  { name: 'Wed', hours: 6, tasks: 15 },
  { name: 'Thu', hours: 5, tasks: 10 },
  { name: 'Fri', hours: 8, tasks: 20 },
  { name: 'Sat', hours: 2, tasks: 5 },
  { name: 'Sun', hours: 3, tasks: 7 },
];

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-bold mb-2">Welcome back, Alex!</h2>
        <p className="text-slate-400">Your AI-powered educational dashboard is ready.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-2xl border border-indigo-500/10">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400 text-xl">⏱️</span>
            <span className="text-emerald-400 text-sm font-medium">+12% vs last week</span>
          </div>
          <p className="text-slate-400 text-sm">Study Time</p>
          <h3 className="text-3xl font-bold">31.5 hrs</h3>
        </div>
        
        <div className="glass p-6 rounded-2xl border border-violet-500/10">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-violet-500/20 rounded-lg text-violet-400 text-xl">✅</span>
            <span className="text-slate-400 text-sm font-medium">85/100 tasks</span>
          </div>
          <p className="text-slate-400 text-sm">Tasks Completed</p>
          <h3 className="text-3xl font-bold">85%</h3>
        </div>

        <div className="glass p-6 rounded-2xl border border-cyan-500/10">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400 text-xl">💡</span>
            <span className="text-cyan-400 text-sm font-medium">Mastering Algebra</span>
          </div>
          <p className="text-slate-400 text-sm">Current Goal</p>
          <h3 className="text-3xl font-bold">Level 4</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass p-6 rounded-2xl border border-slate-800 h-[400px]">
          <h4 className="text-lg font-semibold mb-6">Study Activity</h4>
          <ResponsiveContainer width="100%" height="80%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#64748b" axisLine={false} tickLine={false} />
              <YAxis stroke="#64748b" axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                itemStyle={{ color: '#f8fafc' }}
              />
              <Area type="monotone" dataKey="hours" stroke="#818cf8" strokeWidth={2} fillOpacity={1} fill="url(#colorHours)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass p-6 rounded-2xl border border-slate-800">
          <h4 className="text-lg font-semibold mb-6">Upcoming Milestones</h4>
          <div className="space-y-4">
            {[
              { title: 'Calculus Final Prep', date: 'Oct 24', color: 'bg-indigo-500' },
              { title: 'Project: AI Ethics', date: 'Oct 28', color: 'bg-emerald-500' },
              { title: 'Group Meeting', date: 'Oct 30', color: 'bg-amber-500' },
              { title: 'Physics Quiz', date: 'Nov 02', color: 'bg-rose-500' }
            ].map((task, idx) => (
              <div key={idx} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
                <div className={`w-2 h-10 rounded-full ${task.color}`} />
                <div className="flex-1">
                  <p className="font-medium group-hover:text-indigo-400 transition-colors">{task.title}</p>
                  <p className="text-xs text-slate-500">{task.date}</p>
                </div>
                <button className="text-slate-600 hover:text-slate-400">•••</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
