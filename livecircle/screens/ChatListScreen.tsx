import React, { useEffect, useState } from 'react';
import { User, Message } from '../types';
import { mockService } from '../services/mockService';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';

interface ChatListScreenProps {
  friends: User[];
  onOpenChat: (friend: User) => void;
}

export const ChatListScreen: React.FC<ChatListScreenProps> = ({ friends, onOpenChat }) => {
  const [recentMessages, setRecentMessages] = useState<Record<string, Message>>({});

  useEffect(() => {
    // Load last message for each friend
    const loadLastMessages = () => {
      const lastMsgs: Record<string, Message> = {};
      friends.forEach(friend => {
        const msgs = mockService.getMessages(friend.id);
        if (msgs.length > 0) {
          lastMsgs[friend.id] = msgs[msgs.length - 1];
        }
      });
      setRecentMessages(lastMsgs);
    };

    loadLastMessages();
    const interval = setInterval(loadLastMessages, 2000);
    return () => clearInterval(interval);
  }, [friends]);

  // Sort friends by last message timestamp (most recent first)
  // Friends with no messages go to the bottom
  const sortedFriends = [...friends].sort((a, b) => {
    const msgA = recentMessages[a.id];
    const msgB = recentMessages[b.id];
    const timeA = msgA ? msgA.timestamp : 0;
    const timeB = msgB ? msgB.timestamp : 0;
    return timeB - timeA;
  });

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 pb-20 transition-colors duration-300">
      <div className="p-4 flex items-center justify-between bg-white dark:bg-slate-900 sticky top-0 z-10 border-b border-slate-200 dark:border-transparent">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Chats</h1>
        <button className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full text-emerald-500 shadow-sm border border-slate-200 dark:border-slate-700">
           <Icon name="Plus" size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 space-y-2 mt-2">
        {sortedFriends.map(friend => {
           const lastMsg = recentMessages[friend.id];
           return (
             <div 
               key={friend.id} 
               onClick={() => onOpenChat(friend)}
               className="flex items-center gap-4 p-3 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 active:bg-slate-100 dark:active:bg-slate-800 transition cursor-pointer shadow-sm"
             >
               <Avatar user={friend} size="md" showStatus />
               <div className="flex-1 min-w-0">
                 <div className="flex justify-between items-baseline mb-1">
                   <h3 className="font-bold text-slate-900 dark:text-white text-sm truncate">{friend.name}</h3>
                   {lastMsg && (
                     <span className="text-[10px] text-slate-500">
                       {new Date(lastMsg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                     </span>
                   )}
                 </div>
                 <p className={`text-xs truncate ${lastMsg && !lastMsg.isRead && lastMsg.senderId !== 'me' ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-500 dark:text-slate-400'}`}>
                   {lastMsg ? (
                     <>
                       {lastMsg.senderId === 'me' && <span className="text-emerald-500">You: </span>}
                       {lastMsg.text}
                     </>
                   ) : (
                     <span className="text-slate-400 dark:text-slate-600 italic">Start a conversation</span>
                   )}
                 </p>
               </div>
               {lastMsg && !lastMsg.isRead && lastMsg.senderId !== 'me' && (
                 <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
               )}
             </div>
           );
        })}
        
        {sortedFriends.length === 0 && (
           <div className="text-center mt-20 text-slate-500">
              <p>No friends yet.</p>
           </div>
        )}
      </div>
    </div>
  );
};