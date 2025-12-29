import React, { useState } from 'react';
import { User } from '../types';
import { MapView } from '../components/MapView';
import { Icon } from '../components/Icon';
import { Avatar } from '../components/Avatar';
import { motion, AnimatePresence } from 'framer-motion';
import { searchMapWithGemini, MapSearchResponse } from '../services/geminiService';

interface MapScreenProps {
  currentUser: User;
  friends: User[];
  onOpenChat: (friend: User) => void;
  onOpenNotifications: () => void;
  isDarkMode: boolean;
}

export const MapScreen: React.FC<MapScreenProps> = ({ currentUser, friends, onOpenChat, onOpenNotifications, isDarkMode }) => {
  const [selectedFriend, setSelectedFriend] = useState<User | null>(null);
  
  // Search / AI State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResponse, setSearchResponse] = useState<MapSearchResponse | null>(null);

  const activeFriends = friends.filter(f => f.isSharing && f.location);

  const handleFriendClick = (friend: User) => {
    setSelectedFriend(friend);
    setIsSearchOpen(false); // Close search if opening friend details
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    // Default location if GPS not ready yet (NYC coordinates)
    const location = currentUser.location || { lat: 40.7128, lng: -74.0060 };

    setIsSearching(true);
    setSearchResponse(null);

    const result = await searchMapWithGemini(searchQuery, location);
    
    setSearchResponse(result);
    setIsSearching(false);
  };

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery('');
    setSearchResponse(null);
  };

  return (
    <div className="relative w-full h-full">
      {/* Map Layer */}
      <MapView 
        currentUser={currentUser} 
        friends={friends} 
        onFriendClick={handleFriendClick}
        isDarkMode={isDarkMode}
      />

      {/* Top Overlay Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-3 z-[400]">
         <button 
           onClick={onOpenNotifications}
           className="bg-white/90 dark:bg-slate-800/90 p-3 rounded-full text-slate-700 dark:text-white backdrop-blur-md shadow-lg border border-slate-200 dark:border-slate-700 relative hover:bg-slate-100 dark:hover:bg-slate-700 transition"
          >
            <Icon name="Bell" size={20} />
            <div className="absolute top-2 right-3 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-slate-800" />
         </button>
         
         <button 
            onClick={() => {
                setSelectedFriend(null);
                setIsSearchOpen(true);
            }}
            className="bg-emerald-500/90 p-3 rounded-full text-white backdrop-blur-md shadow-lg shadow-emerald-500/20 border border-emerald-500/50 hover:bg-emerald-500 transition"
         >
            <Icon name="Search" size={20} />
         </button>

         <button 
            className="bg-white/90 dark:bg-slate-800/90 p-3 rounded-full text-slate-700 dark:text-white backdrop-blur-md shadow-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition" 
            onClick={() => setSelectedFriend(null)}
         >
            <Icon name="LocateFixed" size={20} />
         </button>
      </div>

      {/* AI Search Panel */}
      <AnimatePresence>
        {isSearchOpen && (
           <motion.div
             initial={{ y: "100%" }}
             animate={{ y: 0 }}
             exit={{ y: "100%" }}
             transition={{ type: "spring", damping: 25, stiffness: 300 }}
             className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-t-3xl shadow-2xl z-[500] border-t border-slate-200 dark:border-slate-700 max-h-[80vh] flex flex-col text-slate-900 dark:text-white"
           >
             <div className="p-4 border-b border-slate-200 dark:border-slate-700/50 flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-500">
                    <Icon name="Map" size={18} />
                    <span className="font-bold text-sm">Ask Gemini Map AI</span>
                </div>
                <button onClick={closeSearch} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                    <Icon name="X" size={20} />
                </button>
             </div>

             <div className="p-4 overflow-y-auto flex-1">
                {/* Response Area */}
                {searchResponse && (
                    <div className="mb-6 space-y-4">
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700/50">
                            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap font-light">
                                {searchResponse.text}
                            </p>
                        </div>
                        
                        {searchResponse.places.length > 0 && (
                            <div className="space-y-2">
                                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Places Found</h4>
                                <div className="grid gap-2">
                                    {searchResponse.places.map((place, idx) => (
                                        <a 
                                            key={idx}
                                            href={place.uri}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-500/50 transition group"
                                        >
                                            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 group-hover:text-emerald-500 dark:group-hover:text-emerald-300 truncate pr-4">{place.title}</span>
                                            <Icon name="ArrowRight" size={16} className="text-slate-400 dark:text-slate-600 group-hover:text-emerald-500" />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Empty State / Suggestions */}
                {!searchResponse && !isSearching && (
                    <div className="text-center py-8 text-slate-500">
                        <Icon name="Search" size={32} className="mx-auto mb-3 opacity-20" />
                        <p className="text-sm mb-4">Search for places nearby or ask for recommendations.</p>
                        <div className="flex flex-wrap justify-center gap-2">
                            {['Coffee shops nearby', 'Gas stations', 'Italian restaurants', 'Parks'].map(suggestion => (
                                <button 
                                    key={suggestion}
                                    onClick={() => setSearchQuery(suggestion)}
                                    className="text-xs bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                
                {isSearching && (
                    <div className="flex flex-col items-center justify-center py-10">
                        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-xs text-emerald-500 animate-pulse">Consulting real-time maps...</p>
                    </div>
                )}
             </div>

             {/* Input Area */}
             <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 pb-safe">
                 <form onSubmit={handleSearchSubmit} className="flex gap-2">
                     <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="e.g. Where is the nearest pharmacy?"
                        className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition placeholder-slate-500"
                        autoFocus
                     />
                     <button 
                        type="submit"
                        disabled={!searchQuery.trim() || isSearching}
                        className="bg-emerald-500 text-white p-3 rounded-xl hover:bg-emerald-600 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/20"
                     >
                        <Icon name="Send" size={20} />
                     </button>
                 </form>
             </div>
           </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Sheet for Friend Details */}
      <AnimatePresence>
        {selectedFriend && (
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="absolute bottom-20 left-4 right-4 bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-2xl z-[500] border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-start justify-between">
              <div className="flex gap-4">
                <Avatar user={selectedFriend} size="lg" showStatus />
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedFriend.name}</h3>
                  <div className="text-slate-500 dark:text-slate-400 text-sm flex items-center gap-1 mt-1">
                    <Icon name="Navigation" size={14} />
                    <span>0.5 mi away</span>
                    <span className="mx-1">•</span>
                    <span>Just now</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                     <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${selectedFriend.batteryLevel < 20 ? 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400' : 'bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400'}`}>
                        <Icon name="Battery" size={12} />
                        {selectedFriend.batteryLevel}%
                     </div>
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedFriend(null)} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white">
                <Icon name="X" />
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mt-4">
              <button className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 rounded-lg font-medium text-sm transition">
                Directions
              </button>
              <button 
                onClick={() => onOpenChat(selectedFriend)}
                className="bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-900 dark:text-white py-2 rounded-lg font-medium text-sm transition flex items-center justify-center gap-2"
              >
                <Icon name="MessageCircle" size={16} />
                Message
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nearby Friends Floating List (when no friend selected AND search is closed) */}
      {!selectedFriend && !isSearchOpen && (
        <div className="absolute bottom-24 left-0 w-full px-4 overflow-x-auto z-[400] no-scrollbar">
           <div className="flex gap-3">
             {activeFriends.map(friend => (
                <div key={friend.id} onClick={() => handleFriendClick(friend)} className="flex flex-col items-center min-w-[64px]">
                   <Avatar user={friend} size="md" className="ring-2 ring-white dark:ring-slate-800" />
                   <span className="text-xs mt-1 text-white shadow-black drop-shadow-md truncate w-full text-center">{friend.name.split(' ')[0]}</span>
                </div>
             ))}
           </div>
        </div>
      )}
    </div>
  );
};