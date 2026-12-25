import React, { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Dumbbell, PartyPopper, GlassWater, Headphones } from "lucide-react";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };
const BEAM =
  "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #ccf141 310deg, #ffffff 345deg, #ccf141 360deg)";

// Gate timing shown in the banner
const GATE = { day: "31", month: "Dec", year: "2026", time: "8:00", period: "PM" };

// `items` render as chips, `text` as a plain line
const LINEUP = [
  { title: "The Fitness Challenges", icon: Dumbbell, items: ["Dead Hang", "Deadlift", "HYROX Challenge"] },
  { title: "The Celebration", icon: PartyPopper, items: ["Community Games", "Tug of War", "Dance Fitness", "Boxing Showcase"] },
  { title: "Welcome Drink", icon: GlassWater, text: "Complimentary welcome drink for every guest." },
  { title: "DJ Takeover", icon: Headphones, text: "Non-Stop Beats. Unmatched Energy." },
];

const GatesOpen = ({ reduce }) => (
  <motion.div
    initial={reduce ? false : { opacity: 0, y: 14 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.6 }}
    transition={{ duration: 0.5, ease: "easeOut" }}
    className="mx-auto mt-9 flex w-fit max-w-full items-center gap-3 rounded-full border border-[#ccf141]/40 bg-[#ccf141]/5 px-5 py-2.5 sm:mt-11 sm:gap-4 sm:px-7 sm:py-3"
  >
    <span className="relative flex h-2 w-2 shrink-0">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ccf141] opacity-75 motion-reduce:animate-none" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ccf141]" />
    </span>
    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-white/60 sm:text-xs">Gates open</span>
    <span className="text-xl font-black leading-none text-[#ccf141] sm:text-2xl" style={headingFont}>
      {GATE.time} {GATE.period}
    </span>
    <span className="hidden text-xs text-white/45 sm:inline">· {GATE.day} {GATE.month} {GATE.year}</span>
  </motion.div>
);

const LineupCard = ({ item, index, reduce }) => {
  const ref = useRef(null);
  // "active" = the card crossing the middle of the screen (shows the spinning neon border on phones)
  const active = useInView(ref, { margin: "-40% 0px -40% 0px" });
  const Icon = item.icon;

  return (
    <motion.li
      ref={ref}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: (index % 2) * 0.08 }}
      className="group relative overflow-hidden rounded-2xl p-[2px]"
    >
      {/* spinning neon border: on hover (desktop) or while the card is mid-screen */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[-150%] animate-[spin_3.5s_linear_infinite] transition-opacity duration-500 motion-reduce:animate-none ${
          active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        }`}
        style={{ background: BEAM }}
      />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl border border-white/10" />

      <div className="relative h-full overflow-hidden rounded-[14px] bg-[#0a0a0a] px-5 py-6 sm:px-6 sm:py-7">
        {/* lime line on top, like the dividers on the poster */}
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-linear-to-r from-[#ccf141] via-[#ccf141]/40 to-transparent" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-2 select-none text-5xl font-black leading-none text-white/4 transition-colors group-hover:text-[#ccf141]/15 sm:text-6xl"
          style={headingFont}
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="relative flex items-center gap-3.5 pr-10">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 sm:h-11 sm:w-11 ${
              active ? "bg-[#ccf141] text-black" : "bg-[#ccf141]/10 text-[#ccf141] group-hover:bg-[#ccf141] group-hover:text-black"
            }`}
          >
            <Icon className="h-5 w-5" />
          </span>
          <h3 className="text-base font-black uppercase leading-tight tracking-wide text-[#ccf141] sm:text-lg" style={headingFont}>
            {item.title}
          </h3>
        </div>

        {item.items ? (
          <ul className="relative mt-5 flex flex-wrap gap-x-2 gap-y-2.5">
            {item.items.map((t) => (
              <li key={t} className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white/85 sm:text-[13px]">
                {t}
              </li>
            ))}
          </ul>
        ) : (
          <p className="relative mt-5 text-sm leading-relaxed text-white/70 sm:text-[15px]">{item.text}</p>
        )}
      </div>
    </motion.li>
  );
};

const EventLineup = () => {
  const reduce = useReducedMotion();

  return (
    <section className="relative w-full overflow-hidden border-t border-white/10 bg-black py-16 text-white sm:py-24">
      <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-[#ccf141]/8 blur-[120px]" />

      <div className="relative mx-auto w-full max-w-4xl px-5 sm:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="text-center"
        >
          <h2 className="text-3xl font-black uppercase leading-[1] tracking-tight sm:text-5xl" style={headingFont}>
            <span className="block text-white">One night</span>
            <span className="block text-[#ccf141]">Non-stop energy</span>
          </h2>
          <span
            className="mt-6 inline-block rounded-full border border-[#ccf141]/50 bg-[#ccf141]/10 px-5 py-1.5 text-[10px] font-black uppercase tracking-[0.35em] text-[#ccf141] sm:text-[11px]"
            style={headingFont}
          >
            Event lineup
          </span>
        </motion.div>

        <GatesOpen reduce={reduce} />

        <ol className="mt-10 grid gap-5 sm:mt-14 sm:grid-cols-2 sm:gap-6">
          {LINEUP.map((item, i) => (
            <LineupCard key={item.title} item={item} index={i} reduce={reduce} />
          ))}
        </ol>

        {/* sign-off */}
        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-12 flex items-center justify-center gap-4 sm:mt-16"
        >
          <span className="h-px w-8 bg-linear-to-r from-transparent to-[#ccf141]/70 sm:w-20" />
          <p className="text-xs font-black uppercase tracking-[0.22em] text-white sm:text-sm" style={headingFont}>
            All the fun. <span className="text-[#ccf141]">Zero guilt.</span>
          </p>
          <span className="h-px w-8 bg-linear-to-l from-transparent to-[#ccf141]/70 sm:w-20" />
        </motion.div>
      </div>
    </section>
  );
};

export default EventLineup;
