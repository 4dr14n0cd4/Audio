import React, { useEffect, useState } from 'react';
import { Keyboard, X, AlertTriangle, Check, Trash2 } from 'lucide-react';
import { formatEventToHotkey } from '../lib/hotkeyManager';
import { SoundItem } from '../types';

interface Props {
  title: string;
  currentHotkeyDisplay: string;
  sounds: SoundItem[];
  soundIdToBind?: string;
  onSave: (code: string, display: string) => void;
  onClear: () => void;
  onClose: () => void;
}

export const HotkeyBindingModal: React.FC<Props> = ({
  title,
  currentHotkeyDisplay,
  sounds,
  soundIdToBind,
  onSave,
  onClear,
  onClose,
}) => {
  const [pressedCode, setPressedCode] = useState<string>('');
  const [pressedDisplay, setPressedDisplay] = useState<string>('');
  const [conflictSound, setConflictSound] = useState<SoundItem | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const formatted = formatEventToHotkey(e);
      if (!formatted) return;

      setPressedCode(formatted.code);
      setPressedDisplay(formatted.display);

      // Check conflict
      const conflict = sounds.find(
        (s) => s.hotkey === formatted.code && s.id !== soundIdToBind
      );
      setConflictSound(conflict || null);
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [sounds, soundIdToBind]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-fadeIn font-mono">
      <div className="w-full max-w-md bg-[#0E0E10] border border-white/10 shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#0A0A0B]">
          <div className="flex items-center gap-2.5">
            <Keyboard className="w-4 h-4 text-[#00FF41]" />
            <h3 className="font-bold text-xs uppercase tracking-widest text-white">Configurar Atalho de Teclado</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white/40 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 text-center space-y-6">
          <p className="text-xs text-white/60 uppercase tracking-wider leading-relaxed">
            Pressione a combinação de teclas desejada para <strong className="text-white">{title}</strong>.
            <br />
            <span className="text-[10px] text-white/40">Suporta Numpad (1-9), teclas F1-F12, ou combinações como Ctrl+Alt+Key.</span>
          </p>

          {/* Key display box */}
          <div className="py-8 px-4 bg-black border border-white/20 flex flex-col items-center justify-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.3em] text-white/40 font-mono">TECLAS DETECTADAS</span>
            <div className="flex items-center gap-2">
              {pressedDisplay ? (
                <span className="px-5 py-2.5 bg-[#00FF41] text-black font-mono text-xl font-black uppercase tracking-wider shadow-[0_0_15px_rgba(0,255,65,0.4)]">
                  {pressedDisplay}
                </span>
              ) : (
                <span className="px-5 py-2.5 bg-white/5 border border-white/10 text-white/60 font-mono text-xs uppercase tracking-wider">
                  {currentHotkeyDisplay || 'Aguardando tecla...'}
                </span>
              )}
            </div>
          </div>

          {/* Conflict warning */}
          {conflictSound && (
            <div className="flex items-center gap-2 p-3 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] text-left uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-400" />
              <div>
                <strong>Conflito de Atalho:</strong> Atribuído a{' '}
                <strong className="underline">{conflictSound.name}</strong>. Salvar irá sobrescrever.
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/10">
            <button
              onClick={onClear}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remover
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-white/50 hover:text-white transition"
              >
                Cancelar
              </button>
              <button
                disabled={!pressedCode}
                onClick={() => {
                  if (pressedCode && pressedDisplay) {
                    onSave(pressedCode, pressedDisplay);
                  }
                }}
                className={`flex items-center gap-1.5 px-5 py-2 text-xs font-black uppercase tracking-wider transition ${
                  pressedCode
                    ? 'bg-white text-black hover:bg-white/90'
                    : 'bg-white/10 text-white/30 cursor-not-allowed'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                Confirmar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
