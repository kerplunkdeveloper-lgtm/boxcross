// A small house-music loop synthesised in the browser with the Web Audio API
// (kick, clap, hats, bassline and a synth arp over Am – F – C – G at 126 BPM),
// so the DJ section has real sound without shipping an audio file.
// If you have the DJ's own mix, see DJ_TRACK_URL in DJShowcase.jsx.

const BPM = 126;
const STEP = 60 / BPM / 4; // one 16th note, in seconds

// root of each bar, and the chord used for the arp
const BARS = [
  { bass: 55.0, notes: [220.0, 261.63, 329.63] }, // Am
  { bass: 43.65, notes: [174.61, 220.0, 261.63] }, // F
  { bass: 65.41, notes: [261.63, 329.63, 392.0] }, // C
  { bass: 49.0, notes: [196.0, 246.94, 293.66] }, // G
];
const ARP_STEPS = [0, 3, 6, 10, 12, 14];

const getAudioContext = () => {
  const AC = window.AudioContext || window.webkitAudioContext;
  return AC ? new AC() : null;
};

const buildChain = (ctx) => {
  const master = ctx.createGain();
  master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 128;
  analyser.smoothingTimeConstant = 0.75;
  master.connect(comp);
  comp.connect(analyser);
  analyser.connect(ctx.destination);
  return { master, analyser };
};

const fadeOutAndClose = (ctx, master) => {
  try {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(0, now, 0.06);
  } catch {
    /* context already closed */
  }
  setTimeout(() => ctx.close().catch(() => {}), 350);
};

// Synthesised beat. Returns { analyser, stop } or null if the browser has no Web Audio.
export function startBeat() {
  const ctx = getAudioContext();
  if (!ctx) return null;
  ctx.resume?.();
  const { master, analyser } = buildChain(ctx);
  master.gain.setTargetAtTime(0.75, ctx.currentTime, 0.25);

  // one second of white noise, reused by the clap and hats
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  const noiseHit = (t, { type, freq, q = 0.7, vol, decay }) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + decay);
    src.connect(f).connect(g).connect(master);
    src.start(t, Math.random() * 0.5);
    src.stop(t + decay + 0.02);
  };

  const kick = (t) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.32);
  };

  const clap = (t) => {
    [0, 0.012, 0.024].forEach((d) => noiseHit(t + d, { type: "bandpass", freq: 1500, q: 0.9, vol: 0.5, decay: 0.05 }));
    noiseHit(t + 0.03, { type: "bandpass", freq: 1500, q: 0.9, vol: 0.45, decay: 0.16 });
  };

  const hat = (t, vol, decay) => noiseHit(t, { type: "highpass", freq: 7000, vol, decay });

  const bass = (t, freq, dur) => {
    const o = ctx.createOscillator();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = "sawtooth";
    o.frequency.value = freq;
    f.type = "lowpass";
    f.Q.value = 6;
    f.frequency.setValueAtTime(700, t);
    f.frequency.exponentialRampToValueAtTime(140, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.5, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(f).connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.02);
  };

  const pluck = (t, freq) => {
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(3200, t);
    f.frequency.exponentialRampToValueAtTime(600, t + 0.22);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.13, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    f.connect(g).connect(master);
    [-7, 7].forEach((detune) => {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = freq;
      o.detune.value = detune;
      o.connect(f);
      o.start(t);
      o.stop(t + 0.26);
    });
  };

  const schedule = (n, t) => {
    const s = n % 16;
    const bar = BARS[Math.floor(n / 16) % 4];
    if (s % 4 === 0) kick(t);
    if (s === 4 || s === 12) clap(t);
    if (s % 4 === 2) hat(t, 0.35, 0.09);
    else if (s % 2 === 1) hat(t, 0.12, 0.035);
    if (s % 4 === 2) bass(t, bar.bass, STEP * 3);
    const k = ARP_STEPS.indexOf(s);
    if (k !== -1) pluck(t, bar.notes[k % 3] * (k % 2 ? 2 : 1));
  };

  let next = ctx.currentTime + 0.08;
  let n = 0;
  const timer = setInterval(() => {
    // keep ~120ms of notes queued ahead of the audio clock
    while (next < ctx.currentTime + 0.12) {
      schedule(n, next);
      next += STEP;
      n += 1;
    }
  }, 25);

  return {
    analyser,
    ctx,
    stop: () => {
      clearInterval(timer);
      fadeOutAndClose(ctx, master);
    },
  };
}

// Plays a real audio file (the DJ's own mix) through the same analyser, so the visuals react to it too.
export function startTrack(url) {
  const ctx = getAudioContext();
  if (!ctx) return null;
  ctx.resume?.();
  const { master, analyser } = buildChain(ctx);
  const audio = new Audio(url);
  audio.loop = true;
  audio.crossOrigin = "anonymous";
  ctx.createMediaElementSource(audio).connect(master);
  master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.25);
  audio.play().catch(() => {});
  return {
    analyser,
    ctx,
    stop: () => {
      audio.pause();
      fadeOutAndClose(ctx, master);
    },
  };
}
