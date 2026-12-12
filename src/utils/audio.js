// ──────────────────────────────────────────────────
// Enhanced Audio Narration Engine — Equal Groups
// Natural, teacher-like speech for young learners
// ──────────────────────────────────────────────────

let currentAudio = null;
let currentPlayId = 0;
let isMuted = false;
let lastPlayedId = null;

// Will be loaded dynamically
let audioMap = {};
let audioCache = {};
try {
  import('./audioMap.js').then(module => {
    audioMap = module.audioMap || {};
    // Preload all audio objects immediately
    Object.keys(audioMap).forEach(key => {
      const audio = new Audio(audioMap[key]);
      audio.preload = 'auto';
      audioCache[key] = audio;
    });
  }).catch(() => {});
} catch (e) { }

export function setMuted(muted) {
  isMuted = muted;
  if (muted && currentAudio) {
    currentAudio.pause();
  } else if (!muted && lastPlayedId) {
    // Replay when unmuted
    playAudio(lastPlayedId);
  }
}

export function isAudioMuted() {
  return isMuted;
}

export function playAudio(id) {
  return new Promise((resolve) => {
    lastPlayedId = id;
    if (isMuted) { resolve(); return; }
    
    stopNarration();
    
    const src = audioMap[id];
    if (!src) {
      console.warn('Audio not found in map:', id);
      resolve();
      return;
    }
    
    currentPlayId++;
    const thisPlayId = currentPlayId;
    
    // Use cached audio object if available, otherwise create a new one
    const audio = audioCache[id] || new Audio(src);
    // Reset time just in case it was played before
    audio.currentTime = 0; 
    currentAudio = audio;
    
    audio.onended = () => {
      if (currentPlayId === thisPlayId) {
        currentAudio = null;
        resolve();
      }
    };
    
    audio.onerror = () => {
      console.error('Audio playback failed:', src);
      if (currentPlayId === thisPlayId) {
        currentAudio = null;
        resolve();
      }
    };
    
    audio.play().catch(e => {
      console.error('Audio play blocked:', e);
      resolve();
    });
  });
}

// ─── Narration Segment Types (Keeping dummy for compatibility) ────────────────────
export function seg(text, style = 'statement', pause = 400) {
  return { text, style, pause };
}

export const say = (text, pause = 0) => seg(text, 'statement', pause);
export const ask = (text, pause = 0) => seg(text, 'question', pause);
export const cheer = (text, pause = 0) => seg(text, 'encouragement', pause);
export const emphasize = (text, pause = 0) => seg(text, 'emphasis', pause);
export const think = (text, pause = 0) => seg(text, 'thinking', pause);
export const celebrate = (text, pause = 0) => seg(text, 'celebration', pause);
export const instruct = (text, pause = 0) => seg(text, 'instruction', pause);
export const pause = (ms = 0) => seg('', 'statement', ms);

export function preloadNarration() {
  // handled by audioMap
}

export function narrate(segments, enabled = true) {
  // Dummy to not break existing usage, but we won't rely on it heavily now
  return { cancel: () => {}, promise: Promise.resolve() };
}

export function stopNarration() {
  currentPlayId++;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

// ─── Simple tone generation ──────────────────────
let audioCtx = null;
function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

export function playTone(frequency, duration = 200) {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration / 1000);
  } catch (e) { /* silent fallback */ }
}

export const sounds = {
  correct: () => { playTone(523, 150); setTimeout(() => playTone(659, 150), 150); setTimeout(() => playTone(784, 200), 300); },
  wrong: () => { playTone(220, 300); },
  badge: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 200), i * 150)); },
  click: () => playTone(440, 80),
  streak: () => { playTone(880, 100); setTimeout(() => playTone(1100, 150), 100); },
};
