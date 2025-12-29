
export interface KhataItem {
  id: string;
  name: string;
  price: number;
  timestamp: number;
  attachmentUrl?: string; // Data URL for image or video
  attachmentType?: 'image' | 'video';
}

export interface Store {
  id: string;
  name: string;
  items: KhataItem[];
  total: number;
}

export interface OwnerVideo {
  id: string;
  title: string;
  videoUrl: string;
  timestamp: number;
}

export type AppMode = 'USER' | 'OWNER';

export interface UserProfile {
  name: string;
  photoUrl: string | null;
}

export interface SecuritySettings {
  pin: string | null;
  isEnabled: boolean;
}
