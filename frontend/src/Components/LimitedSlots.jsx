import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import useNewYearConfig from "../hooks/useNewYearConfig";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

// Gates open 31 Dec 2026, 8 PM India time
const GATES_OPEN = new Date("2026-12-31T20:00:00+05:30").getTime();
const FALLBACK_SPOTS = 150; // shown until the live config loads

const split = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
};
const pad = (n) => String(n).padStart(2, "0");

// neon border that blinks: fades between dim and bright lime with a soft glow
const blink = (reduce, { delay = 0, duration = 1.8, min = 0.18, max = 0.95, glow = 18 } = {}) =>
  reduce
    ? { animate: { borderColor: `rgba(204,241,65,${min + 0.15})` } }
    : {
        animate: {
          borderColor: [`rgba(204,241,65,${min})`, `rgba(204,241,65,${max})`, `rgba(204,241,65,${min})`],
          boxShadow: ["0 0 0 rgba(204,241,65,0)", `0 0 ${glow}px rgba(204,241,65,0.4)`, "0 0 0 rgba(204,241,65,0)"],
        },
        transition: { duration, delay, repeat: Infinity, ease: "easeInOut" },
      };

const Tile = ({ value, label, reduce, delay, duration }) => (
  <motion.div
    {...blink(reduce, { delay, duration, glow: 12 })}
    style={{ borderColor: "rgba(204,241,65,0.25)" }}
    className="rounded-lg border bg-[#080a10] px-1 pb-1.5 pt-2 text-center sm:px-2 sm:pb-2.5 sm:pt-3"
  >
    <div className="relative h-6 overflow-hidden sm:h-10">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reduce ? false : { y: "-70%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { y: "70%", opacity: 0 }}
          transition={{ duration: 0.26, ease: "easeOut" }}
          className="absolute inset-0 flex items-center justify-center text-xl font-black leading-none tabular-nums text-[#ccf141] sm:text-4xl"
          style={headingFont}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
    <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.18em] text-white/40 sm:mt-1.5 sm:text-[10px]">{label}</p>
  </motion.div>
);

/**
 * One slim bar: "N spots only" on the left, live countdown to the gates opening on the right.
 * N comes from the capacity set in Dashboard → NewYear Rates (0 hides the left half).
 */
const LimitedSlots = () => {
  const live = useNewYearConfig();
  const reduce = useReducedMotion();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const spots = live?.availability ? live.availability.capacity : FALLBACK_SPOTS;
  const left = GATES_OPEN - now;
  const over = left <= 0;
  const t = split(left);

  return (
    <section className="relative w-full bg-black px-4 pt-8 text-white sm:px-8 sm:pt-12">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="relative mx-auto w-full max-w-5xl"
      >
       {/* blinking neon border */}
       <motion.div
        {...blink(reduce, { duration: 2, min: 0.12, max: 0.9, glow: 26 })}
        style={{ borderColor: "rgba(204,241,65,0.12)" }}
        className="relative overflow-hidden rounded-xl border-2 bg-linear-to-br from-[#0d1019] to-[#07080d]"
       >
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-[#ccf141]" />

        <div className={`grid gap-4 px-4 pb-4 pt-5 sm:gap-6 sm:px-8 sm:pb-7 sm:pt-7 ${spots > 0 ? "md:grid-cols-[1fr_1.15fr] md:gap-0" : ""}`}>
          {spots > 0 && (
            <div className="md:border-r md:border-white/10 md:pr-8">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-white/80 sm:text-[11px]">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ccf141] opacity-75 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#ccf141]" />
                </span>
                Limited capacity
              </p>
              <p className="mt-1.5 flex items-baseline gap-2 uppercase leading-none sm:mt-2 sm:gap-2.5" style={headingFont}>
                <span className="text-4xl font-black text-[#ccf141] sm:text-6xl">{spots}</span>
                <span className="text-base font-black text-white sm:text-3xl">Spots only</span>
              </p>
              <p className="mt-2.5 hidden text-[13px] text-white/50 sm:block">Secure your pass before the event fills up.</p>
            </div>
          )}

          <div className={spots > 0 ? "border-t border-white/10 pt-4 md:border-t-0 md:pl-8 md:pt-0" : ""}>
            {over ? (
              <p className="py-3 text-2xl font-black uppercase text-[#ccf141] sm:text-3xl" style={headingFont}>
                Gates are open · see you inside
              </p>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white sm:text-xs" style={headingFont}>
                    <span className="sm:hidden">Gates open in</span>
                    <span className="hidden sm:inline">The countdown is on</span>
                  </p>
                  <p className="hidden text-[11px] text-white/45 sm:block">31 DEC 2026 · 8 PM IST</p>
                </div>
                <div className="mt-2.5 grid grid-cols-4 gap-1.5 sm:mt-3 sm:gap-3" role="timer" aria-label="Time until gates open">
                  <Tile value={pad(t.d)} label="Days" reduce={reduce} delay={0} />
                  <Tile value={pad(t.h)} label="Hours" reduce={reduce} delay={0.25} />
                  <Tile value={pad(t.m)} label="Mins" reduce={reduce} delay={0.5} />
                  <Tile value={pad(t.s)} label="Secs" reduce={reduce} duration={1} />
                </div>
              </>
            )}
          </div>
        </div>
       </motion.div>
      </motion.div>
    </section>
  );
};

export default LimitedSlots;
