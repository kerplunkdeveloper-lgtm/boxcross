import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const COLORS = ["#ccf141", "#d4ff00", "#ffffff", "#ffd54a", "#ff7a3d", "#7dffb0"];
const SHOW_MS = 7000; // how long new rockets keep launching

/* ───────────── Sound engine (Web Audio, no audio files) ───────────── */
const createSound = () => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0.55;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp);
  comp.connect(ctx.destination);

  // 2s of white noise reused by every burst
  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  let voices = 0;
  const MAX_VOICES = 14;
  const out = (pan) => {
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      p.connect(master);
      return p;
    }
    return master;
  };
  const noise = (t, dur, dest, filterType, freq, gainVal, q = 0.7) => {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t, Math.random());
    src.stop(t + dur + 0.05);
  };

  return {
    ctx,
    resume: () => (ctx.state === "suspended" ? ctx.resume() : Promise.resolve()),
    setMuted: (m) => {
      master.gain.setTargetAtTime(m ? 0 : 0.55, ctx.currentTime, 0.05);
    },
    // rising whistle + hiss as the rocket leaves the ground
    launch: (pan = 0) => {
      if (ctx.state !== "running" || voices > MAX_VOICES) return;
      voices++;
      const t = ctx.currentTime;
      const dest = out(pan);
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(260, t);
      o.frequency.exponentialRampToValueAtTime(1500, t + 0.75);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2200;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
      o.connect(lp);
      lp.connect(g);
      g.connect(dest);
      o.start(t);
      o.stop(t + 0.85);
      noise(t, 0.8, dest, "bandpass", 3200, 0.09, 1.2);
      setTimeout(() => voices--, 900);
    },
    // boom + crack + crackle tail
    explode: (pan = 0, big = 1) => {
      if (ctx.state !== "running" || voices > MAX_VOICES) return;
      voices++;
      const t = ctx.currentTime;
      const dest = out(pan);
      // low boom
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(130, t);
      o.frequency.exponentialRampToValueAtTime(38, t + 0.5);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.9 * big, t);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(og);
      og.connect(dest);
      o.start(t);
      o.stop(t + 0.75);
      // sharp crack
      noise(t, 0.35, dest, "lowpass", 1400, 0.9 * big);
      noise(t, 0.12, dest, "highpass", 2500, 0.5 * big);
      // crackle: lots of tiny clicks
      const n = 14 + ((Math.random() * 14) | 0);
      for (let i = 0; i < n; i++) {
        const dt = 0.12 + Math.random() * 0.9;
        noise(t + dt, 0.03, dest, "highpass", 3500 + Math.random() * 3000, 0.22 * Math.random() + 0.05);
      }
      setTimeout(() => voices--, 1200);
    },
    close: () => ctx.close().catch(() => {}),
  };
};

/**
 * Rocket + cracker show that plays when the page opens, with sound.
 * Nothing plays until `start` is true (the page preloader is done), so the
 * blasts and their sound come after loading. Browsers keep audio locked until
 * the visitor taps/clicks once, so the sound switches on at the first tap
 * (or via the sound button). Never blocks clicks; removes itself when over.
 */
const FireworksIntro = ({ start: go = true, onDone }) => {
  const canvasRef = useRef(null);
  const soundRef = useRef(null);
  const mutedRef = useRef(false);
  const [done, setDone] = useState(false);
  const [locked, setLocked] = useState(true);
  const [muted, setMuted] = useState(false);

  // tell the page when the show is over (other pop-ups wait for this)
  useEffect(() => {
    if (done) onDone?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  // ── audio unlock on the first real gesture ──
  useEffect(() => {
    const snd = createSound();
    soundRef.current = snd;
    if (!snd) return undefined;
    const unlock = () => {
      snd.resume().then(() => {
        if (snd.ctx.state === "running") {
          setLocked(false);
          remove();
        }
      });
    };
    const evts = ["pointerdown", "touchend", "click", "keydown"];
    const remove = () => evts.forEach((e) => window.removeEventListener(e, unlock));
    evts.forEach((e) => window.addEventListener(e, unlock, { passive: true }));
    // some browsers allow autoplay (e.g. returning visitors)
    snd.resume().then(() => snd.ctx.state === "running" && (setLocked(false), remove()));
    return () => {
      remove();
      snd.close();
    };
  }, []);

  useEffect(() => {
    mutedRef.current = muted;
    soundRef.current?.setMuted(muted);
  }, [muted]);

  // ── visuals ──
  useEffect(() => {
    if (!go) return undefined; // wait for the preloader to finish
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      return undefined;
    }
    soundRef.current?.resume(); // works straight away if the visitor already tapped during loading
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const small = window.innerWidth < 640;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const rockets = [];
    const sparks = [];
    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = () => COLORS[(Math.random() * COLORS.length) | 0];
    const pan = (x) => (x / W) * 2 - 1;
    let flash = 0; // brief sky glow on each burst
    let flashColor = "#ccf141";

    const launch = (x) => {
      const px = x ?? rand(W * 0.12, W * 0.88);
      rockets.push({
        x: px,
        y: H + 10,
        vx: rand(-0.6, 0.6),
        vy: -rand(H * 0.011, H * 0.0145),
        targetY: rand(H * 0.12, H * 0.42),
        color: pick(),
        trail: [],
      });
      soundRef.current?.launch(pan(px));
    };

    const explode = (x, y, color) => {
      const big = Math.random() < 0.3;
      const count = (small ? 46 : 80) * (big ? 1.5 : 1);
      const style = Math.random();
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + rand(-0.05, 0.05);
        const sp = style < 0.35 ? (big ? 4.6 : 3.6) : rand(1.2, big ? 6.2 : 5);
        sparks.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 1,
          decay: rand(0.011, 0.02),
          color: Math.random() < 0.7 ? color : pick(),
          size: rand(1.4, 2.8),
          twinkle: Math.random() < 0.4,
        });
      }
      sparks.push({ x, y, vx: 0, vy: 0, life: 1, decay: 0.12, color: "#ffffff", size: 14 });
      flash = big ? 0.22 : 0.12;
      flashColor = color;
      soundRef.current?.explode(pan(x), big ? 1.15 : 0.85);
    };

    launch(W * 0.2);
    setTimeout(() => launch(W * 0.5), 140);
    setTimeout(() => launch(W * 0.8), 280);
    const start = performance.now();
    let last = start;
    let nextLaunch = start + 700;
    let raf;

    const frame = (now) => {
      const dt = Math.min((now - last) / 16.67, 2.5);
      last = now;

      if (now - start < SHOW_MS && now >= nextLaunch) {
        launch();
        if (Math.random() < 0.4) setTimeout(() => launch(), 120);
        nextLaunch = now + rand(380, 700);
      }

      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";

      if (flash > 0.005) {
        const g = ctx.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.3, Math.max(W, H) * 0.7);
        g.addColorStop(0, flashColor);
        g.addColorStop(1, "transparent");
        ctx.globalAlpha = flash * 0.35;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
        flash *= 0.9;
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy *= 0.985;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 12) r.trail.shift();
        r.trail.forEach((p, k) => {
          ctx.globalAlpha = (k / r.trail.length) * 0.8;
          ctx.fillStyle = r.color;
          ctx.fillRect(p.x - 1.2, p.y - 1.2, 2.4, 2.4);
        });
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#fff";
        ctx.fillRect(r.x - 1.8, r.y - 1.8, 3.6, 3.6);
        if (r.y <= r.targetY || r.vy > -1.2) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 0.045 * dt;
        s.vx *= 0.985;
        s.life -= s.decay * dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        let a = Math.max(s.life, 0);
        if (s.twinkle && s.life < 0.6) a *= Math.random() < 0.5 ? 0.25 : 1; // crackling flicker
        ctx.globalAlpha = a;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (s.size > 10 ? 1 + (1 - s.life) : 1), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (now - start > SHOW_MS && !rockets.length && !sparks.length) {
        setDone(true);
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [go]);

  if (done) return null;
  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9980]" />
      {go && (
      <button
        type="button"
        onClick={() => {
          // first tap only unlocks the audio; afterwards it toggles mute
          if (locked) return soundRef.current?.resume();
          return setMuted((m) => !m);
        }}
        aria-label={muted ? "Unmute fireworks sound" : "Mute fireworks sound"}
        className={`fixed bottom-24 left-5 z-[9981] flex items-center gap-2 rounded-full border border-[#ccf141]/60 bg-black/75 px-4 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wide text-[#ccf141] backdrop-blur transition hover:bg-[#ccf141] hover:text-black cursor-pointer ${
          locked && !muted ? "animate-pulse" : ""
        }`}
        style={{ fontFamily: '"BrutalTypeBold", Impact, sans-serif' }}
      >
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        {locked && !muted ? "Tap for sound" : muted ? "Sound off" : "Sound on"}
      </button>
      )}
    </>
  );
};

export default FireworksIntro;
