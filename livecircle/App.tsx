import React, { useEffect, useState, useRef } from 'react';
import { AppScreen, User } from './types';
import { MOCK_CURRENT_USER } from './constants';
import { mockService } from './services/mockService';
import { MapScreen } from './screens/MapScreen';
import { FriendsScreen } from './screens/FriendsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { ChatScreen } from './screens/ChatScreen';
import { ChatListScreen } from './screens/ChatListScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { AddFriendScreen } from './screens/AddFriendScreen';
import { Icon } from './components/Icon';

// Silent MP3 Data URI (1 second of silence) - loops to keep background thread active
const SILENT_AUDIO_URI = "data:audio/mpeg;base64,SUQzBAAAAAABEVRGMgAAABgAAAAUAAAALwAAAAAAAAAAAAAA//4QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//uQZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAEAAABIADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMD//////////////////////////////////////////////////////////////////wAAAAA=";

const App: React.FC = () => {
  // Check if user has visited before (mock persistence)
  const [screen, setScreen] = useState<AppScreen>(AppScreen.ONBOARDING);
  const [currentUser, setCurrentUser] = useState<User>(MOCK_CURRENT_USER);
  const [friends, setFriends] = useState<User[]>([]);
  const [activeChatFriend, setActiveChatFriend] = useState<User | null>(null);
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(true);

  // References for Background Keep-Alive
  const wakeLockRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Initialize service subscription
  useEffect(() => {
    const unsubscribe = mockService.subscribe((updatedFriends) => {
      setFriends(updatedFriends);
    });
    return () => unsubscribe();
  }, []);

  // Theme Effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  // Screen Wake Lock - Keeps app running to track location continuously
  useEffect(() => {
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
          console.log('Screen Wake Lock active - Location tracking preserved');
          
          wakeLockRef.current.addEventListener('release', () => {
            console.log('Screen Wake Lock released');
          });
        }
      } catch (err: any) {
        // Wake lock can fail if tab is not visible, which is fine
        // The silent audio fallback will handle the background state
        console.debug(`Wake Lock status: ${err.name}`); 
      }
    };

    requestWakeLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && (!wakeLockRef.current || wakeLockRef.current.released)) {
        requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (wakeLockRef.current) wakeLockRef.current.release();
    };
  }, []);

  // Real-time Location Tracking
  useEffect(() => {
    if (!('geolocation' in navigator)) {
      console.warn("Geolocation is not supported by this browser.");
      return;
    }

    const options = {
      enableHighAccuracy: true, // Request best possible results (GPS)
      timeout: 20000,          // 20s timeout
      maximumAge: 0            // Force fresh location every time
    };

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        // Update local state
        setCurrentUser(prev => ({
          ...prev,
          location: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            lastUpdated: Date.now(),
            heading: position.coords.heading || 0,
            speed: position.coords.speed || 0,
          }
        }));
        
        // In a real app, we would send this location to the backend here
        // mockService.updateUserLocation(currentUser.id, position.coords);
      },
      (error) => {
        console.warn(`Geolocation warning: ${error.message} (Code: ${error.code})`);
      },
      options
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  const handleToggleSharing = () => {
    setCurrentUser(prev => ({ ...prev, isSharing: !prev.isSharing }));
  };

  // Navigation handlers
  const openChat = (friend: User) => {
    setActiveChatFriend(friend);
    setScreen(AppScreen.CHAT);
  };

  // Activate background mode (audio loop) on user interaction
  const handleOnboardingComplete = () => {
    // Play silent audio to enable background execution capability on iOS/Android
    if (audioRef.current) {
        audioRef.current.play()
            .then(() => console.log("Background audio active"))
            .catch(e => console.warn("Background audio blocked:", e));
    }
    setScreen(AppScreen.MAP);
  };

  // Nav Component
  const BottomNav = () => {
    // Hide nav on full-screen sub-pages
    if ([AppScreen.ONBOARDING, AppScreen.CHAT, AppScreen.NOTIFICATIONS, AppScreen.ADD_FRIEND].includes(screen)) return null;

    return (
      <div className="absolute bottom-0 left-0 w-full bg-white/90 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 pb-safe pt-2 flex justify-around items-center z-[500]">
        <button 
          onClick={() => setScreen(AppScreen.MAP)}
          className={`p-3 flex flex-col items-center gap-1 w-16 transition-colors ${screen === AppScreen.MAP ? 'text-emerald-500' : 'text-slate-500 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
        >
          <Icon name="Map" size={24} />
          <span className="text-[10px] font-medium">Map</span>
        </button>
        
        <button 
          onClick={() => setScreen(AppScreen.FRIENDS)}
          className={`p-3 flex flex-col items-center gap-1 w-16 transition-colors ${screen === AppScreen.FRIENDS ? 'text-emerald-500' : 'text-slate-500 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
        >
          <Icon name="Users" size={24} />
          <span className="text-[10px] font-medium">Friends</span>
        </button>

        <button 
          onClick={() => setScreen(AppScreen.CHATS)}
          className={`p-3 flex flex-col items-center gap-1 w-16 transition-colors ${screen === AppScreen.CHATS ? 'text-emerald-500' : 'text-slate-500 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
        >
          <Icon name="MessageCircle" size={24} />
          <span className="text-[10px] font-medium">Chat</span>
        </button>

        <button 
          onClick={() => setScreen(AppScreen.PROFILE)}
          className={`p-3 flex flex-col items-center gap-1 w-16 transition-colors ${screen === AppScreen.PROFILE ? 'text-emerald-500' : 'text-slate-500 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
        >
           <div className={`w-6 h-6 rounded-full overflow-hidden border ${screen === AppScreen.PROFILE ? 'border-emerald-500' : 'border-transparent'}`}>
             <img src={currentUser.avatarUrl} alt="Me" className="w-full h-full object-cover" />
           </div>
          <span className="text-[10px] font-medium">Me</span>
        </button>
      </div>
    );
  };

  return (
    <div className="w-full h-[100dvh] relative bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white overflow-hidden flex flex-col transition-colors duration-300">
      
      {/* Hidden Audio for Background Execution */}
      <audio 
        ref={audioRef} 
        loop 
        playsInline 
        muted={false} // Must be false to count as "active media", but file is silent
        src={SILENT_AUDIO_URI} 
        className="hidden"
      />

      <div className="flex-1 relative overflow-hidden">
        
        {screen === AppScreen.ONBOARDING && (
          <OnboardingScreen onComplete={handleOnboardingComplete} />
        )}

        {screen === AppScreen.MAP && (
          <MapScreen 
            currentUser={currentUser} 
            friends={friends} 
            onOpenChat={openChat}
            onOpenNotifications={() => setScreen(AppScreen.NOTIFICATIONS)}
            isDarkMode={isDarkMode}
          />
        )}
        
        {screen === AppScreen.FRIENDS && (
          <FriendsScreen 
            friends={friends} 
            onAddFriend={() => setScreen(AppScreen.ADD_FRIEND)}
          />
        )}

        {screen === AppScreen.CHATS && (
          <ChatListScreen 
            friends={friends} 
            onOpenChat={openChat} 
          />
        )}
        
        {screen === AppScreen.PROFILE && (
          <ProfileScreen 
            user={currentUser} 
            onToggleSharing={handleToggleSharing}
            isDarkMode={isDarkMode}
            onToggleTheme={toggleTheme}
          />
        )}

        {/* Sub Screens */}
        {screen === AppScreen.CHAT && activeChatFriend && (
          <ChatScreen 
            friend={activeChatFriend} 
            onBack={() => {
                setActiveChatFriend(null);
                setScreen(AppScreen.CHATS);
            }} 
          />
        )}

        {screen === AppScreen.NOTIFICATIONS && (
          <NotificationsScreen onBack={() => setScreen(AppScreen.MAP)} />
        )}

        {screen === AppScreen.ADD_FRIEND && (
          <AddFriendScreen onBack={() => setScreen(AppScreen.FRIENDS)} />
        )}

      </div>

      <BottomNav />
    </div>
  );
};

export default App;