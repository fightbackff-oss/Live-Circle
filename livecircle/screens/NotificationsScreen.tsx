import React, { useEffect, useState } from 'react';
import { Notification } from '../types';
import { Icon } from '../components/Icon';
import { mockService } from '../services/mockService';

interface NotificationsScreenProps {
  onBack: () => void;
}

export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({ onBack }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    setNotifications(mockService.getNotifications());
    mockService.markAllNotificationsRead();
  }, []);

  const getIconForType = (type: Notification['type']) => {
    switch (type) {
      case 'alert': return 'Battery';
      case 'friend_req': return 'Users';
      default: return 'Bell';
    }
  };

  const getColorForType = (type: Notification['type']) => {
    switch (type) {
      case 'alert': return 'text-orange-500 bg-orange-100 dark:bg-orange-500/10';
      case 'friend_req': return 'text-emerald-500 bg-emerald-100 dark:bg-emerald-500/10';
      default: return 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/50';
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <div className="p-4 flex items-center gap-4 bg-white dark:bg-slate-900 sticky top-0 z-10 border-b border-slate-200 dark:border-transparent">
        <button onClick={onBack} className="p-2 -ml-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
          <Icon name="ChevronLeft" />
        </button>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Notifications</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {notifications.length === 0 ? (
          <div className="text-center text-slate-500 mt-20">
             <Icon name="Bell" size={48} className="mx-auto mb-4 opacity-20" />
             <p>No notifications yet</p>
          </div>
        ) : (
          notifications.map(n => (
            <div key={n.id} className="bg-white dark:bg-slate-800 rounded-xl p-4 flex gap-4 border border-slate-200 dark:border-slate-700/50 shadow-sm">
              <div className={`p-3 rounded-full h-fit ${getColorForType(n.type)}`}>
                <Icon name={getIconForType(n.type) as any} size={20} />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">{n.title}</h3>
                  <span className="text-[10px] text-slate-500">{new Date(n.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{n.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};