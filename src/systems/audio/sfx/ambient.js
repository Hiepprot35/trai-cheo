// Âm thanh nền theo thời tiết (mưa, tuyết, gió).
import { ctx, noiseBuf, enabled, ensureCtx } from './context.js';

// Ambient state
let ambKind = 'none';
let ambGain = null;
let ambSource = null;
let ambFilter = null;
let ambDropTimer = null;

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

export function applyAmbient() {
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

export function setAmbientKind(kind) {
  const next = (kind === 'rain' || kind === 'snow' || kind === 'breeze') ? kind : 'none';
  if (next === ambKind) return;
  ambKind = next;
  applyAmbient();
}
