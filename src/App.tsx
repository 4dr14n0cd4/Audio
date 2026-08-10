/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  SoundItem,
  AudioCategory,
  AudioStats,
} from './types';
import { DEFAULT_SOUNDS, saveAudioBlob, deleteAudioBlob } from './lib/db';
import { audioEngine } from './lib/audioEngine';
import { formatEventToHotkey, isUserTyping } from './lib/hotkeyManager';
import { Navbar } from './components/Navbar';
import { SoundListTable } from './components/SoundListTable';
import { SoundGridPads } from './components/SoundGridPads';
import { HotkeyBindingModal } from './components/HotkeyBindingModal';
import { SoundEditModal } from './components/SoundEditModal';
import { SoundRecorderModal } from './components/SoundRecorderModal';
import { AudioSetupGuideModal } from './components/AudioSetupGuideModal';
import { Upload, Volume2, ShieldCheck, Sparkles, Radio } from 'lucide-react';

const CATEGORIES: AudioCategory[] = [
  'Geral',
  'Warzone / FPS',
  'Memes',
  'Voz & Reações',
  'Efeitos',
  'Favoritos',
];

export default function App() {
  const [sounds, setSounds] = useState<SoundItem[]>(() => {
    const saved = localStorage.getItem('soundpad_pro_sounds');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved sounds:', e);
      }
    }
    return DEFAULT_SOUNDS;
  });

  const [masterVolume, setMasterVolume] = useState<number>(() => {
    const saved = localStorage.getItem('soundpad_pro_volume');
    return saved ? parseFloat(saved) : 0.9;
  });

  const [micMonitoring, setMicMonitoring] = useState<boolean>(false);
  const [viewLayout, setViewLayout] = useState<'list' | 'grid'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [activePlayingIds, setActivePlayingIds] = useState<Set<string>>(new Set());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Modals state
  const [bindingSound, setBindingSound] = useState<SoundItem | null>(null);
  const [editingSound, setEditingSound] = useState<SoundItem | null>(null);
  const [isRecorderOpen, setIsRecorderOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Save state updates
  useEffect(() => {
    localStorage.setItem('soundpad_pro_sounds', JSON.stringify(sounds));
  }, [sounds]);

  useEffect(() => {
    localStorage.setItem('soundpad_pro_volume', masterVolume.toString());
    audioEngine.setMasterVolume(masterVolume);
  }, [masterVolume]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2500);
  };

  // Pre-load audio buffers in memory for zero latency
  useEffect(() => {
    sounds.forEach((sound) => {
      audioEngine.prepareSoundBuffer(sound);
    });
  }, [sounds]);

  // Audio Playback
  const handlePlaySound = useCallback(
    async (sound: SoundItem) => {
      setActivePlayingIds((prev) => new Set(prev).add(sound.id));
      showToast(`▶ Tocando: ${sound.name} [${sound.hotkeyDisplay || 'Sem atalho'}]`);

      // Update play count
      setSounds((prev) =>
        prev.map((s) => (s.id === sound.id ? { ...s, playCount: s.playCount + 1 } : s))
      );

      await audioEngine.playSound(sound, () => {
        setActivePlayingIds((prev) => {
          const next = new Set(prev);
          next.delete(sound.id);
          return next;
        });
      });
    },
    []
  );

  const handleStopSound = useCallback((soundId: string) => {
    audioEngine.stopSound(soundId);
    setActivePlayingIds((prev) => {
      const next = new Set(prev);
      next.delete(soundId);
      return next;
    });
  }, []);

  const handleStopAll = useCallback(() => {
    audioEngine.stopAll();
    setActivePlayingIds(new Set());
    showToast('🛑 Todos os sons parados!');
  }, []);

  // Global Keyboard Hotkey Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger when user is typing in input fields
      if (isUserTyping()) return;

      // Don't trigger if hotkey binding modal is open
      if (bindingSound) return;

      const formatted = formatEventToHotkey(e);
      if (!formatted) return;

      // Emergency Stop All hotkey (Escape or Space)
      if (formatted.code === 'Escape' || (formatted.code === 'Space' && e.ctrlKey)) {
        e.preventDefault();
        handleStopAll();
        return;
      }

      // Match sound by hotkey
      const matchedSound = sounds.find((s) => s.hotkey === formatted.code);
      if (matchedSound) {
        e.preventDefault();
        if (audioEngine.isPlaying(matchedSound.id)) {
          handleStopSound(matchedSound.id);
        } else {
          handlePlaySound(matchedSound);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sounds, bindingSound, handlePlaySound, handleStopSound, handleStopAll]);

  // Drag and drop audio files handler
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processUploadedFiles(e.dataTransfer.files);
    }
  };

  const processUploadedFiles = async (files: FileList) => {
    const newSoundsList: SoundItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('audio/') && !file.name.match(/\.(mp3|wav|ogg|flac|m4a|webm)$/i)) {
        continue;
      }

      const blobId = `custom-blob-${Date.now()}-${i}`;
      const arrayBuf = await file.arrayBuffer();
      await saveAudioBlob(blobId, arrayBuf);

      const soundName = file.name.replace(/\.[^/.]+$/, '');
      const defaultKeyIndex = sounds.length + i + 1;
      const defaultHotkey = defaultKeyIndex <= 9 ? `Digit${defaultKeyIndex}` : '';
      const defaultHotkeyDisplay = defaultKeyIndex <= 9 ? `${defaultKeyIndex}` : '';

      const newSound: SoundItem = {
        id: `custom-${Date.now()}-${i}`,
        name: soundName,
        category: 'Geral',
        hotkey: defaultHotkey,
        hotkeyDisplay: defaultHotkeyDisplay,
        volume: 1.0,
        pitch: 1.0,
        trimStart: 0,
        trimEnd: 0,
        loop: false,
        duration: 3.0,
        playCount: 0,
        createdAt: Date.now(),
        sourceType: 'custom',
        audioBlobId: blobId,
      };

      newSoundsList.push(newSound);
    }

    if (newSoundsList.length > 0) {
      setSounds((prev) => [...prev, ...newSoundsList]);
      showToast(`+ ${newSoundsList.length} arquivo(s) de áudio adicionado(s)!`);
    }
  };

  // Mic monitoring toggle
  const handleToggleMic = async () => {
    if (micMonitoring) {
      audioEngine.disableMicMonitoring();
      setMicMonitoring(false);
      showToast('Microfone desativado');
    } else {
      const success = await audioEngine.enableMicMonitoring();
      if (success) {
        setMicMonitoring(true);
        showToast('🎙️ Monitoramento de Microfone Ativo');
      } else {
        alert('Erro ao acessar o microfone. Verifique as permissões.');
      }
    }
  };

  // Sound Mutations
  const handleToggleFavorite = (soundId: string) => {
    setSounds((prev) =>
      prev.map((s) => (s.id === soundId ? { ...s, favorite: !s.favorite } : s))
    );
  };

  const handleVolumeChange = (soundId: string, volume: number) => {
    setSounds((prev) =>
      prev.map((s) => (s.id === soundId ? { ...s, volume } : s))
    );
  };

  const handleDeleteSound = async (soundId: string) => {
    const sound = sounds.find((s) => s.id === soundId);
    if (!sound) return;

    if (confirm(`Deseja remover o som "${sound.name}"?`)) {
      if (sound.audioBlobId) {
        await deleteAudioBlob(sound.audioBlobId);
      }
      audioEngine.clearBufferCache(sound.id);
      setSounds((prev) => prev.filter((s) => s.id !== soundId));
      showToast(`Som "${sound.name}" removido.`);
    }
  };

  const handleSaveHotkey = (code: string, display: string) => {
    if (!bindingSound) return;

    // Clear conflict if any sound already had this key
    setSounds((prev) =>
      prev.map((s) => {
        if (s.id === bindingSound.id) {
          return { ...s, hotkey: code, hotkeyDisplay: display };
        }
        if (s.hotkey === code) {
          return { ...s, hotkey: '', hotkeyDisplay: '' };
        }
        return s;
      })
    );

    showToast(`Atalho [${display}] configurado para "${bindingSound.name}"`);
    setBindingSound(null);
  };

  const handleClearHotkey = () => {
    if (!bindingSound) return;
    setSounds((prev) =>
      prev.map((s) => (s.id === bindingSound.id ? { ...s, hotkey: '', hotkeyDisplay: '' } : s))
    );
    showToast(`Atalho removido de "${bindingSound.name}"`);
    setBindingSound(null);
  };

  const handleSaveSoundEdit = (updatedSound: SoundItem) => {
    audioEngine.clearBufferCache(updatedSound.id);
    setSounds((prev) => prev.map((s) => (s.id === updatedSound.id ? updatedSound : s)));
    showToast(`Som "${updatedSound.name}" atualizado.`);
    setEditingSound(null);
  };

  // Export / Import profiles
  const handleExportProfile = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(sounds, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `soundpad-pro-backup-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Backup exportado com sucesso!');
  };

  const handleImportProfile = (jsonString: string) => {
    try {
      const imported = JSON.parse(jsonString);
      if (Array.isArray(imported)) {
        setSounds(imported);
        showToast('Perfil de sons importado com sucesso!');
      }
    } catch {
      alert('Arquivo JSON de perfil inválido.');
    }
  };

  // Filtered sounds list
  const filteredSounds = useMemo(() => {
    return sounds.filter((sound) => {
      // Category filter
      if (selectedCategory === 'Favoritos' && !sound.favorite) return false;
      if (
        selectedCategory !== 'Todos' &&
        selectedCategory !== 'Favoritos' &&
        sound.category !== selectedCategory
      ) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = sound.name.toLowerCase().includes(q);
        const matchHotkey = sound.hotkeyDisplay.toLowerCase().includes(q);
        const matchCategory = sound.category.toLowerCase().includes(q);
        return matchName || matchHotkey || matchCategory;
      }

      return true;
    });
  }, [sounds, selectedCategory, searchQuery]);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        setIsDragOver(false);
      }}
      onDrop={handleDrop}
      className="min-h-screen bg-[#0A0A0B] text-[#EDEDED] flex flex-col font-mono selection:bg-white selection:text-black relative"
    >
      {/* Navbar */}
      <Navbar
        masterVolume={masterVolume}
        onMasterVolumeChange={setMasterVolume}
        micMonitoring={micMonitoring}
        onToggleMicMonitoring={handleToggleMic}
        onStopAll={handleStopAll}
        activeCount={activePlayingIds.size}
        viewLayout={viewLayout}
        onViewLayoutChange={setViewLayout}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        categories={CATEGORIES}
        onSelectCategory={setSelectedCategory}
        onFileUpload={processUploadedFiles}
        onOpenRecorder={() => setIsRecorderOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
        onExportProfile={handleExportProfile}
        onImportProfile={handleImportProfile}
      />

      {/* Drag & Drop Overlay */}
      {isDragOver && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md border-4 border-dashed border-[#00FF41] flex flex-col items-center justify-center gap-4 text-[#00FF41] animate-fadeIn font-mono">
          <Upload className="w-16 h-16 text-[#00FF41] animate-bounce" />
          <h2 className="text-xl font-black uppercase tracking-widest">Solte os Arquivos de Áudio Aqui</h2>
          <p className="text-xs text-white/60 tracking-wider">Suporta MP3, WAV, OGG, M4A e FLAC</p>
        </div>
      )}

      {/* Main Soundboard Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Quick Info / Gaming Status Banner */}
        <div className="p-4 bg-[#0E0E10] border border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 bg-[#00FF41] animate-ping" />
            <div>
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Pronto para Chamadas, Discord & Warzone / CoD
              </span>
              <p className="text-[11px] text-white/40 uppercase tracking-wider">
                Pressione as teclas de atalho (ex: Numpad 1-9 ou F1-F12) para reprodução instantânea.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs uppercase tracking-widest text-white/40">
            <div>
              EFEITOS: <strong className="text-white">{sounds.length}</strong>
            </div>
            <div>
              ATALHOS ATIVOS:{' '}
              <strong className="text-[#00FF41]">
                {sounds.filter((s) => s.hotkey).length}
              </strong>
            </div>
          </div>
        </div>

        {/* View Switcher: List Table vs Grid Pads */}
        {viewLayout === 'list' ? (
          <SoundListTable
            sounds={filteredSounds}
            activePlayingIds={activePlayingIds}
            onPlay={handlePlaySound}
            onStop={handleStopSound}
            onToggleFavorite={handleToggleFavorite}
            onBindHotkey={setBindingSound}
            onEditSound={setEditingSound}
            onDeleteSound={handleDeleteSound}
            onVolumeChange={handleVolumeChange}
          />
        ) : (
          <SoundGridPads
            sounds={filteredSounds}
            activePlayingIds={activePlayingIds}
            onPlay={handlePlaySound}
            onStop={handleStopSound}
            onToggleFavorite={handleToggleFavorite}
            onBindHotkey={setBindingSound}
            onEditSound={setEditingSound}
            onDeleteSound={handleDeleteSound}
          />
        )}
      </main>

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-black border border-white/20 text-[#00FF41] px-5 py-3 flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider animate-fadeIn shadow-2xl">
          <Sparkles className="w-4 h-4 text-[#00FF41]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Editorial Footer */}
      <footer className="border-t border-white/10 bg-[#0A0A0B] py-6 text-center text-[10px] uppercase tracking-[0.3em] text-white/40 font-mono">
        <p>SOUNDPAD PRO • ULTRA-LOW LATENCY AUDIO ENGINE FOR DISCORD, WARZONE & STREAMING</p>
      </footer>

      {/* Modals */}
      {bindingSound && (
        <HotkeyBindingModal
          title={bindingSound.name}
          currentHotkeyDisplay={bindingSound.hotkeyDisplay}
          sounds={sounds}
          soundIdToBind={bindingSound.id}
          onSave={handleSaveHotkey}
          onClear={handleClearHotkey}
          onClose={() => setBindingSound(null)}
        />
      )}

      {editingSound && (
        <SoundEditModal
          sound={editingSound}
          categories={CATEGORIES}
          onSave={handleSaveSoundEdit}
          onClose={() => setEditingSound(null)}
        />
      )}

      {isRecorderOpen && (
        <SoundRecorderModal
          categories={CATEGORIES}
          onSoundCreated={(newSound) => {
            setSounds((prev) => [...prev, newSound]);
            showToast(`🎙️ Som gravado "${newSound.name}" adicionado!`);
          }}
          onClose={() => setIsRecorderOpen(false)}
        />
      )}

      {isGuideOpen && (
        <AudioSetupGuideModal onClose={() => setIsGuideOpen(false)} />
      )}
    </div>
  );
}
