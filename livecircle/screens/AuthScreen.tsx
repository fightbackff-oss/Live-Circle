import React, { useState } from 'react';
import { Icon } from '../components/Icon';

interface SetupScreenProps {
  onComplete: (name: string, phone: string) => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    
    setIsLoading(true);
    // Simulate a brief delay for UX
    setTimeout(() => {
      onComplete(name, phone);
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-gradient-to-b from-slate-900 to-slate-800 text-center">
      <div className="mb-8 p-6 rounded-full bg-blue-500/10 border-2 border-blue-500 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
         <Icon name="User" size={48} className="text-blue-500" />
      </div>
      
      <h1 className="text-3xl font-bold mb-2">Welcome</h1>
      <p className="text-slate-400 mb-8 max-w-[250px]">Create your profile to start sharing your location with friends.</p>

      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <div className="text-left">
          <label className="text-xs text-slate-400 font-bold ml-1 uppercase">Your Name</label>
          <input 
            type="text" 
            placeholder="e.g. Alex Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-lg text-white placeholder-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition"
            required
          />
        </div>

        <div className="text-left">
          <label className="text-xs text-slate-400 font-bold ml-1 uppercase">Phone Number</label>
          <input 
            type="tel" 
            placeholder="+1 555 000 0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-lg text-white placeholder-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition"
            required
          />
          <p className="text-xs text-slate-500 mt-2 ml-1">Used so friends can find you.</p>
        </div>

        <button 
          type="submit" 
          disabled={isLoading || !name || !phone}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed mt-4"
        >
          {isLoading ? 'Setting up...' : 'Continue'}
        </button>
      </form>
    </div>
  );
};