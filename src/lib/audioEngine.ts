import { SoundItem } from '../types';
import { generateSynthesizedBuffer } from './soundSynthesizer';
import { getAudioBlob } from './db';

class LowLatencyAudioEngine {
  private ctx: AudioContext | null = null;
  private bufferCache: Map<string, AudioBuffer> = new Map();
  private activeSources: Map<string, { source: AudioBufferSourceNode; gain: GainNode }[]> = new Map();
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private micStream: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private micGain: GainNode | null = null;
  private masterVolumeVal: number = 0.9;

  constructor() {
    // AudioContext will be initialized on user gesture
  }

  public getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx({ latencyHint: 'interactive' });
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.masterVolumeVal, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.75;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    return this.ctx;
  }

  public setMasterVolume(vol: number) {
    this.masterVolumeVal = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.masterVolumeVal, this.ctx.currentTime);
    }
  }

  public getMasterVolume(): number {
    return this.masterVolumeVal;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  // Pre-load audio into memory buffer for 0ms latency playback
  public async prepareSoundBuffer(sound: SoundItem): Promise<AudioBuffer | null> {
    if (this.bufferCache.has(sound.id)) {
      return this.bufferCache.get(sound.id)!;
    }

    const ctx = this.getContext();

    try {
      let buffer: AudioBuffer | null = null;

      if (sound.sourceType === 'synthesized') {
        buffer = await generateSynthesizedBuffer(ctx, sound.id);
      } else if (sound.audioBlobId) {
        const arrayBuf = await getAudioBlob(sound.audioBlobId);
        if (arrayBuf) {
          buffer = await ctx.decodeAudioData(arrayBuf.slice(0));
        }
      } else if (sound.audioUrl) {
        const resp = await fetch(sound.audioUrl);
        const arrayBuf = await resp.arrayBuffer();
        buffer = await ctx.decodeAudioData(arrayBuf);
      }

      if (buffer) {
        this.bufferCache.set(sound.id, buffer);
        return buffer;
      }
    } catch (err) {
      console.error(`Error loading buffer for sound ${sound.name}:`, err);
    }

    return null;
  }

  public async playSound(sound: SoundItem, onEnded?: () => void): Promise<boolean> {
    const ctx = this.getContext();
    const buffer = await this.prepareSoundBuffer(sound);

    if (!buffer) return false;

    // Create low latency playback nodes
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.setValueAtTime(Math.max(0.2, Math.min(3, sound.pitch || 1)), ctx.currentTime);
    source.loop = sound.loop || false;

    const soundGain = ctx.createGain();
    const finalVol = Math.max(0, Math.min(1, sound.volume ?? 1));
    soundGain.gain.setValueAtTime(finalVol, ctx.currentTime);

    // Audio routing pipeline
    source.connect(soundGain);
    if (this.masterGain) {
      soundGain.connect(this.masterGain);
    } else {
      soundGain.connect(ctx.destination);
    }

    const startOffset = Math.max(0, sound.trimStart || 0);
    const durationLimit = sound.trimEnd && sound.trimEnd > startOffset 
      ? sound.trimEnd - startOffset 
      : buffer.duration - startOffset;

    // Track active source
    if (!this.activeSources.has(sound.id)) {
      this.activeSources.set(sound.id, []);
    }
    const list = this.activeSources.get(sound.id)!;
    const entry = { source, gain: soundGain };
    list.push(entry);

    const cleanup = () => {
      const currentList = this.activeSources.get(sound.id) || [];
      const idx = currentList.indexOf(entry);
      if (idx !== -1) {
        currentList.splice(idx, 1);
      }
      if (onEnded) onEnded();
    };

    source.onended = cleanup;

    if (sound.loop) {
      source.start(0, startOffset);
    } else if (durationLimit > 0) {
      source.start(0, startOffset, durationLimit);
    } else {
      source.start(0, startOffset);
    }

    return true;
  }

  public stopSound(soundId: string) {
    if (!this.ctx) return;
    const list = this.activeSources.get(soundId);
    if (!list || list.length === 0) return;

    const now = this.ctx.currentTime;
    list.forEach(({ source, gain }) => {
      try {
        // Quick 10ms smooth ramp down to eliminate clicks
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.01);
        setTimeout(() => {
          try {
            source.stop();
            source.disconnect();
          } catch {
            // ignore if already stopped
          }
        }, 12);
      } catch {
        // ignore
      }
    });

    this.activeSources.delete(soundId);
  }

  public stopAll() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    this.activeSources.forEach((list) => {
      list.forEach(({ source, gain }) => {
        try {
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(gain.gain.value, now);
          gain.gain.linearRampToValueAtTime(0.001, now + 0.015);
          setTimeout(() => {
            try {
              source.stop();
              source.disconnect();
            } catch {
              // ignore
            }
          }, 20);
        } catch {
          // ignore
        }
      });
    });

    this.activeSources.clear();
  }

  public isPlaying(soundId: string): boolean {
    const list = this.activeSources.get(soundId);
    return !!(list && list.length > 0);
  }

  public getPlayingCount(): number {
    let count = 0;
    this.activeSources.forEach((list) => {
      count += list.length;
    });
    return count;
  }

  // Clear cache if a sound file is edited or removed
  public clearBufferCache(soundId?: string) {
    if (soundId) {
      this.bufferCache.delete(soundId);
    } else {
      this.bufferCache.clear();
    }
  }

  // Microphone monitoring / passthrough
  public async enableMicMonitoring(micVolume: number = 0.8): Promise<boolean> {
    try {
      const ctx = this.getContext();
      if (!this.micStream) {
        this.micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      }

      this.micSource = ctx.createMediaStreamSource(this.micStream);
      this.micGain = ctx.createGain();
      this.micGain.gain.setValueAtTime(micVolume, ctx.currentTime);

      this.micSource.connect(this.micGain);
      if (this.masterGain) {
        this.micGain.connect(this.masterGain);
      } else {
        this.micGain.connect(ctx.destination);
      }
      return true;
    } catch (err) {
      console.error('Failed to enable mic monitoring:', err);
      return false;
    }
  }

  public disableMicMonitoring() {
    if (this.micGain) {
      this.micGain.disconnect();
      this.micGain = null;
    }
    if (this.micSource) {
      this.micSource.disconnect();
      this.micSource = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((track) => track.stop());
      this.micStream = null;
    }
  }

  public setMicVolume(vol: number) {
    if (this.micGain && this.ctx) {
      this.micGain.gain.setValueAtTime(Math.max(0, Math.min(1, vol)), this.ctx.currentTime);
    }
  }
}

export const audioEngine = new LowLatencyAudioEngine();
