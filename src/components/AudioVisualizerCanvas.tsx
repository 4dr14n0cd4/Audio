import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../lib/audioEngine';

interface Props {
  className?: string;
  barColor?: string;
}

export const AudioVisualizerCanvas: React.FC<Props> = ({
  className = '',
  barColor = '#10b981',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const analyser = audioEngine.getAnalyser();
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      if (analyser) {
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(dataArray);

        const barWidth = (width / bufferLength) * 1.8;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (dataArray[i] / 255) * height;

          // Gradient color
          const grad = ctx.createLinearGradient(0, height, 0, 0);
          grad.addColorStop(0, barColor);
          grad.addColorStop(1, '#ffffff');

          ctx.fillStyle = grad;
          ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);

          x += barWidth;
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [barColor]);

  return (
    <canvas
      ref={canvasRef}
      width={180}
      height={32}
      className={`bg-black/80 border border-white/10 ${className}`}
    />
  );
};
