// All sound is synthesised in WebAudio: plucks, splashes, a little bell, reel clicks.
// Nothing is loaded, so the game stays silent until the first key or click (browser rule).

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, filterFreq = 900, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = filterFreq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noise(0.35, 0.05, 2400); tone(660, 0.18, "sine", 0.04, 990); },
  splash(big = false) { noise(big ? 0.5 : 0.28, big ? 0.16 : 0.09, big ? 700 : 1100); },
  plip() { tone(520, 0.12, "sine", 0.07, 240); },
  bell() { tone(1568, 0.5, "sine", 0.1); tone(2093, 0.35, "sine", 0.05, null, 0.02); },
  hook() { tone(880, 0.14, "triangle", 0.12, 1320); noise(0.2, 0.08, 900); },
  reelClick() { tone(1900, 0.03, "square", 0.015); },
  strain() { tone(140, 0.16, "sawtooth", 0.035, 110); },
  snap() { noise(0.18, 0.14, 3000); tone(1200, 0.25, "sine", 0.08, 300); },
  catchFish(rare = false) {
    const notes = rare ? [659, 784, 988, 1319, 1568] : [523, 659, 784, 1047];
    notes.forEach((f, i) => tone(f, 0.32, "triangle", 0.1, null, i * 0.09));
    noise(0.4, 0.1, 800);
  },
  coin() { tone(1319, 0.12, "square", 0.04); tone(1760, 0.2, "square", 0.04, null, 0.07); },
  buy() { sfx.coin(); tone(784, 0.25, "triangle", 0.09, null, 0.05); },
  denied() { tone(220, 0.2, "square", 0.05, 185); },
  ui() { tone(740, 0.07, "sine", 0.05); },
  dusk() { [392, 494, 587, 784].forEach((f, i) => tone(f, 0.6, "sine", 0.08, null, i * 0.16)); },
};
