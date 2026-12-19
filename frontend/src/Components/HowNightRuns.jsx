import React, { useRef } from "react";
import { motion, useScroll, useSpring, useReducedMotion, useInView } from "framer-motion";
import { Dumbbell, Flag, Gamepad2, UtensilsCrossed, Swords, Music, Disc3, Trophy } from "lucide-react";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

const SCHEDULE = [
  { time: "7:00 PM", title: "Fitness Carnival", text: "Arena Passport, wristbands, open challenges, MC leaderboard", icon: Dumbbell },
  { time: "8:15 PM", title: "Tug of War", text: "Tribe Wars on the rope", icon: Flag },
  { time: "8:35 PM", title: "Community games", text: "Couples vs Besties and team rounds", icon: Gamepad2 },
  { time: "9:00 PM", title: "Food & mocktail counters open", text: "Eat at your own pace, the show keeps going", icon: UtensilsCrossed },
  { time: "9:10 PM", title: "The Ring Takeover", text: "Two live boxing showcases", icon: Swords },
  { time: "9:40 PM", title: "Box & Beat", text: "The last bell, the first beat", icon: Music },
  { time: "10:00 PM", title: "DJ & rave", text: "The arena becomes the dance floor", icon: Disc3 },
  { time: "Finale", title: "Prizes & the 2027 countdown", text: "Every tribe together for one last celebration", icon: Trophy, finale: true },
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
      className="relative pl-10 sm:pl-14"
    >
      {/* timeline node */}
      <span
        className={`absolute left-0 top-7 flex h-[18px] w-[18px] items-center justify-center rounded-full transition-all duration-300 ${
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
          className={`relative flex items-start gap-4 rounded-[14px] px-4 py-4 sm:px-5 sm:py-5 ${
            item.finale ? "bg-[#0d1005]" : "bg-[#0a0a0a]"
          }`}
        >
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${
              active || item.finale ? "bg-[#ccf141] text-black" : "bg-[#ccf141]/10 text-[#ccf141]"
            }`}
          >
            <Icon className="h-5 w-5" />
          </span>

          <div className="min-w-0 flex-1">
            <span
              className="inline-block rounded-full bg-[#ccf141]/10 px-3 py-1 text-sm sm:text-base font-black uppercase tracking-wide text-[#ccf141]"
              style={headingFont}
            >
              {item.time}
            </span>
            <h3 className="mt-2 text-base sm:text-lg font-bold leading-snug text-white">{item.title}</h3>
            <p className="mt-0.5 text-sm sm:text-base text-white/65">{item.text}</p>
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
    <section className="relative w-full overflow-hidden bg-black text-white border-t border-white/10 py-14 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#ccf141]/[0.07] blur-[120px]" />

      <div className="relative mx-auto grid w-full max-w-[1240px] gap-10 px-5 sm:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="lg:sticky lg:top-28 lg:self-start"
        >
          <h2
            className="uppercase font-black leading-[0.92] tracking-tight text-5xl sm:text-6xl lg:text-7xl"
            style={headingFont}
          >
            <span className="block text-white">How the</span>
            <span className="block text-[#ccf141]">Night runs.</span>
          </h2>
          <p className="mt-5 max-w-sm text-base sm:text-lg text-white/75">
            One continuous show, led by the MC. Water and a welcome drink from 7 PM.
          </p>
        </motion.div>

        <div ref={listRef} className="relative">
          <span className="absolute left-[8px] top-2 bottom-2 w-px bg-white/15" aria-hidden="true" />
          <motion.span
            aria-hidden="true"
            className="absolute left-[8px] top-2 bottom-2 w-[2px] -translate-x-[0.5px] origin-top bg-gradient-to-b from-[#ccf141] to-[#ccf141]/40 shadow-[0_0_10px_#ccf141]"
            style={{ scaleY: reduce ? 1 : fill }}
          />
          <ol className="space-y-4">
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
