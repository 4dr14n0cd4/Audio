import React from 'react';
import { Play, Square, Star, Sliders, Trash2, Keyboard, Repeat, Music } from 'lucide-react';
import { SoundItem } from '../types';

interface Props {
  sounds: SoundItem[];
  activePlayingIds: Set<string>;
  onPlay: (sound: SoundItem) => void;
  onStop: (soundId: string) => void;
  onToggleFavorite: (soundId: string) => void;
  onBindHotkey: (sound: SoundItem) => void;
  onEditSound: (sound: SoundItem) => void;
  onDeleteSound: (soundId: string) => void;
}

export const SoundGridPads: React.FC<Props> = ({
  sounds,
  activePlayingIds,
  onPlay,
  onStop,
  onToggleFavorite,
  onBindHotkey,
  onEditSound,
  onDeleteSound,
}) => {
  if (sounds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-16 text-center border border-dashed border-white/10 bg-white/5 font-mono">
        <Music className="w-8 h-8 text-white/30 mb-3" />
        <h3 className="text-white font-bold text-xs uppercase tracking-widest mb-1">
          Nenhum Efeito Sonoro Cadastrado
        </h3>
        <p className="text-[11px] text-white/40 max-w-sm uppercase tracking-wider">
          Adicione arquivos de áudio ou altere os filtros de busca para exibir seus pads.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 font-mono">
      {sounds.map((sound) => {
        const isPlaying = activePlayingIds.has(sound.id);

        return (
          <div
            key={sound.id}
            className={`relative group flex flex-col justify-between p-4 border transition-all duration-150 select-none ${
              isPlaying
                ? 'bg-black border-[#00FF41] shadow-[0_0_20px_rgba(0,255,65,0.15)] ring-1 ring-[#00FF41]'
                : 'bg-white/5 hover:bg-white/10 border-white/10 hover:border-white/30'
            }`}
          >
            {/* Top Bar: Favorite & Action Buttons */}
            <div className="flex items-center justify-between mb-2">
              <button
                onClick={() => onToggleFavorite(sound.id)}
                className="p-1 text-white/40 hover:text-amber-400 transition"
              >
                <Star
                  className={`w-3.5 h-3.5 ${
                    sound.favorite ? 'fill-amber-400 text-amber-400' : ''
                  }`}
                />
              </button>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onEditSound(sound)}
                  className="p-1 text-white/40 hover:text-white transition"
                  title="Editar Áudio"
                >
                  <Sliders className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteSound(sound.id)}
                  className="p-1 text-white/40 hover:text-rose-400 transition"
                  title="Excluir"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Middle Big Play Trigger Area */}
            <div
              onClick={() => (isPlaying ? onStop(sound.id) : onPlay(sound))}
              className="my-3 cursor-pointer flex flex-col items-center justify-center text-center group/btn py-1"
            >
              <div
                className={`w-12 h-12 flex items-center justify-center mb-3 transition border ${
                  isPlaying
                    ? 'bg-rose-600 border-rose-400 text-white animate-pulse'
                    : 'bg-black/60 border-white/10 text-white/80 group-hover/btn:bg-white group-hover/btn:text-black group-hover/btn:border-white'
                }`}
              >
                {isPlaying ? (
                  <Square className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </div>

              <span className={`text-xs font-bold uppercase tracking-wider line-clamp-1 transition ${isPlaying ? 'text-[#00FF41]' : 'text-white'}`}>
                {sound.name}
              </span>

              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-[9px] text-white/40 uppercase tracking-widest">
                  {sound.duration ? `${sound.duration.toFixed(1)}s` : ''}
                </span>
                {sound.loop && (
                  <span className="text-[8px] bg-white/10 text-[#00FF41] border border-[#00FF41]/30 px-1 uppercase tracking-widest">
                    LOOP
                  </span>
                )}
              </div>
            </div>

            {/* Bottom Hotkey Badge */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onBindHotkey(sound);
                }}
                className={`w-full py-1.5 px-2 text-[10px] uppercase tracking-wider font-bold border transition flex items-center justify-center gap-1.5 ${
                  isPlaying
                    ? 'bg-[#00FF41] text-black border-[#00FF41]'
                    : 'bg-black/40 border-white/10 hover:border-white/40 text-[#00FF41]'
                }`}
                title="Clique para alterar a tecla de atalho"
              >
                <Keyboard className="w-3 h-3 opacity-60" />
                <span>{sound.hotkeyDisplay || 'SEM ATALHO'}</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
