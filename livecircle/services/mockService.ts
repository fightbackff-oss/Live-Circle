import { User, Message, Notification } from '../types';
import { MOCK_FRIENDS, MOCK_CURRENT_USER } from '../constants';

// Simulating a "Backend + Database" service
class MockService {
  private friends: User[] = [...MOCK_FRIENDS];
  // "Database" Tables
  private messages: Record<string, Message[]> = {
    'f1': [
        { id: 'm1', senderId: 'f1', text: 'Hey, are you close?', timestamp: Date.now() - 3600000, isRead: true },
        { id: 'm2', senderId: 'me', text: 'Yeah, 5 mins away.', timestamp: Date.now() - 3500000, isRead: true }
    ],
    'f2': [
        { id: 'm3', senderId: 'f2', text: 'Battery dying, see you soon!', timestamp: Date.now() - 7200000, isRead: false }
    ]
  }; // Key is friendId

  private notifications: Notification[] = [
    { id: 'n1', type: 'system', title: 'Welcome', message: 'Welcome to LiveCircle!', timestamp: Date.now() - 100000, read: false },
    { id: 'n2', type: 'alert', title: 'Battery Low', message: 'Sarah Conner has 15% battery remaining.', timestamp: Date.now() - 500000, read: true }
  ];
  
  private listeners: ((friends: User[]) => void)[] = [];

  constructor() {
    // Simulate websocket updates for friend locations
    setInterval(() => {
      this.simulateMovement();
    }, 2000);

    // Simulate random incoming messages
    setInterval(() => {
        if(Math.random() > 0.95) this.simulateIncomingMessage();
    }, 5000);
  }

  // --- LOCATION SERVICES ---

  private simulateMovement() {
    this.friends = this.friends.map(friend => {
      if (!friend.isSharing || !friend.location) return friend;
      const latMove = (Math.random() - 0.5) * 0.0005;
      const lngMove = (Math.random() - 0.5) * 0.0005;
      return {
        ...friend,
        location: {
          ...friend.location,
          lat: friend.location.lat + latMove,
          lng: friend.location.lng + lngMove,
          lastUpdated: Date.now(),
        }
      };
    });
    this.notifyListeners();
  }

  subscribe(callback: (friends: User[]) => void) {
    this.listeners.push(callback);
    callback(this.friends);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  notifyListeners() {
    this.listeners.forEach(cb => cb(this.friends));
  }

  // --- CHAT SERVICES ---

  getMessages(friendId: string): Message[] {
    return this.messages[friendId] || [];
  }

  sendMessage(friendId: string, text: string) {
    if (!this.messages[friendId]) this.messages[friendId] = [];
    
    const newMessage: Message = {
        id: Date.now().toString(),
        senderId: 'me',
        text,
        timestamp: Date.now(),
        isRead: true
    };
    
    this.messages[friendId].push(newMessage);
    
    // Auto-reply simulation
    setTimeout(() => {
        this.receiveMessage(friendId, "Got it! Thanks for letting me know.");
    }, 2000);

    return newMessage;
  }

  private receiveMessage(friendId: string, text: string) {
      if (!this.messages[friendId]) this.messages[friendId] = [];
      const msg: Message = {
          id: Date.now().toString(),
          senderId: friendId,
          text,
          timestamp: Date.now(),
          isRead: false
      };
      this.messages[friendId].push(msg);
      // Trigger update (in a real app this would be a separate subscription)
  }

  private simulateIncomingMessage() {
      // Logic to pick random friend and send message
  }

  // --- NOTIFICATION SERVICES ---

  getNotifications(): Notification[] {
      return this.notifications.sort((a,b) => b.timestamp - a.timestamp);
  }

  addNotification(n: Notification) {
      this.notifications.unshift(n);
  }

  markAllNotificationsRead() {
      this.notifications.forEach(n => n.read = true);
  }

  // --- USER SERVICES ---
  
  // Backend search simulation
  searchUsers(query: string): Promise<User[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!query || query.length < 3) {
            resolve([]); 
            return;
        }

        const normalizedQuery = query.toLowerCase();
        const results: User[] = [];

        // 1. Simulate finding by exact code (if it looks like a code)
        if (query.includes('-') || (query.length === 6 && !isNaN(Number(query)))) {
           results.push({
              id: `u_${Date.now()}_code`,
              name: 'Unknown User',
              phone: query.toUpperCase(),
              avatarUrl: `https://picsum.photos/200?random=${query}`,
              location: { lat: 40.7128, lng: -74.0060, lastUpdated: Date.now() },
              isSharing: true,
              batteryLevel: 95,
              status: 'active'
           });
        } 
        
        // 2. Simulate finding by name (Mock Database Query)
        // Always return some results for demo purposes if query is standard text
        if (!query.includes('-')) {
            results.push({
                id: `u_${Date.now()}_1`,
                name: query.charAt(0).toUpperCase() + query.slice(1) + ' Smith',
                phone: '+1 555 ' + Math.floor(1000 + Math.random() * 9000),
                avatarUrl: `https://picsum.photos/200?random=${Date.now()}`,
                location: { lat: 40.7128, lng: -74.0060, lastUpdated: Date.now() },
                isSharing: true,
                batteryLevel: 82,
                status: 'active'
            });
            
            results.push({
                id: `u_${Date.now()}_2`,
                name: query.charAt(0).toUpperCase() + query.slice(1) + 'son',
                phone: '+1 555 ' + Math.floor(1000 + Math.random() * 9000),
                avatarUrl: `https://picsum.photos/200?random=${Date.now()+1}`,
                location: null,
                isSharing: false,
                batteryLevel: 45,
                status: 'inactive'
            });
        }

        resolve(results);
      }, 800);
    });
  }

  addFriend(user: User): boolean {
      if (this.friends.find(f => f.id === user.id)) {
          return false; // Already friends
      }
      
      // Add to list
      this.friends.push(user);
      
      // Notify
      this.notifyListeners();
      
      // Create a system notification
      this.addNotification({
          id: Date.now().toString(),
          type: 'friend_req',
          title: 'New Friend Added',
          message: `You started sharing location with ${user.name}.`,
          timestamp: Date.now(),
          read: false
      });
      
      return true;
  }
}

export const mockService = new MockService();