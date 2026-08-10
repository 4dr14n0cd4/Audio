import React, { useState } from 'react';
import { Sliders, X, Play, Square, Save, RotateCcw, Volume2, FastForward, Repeat } from 'lucide-react';
import { SoundItem, AudioCategory } from '../types';
import { audioEngine } from '../lib/audioEngine';

interface Props {
  sound: SoundItem;
  categories: AudioCategory[];
  onSave: (updatedSound: SoundItem) => void;
  onClose: () => void;
}

export const SoundEditModal: React.FC<Props> = ({
  sound,
  categories,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(sound.name);
  const [category, setCategory] = useState<AudioCategory>(sound.category);
  const [volume, setVolume] = useState(sound.volume);
  const [pitch, setPitch] = useState(sound.pitch);
  const [trimStart, setTrimStart] = useState(sound.trimStart || 0);
  const [trimEnd, setTrimEnd] = useState(sound.trimEnd || sound.duration || 0);
  const [loop, setLoop] = useState(sound.loop || false);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  const handleTestPlay = async () => {
    if (isPlayingPreview) {
      audioEngine.stopSound(sound.id);
      setIsPlayingPreview(false);
      return;
    }

    const testSound: SoundItem = {
      ...sound,
      name,
      category,
      volume,
      pitch,
      trimStart,
      trimEnd,
      loop,
    };

    setIsPlayingPreview(true);
    await audioEngine.playSound(testSound, () => {
      setIsPlayingPreview(false);
    });
  };

  const handleSave = () => {
    onSave({
      ...sound,
      name,
      category,
      volume,
      pitch,
      trimStart,
      trimEnd,
      loop,
    });
    onClose();
  };

  const duration = sound.duration || 2.0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-fadeIn font-mono">
      <div className="w-full max-w-lg bg-[#0E0E10] border border-white/10 shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#0A0A0B]">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-4 h-4 text-[#00FF41]" />
            <h3 className="font-bold text-xs uppercase tracking-widest text-white">Ajustar & Cortar Áudio</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white/40 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Sound Name */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-2">
              Nome do Som
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-black border border-white/10 text-xs text-white uppercase tracking-wider focus:outline-none focus:border-white/40"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-2">
              Categoria
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as AudioCategory)}
              className="w-full px-3 py-2 bg-black border border-white/10 text-xs text-white uppercase tracking-wider focus:outline-none focus:border-white/40"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Volume Gain Slider */}
          <div className="p-4 bg-black/60 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
              <span className="flex items-center gap-1.5 text-white/80">
                <Volume2 className="w-3.5 h-3.5 text-[#00FF41]" />
                Ganho de Volume
              </span>
              <span className="font-mono text-[#00FF41]">
                {Math.round(volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1.5"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full accent-[#00FF41] cursor-pointer h-1 bg-white/20"
            />
          </div>

          {/* Pitch / Playback Rate Slider */}
          <div className="p-4 bg-black/60 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
              <span className="flex items-center gap-1.5 text-white/80">
                <FastForward className="w-3.5 h-3.5 text-white/60" />
                Tom / Velocidade (Pitch)
              </span>
              <span className="font-mono text-white">
                {pitch.toFixed(2)}x
              </span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.05"
              value={pitch}
              onChange={(e) => setPitch(parseFloat(e.target.value))}
              className="w-full accent-white cursor-pointer h-1 bg-white/20"
            />
            <div className="flex justify-between text-[9px] text-white/30 uppercase tracking-widest font-mono">
              <span>0.5x (Grave)</span>
              <span>1.0x (Normal)</span>
              <span>2.0x (Agudo)</span>
            </div>
          </div>

          {/* Trimming Controls */}
          <div className="p-4 bg-black/60 border border-white/10 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white">
              <span>Corte de Áudio (Trim)</span>
              <span className="text-white/40 font-mono text-[10px]">
                Duração: {duration.toFixed(2)}s
              </span>
            </div>

            {/* Visual trim representation */}
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-[10px] text-white/60 mb-1 uppercase tracking-wider">
                  <span>Início (Start):</span>
                  <span className="font-mono text-[#00FF41]">{trimStart.toFixed(2)}s</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={Math.max(0, duration - 0.05)}
                  step="0.02"
                  value={trimStart}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setTrimStart(val);
                    if (trimEnd <= val) setTrimEnd(val + 0.05);
                  }}
                  className="w-full accent-[#00FF41] cursor-pointer h-1 bg-white/20"
                />
              </div>

              <div>
                <div className="flex justify-between text-[10px] text-white/60 mb-1 uppercase tracking-wider">
                  <span>Fim (End):</span>
                  <span className="font-mono text-[#00FF41]">
                    {trimEnd > 0 ? `${trimEnd.toFixed(2)}s` : `${duration.toFixed(2)}s`}
                  </span>
                </div>
                <input
                  type="range"
                  min={trimStart + 0.05}
                  max={duration}
                  step="0.02"
                  value={trimEnd || duration}
                  onChange={(e) => setTrimEnd(parseFloat(e.target.value))}
                  className="w-full accent-[#00FF41] cursor-pointer h-1 bg-white/20"
                />
              </div>
            </div>
          </div>

          {/* Loop Option */}
          <div className="flex items-center justify-between p-3 bg-black/60 border border-white/10">
            <div className="flex items-center gap-2">
              <Repeat className="w-3.5 h-3.5 text-[#00FF41]" />
              <span className="text-xs font-bold uppercase tracking-wider text-white">Modo Repetição (Loop)</span>
            </div>
            <button
              type="button"
              onClick={() => setLoop(!loop)}
              className={`px-3 py-1 text-[10px] uppercase tracking-widest font-bold border transition ${
                loop ? 'bg-[#00FF41] text-black border-[#00FF41]' : 'bg-white/5 text-white/40 border-white/10'
              }`}
            >
              {loop ? 'ATIVADO' : 'DESATIVADO'}
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#0A0A0B] border-t border-white/10">
          <button
            onClick={handleTestPlay}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white bg-white/5 border border-white/10 hover:border-white/30 transition"
          >
            {isPlayingPreview ? (
              <>
                <Square className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                Parar
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-[#00FF41] fill-[#00FF41]" />
                Testar
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-white/50 hover:text-white transition"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-5 py-2 text-xs font-black uppercase tracking-wider bg-white text-black hover:bg-white/90 transition"
            >
              <Save className="w-3.5 h-3.5" />
              Salvar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
