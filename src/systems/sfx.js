// Procedural Web Audio API sound effects (100% offline, zero external files).
// Uses its own AudioContext so SFX works independently of background music.

const STORE_KEY = 'trai-cheo-sfx-v1';

let ctx = null;
let noiseBuf = null;
let enabled = true;
try {
  const saved = localStorage.getItem(STORE_KEY);
  if (saved === '0' || saved === 'false') enabled = false;
} catch {}

// Ambient state
let ambKind = 'none';
let ambGain = null;
let ambSource = null;
let ambFilter = null;
let ambDropTimer = null;

function ensureCtx() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    try {
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (!noiseBuf && ctx) {
    const len = ctx.sampleRate * 2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    // Soft pinkish noise for natural rain & wind
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
      b6 = white * 0.115926;
    }
  }
  return ctx;
}

function ensureAmbientNodes() {
  const c = ensureCtx();
  if (!c || !noiseBuf) return null;
  if (!ambGain) {
    ambFilter = c.createBiquadFilter();
    ambFilter.type = 'lowpass';
    ambFilter.frequency.value = 900;
    ambFilter.Q.value = 0.7;

    ambGain = c.createGain();
    ambGain.gain.value = 0.0001;

    ambSource = c.createBufferSource();
    ambSource.buffer = noiseBuf;
    ambSource.loop = true;

    ambSource.connect(ambFilter);
    ambFilter.connect(ambGain);
    ambGain.connect(c.destination);
    ambSource.start();
  }
  return { c, ambGain, ambFilter };
}

function stopDropTimer() {
  if (ambDropTimer) {
    clearInterval(ambDropTimer);
    ambDropTimer = null;
  }
}

function playRainDrop() {
  if (!enabled || ambKind !== 'rain' || !ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  // Tiny subtle raindrop tick
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  const f = 1400 + Math.random() * 1600;
  osc.frequency.setValueAtTime(f, now);
  osc.frequency.exponentialRampToValueAtTime(f * 0.55, now + 0.035);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.012 + Math.random() * 0.01, now + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

function applyAmbient() {
  stopDropTimer();
  const c = ctx;
  if (!enabled || ambKind === 'none') {
    if (ambGain && c) {
      const now = c.currentTime;
      ambGain.gain.cancelScheduledValues(now);
      ambGain.gain.setTargetAtTime(0.0001, now, 0.25);
    }
    return;
  }
  const nodes = ensureAmbientNodes();
  if (!nodes) return;
  const { c: ac, ambGain: g, ambFilter: f } = nodes;
  if (ac.state === 'suspended') return;
  const now = ac.currentTime;
  g.gain.cancelScheduledValues(now);
  f.frequency.cancelScheduledValues(now);
  if (ambKind === 'rain') {
    f.type = 'bandpass';
    f.frequency.setTargetAtTime(1450, now, 0.25);
    f.Q.setTargetAtTime(0.45, now, 0.25);
    g.gain.setTargetAtTime(0.28, now, 0.35);
    ambDropTimer = setInterval(() => {
      if (Math.random() < 0.72) playRainDrop();
    }, 170);
  } else if (ambKind === 'snow') {
    f.type = 'lowpass';
    f.frequency.setTargetAtTime(420, now, 0.3);
    f.Q.setTargetAtTime(0.9, now, 0.3);
    g.gain.setTargetAtTime(0.11, now, 0.45);
  } else if (ambKind === 'breeze') {
    f.type = 'lowpass';
    f.frequency.setTargetAtTime(620, now, 0.3);
    f.Q.setTargetAtTime(0.6, now, 0.3);
    g.gain.setTargetAtTime(0.06, now, 0.45);
  } else {
    g.gain.setTargetAtTime(0.0001, now, 0.25);
  }
}

export const SFX = {
  isEnabled() {
    return enabled;
  },
  setEnabled(v) {
    enabled = !!v;
    try { localStorage.setItem(STORE_KEY, enabled ? '1' : '0'); } catch {}
    if (enabled) {
      this.unlock();
    }
    applyAmbient();
    return enabled;
  },
  toggle() {
    return this.setEnabled(!enabled);
  },
  unlock() {
    const c = ensureCtx();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().then(() => {
        applyAmbient();
      }).catch(() => {});
    } else {
      applyAmbient();
    }
  },
  setAmbient(kind) {
    const next = (kind === 'rain' || kind === 'snow' || kind === 'breeze') ? kind : 'none';
    if (next === ambKind) return;
    ambKind = next;
    applyAmbient();
  },
  play(name) {
    if (!enabled) return;
    const c = ensureCtx();
    if (!c || c.state !== 'running') return;
    const now = c.currentTime;

    if (name === 'click') {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(640, now);
      o.frequency.exponentialRampToValueAtTime(420, now + 0.045);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.075, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      o.connect(g); g.connect(c.destination);
      o.start(now); o.stop(now + 0.06);
      return;
    }

    if (name === 'door') {
      // Wooden latch click + gentle soft hinge sweep + muted wooden thud
      const latch = c.createOscillator();
      const lg = c.createGain();
      latch.type = 'triangle';
      latch.frequency.setValueAtTime(320, now);
      latch.frequency.exponentialRampToValueAtTime(140, now + 0.04);
      lg.gain.setValueAtTime(0.0001, now);
      lg.gain.linearRampToValueAtTime(0.11, now + 0.004);
      lg.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      latch.connect(lg); lg.connect(c.destination);
      latch.start(now); latch.stop(now + 0.06);

      // Soft creak
      const creak = c.createOscillator();
      const cf = c.createBiquadFilter();
      const cg = c.createGain();
      creak.type = 'sawtooth';
      creak.frequency.setValueAtTime(210, now + 0.04);
      creak.frequency.linearRampToValueAtTime(265, now + 0.16);
      creak.frequency.linearRampToValueAtTime(195, now + 0.28);
      cf.type = 'bandpass';
      cf.frequency.value = 520;
      cf.Q.value = 3.2;
      cg.gain.setValueAtTime(0.0001, now + 0.04);
      cg.gain.linearRampToValueAtTime(0.032, now + 0.09);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.30);
      creak.connect(cf); cf.connect(cg); cg.connect(c.destination);
      creak.start(now + 0.04); creak.stop(now + 0.32);

      // Warm wood settle
      const thud = c.createOscillator();
      const tg = c.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(125, now + 0.22);
      thud.frequency.exponentialRampToValueAtTime(62, now + 0.33);
      tg.gain.setValueAtTime(0.0001, now + 0.22);
      tg.gain.linearRampToValueAtTime(0.12, now + 0.235);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      thud.connect(tg); tg.connect(c.destination);
      thud.start(now + 0.22); thud.stop(now + 0.38);
      return;
    }

    if (name === 'coin') {
      const notes = [987.77, 1318.51]; // B5 -> E6
      notes.forEach((freq, i) => {
        const t = now + i * 0.065;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.085, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        o.connect(g); g.connect(c.destination);
        o.start(t); o.stop(t + 0.24);
      });
      return;
    }

    if (name === 'pet') {
      // Cute cheerful soft chirp
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(520, now);
      o.frequency.exponentialRampToValueAtTime(860, now + 0.075);
      o.frequency.exponentialRampToValueAtTime(690, now + 0.14);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      o.connect(g); g.connect(c.destination);
      o.start(now); o.stop(now + 0.18);
      return;
    }

    if (name === 'rustle') {
      // hai tiếng lá sột soạt nối nhau
      if (!noiseBuf) return;
      for (const [delay, freq, vol] of [[0, 3200, 0.07], [0.07, 2300, 0.05]]) {
        const t0 = now + delay;
        const ns = c.createBufferSource();
        ns.buffer = noiseBuf;
        const nf = c.createBiquadFilter();
        nf.type = 'bandpass';
        nf.frequency.value = freq * (0.85 + Math.random() * 0.3);
        nf.Q.value = 0.8;
        const ng = c.createGain();
        ng.gain.setValueAtTime(0.0001, t0);
        ng.gain.linearRampToValueAtTime(vol, t0 + 0.02);
        ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
        ns.connect(nf); nf.connect(ng); ng.connect(c.destination);
        ns.start(t0, Math.random() * 0.5, 0.13);
      }
      return;
    }

    if (name === 'plant') {
      // Earthy soft pat + tiny soil rustle
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(160, now);
      o.frequency.exponentialRampToValueAtTime(78, now + 0.085);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      o.connect(g); g.connect(c.destination);
      o.start(now); o.stop(now + 0.12);
      if (noiseBuf) {
        const ns = c.createBufferSource();
        ns.buffer = noiseBuf;
        const nf = c.createBiquadFilter();
        nf.type = 'bandpass';
        nf.frequency.value = 1100;
        const ng = c.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(0.14, now + 0.012);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
        ns.connect(nf); nf.connect(ng); ng.connect(c.destination);
        ns.start(now, Math.random() * 0.5, 0.12);
      }
      return;
    }

    if (name === 'harvest') {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
      notes.forEach((freq, i) => {
        const t = now + i * 0.055;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.085, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
        o.connect(g); g.connect(c.destination);
        o.start(t); o.stop(t + 0.26);
      });
      return;
    }

    if (name === 'train') {
      // Distant warm two-tone train whistle
      const freqs = [392.0, 493.88]; // G4 + B4
      freqs.forEach((freq) => {
        const o = c.createOscillator();
        const f = c.createBiquadFilter();
        const g = c.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(freq, now);
        f.type = 'lowpass';
        f.frequency.value = 1100;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.045, now + 0.12);
        g.gain.setValueAtTime(0.045, now + 0.42);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
        o.connect(f); f.connect(g); g.connect(c.destination);
        o.start(now); o.stop(now + 0.75);
      });
      // Second short toot
      freqs.forEach((freq) => {
        const t = now + 0.78;
        const o = c.createOscillator();
        const f = c.createBiquadFilter();
        const g = c.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(freq, t);
        f.type = 'lowpass';
        f.frequency.value = 1100;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.04, t + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
        o.connect(f); f.connect(g); g.connect(c.destination);
        o.start(t); o.stop(t + 0.52);
      });
      return;
    }

    if (name === 'type') {
      // Soft cozy RPG dialogue blip with slight pitch jitter
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      const base = 460 + Math.random() * 140;
      o.frequency.setValueAtTime(base, now);
      o.frequency.exponentialRampToValueAtTime(base * 0.88, now + 0.028);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.045, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      o.connect(g); g.connect(c.destination);
      o.start(now); o.stop(now + 0.035);
      return;
    }

    if (name === 'confetti') {
      const chord = [523.25, 659.25, 783.99, 987.77, 1318.51];
      chord.forEach((freq, i) => {
        const t = now + i * 0.04;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.075, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
        o.connect(g); g.connect(c.destination);
        o.start(t); o.stop(t + 0.48);
      });
      return;
    }

    if (name === 'shutter') {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(920, now);
      o.frequency.exponentialRampToValueAtTime(220, now + 0.045);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      o.connect(g); g.connect(c.destination);
      o.start(now); o.stop(now + 0.07);
      if (noiseBuf) {
        const ns = c.createBufferSource();
        ns.buffer = noiseBuf;
        const nf = c.createBiquadFilter();
        nf.type = 'highpass';
        nf.frequency.value = 1800;
        const ng = c.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(0.18, now + 0.006);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
        ns.connect(nf); nf.connect(ng); ng.connect(c.destination);
        ns.start(now, 0.1, 0.08);
      }
      return;
    }

    if (name === 'ring') {
      // Tiếng chuông điện thoại retro 2 hồi: reng reng!
      const bursts = [0, 0.24, 0.65, 0.89];
      for (const dt of bursts) {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(1046, now + dt);
        o.frequency.setValueAtTime(1318, now + dt + 0.06);
        o.frequency.setValueAtTime(1046, now + dt + 0.12);
        g.gain.setValueAtTime(0.0001, now + dt);
        g.gain.linearRampToValueAtTime(0.075, now + dt + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.18);
        o.connect(g); g.connect(c.destination);
        o.start(now + dt); o.stop(now + dt + 0.19);
      }
      return;
    }

    if (name === 'thunder') {
      if (!noiseBuf) return;
      // Tiếng sét đánh giòn lúc tia sáng lóe lên
      const crack = c.createBufferSource();
      crack.buffer = noiseBuf;
      const cf = c.createBiquadFilter();
      cf.type = 'bandpass';
      cf.frequency.setValueAtTime(1200, now);
      cf.frequency.exponentialRampToValueAtTime(220, now + 0.22);
      cf.Q.value = 0.8;
      const cg = c.createGain();
      cg.gain.setValueAtTime(0.0001, now);
      cg.gain.linearRampToValueAtTime(0.32, now + 0.018);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      crack.connect(cf); cf.connect(cg); cg.connect(c.destination);
      crack.start(now, Math.random() * 0.4, 0.38);

      // Tiếng sấm rền ấm kéo dài phía sau
      const rum = c.createBufferSource();
      rum.buffer = noiseBuf;
      const rf = c.createBiquadFilter();
      rf.type = 'lowpass';
      rf.frequency.setValueAtTime(280, now + 0.05);
      rf.frequency.exponentialRampToValueAtTime(75, now + 1.9);
      rf.Q.value = 1.4;
      const rg = c.createGain();
      rg.gain.setValueAtTime(0.0001, now + 0.05);
      rg.gain.linearRampToValueAtTime(0.45, now + 0.24);
      rg.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
      rum.connect(rf); rf.connect(rg); rg.connect(c.destination);
      rum.start(now + 0.05, Math.random() * 0.2, 2.0);
      return;
    }

    if (name === 'water') {
      // Soft watering-can splash + tiny bubbly droplet ticks
      if (noiseBuf) {
        const ns = c.createBufferSource();
        ns.buffer = noiseBuf;
        const nf = c.createBiquadFilter();
        nf.type = 'bandpass';
        nf.frequency.setValueAtTime(1600, now);
        nf.frequency.exponentialRampToValueAtTime(820, now + 0.24);
        nf.Q.value = 1.1;
        const ng = c.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(0.18, now + 0.02);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        ns.connect(nf); nf.connect(ng); ng.connect(c.destination);
        ns.start(now, Math.random() * 0.5, 0.28);
      }
      for (let i = 0; i < 3; i++) {
        const t = now + i * 0.055;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'sine';
        const f = 520 + i * 110 + Math.random() * 80;
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 1.45, t + 0.045);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.05, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
        o.connect(g); g.connect(c.destination);
        o.start(t); o.stop(t + 0.06);
      }
      return;
    }

    if (name === 'feed') {
      // Soft grain rustle + cozy nibble pop
      if (noiseBuf) {
        const ns = c.createBufferSource();
        ns.buffer = noiseBuf;
        const nf = c.createBiquadFilter();
        nf.type = 'bandpass';
        nf.frequency.value = 2200;
        nf.Q.value = 0.9;
        const ng = c.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.linearRampToValueAtTime(0.16, now + 0.015);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        ns.connect(nf); nf.connect(ng); ng.connect(c.destination);
        ns.start(now, Math.random() * 0.5, 0.18);
      }
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(340, now + 0.03);
      o.frequency.exponentialRampToValueAtTime(520, now + 0.09);
      g.gain.setValueAtTime(0.0001, now + 0.03);
      g.gain.linearRampToValueAtTime(0.06, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      o.connect(g); g.connect(c.destination);
      o.start(now + 0.03); o.stop(now + 0.12);
      return;
    }

    if (name === 'rotate') {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(500, now);
      o.frequency.exponentialRampToValueAtTime(760, now + 0.045);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.065, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      o.connect(g); g.connect(c.destination);
      o.start(now); o.stop(now + 0.065);
      return;
    }
  },
};

// tiếng gọi Chẻo (bấm chuông)
export const callAudio = new Audio(CALL);
