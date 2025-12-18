import React, { useState, useEffect } from 'react';
import Tracker from './components/Tracker';
import History from './components/History';
import Settings from './components/Settings';
import Groups from './components/Groups';
import Login from './components/Login';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AppSettings } from './types';
import { getSettings } from './services/storageService';
import { Map, List, Settings as SettingsIcon, Users, Loader2 } from 'lucide-react';

const AppContent: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<'track' | 'history' | 'groups' | 'settings'>('track');
  const [settings, setAppSettings] = useState<AppSettings>(getSettings());
  const [refreshHistoryTrigger, setRefreshHistoryTrigger] = useState(0);

  useEffect(() => {
    // Initial load
    setAppSettings(getSettings());
  }, []);

  const handleTripSaved = () => {
    setRefreshHistoryTrigger(prev => prev + 1);
    setActiveTab('history');
  };

  const handleSettingsUpdate = (newSettings: AppSettings) => {
    setAppSettings(newSettings);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-slate-900" />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center space-x-2">
           <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold">M</div>
           <h1 className="text-xl font-bold tracking-tight">MileTrack Pro</h1>
        </div>
        {activeTab === 'history' && (
            <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-2 py-1 rounded-md">
                History
            </span>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 pb-24 no-scrollbar">
        {activeTab === 'track' && (
          <Tracker settings={settings} onTripSaved={handleTripSaved} />
        )}
        {activeTab === 'history' && (
          <History key={refreshHistoryTrigger} settings={settings} />
        )}
        {activeTab === 'groups' && (
          <Groups settings={settings} />
        )}
        {activeTab === 'settings' && (
          <Settings settings={settings} onUpdate={handleSettingsUpdate} />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-slate-200 fixed bottom-0 w-full px-6 py-2 pb-safe flex justify-between items-center z-20 shadow-[0_-5px_15px_rgba(0,0,0,0.02)]">
        <button 
            onClick={() => setActiveTab('track')}
            className={`flex flex-col items-center p-2 rounded-xl transition-all w-16 ${activeTab === 'track' ? 'text-slate-900 bg-slate-50' : 'text-slate-400 hover:text-slate-600'}`}
        >
            <Map size={22} strokeWidth={activeTab === 'track' ? 2.5 : 2} />
            <span className="text-[10px] font-medium mt-1">Track</span>
        </button>
        
        <button 
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center p-2 rounded-xl transition-all w-16 ${activeTab === 'history' ? 'text-slate-900 bg-slate-50' : 'text-slate-400 hover:text-slate-600'}`}
        >
            <List size={22} strokeWidth={activeTab === 'history' ? 2.5 : 2} />
            <span className="text-[10px] font-medium mt-1">History</span>
        </button>

        <button 
            onClick={() => setActiveTab('groups')}
            className={`flex flex-col items-center p-2 rounded-xl transition-all w-16 ${activeTab === 'groups' ? 'text-slate-900 bg-slate-50' : 'text-slate-400 hover:text-slate-600'}`}
        >
            <Users size={22} strokeWidth={activeTab === 'groups' ? 2.5 : 2} />
            <span className="text-[10px] font-medium mt-1">Groups</span>
        </button>

        <button 
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center p-2 rounded-xl transition-all w-16 ${activeTab === 'settings' ? 'text-slate-900 bg-slate-50' : 'text-slate-400 hover:text-slate-600'}`}
        >
            <SettingsIcon size={22} strokeWidth={activeTab === 'settings' ? 2.5 : 2} />
            <span className="text-[10px] font-medium mt-1">Settings</span>
        </button>
      </nav>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;