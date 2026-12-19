import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";

const FAQS = [
  {
    question: "Is boxing suitable for beginners?",
    answer:
      "Yes. Every session is coach-led and scaled to your current fitness level. You will learn proper stance, footwork, and technique step by step before progressing to faster pad work and bag rounds.",
  },
  {
    question: "Do I need to be an athlete to join HYROX Training?",
    answer:
      "Not at all. HYROX Training at Box & Cross is structured for everyday fitness enthusiasts as well as competitive racers—our coaches adjust pacing, weights, and intervals to match your starting point.",
  },
  {
    question: "Can I choose between Boxing, Strength and HYROX Training?",
    answer:
      "Yes. Depending on your membership tier, you can focus on Performance Boxing, Strength Lab, or HYROX Training—or combine them for a complete hybrid routine.",
  },
  {
    question: "What does the extra month mean?",
    answer:
      "During our seasonal offer, eligible membership plans include an additional bonus month of arena access at no extra cost, extending your active training validity automatically.",
  },
  {
    question: "Can I try a session before joining?",
    answer:
      "Yes, you can book a free trial session or arena tour from our home page so you can experience the coaching, equipment, and community firsthand before committing.",
  },
  {
    question: "When can I start?",
    answer:
      "You can start right away. Once your registration is complete, our front desk and coaching team will help schedule your onboarding session and first class immediately.",
  },
  {
    question: "Can I change my training programme later?",
    answer:
      "Yes. You can switch or upgrade your training programme or membership tier anytime with guidance from our coaches based on your evolving goals.",
  },
  {
    question: "Is online payment secure?",
    answer:
      "Yes. All online payments are processed securely through Razorpay using encrypted checkout (UPI, Cards, and Netbanking). Once completed, your payment confirmation and digital receipt are generated and sent to your registered email.",
  },
];

const BeforeYouJoin = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleItem = (idx) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section className="relative w-full bg-[#080808] text-white border-t border-white/10 py-10 sm:py-20 lg:py-24">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-14">
        <div className="max-w-4xl">
          <h2
            className="uppercase font-black leading-[0.95] tracking-tight text-[36px] sm:text-[48px] lg:text-[54px] mb-8 sm:mb-10"
            style={{ fontFamily: '"BrutalTypeBold", Impact, sans-serif' }}
          >
            BEFORE YOU <span className="text-[#ccf141]">JOIN</span>
          </h2>

          <div className="border-t border-white/15">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.question}
                  className="border-b border-white/15 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(idx)}
                    aria-expanded={isOpen}
                    className="w-full min-h-[56px] py-4 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span
                      className={`text-sm sm:text-base md:text-lg font-bold transition-colors ${
                        isOpen
                          ? "text-[#ccf141]"
                          : "text-white group-hover:text-[#ccf141]"
                      }`}
                    >
                      {item.question}
                    </span>

                    <span className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-[#ccf141] transition-transform duration-200">
                      {isOpen ? (
                        <Minus className="w-5 h-5" />
                      ) : (
                        <Plus className="w-5 h-5" />
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 sm:pb-6 pr-8 text-sm md:text-base text-neutral-400 leading-relaxed">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BeforeYouJoin;
