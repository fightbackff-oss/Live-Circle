import React from 'react';
import { User } from '../types';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';

interface FriendsScreenProps {
  friends: User[];
  onAddFriend: () => void;
}

export const FriendsScreen: React.FC<FriendsScreenProps> = ({ friends, onAddFriend }) => {
  return (
    <div className="p-4 pb-24 h-full overflow-y-auto bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Friends</h1>
        <button 
          onClick={onAddFriend}
          className="bg-emerald-500 p-2 rounded-full text-white shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 transition"
        >
          <Icon name="Plus" size={24} />
        </button>
      </div>

      {/* Requests Section Placeholder */}
      <div className="mb-6">
        <h2 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase mb-3 tracking-wider">Requests</h2>
        <div className="bg-white dark:bg-slate-800/50 rounded-xl p-4 text-center text-slate-400 dark:text-slate-500 text-sm border border-slate-200 dark:border-slate-700 border-dashed">
          No pending requests
        </div>
      </div>

      {/* List Section */}
      <div>
        <h2 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase mb-3 tracking-wider">All Friends ({friends.length})</h2>
        <div className="space-y-3">
          {friends.map(friend => (
            <div key={friend.id} className="bg-white dark:bg-slate-800 rounded-xl p-3 flex items-center justify-between border border-slate-200 dark:border-slate-700/50 shadow-sm">
              <div className="flex items-center gap-3">
                <Avatar user={friend} size="md" showStatus />
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-white">{friend.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {friend.isSharing 
                      ? friend.location ? 'Nearby • 2m ago' : 'Location available'
                      : 'Location paused'
                    }
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                 {friend.isSharing ? (
                   <button className="p-2 bg-emerald-100 dark:bg-slate-700 rounded-full text-emerald-600 dark:text-emerald-400">
                     <Icon name="Navigation" size={18} />
                   </button>
                 ) : (
                   <button className="p-2 bg-slate-100 dark:bg-slate-700/50 rounded-full text-slate-400 dark:text-slate-500" disabled>
                     <Icon name="EyeOff" size={18} />
                   </button>
                 )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};