import { User } from 'firebase/auth';

export interface Driver {
  id: string;
  name: string;
  category: string;
  version: string;
  size: string;
  date: string;
  status: 'pending' | 'downloading' | 'installing' | 'completed' | 'error';
  selected: boolean;
  downloadUrl?: string;
  fileName?: string;
  lastChecked?: string;
  progress?: number;
  downloadProgress?: number;
  installProgress?: number;
  speed?: string;
  eta?: string;
  subStatus?: string;
  previousVersion?: string;
  error?: string;
  installedVersion?: string;
}

export interface SystemSpec {
  label: string;
  value: string;
  icon: React.ReactNode;
}
