
import React from 'react';
import { AppTab } from '../types';

interface LayoutProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ activeTab, setActiveTab, children }) => {
  const navItems = [
    { id: AppTab.DASHBOARD, label: 'Dashboard', icon: '📊' },
    { id: AppTab.STUDY_LAB, label: 'Study Lab', icon: '🧪' },
    { id: AppTab.VOICE_TUTOR, label: 'Voice Tutor', icon: '🎙️' },
    { id: AppTab.VISUAL_GEN, label: 'Visual Studio', icon: '🎨' },
    { id: AppTab.CAREER_HUB, label: 'Career Hub', icon: '💼' },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0f172a]">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 glass border-r border-slate-800 p-6">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <span className="text-xl font-bold">A</span>
          </div>
          <h1 className="text-xl font-bold gradient-text">AI Tech Chowrasta</h1>
        </div>
        
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeTab === item.id 
                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-sm' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800">
          <div className="flex items-center gap-3 px-4 py-2">
            <div className="w-8 h-8 rounded-full bg-slate-700 overflow-hidden">
              <img src="https://picsum.photos/32/32" alt="Avatar" />
            </div>
            <div className="text-xs">
              <p className="font-semibold">Student User</p>
              <p className="text-slate-500">Free Plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Nav */}
      <nav className="md:hidden glass border-b border-slate-800 p-4 sticky top-0 z-50 flex items-center justify-between">
        <h1 className="text-lg font-bold gradient-text">AI Tech Chowrasta</h1>
        <div className="flex gap-2">
          {navItems.map(item => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`p-2 rounded-lg ${activeTab === item.id ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-400'}`}
            >
              {item.icon}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-10">
        <div className="max-w-6xl mx-auto animate-fadeIn">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
