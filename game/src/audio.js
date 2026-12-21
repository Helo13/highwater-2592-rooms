// HIGHWATER sound: tiny WebAudio synth, no files, no network. Water, clicks,
// dial ticks, keypad beeps, gear clunks and the gate groan — all oscillators
// and filtered noise, started on the first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null) {
  if (muted) return;
  const ac = ensureContext(); if (!ac) return;
  const osc = ac.createOscillator(); const amp = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}

function noiseBurst(dur, filterFreq, gain = 0.12) {
  if (muted) return;
  const ac = ensureContext(); if (!ac) return;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq;
  const amp = ac.createGain(); amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  click: () => tone(620, 0.05, 'triangle', 0.05),
  pickup: () => { tone(520, 0.09, 'triangle', 0.07); setTimeout(() => tone(780, 0.1, 'triangle', 0.07), 60); },
  dialTick: () => tone(1150, 0.03, 'square', 0.025),
  keyBeep: () => tone(880, 0.07, 'sine', 0.06),
  wrong: () => tone(160, 0.28, 'sawtooth', 0.07, 110),
  lockOpen: () => { tone(340, 0.12, 'triangle', 0.1); setTimeout(() => tone(510, 0.18, 'triangle', 0.1), 110); noiseBurst(0.7, 700, 0.14); },
  floodRise: () => noiseBurst(1.4, 500, 0.16),
  gearClunk: () => { tone(120, 0.16, 'square', 0.09, 70); noiseBurst(0.12, 900, 0.06); },
  crank: () => tone(220, 0.22, 'triangle', 0.08, 330),
  escape: () => [392, 494, 587, 784].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.09), i * 140)),
  drown: () => { tone(300, 1.6, 'sine', 0.1, 60); noiseBurst(1.8, 400, 0.18); },
};
