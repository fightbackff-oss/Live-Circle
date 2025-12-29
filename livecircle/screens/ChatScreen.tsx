import React, { useState, useEffect, useRef } from 'react';
import { User, Message } from '../types';
import { Icon } from '../components/Icon';
import { Avatar } from '../components/Avatar';
import { mockService } from '../services/mockService';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatScreenProps {
  friend: User;
  onBack: () => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ friend, onBack }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const previousMessageCount = useRef(0);

  // Poll for messages and simulate typing status
  useEffect(() => {
    // Load initial messages
    setMessages(mockService.getMessages(friend.id));
    
    const interval = setInterval(() => {
        const currentMsgs = mockService.getMessages(friend.id);
        
        // Detect if a new message arrived from friend to stop typing indicator
        if (currentMsgs.length > previousMessageCount.current) {
            const lastMsg = currentMsgs[currentMsgs.length - 1];
            if (lastMsg.senderId === friend.id) {
                setIsTyping(false);
            }
        }
        
        setMessages([...currentMsgs]);
        previousMessageCount.current = currentMsgs.length;
    }, 1000);

    return () => clearInterval(interval);
  }, [friend.id]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    
    mockService.sendMessage(friend.id, inputText);
    setInputText('');
    setMessages(mockService.getMessages(friend.id));
    
    // Simulate friend starting to type shortly after I send
    setTimeout(() => {
        setIsTyping(true);
    }, 800);
  };

  // Helper to group messages by date
  const groupMessagesByDate = (msgs: Message[]) => {
    const groups: { [key: string]: Message[] } = {};
    msgs.forEach(msg => {
        const date = new Date(msg.timestamp);
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(today.getDate() - 1);

        let dateKey = date.toLocaleDateString();
        if (date.toDateString() === today.toDateString()) dateKey = 'Today';
        else if (date.toDateString() === yesterday.toDateString()) dateKey = 'Yesterday';

        if (!groups[dateKey]) groups[dateKey] = [];
        groups[dateKey].push(msg);
    });
    return groups;
  };

  const messageGroups = groupMessagesByDate(messages);

  return (
    <div className="flex flex-col h-full bg-[#ece5dd] dark:bg-slate-950 transition-colors duration-300 relative">
      {/* Chat Wallpaper Pattern Overlay */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/subtle-dark-vertical.png')] dark:opacity-[0.1]" />

      {/* Header */}
      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 z-20 shadow-sm">
        <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 -ml-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            <Icon name="ChevronLeft" size={26} />
            </button>
            <div className="relative">
                <Avatar user={friend} size="md" />
                {friend.status === 'active' && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></span>
                )}
            </div>
            <div className="flex flex-col cursor-pointer">
            <h3 className="font-bold text-slate-900 dark:text-white text-base leading-tight">{friend.name}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
                {isTyping ? <span className="text-emerald-500 font-medium">typing...</span> : (friend.status === 'active' ? 'Online' : 'Last seen recently')}
            </p>
            </div>
        </div>
        
        <div className="flex items-center gap-4 text-emerald-500">
            <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition"><Icon name="Video" size={22} /></button>
            <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition"><Icon name="Phone" size={20} /></button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 z-10 relative space-y-6">
        {Object.keys(messageGroups).map((dateKey) => (
            <div key={dateKey}>
                {/* Date Divider */}
                <div className="flex justify-center mb-6 sticky top-0 z-10">
                    <span className="bg-slate-200/80 dark:bg-slate-800/80 backdrop-blur text-slate-600 dark:text-slate-300 text-[11px] font-bold px-3 py-1 rounded-full shadow-sm uppercase tracking-wide">
                        {dateKey}
                    </span>
                </div>

                <div className="space-y-1">
                    {messageGroups[dateKey].map((msg, index, arr) => {
                        const isMe = msg.senderId === 'me';
                        const isLastInGroup = index === arr.length - 1 || arr[index + 1].senderId !== msg.senderId;
                        const isFirstInGroup = index === 0 || arr[index - 1].senderId !== msg.senderId;

                        return (
                            <div 
                                key={msg.id} 
                                className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'} mb-1`}
                            >
                                <div className={`flex max-w-[80%] ${isMe ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
                                    
                                    {/* Avatar (only show for friend's last message in a sequence) */}
                                    {!isMe && (
                                        <div className="w-8 flex-shrink-0">
                                            {isLastInGroup ? <Avatar user={friend} size="sm" /> : <div className="w-8" />}
                                        </div>
                                    )}

                                    {/* Bubble */}
                                    <div 
                                        className={`px-4 py-2 relative shadow-sm text-[15px] leading-relaxed break-words
                                            ${isMe 
                                                ? 'bg-emerald-600 text-white rounded-l-2xl rounded-tr-2xl' 
                                                : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-r-2xl rounded-tl-2xl'
                                            }
                                            ${isLastInGroup && isMe ? 'rounded-br-sm' : ''}
                                            ${isLastInGroup && !isMe ? 'rounded-bl-sm' : ''}
                                            ${!isLastInGroup ? (isMe ? 'rounded-br-2xl' : 'rounded-bl-2xl') : ''}
                                        `}
                                    >
                                        <span>{msg.text}</span>
                                        
                                        {/* Metadata (Time + Receipt) */}
                                        <div className={`flex items-center justify-end gap-1 mt-1 select-none ${isMe ? 'text-emerald-100/80' : 'text-slate-400'}`}>
                                            <span className="text-[10px]">
                                                {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </span>
                                            {isMe && (
                                                <Icon 
                                                    name={msg.isRead ? "CheckCheck" : "Check"} 
                                                    size={14} 
                                                    className={msg.isRead ? "text-blue-200" : ""}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        ))}

        {/* Typing Indicator */}
        <AnimatePresence>
            {isTyping && (
                <motion.div 
                    initial={{ opacity: 0, y: 10 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    exit={{ opacity: 0, y: 10 }}
                    className="flex justify-start mb-4 pl-10"
                >
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-bl-sm shadow-sm border border-slate-100 dark:border-slate-700/50 flex items-center gap-1">
                        <motion.div 
                            animate={{ scale: [1, 1.2, 1] }} 
                            transition={{ repeat: Infinity, duration: 0.8 }} 
                            className="w-2 h-2 bg-slate-400 rounded-full" 
                        />
                        <motion.div 
                            animate={{ scale: [1, 1.2, 1] }} 
                            transition={{ repeat: Infinity, duration: 0.8, delay: 0.2 }} 
                            className="w-2 h-2 bg-slate-400 rounded-full" 
                        />
                        <motion.div 
                            animate={{ scale: [1, 1.2, 1] }} 
                            transition={{ repeat: Infinity, duration: 0.8, delay: 0.4 }} 
                            className="w-2 h-2 bg-slate-400 rounded-full" 
                        />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
        
        <div ref={messagesEndRef} className="h-2" />
      </div>

      {/* Input Area */}
      <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-3 pb-safe z-20">
        <form onSubmit={handleSend} className="flex items-end gap-2 max-w-4xl mx-auto">
          <button type="button" className="p-3 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition">
             <Icon name="Plus" size={24} />
          </button>
          
          <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center px-4 py-2 border border-transparent focus-within:border-emerald-500/50 focus-within:bg-white dark:focus-within:bg-slate-800 transition-all">
             <input 
                type="text" 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Message"
                className="flex-1 bg-transparent text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none max-h-32 py-2"
                autoFocus
             />
             <button type="button" className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition">
                <Icon name="Smile" size={24} />
             </button>
          </div>

          <button 
            type="submit" 
            disabled={!inputText.trim()}
            className={`p-3 rounded-full shadow-lg transition-all duration-200 flex items-center justify-center
                ${inputText.trim() 
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white transform scale-100' 
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                }`}
          >
            {inputText.trim() ? <Icon name="Send" size={20} className="ml-0.5" /> : <Icon name="Mic" size={20} />}
          </button>
        </form>
      </div>
    </div>
  );
};