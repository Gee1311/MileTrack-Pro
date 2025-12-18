import React, { useState, useEffect } from 'react';
import { AppSettings } from '../types';
import { saveSettings, clearAllData } from '../services/storageService';
import { useAuth } from '../contexts/AuthContext';
import { Save, Settings as SettingsIcon, Clock, Calendar, LogOut, User as UserIcon, Trash2, Database, Shield, Check } from 'lucide-react';

interface SettingsProps {
  settings: AppSettings;
  onUpdate: (settings: AppSettings) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onUpdate }) => {
  const { user, logout, updateUser } = useAuth();
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings);
  const [isSaved, setIsSaved] = useState(false);
  
  // Profile State
  const [userName, setUserName] = useState(user?.name || '');

  useEffect(() => {
    if (user?.name) setUserName(user.name);
  }, [user]);

  const handleChange = (key: keyof AppSettings, value: any) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
    setIsSaved(false);
  };

  const handleSave = () => {
    // Save App Settings
    saveSettings(localSettings);
    onUpdate(localSettings);
    
    // Save Profile
    if (user && userName !== user.name) {
        updateUser({ name: userName });
    }

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleClearData = () => {
    if (confirm("Are you sure? This will delete ALL trips, groups, and settings. This action cannot be undone.")) {
        clearAllData();
        alert("Data cleared. The app will reload.");
        window.location.reload();
    }
  };

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const toggleDay = (dayIndex: number) => {
      const currentDays = localSettings.workDays;
      const newDays = currentDays.includes(dayIndex) 
        ? currentDays.filter(d => d !== dayIndex)
        : [...currentDays, dayIndex].sort();
      handleChange('workDays', newDays);
  };

  return (
    <div className="space-y-6 pb-20">
      
      {/* Account Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center space-x-2 text-slate-800 font-bold text-lg mb-2">
            <Shield size={20} />
            <h2>Account</h2>
        </div>
        
        <div className="flex items-center space-x-4 mb-4">
              {user?.photoUrl ? (
                  <img src={user.photoUrl} alt={userName} className="w-16 h-16 rounded-full border border-slate-200" />
              ) : (
                  <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                      <UserIcon size={32} />
                  </div>
              )}
              <div className="flex-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Display Name</label>
                  <input 
                    type="text" 
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="text-xs text-slate-400 mt-1">{user?.email}</div>
              </div>
        </div>

        <button 
            onClick={logout}
            className="w-full py-2.5 border border-slate-200 text-slate-600 font-medium rounded-xl hover:bg-slate-50 transition-colors flex items-center justify-center space-x-2"
        >
            <LogOut size={16} />
            <span>Log Out</span>
        </button>
      </div>

      {/* General Configuration */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-6">
        <div className="flex items-center space-x-2 text-slate-800 font-bold text-lg">
            <SettingsIcon size={20} />
            <h2>Configuration</h2>
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Unit</label>
                <div className="flex bg-slate-100 p-1 rounded-lg">
                    <button 
                        onClick={() => handleChange('unit', 'miles')}
                        className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-all ${localSettings.unit === 'miles' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
                    >
                        Miles
                    </button>
                    <button 
                        onClick={() => handleChange('unit', 'km')}
                        className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-all ${localSettings.unit === 'km' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
                    >
                        Km
                    </button>
                </div>
            </div>
            <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Currency</label>
                <input 
                    type="text" 
                    value={localSettings.currencySymbol}
                    onChange={(e) => handleChange('currencySymbol', e.target.value)}
                    className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none text-center"
                    maxLength={3}
                />
            </div>
        </div>

        <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Rate per {localSettings.unit === 'miles' ? 'Mile' : 'Km'}
            </label>
            <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-400">{localSettings.currencySymbol}</span>
                <input 
                    type="number" 
                    step="0.01"
                    value={localSettings.mileageRate}
                    onChange={(e) => handleChange('mileageRate', parseFloat(e.target.value))}
                    className="block w-full pl-8 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                />
            </div>
            <p className="text-xs text-slate-400 mt-1">Used to calculate potential tax deductions.</p>
        </div>

        <hr className="border-slate-100" />

        <div className="space-y-4">
            <div className="flex items-center space-x-2 text-slate-700 font-medium">
                <Clock size={18} />
                <span>Business Hours</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-xs text-slate-400 mb-1 block">Start Time</label>
                    <input 
                        type="time" 
                        value={localSettings.businessHoursStart}
                        onChange={(e) => handleChange('businessHoursStart', e.target.value)}
                        className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium"
                    />
                </div>
                <div>
                    <label className="text-xs text-slate-400 mb-1 block">End Time</label>
                    <input 
                        type="time" 
                        value={localSettings.businessHoursEnd}
                        onChange={(e) => handleChange('businessHoursEnd', e.target.value)}
                        className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium"
                    />
                </div>
            </div>
        </div>

        <div className="space-y-3">
            <div className="flex items-center space-x-2 text-slate-700 font-medium">
                <Calendar size={18} />
                <span>Work Days</span>
            </div>
            <div className="flex justify-between gap-1">
                {days.map((day, index) => (
                    <button
                        key={day}
                        onClick={() => toggleDay(index)}
                        className={`flex-1 aspect-square flex items-center justify-center rounded-lg text-xs font-bold transition-all ${
                            localSettings.workDays.includes(index)
                                ? 'bg-slate-900 text-white shadow-md'
                                : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                        }`}
                    >
                        {day[0]}
                    </button>
                ))}
            </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div className="flex items-center space-x-2 text-slate-800 font-bold text-lg mb-2">
            <Database size={20} />
            <h2>Data Management</h2>
        </div>
        
        <button 
            onClick={handleClearData}
            className="w-full py-3 border border-red-100 bg-red-50 text-red-600 font-medium rounded-xl hover:bg-red-100 transition-colors flex items-center justify-center space-x-2"
        >
            <Trash2 size={16} />
            <span>Clear All App Data</span>
        </button>
      </div>

      {/* Save Button */}
      <div className="fixed bottom-24 right-6 left-6 z-30">
          <button 
            onClick={handleSave}
            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg shadow-xl hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center space-x-2"
          >
            {isSaved ? <Check size={24} /> : <Save size={24} />}
            <span>{isSaved ? 'Saved!' : 'Save Changes'}</span>
          </button>
      </div>

    </div>
  );
};

export default Settings;