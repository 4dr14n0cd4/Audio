import { SoundItem, SoundboardProfile } from '../types';

const DB_NAME = 'SoundpadProDB';
const DB_VERSION = 1;

export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('audioBlobs')) {
        db.createObjectStore('audioBlobs');
      }
      if (!db.objectStoreNames.contains('profiles')) {
        db.createObjectStore('profiles');
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveAudioBlob(id: string, arrayBuffer: ArrayBuffer): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('audioBlobs', 'readwrite');
    const store = tx.objectStore('audioBlobs');
    const req = store.put(arrayBuffer, id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function getAudioBlob(id: string): Promise<ArrayBuffer | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('audioBlobs', 'readonly');
    const store = tx.objectStore('audioBlobs');
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteAudioBlob(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('audioBlobs', 'readwrite');
    const store = tx.objectStore('audioBlobs');
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export const DEFAULT_SOUNDS: SoundItem[] = [
  {
    id: 'warzone-hitmarker',
    name: 'WZ Hitmarker',
    category: 'Warzone / FPS',
    hotkey: 'Numpad1',
    hotkeyDisplay: 'NUM 1',
    volume: 0.9,
    pitch: 1.0,
    trimStart: 0,
    trimEnd: 0,
    loop: false,
    duration: 0.08,
    playCount: 14,
    favorite: true,
    createdAt: Date.now() - 100000,
    sourceType: 'synthesized',
  },
  {
    id: 'warzone-headshot',
    name: 'WZ Headshot Dink',
    category: 'Warzone / FPS',
    hotkey: 'Numpad2',
    hotkeyDisplay: 'NUM 2',
    volume: 0.95,
    pitch: 1.0,
    trimStart: 0,
    trimEnd: 0,
    loop: false,
    duration: 0.35,
    playCount: 28,
    favorite: true,
    createdAt: Date.now() - 90000,
    sourceType: 'synthesized',
  },
  {
    id: 'warzone-ping',
    name: 'Tactical Ping',
    category: 'Warzone / FPS',
    hotkey: 'Numpad3',
    hotkeyDisplay: 'NUM 3',
    volume: 0.8,
    pitch: 1.0,
    trimStart: 0,
    trimEnd: 0,
    loop: false,
    duration: 0.25,
    playCount: 8,
    createdAt: Date.now() - 80000,
    sourceType: 'synthesized',
  },
  {
    id: 'mlg-airhorn',
    name: 'MLG Airhorn',
    category: 'Memes',
    hotkey: 'Numpad4',
    hotkeyDisplay: 'NUM 4',
    volume: 0.85,
    pitch: 1.0,
    trimStart: 0,
    trimEnd: 0,
    loop: false,
    duration: 1.1,
    playCount: 42,
    favorite: true,
    createdAt: Date.now() - 70000,
    sourceType: 'synthesized',
  },
  {
    id: 'bruh-sound',
    name: 'Bruh Sound',
    category: 'Memes',
    hotkey: 'Numpad5',
    hotkeyDisplay: 'NUM 5',
    volume: 0.9,
    pitch: 1.0,
    trimStart: 0,
    trimEnd: 0,
    loop: false,
    duration: 0.8,
    playCount: 31,
    favorite: true,
    createdAt: Date.now() - 60000,
    sourceType: 'synthesized',
  },
  {
    id: 'fail-horn',
    name: 'Sad Trombone / Fail',
    category: 'Memes',
    hotkey: 'Numpad6',
    hotkeyDisplay: 'NUM 6',
    volume: 0.85,
    pitch: 1.0,
    trimStart: 0,
    trimEnd: 0,
    loop: false,
    duration: 2.0,
    playCount: 19,
    createdAt: Date.now() - 50000,
    sourceType: 'synthesized',
  },
  {
    id: 'victory-royale',
    name: 'Victory Fanfare',
    category: 'Warzone / FPS',
    hotkey: 'Numpad7',
    hotkeyDisplay: 'NUM 7',
    volume: 0.9,
    pitch: 1.0,
    trimStart: 0,
    trimEnd: 0,
    loop: false,
    duration: 1.8,
    playCount: 12,
    favorite: true,
    createdAt: Date.now() - 40000,
    sourceType: 'synthesized',
  },
  {
    id: 'quack-sfx',
    name: 'Pato Quack',
    category: 'Voz & Reações',
    hotkey: 'Numpad8',
    hotkeyDisplay: 'NUM 8',
    volume: 0.85,
    pitch: 1.0,
    trimStart: 0,
    trimEnd: 0,
    loop: false,
    duration: 0.4,
    playCount: 9,
    createdAt: Date.now() - 30000,
    sourceType: 'synthesized',
  },
  {
    id: 'record-scratch',
    name: 'Record Scratch',
    category: 'Efeitos',
    hotkey: 'Numpad9',
    hotkeyDisplay: 'NUM 9',
    volume: 0.8,
    pitch: 1.0,
    trimStart: 0,
    trimEnd: 0,
    loop: false,
    duration: 0.5,
    playCount: 15,
    createdAt: Date.now() - 20000,
    sourceType: 'synthesized',
  },
  {
    id: 'applause-sfx',
    name: 'Plateia Aplaude',
    category: 'Voz & Reações',
    hotkey: 'F1',
    hotkeyDisplay: 'F1',
    volume: 0.8,
    pitch: 1.0,
    trimStart: 0,
    trimEnd: 0,
    loop: false,
    duration: 2.0,
    playCount: 6,
    createdAt: Date.now() - 10000,
    sourceType: 'synthesized',
  },
];
