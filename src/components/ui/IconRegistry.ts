import { 
  User, 
  ShieldAlert, 
  HardDrive, 
  Database, 
  Activity, 
  MessageSquare, 
  Settings, 
  Terminal, 
  HelpCircle,
  Server,
  Cpu,
  Globe,
  Lock
} from 'lucide-react';
import { ElementType } from 'react';

// Explicit registry of allowed icons.
// Prevents arbitrary strings from crashing the app and ensures tree-shaking works.
export const ICON_REGISTRY: Record<string, ElementType> = {
  User,
  ShieldAlert,
  HardDrive,
  Database,
  Activity,
  MessageSquare,
  Settings,
  Terminal,
  HelpCircle,
  Server,
  Cpu,
  Globe,
  Lock
};
