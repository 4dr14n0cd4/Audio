export type AudioCategory = 'Geral' | 'Warzone / FPS' | 'Memes' | 'Voz & Reações' | 'Efeitos' | 'Favoritos';

export interface SoundItem {
  id: string;
  name: string;
  category: AudioCategory;
  hotkey: string; // e.g., 'Numpad1', 'F1', 'Ctrl+Alt+1'
  hotkeyDisplay: string; // e.g., 'NUM 1', 'F1', 'CTRL+ALT+1'
  volume: number; // 0 to 1
  pitch: number; // 0.5 to 2.0 (playbackRate)
  trimStart: number; // seconds
  trimEnd: number; // seconds (0 means full duration)
  loop: boolean;
  duration: number; // seconds
  playCount: number;
  favorite?: boolean;
  createdAt: number;
  sourceType: 'built-in' | 'synthesized' | 'custom';
  audioBlobId?: string; // Key in IndexedDB for custom uploads
  audioUrl?: string; // Pre-loaded URL or blob URL
}

export interface SoundboardProfile {
  id: string;
  name: string;
  sounds: SoundItem[];
  masterVolume: number;
  stopAllHotkey: string;
  stopAllHotkeyDisplay: string;
  micMonitoring: boolean;
  micVolume: number;
  theme: 'dark' | 'midnight' | 'cyber';
  layout: 'list' | 'grid';
}

export interface AudioStats {
  isPlaying: boolean;
  activeCount: number;
  lastPlayedName: string | null;
}
