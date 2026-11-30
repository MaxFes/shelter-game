// Telegram Mini Apps, saves, haptic feedback and procedural sound.
const tg = window.Telegram && window.Telegram.WebApp;
export const inTelegram = !!(tg && tg.initData);

export function initPlatform() {
  if (!tg) return;
  try {
    tg.ready(); tg.expand();
    tg.disableVerticalSwipes && tg.disableVerticalSwipes();
    tg.setHeaderColor && tg.setHeaderColor('#BFD6DF');
    tg.setBackgroundColor && tg.setBackgroundColor('#F4EBDD');
    tg.enableClosingConfirmation && tg.enableClosingConfirmation();
  } catch (e) { /* outside Telegram */ }
}
export function setChrome(color) { try { tg && tg.setHeaderColor && tg.setHeaderColor(color); } catch (e) { /* */ } }
export const userName = () => (tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.first_name) || '';

export const haptic = {
  tap() { try { tg && tg.HapticFeedback && tg.HapticFeedback.impactOccurred('light'); } catch (e) { /* */ } },
  soft() { try { tg && tg.HapticFeedback && tg.HapticFeedback.impactOccurred('soft'); } catch (e) { /* */ } },
  good() { try { tg && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred('success'); } catch (e) { /* */ } },
  warn() { try { tg && tg.HapticFeedback && tg.HapticFeedback.notificationOccurred('warning'); } catch (e) { /* */ } },
  tick() { try { tg && tg.HapticFeedback && tg.HapticFeedback.selectionChanged(); } catch (e) { /* */ } },
};

// Direct link to the Mini App (https://t.me/<bot>/<app>). When empty, the page URL is shared instead.
export const APP_LINK = 'https://t.me/dogsheltergame_bot/play';
export const startParam = () => { try { return (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || new URLSearchParams(location.search).get('startapp') || ''; } catch (e) { return ''; } };
const appUrl = (param) => (APP_LINK ? `${APP_LINK}?startapp=${param}` : `${location.href.split(/[?#]/)[0]}?startapp=${param}`);
export function share(text, param = 'gift') {
  const link = appUrl(param);
  const url = 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(text);
  try { if (inTelegram && tg.openTelegramLink) { tg.openTelegramLink(url); return; } } catch (e) { /* */ }
  if (navigator.share) navigator.share({ text, url: link }).catch(() => {}); else window.open(url, '_blank');
}
export const canStory = () => !!(inTelegram && tg.shareToStory);
export function shareStory(text) {
  if (!canStory()) return false;
  try { tg.shareToStory(new URL('assets/share.jpg', location.href).href, { text }); return true; } catch (e) { return false; }
}
export const canHome = () => !!(inTelegram && tg.addToHomeScreen);
export function addHome() { try { tg.addToHomeScreen(); } catch (e) { /* */ } }

// ── saves: localStorage + Telegram CloudStorage ──
const KEY = 'shelter-save-v1';
const CHUNK = 3600;
const cloudGet = (keys) => new Promise((res) => { try { tg.CloudStorage.getItems(keys, (err, v) => res(err ? null : v)); } catch (e) { res(null); } });
async function cloudLoad() {
  const head = await cloudGet([KEY, KEY + '_n']); if (!head) return null;
  const n = +head[KEY + '_n'] || 0;
  let raw = head[KEY];
  if (n > 0) { const parts = await cloudGet(Array.from({ length: n }, (_, i) => `${KEY}_${i}`)); if (!parts) return null; raw = Array.from({ length: n }, (_, i) => parts[`${KEY}_${i}`] || '').join(''); }
  try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}
export function loadSave() {
  return new Promise((res) => {
    let local = null;
    try { local = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* */ }
    if (inTelegram && tg.CloudStorage && tg.CloudStorage.getItems) {
      const timer = setTimeout(() => res(local), 1800);
      cloudLoad().then((cloud) => { clearTimeout(timer); res(cloud && (!local || (cloud.savedAt || 0) >= (local.savedAt || 0)) ? cloud : local); });
    } else res(local);
  });
}
let saveTimer = null;
export function save(state) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    state.savedAt = Date.now();
    const s = JSON.stringify(state);
    try { localStorage.setItem(KEY, s); } catch (e) { /* */ }
    try {
      if (inTelegram && tg.CloudStorage) {
        // a CloudStorage value is limited to 4096 characters, so the save is split into chunks
        const n = Math.ceil(s.length / CHUNK);
        for (let i = 0; i < n; i++) tg.CloudStorage.setItem(`${KEY}_${i}`, s.slice(i * CHUNK, (i + 1) * CHUNK), () => {});
        tg.CloudStorage.setItem(KEY + '_n', String(n), () => {});
      }
    } catch (e) { /* */ }
  }, 400);
}
export function wipeSave() { try { localStorage.removeItem(KEY); if (inTelegram && tg.CloudStorage) { tg.CloudStorage.removeItem(KEY, () => {}); tg.CloudStorage.removeItem(KEY + '_n', () => {}); } } catch (e) { /* */ } }

// ── sound: warm ambient, rain, birds and soft UI clicks ──
class Sound {
  constructor() { this.on = true; this.ctx = null; this.mood = 'day'; this.vol = 0.45; this.away = false; }
  ensure() {
    if (this.ctx || !this.on) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = this.vol; this.master.connect(this.ctx.destination);
    this.pad = this.ctx.createGain(); this.pad.gain.value = 0; this.pad.connect(this.master);
    this.rainG = this.ctx.createGain(); this.rainG.gain.value = 0; this.rainG.connect(this.master);
    // noise for rain and wind
    const len = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const n = this.ctx.createBufferSource(); n.buffer = buf; n.loop = true;
    const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.5;
    n.connect(bp); bp.connect(this.rainG); n.start();
    this.noiseBuf = buf;
    this.setMood(this.mood);
    this.loop();
  }
  setMood(m) {
    this.mood = m;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.rainG.gain.linearRampToValueAtTime(m === 'rain' ? 0.055 : 0, t + 2.5);
    this.pad.gain.linearRampToValueAtTime(m === 'rain' ? 0.5 : 0.8, t + 2);
  }
  loop() {
    if (!this.ctx) return;
    const chords = { day: [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 392]], night: [[220, 261.6, 329.6], [174.6, 220, 261.6, 329.6], [146.8, 220, 293.7], [164.8, 246.9, 329.6]] };
    let i = 0;
    const play = () => {
      if (!this.ctx) return;
      if (this.on && !this.away && this.ctx.state === 'running') {
        const set = (this.mood === 'night' || this.mood === 'rain' || this.mood === 'sunset') ? chords.night : chords.day;
        const ch = set[i++ % set.length], t = this.ctx.currentTime;
        ch.forEach((f, k) => {
          const o = this.ctx.createOscillator(), g = this.ctx.createGain(), lp = this.ctx.createBiquadFilter();
          o.type = k % 2 ? 'sine' : 'triangle'; o.frequency.value = f / 2; o.detune.value = (Math.random() - 0.5) * 8;
          lp.type = 'lowpass'; lp.frequency.value = 900;
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 2.2); g.gain.linearRampToValueAtTime(0, t + 7.5);
          o.connect(lp); lp.connect(g); g.connect(this.pad); o.start(t); o.stop(t + 8);
        });
        // occasional bell note
        if (Math.random() < 0.7) this.bell(ch[(Math.random() * ch.length) | 0] * 2, 0.05, 1.5 + Math.random() * 3);
        if (this.mood === 'day' || this.mood === 'morning') { if (Math.random() < 0.6) this.bird(2 + Math.random() * 3); }
        if (this.mood === 'night') { if (Math.random() < 0.5) this.cricket(1 + Math.random() * 3); }
      }
      this.timer = setTimeout(play, 6000);
    };
    play();
  }
  bell(f, vol = 0.06, delay = 0) {
    if (!this.ctx || !this.on || this.away) return;
    const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 1.7);
  }
  bird(delay = 0) {
    if (!this.ctx || !this.on || this.away) return;
    const t0 = this.ctx.currentTime + delay;
    for (let i = 0; i < 3; i++) {
      const t = t0 + i * 0.14, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(2100 + Math.random() * 600, t); o.frequency.exponentialRampToValueAtTime(2700 + Math.random() * 500, t + 0.08);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.012, t + 0.02); g.gain.linearRampToValueAtTime(0, t + 0.1);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.12);
    }
  }
  cricket(delay = 0) {
    if (!this.ctx || !this.on || this.away) return;
    const t0 = this.ctx.currentTime + delay;
    for (let i = 0; i < 6; i++) {
      const t = t0 + i * 0.07, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine'; o.frequency.value = 2900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.006, t + 0.01); g.gain.linearRampToValueAtTime(0, t + 0.04);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.05);
    }
  }
  ui(kind = 'tap') {
    this.ensure();
    if (!this.ctx || !this.on) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const map = { tap: [660, 0.035], open: [523, 0.04], good: [784, 0.05], soft: [392, 0.03], bad: [220, 0.035] };
    const [f, v] = map[kind] || map.tap;
    this.bell(f, v);
    if (kind === 'good') { this.bell(f * 1.25, v, 0.09); this.bell(f * 1.5, v, 0.18); }
  }
  woof(soft) {
    this.ensure();
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain(), lp = this.ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(soft ? 300 : 240, t); o.frequency.exponentialRampToValueAtTime(soft ? 420 : 150, t + 0.16);
    lp.type = 'lowpass'; lp.frequency.value = 900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(soft ? 0.03 : 0.06, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(lp); lp.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.25);
  }
  swish() {
    this.ensure();
    if (!this.ctx || !this.on || !this.noiseBuf) return;
    const t = this.ctx.currentTime, n = this.ctx.createBufferSource(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter();
    n.buffer = this.noiseBuf; f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 1200; f.Q.value = 1.2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 0.03); g.gain.linearRampToValueAtTime(0, t + 0.16);
    n.connect(f); f.connect(g); g.connect(this.master); n.start(t, Math.random()); n.stop(t + 0.2);
  }
  // The app is being hidden or closed: fade out fast and stop the audio clock, so nothing is cut mid-wave.
  pause() {
    this.away = true;
    if (!this.ctx) return;
    try { const t = this.ctx.currentTime; this.master.gain.cancelScheduledValues(t); this.master.gain.setTargetAtTime(0, t, 0.015); } catch (e) { /* */ }
    clearTimeout(this.sus); this.sus = setTimeout(() => { if (this.away && this.ctx) this.ctx.suspend().catch(() => {}); }, 90);
  }
  wake() {
    this.away = false; clearTimeout(this.sus);
    if (!this.ctx || !this.on) return;
    this.ctx.resume().then(() => { const t = this.ctx.currentTime; this.master.gain.cancelScheduledValues(t); this.master.gain.setTargetAtTime(this.vol, t, 0.4); }).catch(() => {});
  }
  toggle(on) {
    this.on = on;
    if (!on && this.ctx) this.pause(); else if (on) { this.ensure(); this.wake(); }
  }
}
export const sound = new Sound();
document.addEventListener('visibilitychange', () => (document.hidden ? sound.pause() : sound.wake()));
window.addEventListener('pagehide', () => sound.pause());
window.addEventListener('pageshow', () => { if (!document.hidden) sound.wake(); });
window.addEventListener('blur', () => sound.pause());
window.addEventListener('focus', () => { if (!document.hidden) sound.wake(); });
try { if (tg && tg.onEvent) { tg.onEvent('deactivated', () => sound.pause()); tg.onEvent('activated', () => sound.wake()); } } catch (e) { /* */ }
