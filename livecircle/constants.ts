import { User } from './types';

export const COLORS = {
  primary: '#10b981', // Emerald 500
  secondary: '#34d399', // Emerald 400
  danger: '#ef4444', // Red 500
  bgDark: '#0f172a', // Slate 900
  cardDark: '#1e293b', // Slate 800
};

export const MOCK_CURRENT_USER: User = {
  id: 'me',
  name: 'Alex D.',
  phone: '+1 555 0192',
  avatarUrl: 'https://picsum.photos/100/100',
  location: { lat: 40.7128, lng: -74.0060, lastUpdated: Date.now() },
  isSharing: true,
  batteryLevel: 85,
  status: 'active',
};

export const MOCK_FRIENDS: User[] = [
  {
    id: 'f1',
    name: 'Sarah Conner',
    phone: '+1 555 0101',
    avatarUrl: 'https://picsum.photos/101/101',
    location: { lat: 40.7138, lng: -74.0070, lastUpdated: Date.now() - 120000 },
    isSharing: true,
    batteryLevel: 42,
    status: 'active',
  },
  {
    id: 'f2',
    name: 'John Wick',
    phone: '+1 555 0102',
    avatarUrl: 'https://picsum.photos/102/102',
    location: { lat: 40.7118, lng: -74.0050, lastUpdated: Date.now() - 5000 },
    isSharing: true,
    batteryLevel: 90,
    status: 'active',
  },
  {
    id: 'f3',
    name: 'Ghost User',
    phone: '+1 555 0103',
    avatarUrl: 'https://picsum.photos/103/103',
    location: null, // Not sharing
    isSharing: false,
    batteryLevel: 65,
    status: 'inactive',
  },
];