// Procedural Web Audio API sound effects (100% offline, zero external files).
// Uses its own AudioContext so SFX works independently of background music.
import { enabled, ensureCtx, storeEnabled } from './sfx/context.js';
import { applyAmbient, setAmbientKind } from './sfx/ambient.js';
import { SOUNDS } from './sfx/sounds.js';

export const SFX = {
  isEnabled() {
    return enabled;
  },
  setEnabled(v) {
    storeEnabled(v);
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
  setAmbient: setAmbientKind,
  play(name) {
    if (!enabled || !Object.hasOwn(SOUNDS, name)) return;
    const c = ensureCtx();
    if (!c || c.state !== 'running') return;
    SOUNDS[name](c, c.currentTime);
  },
};

// tiếng gọi Chẻo (bấm chuông)
export const callAudio = new Audio(CALL);
