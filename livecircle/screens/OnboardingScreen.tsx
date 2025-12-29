import React, { useState } from 'react';
import { Icon } from '../components/Icon';

interface OnboardingScreenProps {
  onComplete: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  const slides = [
    {
      icon: 'Map',
      title: 'Real-time Tracking',
      desc: 'See exactly where your friends and family are in real-time on a private map.'
    },
    {
      icon: 'Battery',
      title: 'Battery Status',
      desc: 'Know when a loved one’s phone is running low on battery.'
    }
  ];

  const handleNext = () => {
    if (step < slides.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-900 relative overflow-hidden transition-colors duration-300">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[30%] bg-emerald-500/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[30%] bg-blue-500/20 rounded-full blur-[100px]" />

      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center z-10">
        <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-emerald-500/10 border border-slate-200 dark:border-slate-700">
          <Icon name={slides[step].icon as any} size={48} className="text-emerald-500" />
        </div>
        
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">{slides[step].title}</h2>
        <p className="text-slate-500 dark:text-slate-400 text-lg leading-relaxed">{slides[step].desc}</p>
      </div>

      <div className="p-8 z-10">
        <div className="flex justify-center gap-2 mb-8">
          {slides.map((_, i) => (
            <div 
              key={i} 
              className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-emerald-500' : 'w-2 bg-slate-300 dark:bg-slate-700'}`}
            />
          ))}
        </div>

        <button 
          onClick={handleNext}
          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg transition flex items-center justify-center gap-2"
        >
          <span>{step === slides.length - 1 ? 'Get Started' : 'Next'}</span>
          <Icon name="ArrowRight" size={20} />
        </button>
      </div>
    </div>
  );
};