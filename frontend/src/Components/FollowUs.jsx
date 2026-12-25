import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import MarqueeBackground from "./MarqueeBackground";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };
const BEAM =
  "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #ccf141 310deg, #ffffff 345deg, #ccf141 360deg)";

const HANDLE = "bxchybridtribe";
const PROFILE_URL = `https://www.instagram.com/${HANDLE}/`;

// lucide dropped its brand icons, so the Instagram glyph is drawn here
const InstagramGlyph = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

const FollowUs = () => {
  const reduce = useReducedMotion();

  return (
    <section className="relative w-full overflow-hidden border-t border-white/10 bg-black px-5 py-14 sm:py-20">
      {/* drifting background words */}
      <MarqueeBackground rows={3} />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ccf141]/12 blur-[110px]" />

      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative mx-auto w-full max-w-md"
      >
        {/* spinning neon border */}
        <div className="relative overflow-hidden rounded-3xl p-[3px] shadow-[0_0_50px_rgba(204,241,65,0.25)]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-150%] animate-[spin_4s_linear_infinite] motion-reduce:animate-none"
            style={{ background: BEAM }}
          />
          <div className="relative flex flex-col items-center rounded-[21px] bg-[#07070c] px-6 py-9 text-center sm:px-9 sm:py-11">
            {/* icon with a pulse ring */}
            <div className="relative">
              <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-2xl bg-[#ccf141]/35 motion-reduce:animate-none" />
              <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ccf141] text-black shadow-[0_0_30px_rgba(204,241,65,0.5)]">
                <InstagramGlyph className="h-8 w-8" />
              </span>
            </div>

            <p className="mt-5 text-[11px] font-black uppercase tracking-[0.35em] text-[#ccf141]" style={headingFont}>
              Stay in the loop
            </p>
            <h2
              className="mt-2 text-[1.9rem] font-black uppercase leading-[1.05] tracking-tight text-white sm:text-4xl"
              style={headingFont}
            >
              Follow us for <span className="text-[#ccf141]">more events</span>
            </h2>

            <a
              href={PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xl font-black tracking-wide text-white transition hover:border-[#ccf141]/60 sm:text-2xl"
              style={headingFont}
            >
              <span className="text-[#ccf141]">@</span>
              {HANDLE}
            </a>

            <a
              href={PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#ccf141] py-4 text-base font-black uppercase tracking-wide text-black shadow-[0_10px_30px_-10px_rgba(204,241,65,0.6)] transition hover:bg-white active:scale-[0.99]"
              style={headingFont}
            >
              Follow on Instagram
              <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default FollowUs;
