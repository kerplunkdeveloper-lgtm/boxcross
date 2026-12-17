import React from "react";
import { motion } from "framer-motion";
import { Users, ShieldCheck, Flame } from "lucide-react";
import coachImg from "../assets/good-training-coach.jpg";
import groupImg from "../assets/good-training-group.jpg";

const TRAINING_CARDS = [
  {
    image: coachImg,
    alt: "Coach guiding a beginner at Box & Cross",
  },
  {
    image: groupImg,
    alt: "Small-group class at Box & Cross Performance Arena",
  },
];

const HIGHLIGHTS = [
  { icon: ShieldCheck, label: "Beginner Friendly" },
  { icon: Users, label: "Small-Group Focus" },
  { icon: Flame, label: "Coach-Led Intensity" },
];

const GoodTraining = () => {
  return (
    <section className="relative w-full bg-[#0b0b0b] text-white border-t border-white/10 overflow-hidden py-14 sm:py-20 lg:py-24">
      {/* Subtle ambient lime glow */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#ccf141]/10 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-24 right-0 w-80 h-80 rounded-full bg-[#ccf141]/5 blur-[120px]" />

      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT: Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 space-y-5 sm:space-y-6"
          >
            <h2
              className="uppercase font-black leading-[0.94] tracking-tight text-[36px] sm:text-[48px] lg:text-[56px]"
              style={{ fontFamily: '"BrutalTypeBold", Impact, sans-serif' }}
            >
              <span className="block text-white">GOOD TRAINING.</span>
              <span className="block text-[#ccf141] mt-1">
                BETTER TOGETHER.
              </span>
            </h2>

            <p className="text-white font-bold text-lg sm:text-xl leading-snug">
              Come for your goals. Find your people.
            </p>

            <p className="text-neutral-400 text-sm sm:text-base leading-relaxed max-w-md">
              Coach-led small groups, from first-timers to regulars, training
              side by side.
            </p>

            {/* Clean feature pills */}
            <div className="flex flex-wrap gap-2.5 pt-2">
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-semibold text-neutral-200"
                >
                  <Icon className="w-3.5 h-3.5 text-[#ccf141]" />
                  {label}
                </span>
              ))}
            </div>
          </motion.div>

          {/* RIGHT: Clean Visual Cards (Mobile Snap Carousel -> Desktop 2-Col Grid) */}
          <div className="lg:col-span-7">
            <div className="flex sm:grid sm:grid-cols-2 gap-4 sm:gap-5 overflow-x-auto sm:overflow-visible snap-x snap-mandatory pb-2 sm:pb-0 -mx-5 px-5 sm:mx-0 sm:px-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {TRAINING_CARDS.map((card, idx) => (
                <motion.div
                  key={card.alt}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className="group relative w-[78vw] sm:w-auto shrink-0 snap-center aspect-[4/4.2] sm:aspect-square rounded-2xl overflow-hidden bg-[#181818] border border-white/10 hover:border-[#ccf141]/45 transition-all duration-300 shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
                >
                  <img
                    src={card.image}
                    alt={card.alt}
                    loading="lazy"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GoodTraining;
