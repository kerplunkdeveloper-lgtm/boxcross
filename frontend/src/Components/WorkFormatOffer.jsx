import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import boxingImg from "../assets/workoutformat/boxing.jpeg";
import gymImg from "../assets/workoutformat/gym.jpeg";
import hyroxImg from "../assets/workoutformat/hyrox.png";

const FORMAT_CARDS = [
  {
    id: "boxing",
    title: "BOXING",
    choose: "Get Access",
    image: boxingImg,
    path: "/performance-boxing",
  },
  {
    id: "strength-training",
    title: "STRENGTH TRAINING",
    choose: "Get Access",
    image: gymImg,
    path: "/membership/core",
  },
  {
    id: "hyrox",
    title: "HYROX",
    choose: "Get Access",
    image: hyroxImg,
    path: "/work-format",
  },
];

const SLOTS = [-2, -1, 0, 1, 2];

const WorkFormatOffer = ({ onChoose }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  const total = FORMAT_CARDS.length;
  const activeIndex = ((step % total) + total) % total;

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setStep((prev) => prev + 1);
    }, 3000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handleTouchStart = (e) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = touchStartY.current - e.changedTouches[0].clientY;
    // Only horizontal swipes change the slide; vertical moves are normal page scroll
    if (Math.abs(diff) > 40 && Math.abs(diff) > Math.abs(diffY)) {
      setStep((prev) => (diff > 0 ? prev + 1 : prev - 1));
    }
    setIsPaused(false);
  };

  const handleDotClick = (targetIdx) => {
    let diff = targetIdx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    setStep((prev) => prev + diff);
  };

  return (
    <section id="goal-game" className="relative w-full scroll-mt-16 md:scroll-mt-20 bg-black text-white py-10 sm:py-16 lg:py-20 overflow-hidden">
      <div
        className="w-full max-w-[1640px] mx-auto px-3 sm:px-6 lg:px-10"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Heading */}
        <div className="mb-8 sm:mb-10 px-1 sm:px-2">
          <h2
            className="text-2xl sm:text-3xl lg:text-5xl font-black uppercase leading-none tracking-tight text-white"
            style={{ fontFamily: '"BrutalTypeBold", Impact, sans-serif' }}
          >
            Your Goal. <span className="text-[#ccf141]">Your Game.</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm lg:text-base text-white/80">
            Choose one CORE training focus. You can change it before you pay.
          </p>
        </div>

        {/* Continuous Glide 3-Card Spotlight Track */}
        <div className="relative w-full h-[390px] sm:h-[470px] lg:h-[530px] flex items-center justify-center overflow-hidden touch-pan-y select-none">
          {SLOTS.map((slotOffset) => {
            const itemStep = step + slotOffset;
            const cardIdx = ((itemStep % total) + total) % total;
            const card = FORMAT_CARDS[cardIdx];
            const isCenter = slotOffset === 0;
            const isVisible = Math.abs(slotOffset) <= 1;

            return (
              <motion.div
                key={itemStep}
                initial={false}
                animate={{
                  x: `${slotOffset * 94}%`,
                  scale: isCenter ? 1 : isVisible ? 0.92 : 0.84,
                  opacity: isCenter ? 1 : isVisible ? 0.72 : 0,
                  zIndex: isCenter ? 20 : isVisible ? 10 : 0,
                }}
                transition={{
                  type: "tween",
                  duration: 0.65,
                  ease: [0.4, 0, 0.2, 1],
                }}
                onClick={() => {
                  if (!isCenter && isVisible) {
                    setStep((prev) => prev + slotOffset);
                  }
                }}
                style={{
                  pointerEvents: isVisible ? "auto" : "none",
                }}
                className={`group absolute text-left overflow-hidden rounded-2xl ${isCenter ? "cursor-default" : "cursor-pointer"} w-[74vw] sm:w-[46%] lg:w-[35%] h-[370px] sm:h-[440px] lg:h-[500px] ${
                  isCenter
                    ? "p-[2.5px] bg-[#ccf141]/25 shadow-[0_0_38px_rgba(204,241,65,0.3)]"
                    : "bg-[#111] border border-white/10 hover:border-white/25"
                }`}
              >
                {/* Spinning Neon Lime Border Beam for Center Card */}
                {isCenter && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[-120%] animate-[spin_3.5s_linear_infinite]"
                    style={{
                      background:
                        "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #ccf141 310deg, #ffffff 345deg, #ccf141 360deg)",
                    }}
                  />
                )}

                <div
                  className={`relative w-full h-full overflow-hidden bg-[#111] ${
                    isCenter ? "rounded-[14px]" : "rounded-2xl"
                  }`}
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    className={`w-full h-full object-cover object-center transition-all duration-700 group-hover:scale-105 ${
                      isCenter
                        ? "brightness-100 grayscale-0"
                        : "brightness-60 grayscale group-hover:grayscale-0 group-hover:brightness-90"
                    }`}
                  />

                  {/* Bottom Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

                  {/* Bottom-left Dot + Uppercase Title */}
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
                        isCenter
                          ? "bg-[#ccf141] shadow-[0_0_10px_#ccf141]"
                          : "bg-white/80"
                      }`}
                    />
                    <span
                      className="text-sm sm:text-base md:text-lg font-black uppercase tracking-wide text-white truncate"
                      style={{
                        fontFamily: '"BrutalTypeBold", Impact, sans-serif',
                      }}
                    >
                      {card.title}
                    </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onChoose) onChoose(card.id);
                        else navigate(card.path);
                      }}
                      className="sm:ml-auto shrink-0 rounded-full bg-[#ccf141] px-4 py-2.5 text-center text-xs font-black sm:py-2 sm:text-xs font-black uppercase tracking-wide text-black hover:bg-white transition-colors cursor-pointer"
                      style={{
                        fontFamily: '"BrutalTypeBold", Impact, sans-serif',
                      }}
                    >
                      {card.choose}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Progress Dots */}
        <div className="flex items-center justify-center gap-2 mt-5">
          {FORMAT_CARDS.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() => handleDotClick(idx)}
              aria-label={`Select ${card.title}`}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                idx === activeIndex
                  ? "w-7 bg-[#ccf141]"
                  : "w-2 bg-white/25 hover:bg-white/50"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default WorkFormatOffer;
