import React from 'react';
import { 
  Map, 
  Users, 
  Settings, 
  User, 
  Navigation, 
  Battery, 
  BatteryCharging, 
  ShieldAlert, 
  Menu,
  X,
  Plus,
  LocateFixed,
  Eye,
  EyeOff,
  LogOut,
  Bell,
  MessageCircle,
  ChevronLeft,
  Send,
  Search,
  Check,
  Trash,
  Share2,
  ArrowRight,
  Sun,
  Moon,
  Phone,
  Video,
  MoreVertical,
  Paperclip,
  Smile,
  CheckCheck,
  Image as ImageIcon,
  Mic
} from 'lucide-react';

export const Icons = {
  Map,
  Users,
  Settings,
  User,
  Navigation,
  Battery,
  BatteryCharging,
  ShieldAlert,
  Menu,
  X,
  Plus,
  LocateFixed,
  Eye,
  EyeOff,
  LogOut,
  Bell,
  MessageCircle,
  ChevronLeft,
  Send,
  Search,
  Check,
  Trash,
  Share2,
  ArrowRight,
  Sun,
  Moon,
  Phone,
  Video,
  MoreVertical,
  Paperclip,
  Smile,
  CheckCheck,
  Image: ImageIcon,
  Mic
};

interface IconProps {
  name: keyof typeof Icons;
  size?: number;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, size = 24, className }) => {
  const LucideIcon = Icons[name];
  return <LucideIcon size={size} className={className} />;
};