import React from 'react';
import { Volume2, Mic, Settings, Radio, CheckCircle2, X, ExternalLink, ShieldCheck } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export const AudioSetupGuideModal: React.FC<Props> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fadeIn font-mono overflow-y-auto">
      <div className="w-full max-w-2xl bg-[#0E0E10] border border-white/10 shadow-2xl overflow-hidden text-white my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#0A0A0B]">
          <div className="flex items-center gap-2.5">
            <Radio className="w-4 h-4 text-[#00FF41]" />
            <h3 className="font-bold text-xs uppercase tracking-widest text-white">Roteamento para Warzone & Chamadas</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-white/40 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 text-xs text-white/80">
          <p className="text-white/60 leading-relaxed uppercase tracking-wider">
            Para transmitir os efeitos do <strong className="text-white">Soundpad Pro</strong> para o bate-papo do <strong>Warzone</strong>, <strong>Discord</strong>, <strong>WhatsApp</strong> ou <strong>OBS Studio</strong> com latência mínima, siga o guia:
          </p>

          {/* Step 1 */}
          <div className="p-4 bg-black border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-[#00FF41] font-bold uppercase tracking-wider">
              <span className="flex items-center justify-center w-5 h-5 bg-[#00FF41]/10 text-[10px] border border-[#00FF41]/30 font-mono">1</span>
              <span>Instale o Cabo de Áudio Virtual (VB-Cable)</span>
            </div>
            <p className="text-[11px] text-white/50 leading-relaxed pl-7 uppercase tracking-wider">
              Ative a opção <em>Mixagem Estéreo (Stereo Mix)</em> no Windows ou instale o driver <strong>VB-Audio Virtual Cable</strong> para criar um microfone virtual no seu sistema.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-4 bg-black border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold uppercase tracking-wider">
              <span className="flex items-center justify-center w-5 h-5 bg-white/10 text-[10px] border border-white/20 font-mono">2</span>
              <span>Roteamento no Discord ou Warzone</span>
            </div>
            <ul className="text-[11px] text-white/50 space-y-2 pl-7 list-disc uppercase tracking-wider">
              <li>
                <strong>No Discord:</strong> Em <em>Configurações &gt; Voz e Vídeo</em>, selecione <code className="text-[#00FF41] font-mono">CABLE Output (VB-Audio)</code>.
              </li>
              <li>
                <strong>No CoD Warzone / MW3 / BO6:</strong> Em <em>Configurações de Áudio &gt; Chat de Voz</em>, selecione o dispositivo de entrada como <code className="text-[#00FF41] font-mono">CABLE Output</code>.
              </li>
            </ul>
          </div>

          {/* Step 3 */}
          <div className="p-4 bg-black border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-wider">
              <span className="flex items-center justify-center w-5 h-5 bg-amber-500/10 text-[10px] border border-amber-500/30 font-mono">3</span>
              <span>Ativar Escuta do Microfone no Soundpad Pro</span>
            </div>
            <p className="text-[11px] text-white/50 leading-relaxed pl-7 uppercase tracking-wider">
              Clique em <strong className="text-amber-300">"OUVIR MIC"</strong> na barra superior. Sua voz e os efeitos tocarão simultaneamente sem atraso.
            </p>
          </div>

          {/* Low Latency Features */}
          <div className="p-4 bg-white/5 border border-white/10 flex items-start gap-3 text-xs text-white">
            <ShieldCheck className="w-5 h-5 text-[#00FF41] flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="font-bold uppercase tracking-wider text-white">Motor de Latência Zero (Web Audio API)</strong>
              <p className="text-[10px] text-white/50 leading-relaxed uppercase tracking-wider">
                Todos os sons são pré-carregados na RAM como buffers descompactados. O tempo de resposta é inferior a 8 milissegundos.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#0A0A0B] border-t border-white/10">
          <div className="flex items-center gap-1.5 text-[10px] text-white/40 font-mono uppercase tracking-widest">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#00FF41]" />
            <span>SOUNDPAD PRO V2.4 ULTRA-LOW LATENCY ENGINE</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-black uppercase tracking-wider bg-white text-black hover:bg-white/90 transition"
          >
            ENTENDIDO
          </button>
        </div>
      </div>
    </div>
  );
};
