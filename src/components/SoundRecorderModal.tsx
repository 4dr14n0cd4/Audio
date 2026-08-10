import React, { useState, useRef } from 'react';
import { Mic, Square, Play, X, Save, AlertCircle, RefreshCw } from 'lucide-react';
import { saveAudioBlob } from '../lib/db';
import { SoundItem, AudioCategory } from '../types';

interface Props {
  categories: AudioCategory[];
  onSoundCreated: (newSound: SoundItem) => void;
  onClose: () => void;
}

export const SoundRecorderModal: React.FC<Props> = ({
  categories,
  onSoundCreated,
  onClose,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [name, setName] = useState('Minha Gravação');
  const [category, setCategory] = useState<AudioCategory>('Voz & Reações');
  const [hotkey, setHotkey] = useState('F12');
  const [hotkeyDisplay, setHotkeyDisplay] = useState('F12');
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioPreviewRef = useRef<HTMLAudioElement | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);

        // Stop tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = window.setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Não foi possível acessar o microfone. Verifique as permissões do navegador.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const handlePreview = () => {
    if (!audioUrl) return;

    if (isPlayingPreview && audioPreviewRef.current) {
      audioPreviewRef.current.pause();
      setIsPlayingPreview(false);
    } else {
      const audio = new Audio(audioUrl);
      audioPreviewRef.current = audio;
      audio.onended = () => setIsPlayingPreview(false);
      audio.play();
      setIsPlayingPreview(true);
    }
  };

  const handleSave = async () => {
    if (!recordedBlob) return;

    const blobId = `recorded-${Date.now()}`;
    const arrayBuffer = await recordedBlob.arrayBuffer();
    await saveAudioBlob(blobId, arrayBuffer);

    const duration = recordingTime || 1;

    const newSound: SoundItem = {
      id: `custom-rec-${Date.now()}`,
      name: name || 'Gravação de Voz',
      category,
      hotkey,
      hotkeyDisplay,
      volume: 1.0,
      pitch: 1.0,
      trimStart: 0,
      trimEnd: duration,
      loop: false,
      duration,
      playCount: 0,
      createdAt: Date.now(),
      sourceType: 'custom',
      audioBlobId: blobId,
    };

    onSoundCreated(newSound);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-fadeIn font-mono">
      <div className="w-full max-w-md bg-[#0E0E10] border border-white/10 shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#0A0A0B]">
          <div className="flex items-center gap-2.5">
            <Mic className="w-4 h-4 text-rose-500 animate-pulse" />
            <h3 className="font-bold text-xs uppercase tracking-widest text-white">Gravador de Efeito Sonoro</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white/40 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Recorder canvas & status */}
          <div className="p-6 bg-black border border-white/10 flex flex-col items-center justify-center gap-4 text-center">
            {isRecording ? (
              <div className="flex flex-col items-center gap-2">
                <div className="relative flex items-center justify-center">
                  <div className="absolute w-16 h-16 bg-rose-500/20 animate-ping" />
                  <div className="w-12 h-12 bg-rose-600 flex items-center justify-center text-white border border-rose-400 shadow-lg">
                    <Mic className="w-5 h-5 animate-pulse" />
                  </div>
                </div>
                <span className="font-mono text-2xl font-black text-rose-500 mt-2 tracking-wider">
                  00:{recordingTime < 10 ? `0${recordingTime}` : recordingTime}
                </span>
                <span className="text-[10px] text-white/40 uppercase tracking-widest">Gravando voz via microfone...</span>
              </div>
            ) : recordedBlob ? (
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-[#00FF41]/10 text-[#00FF41] border border-[#00FF41]/30 flex items-center justify-center">
                  <Play className="w-5 h-5 fill-current" />
                </div>
                <span className="text-xs font-bold text-[#00FF41] uppercase tracking-wider">Áudio Gravado com Sucesso</span>
                <span className="text-[10px] text-white/40 font-mono uppercase tracking-widest">Duração: {recordingTime}s</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-white/5 text-white/40 border border-white/10 flex items-center justify-center">
                  <Mic className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-white/40 uppercase tracking-wider">Clique abaixo para iniciar a gravação de áudio.</span>
              </div>
            )}

            {/* Record buttons */}
            <div className="flex items-center gap-3 pt-2">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider transition"
                >
                  <Mic className="w-3.5 h-3.5" />
                  {recordedBlob ? 'Gravar Novamente' : 'Iniciar Gravação'}
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white text-black font-bold text-xs uppercase tracking-wider transition"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Parar Gravação
                </button>
              )}

              {recordedBlob && !isRecording && (
                <button
                  onClick={handlePreview}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 bg-white/5 border border-white/10 text-white hover:border-white/30 text-xs font-bold uppercase tracking-wider transition"
                >
                  <Play className="w-3.5 h-3.5 text-[#00FF41]" />
                  {isPlayingPreview ? 'Pausar' : 'Ouvir'}
                </button>
              )}
            </div>
          </div>

          {/* Metadata inputs */}
          {recordedBlob && (
            <div className="space-y-4 animate-fadeIn">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-1.5">
                  Nome do Efeito
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-black border border-white/10 text-xs text-white uppercase tracking-wider focus:outline-none focus:border-white/40"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-1.5">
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
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 bg-[#0A0A0B] border-t border-white/10">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-white/50 hover:text-white transition"
          >
            Cancelar
          </button>
          <button
            disabled={!recordedBlob || isRecording}
            onClick={handleSave}
            className={`flex items-center gap-1.5 px-5 py-2 text-xs font-black uppercase tracking-wider transition ${
              recordedBlob && !isRecording
                ? 'bg-white text-black hover:bg-white/90'
                : 'bg-white/10 text-white/30 cursor-not-allowed'
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            Adicionar
          </button>
        </div>
      </div>
    </div>
  );
};
