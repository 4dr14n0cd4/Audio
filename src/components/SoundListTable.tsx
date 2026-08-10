import React from 'react';
import { Play, Square, Star, Sliders, Trash2, Keyboard, Repeat, Volume2, Music } from 'lucide-react';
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
  onVolumeChange: (soundId: string, volume: number) => void;
}

export const SoundListTable: React.FC<Props> = ({
  sounds,
  activePlayingIds,
  onPlay,
  onStop,
  onToggleFavorite,
  onBindHotkey,
  onEditSound,
  onDeleteSound,
  onVolumeChange,
}) => {
  if (sounds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-16 text-center border border-dashed border-white/10 bg-white/5 font-mono">
        <Music className="w-8 h-8 text-white/30 mb-3" />
        <h3 className="text-white font-bold text-xs uppercase tracking-widest mb-1">
          Nenhum Efeito Sonoro Encontrado
        </h3>
        <p className="text-[11px] text-white/40 max-w-sm uppercase tracking-wider">
          Adicione seus arquivos MP3/WAV arrastando para aqui, grave uma fala com o microfone ou troque o filtro de pesquisa.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto border border-white/10 bg-[#0A0A0B] font-mono">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/10 bg-[#0E0E10] text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
            <th className="py-3 px-3 text-center w-10">★</th>
            <th className="py-3 px-3 w-12 text-center">TOCAR</th>
            <th className="py-3 px-4">NOME DO SOM</th>
            <th className="py-3 px-3 hidden md:table-cell">CATEGORIA</th>
            <th className="py-3 px-4">ATALHO DE TECLA</th>
            <th className="py-3 px-3 hidden sm:table-cell text-center">DURAÇÃO</th>
            <th className="py-3 px-4 hidden lg:table-cell w-36">VOLUME</th>
            <th className="py-3 px-4 text-right pr-4">AÇÕES</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5 text-xs">
          {sounds.map((sound) => {
            const isPlaying = activePlayingIds.has(sound.id);

            return (
              <tr
                key={sound.id}
                className={`group transition hover:bg-white/5 ${
                  isPlaying ? 'bg-white/10 font-bold' : ''
                }`}
              >
                {/* Favorite toggle */}
                <td className="py-3 px-3 text-center">
                  <button
                    onClick={() => onToggleFavorite(sound.id)}
                    className="p-1 text-white/30 hover:text-amber-400 transition"
                    title={sound.favorite ? 'Remover dos Favoritos' : 'Marcar como Favorito'}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        sound.favorite ? 'fill-amber-400 text-amber-400' : ''
                      }`}
                    />
                  </button>
                </td>

                {/* Play / Stop Action Icon */}
                <td className="py-3 px-3 text-center">
                  <button
                    onClick={() => (isPlaying ? onStop(sound.id) : onPlay(sound))}
                    className={`w-7 h-7 mx-auto flex items-center justify-center transition border ${
                      isPlaying
                        ? 'bg-rose-600 border-rose-400 text-white animate-pulse'
                        : 'bg-white/5 border-white/10 text-white hover:bg-white hover:text-black hover:border-white'
                    }`}
                  >
                    {isPlaying ? (
                      <Square className="w-3 h-3 fill-current" />
                    ) : (
                      <Play className="w-3 h-3 fill-current ml-0.5" />
                    )}
                  </button>
                </td>

                {/* Sound Name & Loop tag */}
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold tracking-wider ${isPlaying ? 'text-[#00FF41]' : 'text-white'}`}>
                      {sound.name}
                    </span>
                    {sound.loop && (
                      <span className="flex items-center gap-0.5 px-1.5 py-0.5 text-[9px] bg-white/10 text-[#00FF41] border border-[#00FF41]/30 uppercase tracking-widest">
                        <Repeat className="w-2.5 h-2.5" /> LOOP
                      </span>
                    )}
                  </div>
                </td>

                {/* Category */}
                <td className="py-3 px-3 hidden md:table-cell">
                  <span className="px-2 py-0.5 text-[9px] uppercase tracking-widest bg-white/5 text-white/50 border border-white/10">
                    {sound.category}
                  </span>
                </td>

                {/* Hotkey Tag */}
                <td className="py-3 px-4">
                  <button
                    onClick={() => onBindHotkey(sound)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border transition ${
                      isPlaying
                        ? 'bg-[#00FF41] text-black border-[#00FF41]'
                        : 'bg-black/40 border-white/10 hover:border-white/40 text-[#00FF41]'
                    }`}
                    title="Clique para alterar a tecla de atalho"
                  >
                    <Keyboard className="w-3 h-3 opacity-60" />
                    <span>{sound.hotkeyDisplay || 'SEM ATALHO'}</span>
                  </button>
                </td>

                {/* Duration */}
                <td className="py-3 px-3 hidden sm:table-cell text-center text-white/40 text-[10px]">
                  {sound.duration ? `${sound.duration.toFixed(1)}s` : '--'}
                </td>

                {/* Individual Volume */}
                <td className="py-3 px-4 hidden lg:table-cell">
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-3.5 h-3.5 text-white/40 flex-shrink-0" />
                    <input
                      type="range"
                      min="0"
                      max="1.5"
                      step="0.05"
                      value={sound.volume}
                      onChange={(e) => onVolumeChange(sound.id, parseFloat(e.target.value))}
                      className="w-full accent-[#00FF41] cursor-pointer h-1 bg-white/20"
                    />
                    <span className="text-[10px] text-white/50 w-8 text-right font-bold">
                      {Math.round(sound.volume * 100)}%
                    </span>
                  </div>
                </td>

                {/* Actions */}
                <td className="py-3 px-4 text-right pr-4">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onEditSound(sound)}
                      className="p-1.5 text-white/40 hover:text-white transition"
                      title="Editar & Cortar Áudio"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onDeleteSound(sound.id)}
                      className="p-1.5 text-white/40 hover:text-rose-400 transition"
                      title="Excluir Som"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
