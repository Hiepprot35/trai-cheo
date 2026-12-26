// nhạc nền
import { readText, writeText } from '../core/storage.js';
import { G } from '../core/data.js';
import { SFX } from '../systems/audio/sfx.js';
import { $, UI, say } from './core.js';

/* ---------- nhạc nền game (7 bài cozy theo cảnh / mùa / giờ) ---------- */
const MUSIC_KEY = 'trai-cheo-music-v1';
const MUSIC_VOL_KEY = 'trai-cheo-music-vol-v1';
let musicPrefOn = !['0', 'false'].includes(readText(MUSIC_KEY));
let musicVol = (() => { const v = parseFloat(readText(MUSIC_VOL_KEY)); return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.55; })();
export let ac = null, tuneTimer = 0, bgmMaster = null, bgmEcho = null;
let manualTrackIdx = -1; // -1 = tự động theo cảnh/mùa/giờ
let activeTrackId = 'farm_day';
const nFreq = semi => 261.63 * (2 ** (semi / 12)); // C4 = 0

const BGM_TRACKS = [
  {
    id: 'farm_day', name: 'Sáng trên trại Chẻo', beat: 0.42, bassType: 'sine', arpType: 'triangle', melType: 'triangle', melVol: 0.085, arpVol: 0.048, bassVol: 0.13,
    bars: [
      { bass: -12, arp: [0, 4, 7, 12], mel: [[12, 1], [14, 1], [16, 2], [19, 2], [16, 2]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[14, 1], [16, 1], [14, 2], [11, 2], [7, 2]] },
      { bass: -15, arp: [-3, 0, 4, 9], mel: [[12, 1], [14, 1], [12, 2], [9, 2], [12, 2]] },
      { bass: -19, arp: [-7, -3, 0, 5], mel: [[12, 1], [14, 1], [16, 1.5], [14, .5], [12, 2], [11, 2]] },
    ],
  },
  {
    id: 'spring_breeze', name: 'Gió xuân hoa nở', beat: 0.36, bassType: 'sine', arpType: 'sine', melType: 'triangle', melVol: 0.08, arpVol: 0.045, bassVol: 0.11,
    bars: [
      { bass: -7, arp: [5, 9, 12, 16], mel: [[17, 1], [19, 1], [21, 2], [19, 1], [17, 1], [14, 2]] },
      { bass: -10, arp: [2, 5, 9, 12], mel: [[16, 1.5], [17, .5], [14, 2], [12, 2], [14, 2]] },
      { bass: -14, arp: [-2, 2, 5, 9], mel: [[14, 1], [16, 1], [17, 2], [21, 2], [19, 2]] },
      { bass: -12, arp: [0, 4, 7, 10], mel: [[19, 1], [17, 1], [16, 2], [12, 2], [14, 2]] },
    ],
  },
  {
    id: 'autumn_rain', name: 'Chiều thu dịu êm', beat: 0.50, bassType: 'sine', arpType: 'triangle', melType: 'sine', melVol: 0.095, arpVol: 0.042, bassVol: 0.13,
    bars: [
      { bass: -15, arp: [-3, 0, 4, 7], mel: [[12, 2], [11, 1], [9, 1], [7, 2], [4, 2]] },
      { bass: -19, arp: [-7, -3, 0, 4], mel: [[9, 2], [11, 2], [12, 2], [7, 2]] },
      { bass: -17, arp: [-5, -1, 2, 5], mel: [[14, 2], [12, 1], [11, 1], [9, 2], [7, 2]] },
      { bass: -20, arp: [-8, -5, -1, 2], mel: [[11, 2], [9, 2], [7, 4]] },
    ],
  },
  {
    id: 'winter_snow', name: 'Đêm tuyết trắng', beat: 0.48, bassType: 'sine', arpType: 'sine', melType: 'sine', melVol: 0.09, arpVol: 0.052, bassVol: 0.11,
    bars: [
      { bass: -12, arp: [0, 7, 12, 19], mel: [[24, 2], [23, 1], [19, 1], [21, 2], [19, 2]] },
      { bass: -17, arp: [-5, 2, 7, 14], mel: [[19, 2], [16, 2], [14, 4]] },
      { bass: -15, arp: [-3, 4, 9, 16], mel: [[21, 2], [19, 1], [16, 1], [19, 2], [17, 2]] },
      { bass: -19, arp: [-7, 0, 5, 12], mel: [[16, 2], [14, 2], [12, 4]] },
    ],
  },
  {
    id: 'farm_night', name: 'Đêm yên bình', beat: 0.56, bassType: 'sine', arpType: 'sine', melType: 'sine', melVol: 0.075, arpVol: 0.04, bassVol: 0.12,
    bars: [
      { bass: -12, arp: [0, 4, 7, 11], mel: [[16, 2], [14, 2], [12, 4]] },
      { bass: -15, arp: [-3, 0, 4, 7], mel: [[12, 2], [9, 2], [11, 4]] },
      { bass: -19, arp: [-7, -3, 0, 4], mel: [[12, 2], [14, 1], [16, 1], [14, 4]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[11, 2], [7, 2], [12, 4]] },
    ],
  },
  {
    id: 'cafe_lofi', name: 'Quán cà phê góc phố', beat: 0.52, bassType: 'sine', arpType: 'triangle', melType: 'sine', melVol: 0.088, arpVol: 0.046, bassVol: 0.135,
    bars: [
      { bass: -10, arp: [2, 5, 9, 12], mel: [[14, 1.5], [16, .5], [17, 2], [14, 2], [12, 2]] },
      { bass: -17, arp: [-5, -1, 2, 5], mel: [[11, 1.5], [14, .5], [12, 2], [9, 2], [11, 2]] },
      { bass: -12, arp: [0, 4, 7, 11], mel: [[12, 2], [16, 2], [14, 2], [11, 2]] },
      { bass: -15, arp: [-3, 0, 4, 7], mel: [[9, 1.5], [12, .5], [11, 2], [7, 4]] },
    ],
  },
  {
    id: 'journey_east', name: 'Phố đèn lồng', beat: 0.44, bassType: 'sine', arpType: 'triangle', melType: 'triangle', melVol: 0.082, arpVol: 0.046, bassVol: 0.115,
    bars: [
      // Pentatonic D minor / Japanese-inspired koto shimmer
      { bass: -14, arp: [-2, 3, 5, 10], mel: [[10, 1], [12, 1], [15, 2], [17, 2], [15, 2]] },
      { bass: -19, arp: [-7, -2, 3, 5], mel: [[12, 1], [10, 1], [8, 2], [5, 4]] },
      { bass: -17, arp: [-5, 0, 3, 7], mel: [[15, 1], [17, 1], [19, 2], [15, 2], [12, 2]] },
      { bass: -14, arp: [-2, 3, 5, 10], mel: [[12, 2], [10, 2], [10, 4]] },
    ],
  },
  {
    id: 'classic_fur_elise', name: 'Für Elise — Beethoven', beat: 0.28, bassType: 'sine', arpType: 'triangle', melType: 'sine', melVol: 0.095, arpVol: 0.038, bassVol: 0.105,
    bars: [
      { bass: -15, arp: [-3, 4, 9, 4], mel: [[16, 1], [15, 1], [16, 1], [15, 1], [16, 1], [11, 1], [14, 1], [12, 1]] },
      { bass: -15, arp: [-3, 4, 9, 4], mel: [[9, 2], [0, 1], [4, 1], [9, 1], [11, 3]] },
      { bass: -20, arp: [-8, -1, 4, -1], mel: [[4, 1], [8, 1], [11, 1], [12, 3], [4, 1], [16, 1]] },
      { bass: -15, arp: [-3, 4, 9, 4], mel: [[15, 1], [16, 1], [15, 1], [16, 1], [11, 1], [14, 1], [12, 1], [9, 1]] },
    ],
  },
  {
    id: 'classic_canon', name: 'Canon in D — Pachelbel', beat: 0.44, bassType: 'sine', arpType: 'triangle', melType: 'sine', melVol: 0.092, arpVol: 0.044, bassVol: 0.125,
    bars: [
      { bass: -10, arp: [2, 6, 9, 14], mel: [[18, 4], [16, 4]] },
      { bass: -15, arp: [-3, 2, 6, 11], mel: [[14, 4], [13, 4]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[11, 4], [9, 4]] },
      { bass: -19, arp: [-7, -3, 2, 7], mel: [[11, 4], [13, 4]] },
    ],
  },
  {
    id: 'classic_ode', name: 'Ode to Joy — Beethoven', beat: 0.36, bassType: 'sine', arpType: 'triangle', melType: 'triangle', melVol: 0.088, arpVol: 0.042, bassVol: 0.12,
    bars: [
      { bass: -12, arp: [0, 4, 7, 12], mel: [[16, 2], [16, 2], [17, 2], [19, 2]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[19, 2], [17, 2], [16, 2], [14, 2]] },
      { bass: -12, arp: [0, 4, 7, 12], mel: [[12, 2], [12, 2], [14, 2], [16, 2]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[16, 3], [14, 1], [14, 4]] },
    ],
  },
  {
    id: 'classic_clair', name: 'Clair de Lune — Debussy', beat: 0.54, bassType: 'sine', arpType: 'sine', melType: 'sine', melVol: 0.095, arpVol: 0.046, bassVol: 0.105,
    bars: [
      { bass: -12, arp: [0, 4, 7, 11], mel: [[19, 3], [16, 2], [12, 3]] },
      { bass: -15, arp: [-3, 0, 4, 9], mel: [[16, 2], [14, 1], [12, 2], [11, 3]] },
      { bass: -19, arp: [-7, -3, 0, 5], mel: [[14, 2], [12, 2], [9, 4]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[11, 2], [14, 2], [12, 4]] },
    ],
  },
  {
    id: 'classic_greensleeves', name: 'Greensleeves (Cổ điển)', beat: 0.42, bassType: 'sine', arpType: 'triangle', melType: 'sine', melVol: 0.09, arpVol: 0.042, bassVol: 0.115,
    bars: [
      { bass: -15, arp: [-3, 0, 4, 9], mel: [[9, 1], [12, 2], [14, 1], [16, 2], [17, 1], [16, 1]] },
      { bass: -17, arp: [-5, -1, 2, 7], mel: [[14, 2], [11, 1], [7, 2], [9, 1], [11, 2]] },
      { bass: -15, arp: [-3, 0, 4, 9], mel: [[12, 2], [9, 1], [9, 2], [8, 1], [9, 2]] },
      { bass: -20, arp: [-8, -4, -1, 4], mel: [[11, 2], [8, 1], [4, 2], [4, 3]] },
    ],
  },
];

function pickAutoTrack() {
  const sn = (UI.sceneName || '').toLowerCase();
  const wl = (UI.weatherLabel || '').toLowerCase();
  if (sn.includes('nhật') || sn.includes('hàn') || sn.includes('linh')) return BGM_TRACKS[6]; // journey_east
  if (sn.includes('nhà') || sn.includes('cà phê') || sn.includes('cafe') || sn.includes('cửa hàng') || sn.includes('văn phòng') || sn.includes('ga')) return BGM_TRACKS[5]; // cafe_lofi
  if (wl.includes('sương')) return BGM_TRACKS[10]; // classic_clair
  if (wl.includes('mây')) return BGM_TRACKS[8]; // classic_canon
  if (wl.includes('tuyết')) return BGM_TRACKS[3]; // winter_snow
  if (wl.includes('mưa') || wl.includes('bão') || wl.includes('thu')) return BGM_TRACKS[2]; // autumn_rain
  if (G.h < 6 || G.h >= 20) return BGM_TRACKS[4]; // farm_night
  if (wl.includes('xuân') || wl.includes('hoa')) return BGM_TRACKS[1]; // spring_breeze
  return BGM_TRACKS[0]; // farm_day
}

function getCurrentTrack() {
  if (manualTrackIdx >= 0 && manualTrackIdx < BGM_TRACKS.length) return BGM_TRACKS[manualTrackIdx];
  return pickAutoTrack();
}

function playBgmNote(freq, at, dur, type, vol) {
  if (!ac || !bgmMaster) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(vol, at + 0.025);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g);
  g.connect(bgmMaster);
  if (bgmEcho && vol >= 0.06) g.connect(bgmEcho);
  o.start(at); o.stop(at + dur + 0.04);
}
function playTune() {
  if (!ac || !bgmMaster) return;
  if (ac.state !== 'running') {
    tuneTimer = setTimeout(playTune, 350);
    return;
  }
  const track = getCurrentTrack();
  activeTrackId = track.id;
  syncMusicBtns();
  const beat = track.beat;
  let at = ac.currentTime + 0.06;
  for (const bar of track.bars) {
    const barStart = at;
    playBgmNote(nFreq(bar.bass), barStart, beat * 7.6, track.bassType, track.bassVol);
    bar.arp.forEach((semi, idx) => {
      playBgmNote(nFreq(semi), barStart + idx * beat * 2, beat * 2.1, track.arpType, track.arpVol);
    });
    let mt = barStart;
    for (const [semi, len] of bar.mel) {
      playBgmNote(nFreq(semi), mt, Math.max(0.2, len * beat * 0.94), track.melType, track.melVol);
      mt += len * beat;
    }
    at += beat * 8;
  }
  tuneTimer = setTimeout(playTune, Math.max(200, (at - ac.currentTime - 0.1) * 1000));
}
function primeAudioCtx(ctx) {
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch { /* bỏ qua */ }
}
function resumeMusicIfNeeded() {
  if (!ac) return;
  if (ac.state === 'suspended' || ac.state === 'interrupted') {
    ac.resume().then(() => {
      primeAudioCtx(ac);
      if (!tuneTimer) playTune();
    }).catch(() => {});
  }
}
// màn tiêu đề: đổi công tắc trước khi có nút nhạc trong game
export const musicPref = () => musicPrefOn;
export function setMusicPref(on) {
  musicPrefOn = on;
  writeText(MUSIC_KEY, on ? '1' : '0');
}
export function syncMusicBtns() {
  const on = !!ac;
  for (const id of ['music', 'hubMusic']) {
    const b = $(id);
    if (b) { b.textContent = on ? 'Tắt nhạc' : 'Bật nhạc'; b.classList.toggle('on', on); }
  }
  const tName = getCurrentTrack().name;
  const label = manualTrackIdx >= 0 ? tName : `${tName} (Tự động)`;
  if ($('hubTrackName')) $('hubTrackName').textContent = label;
  if ($('musicVol')) $('musicVol').value = String(musicVol);
  if ($('hubMusicVol')) $('hubMusicVol').value = String(musicVol);
}
function setMusicVolume(v) {
  musicVol = Math.max(0, Math.min(1, Number(v) || 0));
  writeText(MUSIC_VOL_KEY, String(musicVol));
  if (bgmMaster && ac) bgmMaster.gain.setTargetAtTime(musicVol, ac.currentTime, 0.05);
  syncMusicBtns();
}
function nextMusicTrack() {
  if (manualTrackIdx < 0) {
    const cur = BGM_TRACKS.findIndex(t => t.id === activeTrackId);
    manualTrackIdx = (cur + 1) % BGM_TRACKS.length;
  } else {
    manualTrackIdx++;
    if (manualTrackIdx >= BGM_TRACKS.length) manualTrackIdx = -1; // quay về chế độ tự động
  }
  const t = getCurrentTrack();
  if (!ac) {
    musicPrefOn = true;
    writeText(MUSIC_KEY, '1');
    startMusic();
  } else {
    clearTimeout(tuneTimer);
    tuneTimer = 0;
    playTune();
  }
  syncMusicBtns();
  say(manualTrackIdx >= 0 ? `♫ Đang phát: ${t.name}` : `♫ Chế độ tự động: ${t.name}`, 2400);
}
function startMusic() {
  if (ac) { resumeMusicIfNeeded(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ac = new AC();
    bgmMaster = ac.createGain();
    bgmMaster.gain.value = musicVol;

    // Warm wooden lowpass filter to soften oscillator edges
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    lp.Q.value = 0.6;

    // Soft acoustic echo/reverb tail
    const delay = ac.createDelay(1.0);
    delay.delayTime.value = 0.28;
    const fb = ac.createGain();
    fb.gain.value = 0.22;
    const echoFilter = ac.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.value = 1600;
    bgmEcho = ac.createGain();
    bgmEcho.gain.value = 0.24;

    bgmEcho.connect(delay);
    delay.connect(echoFilter);
    echoFilter.connect(fb);
    fb.connect(delay);
    echoFilter.connect(lp);

    bgmMaster.connect(lp);
    lp.connect(ac.destination);

    primeAudioCtx(ac);
    if (ac.state !== 'running') {
      ac.resume().then(() => { primeAudioCtx(ac); if (!tuneTimer) playTune(); }).catch(() => {});
    }
    clearTimeout(tuneTimer);
    playTune();
    syncMusicBtns();
  } catch { ac = null; bgmMaster = null; bgmEcho = null; }
}
function stopMusic() {
  clearTimeout(tuneTimer); tuneTimer = 0;
  if (ac) { try { ac.close(); } catch { /* bỏ qua */ } ac = null; bgmMaster = null; bgmEcho = null; }
  syncMusicBtns();
}
export function initMusicControls() {
  const unlockSfx = () => {
    SFX.unlock();
    if (!musicPrefOn) return;
    if (!ac) startMusic();
    else resumeMusicIfNeeded();
  };
  addEventListener('pointerdown', unlockSfx, { passive: true });
  addEventListener('touchend', unlockSfx, { passive: true });
  addEventListener('click', unlockSfx, { passive: true });
  addEventListener('keydown', unlockSfx, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && musicPrefOn && ac) resumeMusicIfNeeded();
  });
  $('music').addEventListener('click', () => {
    if (ac) { musicPrefOn = false; writeText(MUSIC_KEY, '0'); stopMusic(); return; }
    musicPrefOn = true; writeText(MUSIC_KEY, '1'); startMusic();
  });
  if ($('nextMusic')) $('nextMusic').addEventListener('click', () => { SFX.play('click'); nextMusicTrack(); });
  if ($('hubNextMusic')) $('hubNextMusic').addEventListener('click', () => { SFX.play('click'); nextMusicTrack(); });
  if ($('musicVol')) $('musicVol').addEventListener('input', e => setMusicVolume(e.target.value));
  if ($('hubMusicVol')) $('hubMusicVol').addEventListener('input', e => setMusicVolume(e.target.value));
}
