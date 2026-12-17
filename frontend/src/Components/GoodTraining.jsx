import React from "react";
import { motion } from "framer-motion";
import { Users, ShieldCheck, Flame, Zap } from "lucide-react";
import coachImg from "../assets/good-training-coach.jpg";
import groupImg from "../assets/good-training-group.jpg";
import boxingImg from "../assets/good-training-boxing.jpg";

const TRAINING_CARDS = [
  {
    image: coachImg,
    alt: "Coach guiding a session at Box & Cross",
    badge: "Coach-Led",
    icon: Flame,
  },
  {
    image: groupImg,
    alt: "Small-group class at Box & Cross Performance Arena",
    badge: "Small Groups",
    icon: Users,
  },
  {
    image: boxingImg,
    alt: "Boxing sparring session at Box & Cross",
    badge: "Boxing",
    icon: Zap,
  },
];

const HIGHLIGHTS = [
  { icon: ShieldCheck, label: "Beginner friendly" },
  { icon: Users, label: "Small groups" },
  { icon: Flame, label: "Coach-led" },
];

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

const GoodTraining = () => {
  return (
    <section className="relative w-full overflow-hidden bg-[#0a0a0a] text-white border-t border-white/10 py-14 sm:py-20 lg:py-24">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -top-32 -left-24 h-80 w-80 rounded-full bg-[#ccf141]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-[#ccf141]/[0.06] blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          {/* Copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
          >
            <h2
              className="uppercase font-black leading-[0.98] tracking-tight text-[30px] sm:text-5xl lg:text-[52px]"
              style={headingFont}
            >
              <span className="block text-white">Good training.</span>
              <span className="block text-[#ccf141]">Better together.</span>
            </h2>

            <p className="mt-4 max-w-sm text-base sm:text-lg text-white/70">
              Come for your goals. Find your people.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/10 pt-6">
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-white/85"
                >
                  <Icon className="h-4 w-4 text-[#ccf141]" />
                  {label}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Visuals: swipe carousel on mobile, staggered pair on desktop */}
          <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 scroll-smooth">
            {TRAINING_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.alt}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.12 }}
                  className={`group relative aspect-[4/5] w-[72vw] max-w-[320px] shrink-0 snap-center overflow-hidden rounded-3xl border border-white/10 bg-[#161616] shadow-[0_25px_60px_rgba(0,0,0,0.6)] transition-all duration-500 hover:border-[#ccf141]/50 sm:w-auto sm:max-w-none ${
                    idx === 1 ? "sm:mt-10" : ""
                  }`}
                >
                  <img
                    src={card.image}
                    alt={card.alt}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

                  <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3.5 py-2 text-xs font-bold uppercase tracking-wide text-white backdrop-blur-md">
                    <Icon className="h-3.5 w-3.5 text-[#ccf141]" />
                    {card.badge}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default GoodTraining;
