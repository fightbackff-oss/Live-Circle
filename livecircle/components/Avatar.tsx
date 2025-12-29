import React from 'react';
import { User } from '../types';

interface AvatarProps {
  user?: User; // Optional to allow skeletons
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showStatus?: boolean;
  className?: string;
  onClick?: () => void;
}

export const Avatar: React.FC<AvatarProps> = ({ user, size = 'md', showStatus = false, className = '', onClick }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
  };

  const statusColor = user?.status === 'active' 
      ? 'bg-green-500' 
      : 'bg-gray-500';

  if (!user) {
    return <div className={`${sizeClasses[size]} rounded-full bg-slate-700 ${className}`} />;
  }

  return (
    <div className={`relative inline-block ${className}`} onClick={onClick}>
      <img 
        src={user.avatarUrl} 
        alt={user.name} 
        className={`${sizeClasses[size]} rounded-full object-cover border-2 border-slate-700 bg-slate-800`}
      />
      {showStatus && (
        <span className={`absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-slate-900 ${statusColor}`} />
      )}
    </div>
  );
};