import React from 'react';
import { User } from '../types';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';

interface ProfileScreenProps {
  user: User;
  onToggleSharing: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, onToggleSharing, isDarkMode, onToggleTheme }) => {
  return (
    <div className="p-4 pb-24 h-full overflow-y-auto bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <div className="flex flex-col items-center mt-6 mb-8">
        <Avatar user={user} size="xl" className="mb-4 shadow-lg" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{user.name}</h1>
        <p className="text-slate-500 dark:text-slate-400">{user.phone}</p>
      </div>

      <div className="space-y-4">
        
        {/* Location Sharing Card */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${user.isSharing ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}>
                <Icon name={user.isSharing ? 'Eye' : 'EyeOff'} size={24} />
                </div>
                <div>
                <h3 className="font-medium text-slate-900 dark:text-white">Location Sharing</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{user.isSharing ? 'On • Updating continuously' : 'Off • You are invisible'}</p>
                </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={user.isSharing} onChange={onToggleSharing} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
            </div>
        </div>

        {/* Theme Toggle Card */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                   <Icon name={isDarkMode ? 'Moon' : 'Sun'} size={24} />
                </div>
                <div>
                <h3 className="font-medium text-slate-900 dark:text-white">App Theme</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{isDarkMode ? 'Dark Mode' : 'Light Mode'}</p>
                </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={isDarkMode} onChange={onToggleTheme} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-500"></div>
            </label>
            </div>
        </div>

        <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase mb-2 tracking-wider ml-1 mt-6">Account</h3>
        
        <button className="w-full bg-white dark:bg-slate-800 p-4 rounded-xl flex items-center justify-between border border-slate-200 dark:border-slate-700 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-750 transition text-slate-900 dark:text-white">
          <div className="flex items-center gap-3">
             <Icon name="Users" className="text-slate-500 dark:text-slate-400" />
             <span>Manage Friends</span>
          </div>
          <Icon name="Navigation" size={16} className="text-slate-400 dark:text-slate-500 rotate-90" />
        </button>

        <button className="w-full bg-white dark:bg-slate-800 p-4 rounded-xl flex items-center justify-between border border-slate-200 dark:border-slate-700 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-750 transition text-slate-900 dark:text-white">
          <div className="flex items-center gap-3">
             <Icon name="ShieldAlert" className="text-slate-500 dark:text-slate-400" />
             <span>Privacy & Security</span>
          </div>
          <Icon name="Navigation" size={16} className="text-slate-400 dark:text-slate-500 rotate-90" />
        </button>
      </div>

      <div className="mt-8 text-center text-xs text-slate-500 dark:text-slate-600">
        <p>LiveCircle v1.0.0 (Beta)</p>
        <p>Simulation Mode</p>
      </div>
    </div>
  );
};