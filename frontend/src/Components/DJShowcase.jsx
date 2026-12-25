import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Zap, Music, Music2, Music3, Music4, Disc3, Volume2, VolumeX } from "lucide-react";
import { startBeat, startTrack } from "../utils/djBeat";
import djPhoto from "../assets/newyear/dj-flash.jpg";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };
const BEAM =
  "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #ccf141 310deg, #ffffff 345deg, #ccf141 360deg)";

// Edit here if the line-up changes
const DJ_DATE = "31 Dec 2026";
const DJ_TIME = "10:00 PM";

// Leave blank to play the built-in house beat (synthesised in the browser).
// To play the DJ's own mix instead: put the file in frontend/public (e.g. dj-flash-mix.mp3)
// and set this to "/dj-flash-mix.mp3". The bars and lights react to it the same way.
const DJ_TRACK_URL = "";
const BAR_COUNT = 26;

// Floating music notes around the poster
const NOTES = [
  { Icon: Music, left: "-6%", top: "62%", delay: 0, size: 22 },
  { Icon: Music2, left: "98%", top: "70%", delay: 0.9, size: 24 },
  { Icon: Music3, left: "-10%", top: "30%", delay: 1.7, size: 22 },
  { Icon: Music4, left: "104%", top: "36%", delay: 2.4, size: 24 },
  { Icon: Music2, left: "6%", top: "92%", delay: 3.1, size: 20 },
  { Icon: Music, left: "90%", top: "94%", delay: 3.8, size: 22 },
];

// Idle: bars dance on their own. Playing: bars are driven by the real audio (barRefs, updated every frame).
// Background for the DJ section: gradient base + drifting glow + dot pattern + flowing colour waves.
// Waves speed up while the music plays.
const WAVES = [
  { top: "34%", amp: 46, dur: 16, op: 0.5, delay: 0, fill: 0.10 },
  { top: "42%", amp: 34, dur: 11, op: 0.4, delay: -4, fill: 0.07 },
  { top: "50%", amp: 56, dur: 22, op: 0.32, delay: -9, fill: 0.06 },
  { top: "58%", amp: 28, dur: 8, op: 0.5, delay: -2, fill: 0.08 },
];
const wavePath = (amp) => {
  const a = amp;
  // two full periods across 1200 units → seamless when shifted by exactly one period (50%)
  return `M0 100 C150 ${100 - a} 150 ${100 - a} 300 100 S450 ${100 + a} 600 100 S750 ${100 - a} 900 100 S1050 ${100 + a} 1200 100`;
};
const WaveBackground = ({ playing }) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    {/* gradient base */}
    <div className="absolute inset-0 bg-linear-to-b from-black via-[#0a1304] to-black" />
    <div
      className="ny-blob absolute -left-[12%] top-[8%] h-[26rem] w-[26rem] rounded-full bg-[#ccf141]/20 blur-[120px] animate-[ny-drift_14s_ease-in-out_infinite]"
    />
    <div
      className="ny-blob absolute -right-[10%] bottom-[6%] h-[24rem] w-[24rem] rounded-full bg-[#7dffb0]/15 blur-[120px] animate-[ny-drift_18s_ease-in-out_infinite]"
      style={{ animationDelay: "-6s" }}
    />

    {/* dot pattern, fading out toward the edges */}
    <div
      className="absolute inset-0 opacity-30"
      style={{
        backgroundImage: "radial-gradient(rgba(204,241,65,0.55) 1px, transparent 1.4px)",
        backgroundSize: "22px 22px",
        WebkitMaskImage: "radial-gradient(ellipse at center, #000 10%, transparent 70%)",
        maskImage: "radial-gradient(ellipse at center, #000 10%, transparent 70%)",
      }}
    />

    {/* flowing colour waves */}
    <div
      className="absolute inset-0"
      style={{
        WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 25%, #000 75%, transparent)",
        maskImage: "linear-gradient(to bottom, transparent, #000 25%, #000 75%, transparent)",
      }}
    >
      {WAVES.map((w, i) => (
        <div
          key={i}
          className="ny-wave absolute left-0 h-40 w-[200%] animate-[ny-wave-x_linear_infinite] sm:h-52"
          style={{
            top: w.top,
            animationDuration: `${playing ? w.dur * 0.45 : w.dur}s`,
            animationDelay: `${w.delay}s`,
          }}
        >
          <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="h-full w-full">
            <defs>
              <linearGradient id={`wg${i}`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#ccf141" />
                <stop offset="0.5" stopColor="#ffffff" />
                <stop offset="1" stopColor="#7dffb0" />
              </linearGradient>
              <linearGradient id={`wf${i}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#ccf141" stopOpacity={w.fill} />
                <stop offset="1" stopColor="#ccf141" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${wavePath(w.amp)} L1200 200 L0 200 Z`} fill={`url(#wf${i})`} />
            <path d={wavePath(w.amp)} fill="none" stroke={`url(#wg${i})`} strokeWidth="2" strokeOpacity={w.op} vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      ))}
    </div>
  </div>
);

const Equalizer = ({ reduce, playing, barRefs }) => {
  const bars = useMemo(
    () => Array.from({ length: BAR_COUNT }, (_, i) => ({ peak: 0.45 + ((i * 37) % 55) / 100, dur: 0.55 + ((i * 29) % 40) / 50 })),
    []
  );
  const barCls = "h-full flex-1 origin-bottom rounded-t-sm bg-linear-to-t from-[#6f8c00] via-[#ccf141] to-white";
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-3 bottom-0 flex h-14 items-end gap-[3px] sm:h-16 ${playing ? "opacity-90" : "opacity-70"}`}>
      {playing
        ? bars.map((_, i) => (
            <span key={`live-${i}`} ref={(el) => (barRefs.current[i] = el)} className={barCls} style={{ transform: "scaleY(0.15)" }} />
          ))
        : bars.map((b, i) => (
            <motion.span
              key={i}
              className={barCls}
              initial={{ scaleY: 0.2 }}
              animate={reduce ? { scaleY: 0.5 } : { scaleY: [0.2, b.peak, 0.3, b.peak * 0.75, 0.2] }}
              transition={reduce ? undefined : { duration: b.dur, repeat: Infinity, ease: "easeInOut", delay: (i % 7) * 0.06 }}
            />
          ))}
    </div>
  );
};

// Mirror ball hanging from the top of the section
const MirrorBall = ({ reduce }) => (
  <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 z-10 flex -translate-x-1/2 flex-col items-center">
    <span className="h-6 w-px bg-linear-to-b from-transparent to-white/50 sm:h-9" />
    <div className="relative">
      <motion.div
        className="h-11 w-11 rounded-full shadow-[0_0_34px_rgba(255,255,255,0.35)] sm:h-14 sm:w-14"
        style={{
          backgroundImage:
            "radial-gradient(circle at 32% 26%, rgba(255,255,255,0.95), rgba(255,255,255,0) 36%), repeating-linear-gradient(0deg, rgba(0,0,0,0.5) 0 2px, transparent 2px 9px), repeating-linear-gradient(90deg, rgba(0,0,0,0.5) 0 2px, transparent 2px 9px), radial-gradient(circle at 50% 50%, #dfe4ea, #7b8491 58%, #232a35)",
          backgroundSize: "100% 100%, 100% 100%, 9px 9px, 100% 100%",
        }}
        animate={reduce ? undefined : { backgroundPositionX: ["0px", "0px", "-18px"] }}
        transition={reduce ? undefined : { duration: 4, repeat: Infinity, ease: "linear" }}
      />
      {[
        { l: "-18%", t: "20%", d: 0 },
        { l: "104%", t: "48%", d: 0.7 },
        { l: "20%", t: "108%", d: 1.4 },
      ].map((g, i) => (
        <motion.span
          key={i}
          className="absolute h-3 w-3 rotate-45 bg-white"
          style={{ left: g.l, top: g.t, clipPath: "polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)" }}
          animate={reduce ? { opacity: 0.6 } : { opacity: [0, 1, 0], scale: [0.4, 1.3, 0.4] }}
          transition={reduce ? undefined : { duration: 2.1, repeat: Infinity, delay: g.d }}
        />
      ))}
    </div>
  </div>
);

const DJShowcase = () => {
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);
  const posterRef = useRef(null);
  const barRefs = useRef([]);
  const engineRef = useRef(null);
  const [engineOn, setEngineOn] = useState(false); // music engine exists (section is on screen)
  const [blocked, setBlocked] = useState(false); // browser is holding the audio until the visitor taps/clicks
  const [tabVisible, setTabVisible] = useState(true);
  const [muted, setMuted] = useState(() => {
    try {
      return sessionStorage.getItem("djMuted") === "1";
    } catch {
      return false;
    }
  });
  const inView = useInView(sectionRef, { amount: 0.4 });
  const playing = engineOn && !blocked;

  const toggleMute = () =>
    setMuted((m) => {
      try {
        sessionStorage.setItem("djMuted", m ? "0" : "1");
      } catch {
        /* private mode */
      }
      return !m;
    });

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // The music starts by itself when the DJ section is on screen and stops when it scrolls away,
  // the tab is hidden, or the visitor mutes it.
  useEffect(() => {
    if (!inView || !tabVisible || muted) return;
    const engine = DJ_TRACK_URL ? startTrack(DJ_TRACK_URL) : startBeat();
    if (!engine) return; // browser without Web Audio
    engineRef.current = engine;
    const sync = () => setBlocked(engine.ctx.state !== "running");
    engine.ctx.onstatechange = sync;
    sync();
    setEngineOn(true);

    // Browsers only allow sound after a tap/click/key press, so if it was blocked,
    // the first one of those anywhere on the page switches it on.
    const unlock = () => engine.ctx.resume().catch(() => {});
    const evs = ["pointerup", "click", "keydown", "touchend"];
    evs.forEach((e) => window.addEventListener(e, unlock));

    return () => {
      evs.forEach((e) => window.removeEventListener(e, unlock));
      engine.ctx.onstatechange = null;
      engine.stop();
      engineRef.current = null;
      setEngineOn(false);
      setBlocked(false);
    };
  }, [inView, tabVisible, muted]);

  // While playing: bars follow the audio spectrum and the poster pulses with the bass
  useEffect(() => {
    if (!playing || !engineRef.current) return;
    const { analyser } = engineRef.current;
    const data = new Uint8Array(analyser.frequencyBinCount);
    let raf;
    const frame = () => {
      analyser.getByteFrequencyData(data);
      const usable = Math.min(data.length, 40);
      barRefs.current.forEach((el, i) => {
        if (!el) return;
        const v = data[1 + Math.floor((i / BAR_COUNT) * usable)] / 255;
        el.style.transform = `scaleY(${(0.12 + v * 0.88).toFixed(3)})`;
      });
      const bass = (data[1] + data[2] + data[3]) / (3 * 255);
      if (posterRef.current && !reduce) posterRef.current.style.transform = `scale(${(1 + bass * 0.03).toFixed(4)})`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      if (posterRef.current) posterRef.current.style.transform = "";
    };
  }, [playing, reduce]);

  return (
    <section
      ref={sectionRef}
      aria-label="DJ Flash"
      className="relative isolate w-full overflow-hidden border-t border-white/10 bg-black px-5 pb-12 pt-20 text-white sm:pb-16 sm:pt-24"
    >
      <WaveBackground playing={playing} />
      <MirrorBall reduce={reduce} />

      {/* the stage */}
      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 inline-flex items-center gap-2 rounded-full border border-[#ccf141]/40 bg-[#ccf141]/10 px-3.5 py-1 text-[10px] font-black uppercase tracking-[0.3em] text-[#ccf141] sm:text-[11px]"
          style={headingFont}
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#ccf141] motion-reduce:animate-none" />
            <span className="relative h-2 w-2 rounded-full bg-[#ccf141]" />
          </span>
          Live on the decks
        </motion.p>

        {/* poster + everything that surrounds it */}
        <div className="relative mt-6 w-[min(62vw,250px)] sm:mt-8 sm:w-[290px]">
          {/* rotating disco light beams */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 animate-[spin_28s_linear_infinite] opacity-60 motion-reduce:animate-none"
            style={{
              animationDuration: playing ? "11s" : undefined,
              background:
                "repeating-conic-gradient(from 0deg, rgba(204,241,65,0) 0deg 16deg, rgba(204,241,65,0.20) 16deg 20deg, rgba(255,255,255,0) 20deg 46deg, rgba(255,255,255,0.16) 46deg 50deg, rgba(0,0,0,0) 50deg 60deg)",
              WebkitMaskImage: "radial-gradient(circle at center, #000 8%, transparent 58%)",
              maskImage: "radial-gradient(circle at center, #000 8%, transparent 58%)",
            }}
          />
          {/* colour glows */}
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[90%] w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ccf141]/20 blur-[100px]" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-1/3 top-[10%] h-1/2 w-2/3 rounded-full bg-[#ccf141]/12 blur-[90px]" />

          {/* spinning record behind the poster */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 aspect-square h-[118%] -translate-x-1/2 -translate-y-1/2 animate-[spin_9s_linear_infinite] rounded-full border border-white/10 motion-reduce:animate-none"
            style={{
              animationDuration: playing ? "3.2s" : undefined,
              backgroundImage:
                "conic-gradient(from 0deg, transparent 0 18%, rgba(255,255,255,0.10) 24%, transparent 30% 68%, rgba(255,255,255,0.10) 74%, transparent 80%), repeating-radial-gradient(circle at center, #0a0a0a 0 2px, #161616 2px 4px)",
            }}
          >
            <span className="absolute left-1/2 top-1/2 h-1/4 w-1/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ccf141]/80" />
          </div>

          {/* floating notes */}
          {!reduce &&
            NOTES.map(({ Icon, left, top, delay, size }, i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                className="pointer-events-none absolute z-20 text-[#ccf141] drop-shadow-[0_0_8px_rgba(204,241,65,0.8)]"
                style={{ left, top }}
                animate={{ y: [0, -70], opacity: [0, 1, 0], rotate: [-10, 14] }}
                transition={{ duration: 4.2, repeat: Infinity, delay, ease: "easeOut" }}
              >
                <Icon style={{ width: size, height: size }} />
              </motion.span>
            ))}

          {/* poster with spinning neon border */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="relative z-10"
          >
            <div ref={posterRef} className={`relative overflow-hidden rounded-3xl p-[3px] transition-shadow duration-500 ${playing ? "shadow-[0_0_100px_rgba(204,241,65,0.6)]" : "shadow-[0_0_70px_rgba(204,241,65,0.35)]"}`}>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[-150%] animate-[spin_3.5s_linear_infinite] motion-reduce:animate-none"
                style={{ background: BEAM }}
              />
              <div className="relative overflow-hidden rounded-[21px] bg-black">
                <img
                  src={djPhoto}
                  alt="DJ Flash"
                  width="864"
                  height="1184"
                  loading="lazy"
                  className="block aspect-864/1184 w-full object-cover"
                />
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-black via-black/75 to-transparent" />

                <span
                  className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-[10px] font-black uppercase tracking-[0.25em] text-white backdrop-blur sm:text-xs"
                  style={headingFont}
                >
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ccf141]" />
                  Live DJ
                </span>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute the music" : "Mute the music"}
                  aria-pressed={muted}
                  className="absolute right-3 top-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-[#ccf141] hover:text-black active:scale-90"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className={`h-4 w-4 ${playing ? "text-[#ccf141] group-hover:text-black" : ""}`} />}
                </button>

                <Equalizer reduce={reduce} playing={playing} barRefs={barRefs} />

                {/* name plate */}
                <div className="absolute inset-x-0 bottom-3.5 z-10 flex flex-col items-center sm:bottom-5">
                  <span className="mb-0.5 flex items-center gap-2.5 text-xs font-black uppercase tracking-[0.5em] text-white/85 sm:text-sm" style={headingFont}>
                    <span className="h-px w-8 bg-linear-to-r from-transparent to-white/70" />
                    DJ
                    <span className="h-px w-8 bg-linear-to-l from-transparent to-white/70" />
                  </span>
                  <motion.h3
                    aria-label="DJ Flash"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: reduce ? 1 : [0, 1, 0.35, 1, 0.6, 1] }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 1.1, delay: 0.3 }}
                    className="flex items-center justify-center text-[2.6rem] font-black italic uppercase leading-none tracking-tight drop-shadow-[0_0_14px_rgba(204,241,65,0.7)] sm:text-5xl"
                    style={headingFont}
                  >
                    <span aria-hidden="true" className="bg-linear-to-b from-white via-[#f4ffc4] to-[#ccf141] bg-clip-text pr-[0.04em] text-transparent">FLA</span>
                    <motion.span
                      aria-hidden="true"
                      className="mx-[-0.04em] text-[#ccf141] drop-shadow-[0_0_14px_rgba(204,241,65,0.9)]"
                      animate={reduce ? undefined : { scale: [1, 1.18, 1], rotate: [0, -4, 0] }}
                      transition={reduce ? undefined : { duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Zap className="h-[0.85em] w-[0.85em]" fill="currentColor" strokeWidth={1.5} />
                    </motion.span>
                    <span aria-hidden="true" className="bg-linear-to-b from-white via-[#f4ffc4] to-[#ccf141] bg-clip-text pl-[0.04em] pr-[0.08em] text-transparent">H</span>
                  </motion.h3>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* line under the poster */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative z-10 mt-6 flex flex-col items-center gap-3 text-center sm:mt-8"
        >
          {engineOn && blocked && (
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#ccf141]/50 bg-[#ccf141]/10 px-4 py-2 text-[11px] font-black uppercase tracking-widest text-[#ccf141] sm:text-xs"
              style={headingFont}
            >
              <Volume2 className="h-4 w-4 animate-pulse motion-reduce:animate-none" />
              Tap anywhere for sound
            </motion.span>
          )}

          <p className="text-base font-black uppercase leading-tight tracking-wide sm:text-2xl" style={headingFont}>
            The arena becomes the <span className="text-[#ccf141]">dance floor</span>
          </p>
          <span className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 py-1.5 pl-3 pr-4 backdrop-blur">
            <Disc3 className="h-5 w-5 animate-[spin_3s_linear_infinite] text-[#ccf141] motion-reduce:animate-none" />
            <span className="text-xs font-black uppercase tracking-widest sm:text-sm" style={headingFont}>
              {DJ_DATE} <span className="mx-1 text-[#ccf141]">·</span> {DJ_TIME} <span className="mx-1 text-[#ccf141]">·</span> DJ &amp; Rave
            </span>
          </span>
        </motion.div>
      </div>
    </section>
  );
};

export default DJShowcase;
