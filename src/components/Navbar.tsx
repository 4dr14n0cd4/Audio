import React, { useRef } from 'react';
import {
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Square,
  Upload,
  Plus,
  Radio,
  Download,
  List,
  Grid,
  Search,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import { AudioVisualizerCanvas } from './AudioVisualizerCanvas';
import { AudioCategory } from '../types';

interface Props {
  masterVolume: number;
  onMasterVolumeChange: (vol: number) => void;
  micMonitoring: boolean;
  onToggleMicMonitoring: () => void;
  onStopAll: () => void;
  activeCount: number;
  viewLayout: 'list' | 'grid';
  onViewLayoutChange: (layout: 'list' | 'grid') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: string;
  categories: AudioCategory[];
  onSelectCategory: (cat: string) => void;
  onFileUpload: (files: FileList) => void;
  onOpenRecorder: () => void;
  onOpenGuide: () => void;
  onExportProfile: () => void;
  onImportProfile: (jsonString: string) => void;
}

export const Navbar: React.FC<Props> = ({
  masterVolume,
  onMasterVolumeChange,
  micMonitoring,
  onToggleMicMonitoring,
  onStopAll,
  activeCount,
  viewLayout,
  onViewLayoutChange,
  searchQuery,
  onSearchChange,
  selectedCategory,
  categories,
  onSelectCategory,
  onFileUpload,
  onOpenRecorder,
  onOpenGuide,
  onExportProfile,
  onImportProfile,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  const handleJsonUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target?.result as string;
        if (text) onImportProfile(text);
      };
      reader.readAsText(file);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0B]/95 border-b border-white/10 backdrop-blur-md">
      {/* Top Editorial Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5 flex flex-wrap items-end justify-between gap-6">
        {/* Left: Editorial Header Brand */}
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-[0.4em] text-white/40 mb-1 font-mono">
            Professional Soundboard Engine
          </span>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tighter leading-none text-white font-mono">
              SOUNDPAD<span className="text-white/20">_</span>PRO
            </h1>
            <span className="px-2 py-0.5 text-[9px] font-mono uppercase tracking-widest bg-white/5 text-[#00FF41] border border-[#00FF41]/30 rounded-none">
              WZ & CALL ENGINE
            </span>
          </div>
        </div>

        {/* Center: Live Visualizer & Engine Status */}
        <div className="flex items-center gap-6">
          <div className="hidden lg:flex items-center gap-4">
            <AudioVisualizerCanvas barColor="#00FF41" />
            <div className="flex flex-col items-end text-right font-mono">
              <span className="text-[9px] uppercase tracking-widest text-white/40">Engine Status</span>
              <span className="text-xs text-[#00FF41] font-bold">LOW LATENCY (&lt;8MS)</span>
            </div>
            <div className="h-8 w-[1px] bg-white/10"></div>
            <div className="flex flex-col items-end text-right font-mono">
              <span className="text-[9px] uppercase tracking-widest text-white/40">Buffer Rate</span>
              <span className="text-xs text-white/80">48KHZ / 24BIT</span>
            </div>
          </div>

          {/* STOP ALL EMERGENCY BUTTON */}
          <button
            onClick={onStopAll}
            className={`flex items-center gap-2 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider transition border ${
              activeCount > 0
                ? 'bg-rose-600 border-rose-400 text-white animate-pulse shadow-[0_0_15px_rgba(225,29,72,0.4)]'
                : 'bg-white/5 border-white/20 hover:border-white/50 text-white hover:bg-white/10'
            }`}
            title="Parar todos os áudios tocando agora (Atalho: ESC ou ESPAÇO)"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            <span>PARAR TUDO</span>
            <span className="px-1.5 py-0.5 text-[9px] bg-black/40 border border-white/20 rounded-none font-mono">
              ESC
            </span>
          </button>
        </div>

        {/* Right: Master Volume & Audio Passthrough Controls */}
        <div className="flex items-center gap-3 font-mono">
          {/* Master Volume Slider */}
          <div className="flex items-center gap-2.5 px-3.5 py-2 bg-white/5 border border-white/10">
            <button
              onClick={() => onMasterVolumeChange(masterVolume > 0 ? 0 : 0.9)}
              className="text-white/60 hover:text-white transition"
              title="Mudar Volume Mestre"
            >
              {masterVolume === 0 ? (
                <VolumeX className="w-4 h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#00FF41]" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={masterVolume}
              onChange={(e) => onMasterVolumeChange(parseFloat(e.target.value))}
              className="w-20 sm:w-24 accent-[#00FF41] cursor-pointer h-1 bg-white/20"
            />
            <span className="text-[10px] text-white/80 w-8 text-right font-bold">
              {Math.round(masterVolume * 100)}%
            </span>
          </div>

          {/* Mic Pass-through Toggle */}
          <button
            onClick={onToggleMicMonitoring}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs uppercase tracking-wider border transition ${
              micMonitoring
                ? 'bg-[#00FF41]/10 border-[#00FF41] text-[#00FF41]'
                : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
            }`}
            title="Ouvir microfone simultaneamente nos alto-falantes"
          >
            {micMonitoring ? <Mic className="w-3.5 h-3.5 text-[#00FF41] animate-pulse" /> : <MicOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Ouvir Mic</span>
          </button>

          {/* Guide Button */}
          <button
            onClick={onOpenGuide}
            className="flex items-center gap-1.5 px-3 py-2 bg-white/5 border border-white/10 hover:border-white/30 text-white/80 hover:text-white text-xs uppercase tracking-wider transition"
            title="Guia de Configuração para Warzone e Discord"
          >
            <Radio className="w-3.5 h-3.5 text-white/60" />
            <span className="hidden md:inline">Guia WZ</span>
          </button>
        </div>
      </div>

      {/* Second Toolbar: Search, Filters & Action Buttons */}
      <div className="border-t border-white/10 bg-[#0E0E10]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-4 font-mono">
          {/* Categories & Search */}
          <div className="flex items-center flex-wrap gap-3 flex-1 min-w-[280px]">
            {/* Search Input */}
            <div className="relative w-full sm:w-60">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-white/30" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="BUSCAR SOM/ATALHO..."
                className="w-full pl-9 pr-3 py-2 bg-black/40 border border-white/10 text-xs text-white placeholder:text-white/30 uppercase tracking-wider focus:outline-none focus:border-white/40"
              />
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
              <button
                onClick={() => onSelectCategory('Todos')}
                className={`px-3 py-1.5 text-[10px] uppercase tracking-widest border transition whitespace-nowrap ${
                  selectedCategory === 'Todos'
                    ? 'bg-white text-black font-bold border-white'
                    : 'bg-white/5 text-white/60 border-white/10 hover:border-white/30 hover:text-white'
                }`}
              >
                Todos
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => onSelectCategory(cat)}
                  className={`px-3 py-1.5 text-[10px] uppercase tracking-widest border transition whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-white text-black font-bold border-white'
                      : 'bg-white/5 text-white/60 border-white/10 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Right Action Tools: Add Sound, Record, Export, View Toggle */}
          <div className="flex items-center gap-2">
            {/* Hidden inputs */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files) onFileUpload(e.target.files);
              }}
            />
            <input
              ref={jsonInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleJsonUpload}
            />

            {/* Upload MP3/WAV */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-white text-black hover:bg-white/90 font-bold text-xs uppercase tracking-wider transition"
              title="Adicionar arquivos MP3, WAV, OGG do seu computador"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>+ Adicionar Áudio</span>
            </button>

            {/* Record Voice */}
            <button
              onClick={onOpenRecorder}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs uppercase tracking-wider transition"
              title="Gravar som direto do seu microfone"
            >
              <Mic className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">Gravar</span>
            </button>

            {/* Layout Toggle */}
            <div className="flex items-center border border-white/10 bg-black/40">
              <button
                onClick={() => onViewLayoutChange('list')}
                className={`p-2 transition ${
                  viewLayout === 'list'
                    ? 'bg-white text-black'
                    : 'text-white/40 hover:text-white'
                }`}
                title="Modo Tabela Soundpad"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onViewLayoutChange('grid')}
                className={`p-2 transition ${
                  viewLayout === 'grid'
                    ? 'bg-white text-black'
                    : 'text-white/40 hover:text-white'
                }`}
                title="Modo Pads / Grid"
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Export / Import Menu */}
            <button
              onClick={onExportProfile}
              className="p-2 bg-white/5 border border-white/10 text-white/60 hover:text-white transition"
              title="Exportar backup dos sons e atalhos (.json)"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
