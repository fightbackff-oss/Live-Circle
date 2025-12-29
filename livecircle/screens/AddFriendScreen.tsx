import React, { useState } from 'react';
import { Icon } from '../components/Icon';
import { mockService } from '../services/mockService';
import { User } from '../types';
import { Avatar } from '../components/Avatar';

interface AddFriendScreenProps {
  onBack: () => void;
}

export const AddFriendScreen: React.FC<AddFriendScreenProps> = ({ onBack }) => {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'idle' | 'searching' | 'results' | 'empty'>('idle');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.length < 3) return;
    
    setStatus('searching');
    setSearchResults([]);
    
    try {
      const results = await mockService.searchUsers(query);
      setSearchResults(results);
      setStatus(results.length > 0 ? 'results' : 'empty');
    } catch (err) {
      setStatus('empty');
    }
  };

  const handleAddUser = (user: User) => {
    const success = mockService.addFriend(user);
    if (success) {
      setAddedIds(prev => new Set(prev).add(user.id));
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <div className="p-4 flex items-center gap-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-transparent">
        <button onClick={onBack} className="p-2 -ml-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
          <Icon name="ChevronLeft" />
        </button>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Add Friend</h1>
      </div>

      <div className="p-4 space-y-6 flex-1 overflow-y-auto">
        {/* Invite Code Card */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-center shadow-lg">
          <p className="text-emerald-100 text-sm mb-2 font-medium">YOUR INVITE CODE</p>
          <h2 className="text-4xl font-mono font-bold text-white tracking-widest mb-4">ALEX-92</h2>
          <button className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 mx-auto transition">
            <Icon name="Share2" size={16} />
            Share Code
          </button>
        </div>

        {/* Search Input */}
        <div>
          <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase mb-3">Find People</h3>
          <form onSubmit={handleSearch} className="flex gap-2">
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter name or invite code..."
              className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl px-4 py-3 outline-none focus:border-emerald-500 transition shadow-sm"
            />
            <button 
              type="submit" 
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm"
              disabled={status === 'searching'}
            >
              {status === 'searching' ? (
                <div className="animate-spin w-6 h-6 border-2 border-slate-400 border-t-transparent rounded-full" />
              ) : (
                <Icon name="Search" />
              )}
            </button>
          </form>
        </div>

        {/* Results Area */}
        <div className="space-y-4">
          {status === 'searching' && (
             <div className="text-center py-8">
               <p className="text-slate-500 text-sm">Searching directory...</p>
             </div>
          )}

          {status === 'empty' && (
            <div className="text-center py-8 bg-white dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
              <Icon name="User" size={32} className="mx-auto mb-2 text-slate-400 dark:text-slate-600" />
              <p className="text-slate-500 dark:text-slate-400">No users found.</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Try a different name or code.</p>
            </div>
          )}

          {status === 'results' && (
            <div className="space-y-3">
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Search Results</h3>
              {searchResults.map(user => {
                const isAdded = addedIds.has(user.id);
                return (
                  <div key={user.id} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <Avatar user={user} size="md" />
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white">{user.name}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{user.phone}</p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleAddUser(user)}
                      disabled={isAdded}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${
                        isAdded 
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20' 
                          : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Icon name="Check" size={16} />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Icon name="Plus" size={16} />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};