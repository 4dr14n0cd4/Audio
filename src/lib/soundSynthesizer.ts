// Sound Synthesizer generating high-quality sound buffers using Web Audio API

export async function generateSynthesizedBuffer(
  ctx: AudioContext,
  type: string
): Promise<AudioBuffer> {
  const sampleRate = ctx.sampleRate;

  switch (type) {
    case 'hitmarker': {
      // Warzone crisp hitmarker snap
      const duration = 0.08;
      const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const click = Math.sin(2 * Math.PI * 3200 * t) * Math.exp(-t * 90);
        const sub = Math.sin(2 * Math.PI * 800 * t) * Math.exp(-t * 60);
        const noise = (Math.random() * 2 - 1) * Math.exp(-t * 120) * 0.4;
        data[i] = (click * 0.6 + sub * 0.3 + noise) * Math.min(1, t * 1000);
      }
      return buffer;
    }

    case 'airhorn': {
      // Classic multi-tone MLG Airhorn sound
      const duration = 1.1;
      const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
      const data = buffer.getChannelData(0);
      const freqs = [293.66, 369.99, 440.0, 587.33]; // D4, F#4, A4, D5
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        let sample = 0;
        // Stutter pulses
        const pulse = (t % 0.12) < 0.09 ? 1 : 0.1;
        freqs.forEach((f) => {
          sample += Math.sin(2 * Math.PI * f * t) * 0.25;
          // Sawtooth harmonics
          sample += (1 - ( (t * f * 2) % 2 )) * 0.15;
        });
        const env = t < 0.05 ? t / 0.05 : t > 0.9 ? (1.1 - t) / 0.2 : 1;
        data[i] = Math.max(-1, Math.min(1, sample * pulse * env * 0.8));
      }
      return buffer;
    }

    case 'headshot': {
      // Metallic Warzone headshot dink
      const duration = 0.35;
      const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const ring1 = Math.sin(2 * Math.PI * 2450 * t) * Math.exp(-t * 18);
        const ring2 = Math.sin(2 * Math.PI * 4900 * t) * Math.exp(-t * 28);
        const thump = Math.sin(2 * Math.PI * 180 * t) * Math.exp(-t * 40);
        const noise = (Math.random() * 2 - 1) * Math.exp(-t * 80) * 0.2;
        data[i] = (ring1 * 0.5 + ring2 * 0.3 + thump * 0.4 + noise) * 0.9;
      }
      return buffer;
    }

    case 'ping': {
      // Tactical ping sound
      const duration = 0.25;
      const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const freq = 1200 + Math.sin(t * 80) * 200;
        const wave = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 15);
        data[i] = wave * 0.7;
      }
      return buffer;
    }

    case 'victory': {
      // Victory fanfare chord
      const duration = 1.8;
      const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
      const data = buffer.getChannelData(0);
      // C Major -> G Major fanfare
      const notes = [
        { start: 0, end: 0.25, f: 523.25 }, // C5
        { start: 0.25, end: 0.5, f: 659.25 }, // E5
        { start: 0.5, end: 0.75, f: 783.99 }, // G5
        { start: 0.75, end: 1.8, f: 1046.5 }  // C6
      ];
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        let s = 0;
        notes.forEach((n) => {
          if (t >= n.start && t < n.end) {
            const nt = t - n.start;
            const env = Math.sin(Math.min(1, nt / (n.end - n.start)) * Math.PI);
            s += Math.sin(2 * Math.PI * n.f * t) * env * 0.5;
            s += Math.sin(2 * Math.PI * (n.f * 1.5) * t) * env * 0.2;
          }
        });
        data[i] = Math.max(-1, Math.min(1, s));
      }
      return buffer;
    }

    case 'bruh': {
      // Synthesized Bruh low synth vocal tone
      const duration = 0.8;
      const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        // Pitch drops from 180Hz to 90Hz
        const freq = 180 - t * 110;
        const form1 = Math.sin(2 * Math.PI * freq * t);
        const form2 = Math.sin(2 * Math.PI * (freq * 2.1) * t) * 0.4;
        const env = Math.sin(Math.min(1, t / duration) * Math.PI);
        data[i] = (form1 + form2) * env * 0.6;
      }
      return buffer;
    }

    case 'fail_horn': {
      // Sad trombone wah-wah-wah
      const duration = 2.0;
      const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
      const data = buffer.getChannelData(0);
      const steps = [
        { start: 0.0, end: 0.4, f: 311.13 }, // Eb4
        { start: 0.4, end: 0.8, f: 293.66 }, // D4
        { start: 0.8, end: 1.2, f: 277.18 }, // Db4
        { start: 1.2, end: 2.0, f: 261.63 }  // C4
      ];
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        let s = 0;
        steps.forEach((step) => {
          if (t >= step.start && t < step.end) {
            const localT = t - step.start;
            const vibrato = Math.sin(2 * Math.PI * 6 * localT) * (step.start >= 1.2 ? 8 : 2);
            const freq = step.f + vibrato;
            const saw = ( (localT * freq) % 1 ) * 2 - 1;
            const sine = Math.sin(2 * Math.PI * freq * localT);
            const env = Math.sin(Math.min(1, localT / (step.end - step.start)) * Math.PI);
            s += (saw * 0.3 + sine * 0.5) * env;
          }
        });
        data[i] = Math.max(-1, Math.min(1, s * 0.7));
      }
      return buffer;
    }

    case 'quack': {
      // Quack sound
      const duration = 0.4;
      const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const freq = 450 + Math.sin(t * 40) * 120;
        const sq = Math.sin(2 * Math.PI * freq * t) > 0 ? 0.6 : -0.6;
        const env = Math.exp(-t * 6);
        data[i] = sq * env * 0.5;
      }
      return buffer;
    }

    case 'record_scratch': {
      // Vinyl scratch
      const duration = 0.5;
      const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const speed = Math.sin(t * Math.PI * 4) * 800 + 400;
        const noise = (Math.random() * 2 - 1) * Math.sin(2 * Math.PI * speed * t);
        const env = Math.sin(Math.min(1, t / duration) * Math.PI);
        data[i] = noise * env * 0.6;
      }
      return buffer;
    }

    case 'applause': {
      // Crowded clap noise
      const duration = 2.0;
      const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        // Random bursts simulating multiple claps
        const burst = Math.sin(t * 45) > 0.8 ? 1.5 : 0.3;
        const noise = (Math.random() * 2 - 1) * burst;
        const env = t < 0.2 ? t / 0.2 : t > 1.6 ? (2.0 - t) / 0.4 : 1;
        data[i] = noise * env * 0.25;
      }
      return buffer;
    }

    default: {
      // Generic beep tone
      const duration = 0.2;
      const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        data[i] = Math.sin(2 * Math.PI * 880 * t) * Math.exp(-t * 10) * 0.5;
      }
      return buffer;
    }
  }
}
