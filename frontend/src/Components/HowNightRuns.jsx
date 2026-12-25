import React, { useRef } from "react";
import { motion, useScroll, useSpring, useReducedMotion, useInView } from "framer-motion";
import { Dumbbell, Flag, Gamepad2, UtensilsCrossed, Swords, Music, Disc3, Trophy } from "lucide-react";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

const SCHEDULE = [
  { time: "7:00 PM", title: "Fitness Carnival", text: "Passport, wristbands, challenges", icon: Dumbbell },
  { time: "8:15 PM", title: "Tug of War", text: "Tribe Wars on the rope", icon: Flag },
  { time: "8:35 PM", title: "Community games", text: "Couples vs Besties, team rounds", icon: Gamepad2 },
  { time: "9:00 PM", title: "Food & mocktails open", text: "Eat at your own pace", icon: UtensilsCrossed },
  { time: "9:10 PM", title: "The Ring Takeover", text: "2 live boxing showcases", icon: Swords },
  { time: "9:40 PM", title: "Box & Beat", text: "The last bell, the first beat", icon: Music },
  { time: "10:00 PM", title: "DJ & rave", text: "The arena becomes the dance floor", icon: Disc3 },
  { time: "Finale", title: "Prizes & 2027 countdown", text: "All tribes, one celebration", icon: Trophy, finale: true },
];

const BEAM =
  "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #ccf141 310deg, #ffffff 345deg, #ccf141 360deg)";

const TimelineItem = ({ item, index, reduce }) => {
  const ref = useRef(null);
  // "active" = the card crossing the middle band of the screen
  const active = useInView(ref, { margin: "-42% 0px -42% 0px" });
  const Icon = item.icon;

  return (
    <motion.li
      ref={ref}
      initial={reduce ? false : { opacity: 0, x: 32 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="relative pl-8 sm:pl-14"
    >
      {/* timeline node */}
      <span
        className={`absolute left-0 top-[18px] flex h-3.5 w-3.5 items-center sm:top-7 sm:h-[18px] sm:w-[18px] justify-center rounded-full transition-all duration-300 ${
          active || item.finale
            ? "bg-[#ccf141] shadow-[0_0_16px_#ccf141] scale-110"
            : "bg-black ring-2 ring-[#ccf141]/60"
        }`}
      >
        {item.finale && <span className="absolute inset-0 animate-ping rounded-full bg-[#ccf141]/60" />}
      </span>

      {/* card with spinning neon border */}
      <div
        className={`group relative overflow-hidden rounded-2xl p-[2px] transition-shadow duration-500 ${
          active || item.finale
            ? "shadow-[0_0_30px_rgba(204,241,65,0.28)]"
            : "hover:shadow-[0_0_24px_rgba(204,241,65,0.2)]"
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-[-150%] animate-[spin_3.5s_linear_infinite] motion-reduce:animate-none transition-opacity duration-500 ${
            active || item.finale ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
          style={{ background: BEAM }}
        />
        {/* idle border so inactive cards keep an outline */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl border border-white/10" />

        <div
          className={`relative flex items-center gap-3 rounded-[14px] px-3 py-3 sm:items-start sm:gap-4 sm:px-5 sm:py-5 ${
            item.finale ? "bg-[#0d1005]" : "bg-[#0a0a0a]"
          }`}
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors sm:h-11 sm:w-11 sm:rounded-xl duration-300 ${
              active || item.finale ? "bg-[#ccf141] text-black" : "bg-[#ccf141]/10 text-[#ccf141]"
            }`}
          >
            <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>

          <div className="min-w-0 flex-1">
            <span
              className="inline-block text-xs font-black uppercase tracking-wide text-[#ccf141] sm:rounded-full sm:bg-[#ccf141]/10 sm:px-3 sm:py-1 sm:text-base"
              style={headingFont}
            >
              {item.time}
            </span>
            <h3 className="text-[15px] font-bold leading-snug text-white sm:mt-2 sm:text-lg">{item.title}</h3>
            <p className="text-[13px] leading-snug text-white/60 sm:mt-0.5 sm:text-base sm:text-white/65">{item.text}</p>
          </div>

          <span
            className="hidden sm:block self-center text-4xl font-black leading-none text-white/[0.06] group-hover:text-[#ccf141]/25 transition-colors"
            style={headingFont}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
      </div>
    </motion.li>
  );
};

const HowNightRuns = () => {
  const reduce = useReducedMotion();
  const listRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 75%", "end 60%"],
  });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });

  return (
    <section className="relative w-full overflow-hidden bg-black text-white border-t border-white/10 py-10 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#ccf141]/[0.07] blur-[120px]" />

      <div className="relative mx-auto grid w-full max-w-[1240px] gap-6 px-5 sm:gap-10 sm:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="lg:sticky lg:top-28 lg:self-start"
        >
          <h2
            className="uppercase font-black leading-[0.92] tracking-tight text-4xl sm:text-6xl lg:text-7xl"
            style={headingFont}
          >
            <span className="block text-white">How the</span>
            <span className="block text-[#ccf141]">Night runs.</span>
          </h2>
          <p className="mt-3 max-w-sm text-sm text-white/70 sm:mt-5 sm:text-lg sm:text-white/75">
            One continuous show, led by the MC. Welcome drink from 7 PM.
          </p>
        </motion.div>

        <div ref={listRef} className="relative">
          <span className="absolute left-[6px] top-2 bottom-2 w-px bg-white/15 sm:left-[8px]" aria-hidden="true" />
          <motion.span
            aria-hidden="true"
            className="absolute left-[6px] top-2 bottom-2 w-[2px] -translate-x-[0.5px] sm:left-[8px] origin-top bg-gradient-to-b from-[#ccf141] to-[#ccf141]/40 shadow-[0_0_10px_#ccf141]"
            style={{ scaleY: reduce ? 1 : fill }}
          />
          <ol className="space-y-2.5 sm:space-y-4">
            {SCHEDULE.map((item, i) => (
              <TimelineItem key={item.time} item={item} index={i} reduce={reduce} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default HowNightRuns;
