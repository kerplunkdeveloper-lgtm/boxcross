import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

const PHONE_DISPLAY = "+91 89255 56800";
const PHONE_LINK = "tel:+918925556800";

// `a: null` = answer not confirmed yet → shows a "contact us" line instead.
// Fill these in once the organisers confirm the details.
const FAQS = [
  { q: "Who can attend?", a: "Anyone aged 18+. Come as a couple, with your friends, or solo." },
  { q: "Do I need to be fit?", a: null },
  { q: "Is it alcohol-free?", a: "Yes. This is an alcohol-free event. Enjoy mocktails and drinks at the BXC Fuel Bar." },
  { q: "Can I come alone?", a: "Absolutely. Tribe Wars puts you in a team the moment you walk in." },
  {
    q: "What does the ticket include?",
    a: "Water and a welcome drink from 7 PM, plus the Rave Menu (starters, mains, desserts and the BXC Fuel Bar) once the counters open at 9:00 PM. The whole show is led by the MC.",
  },
  { q: "Are the boxing bouts safe?", a: null },
  { q: "When is the early-bird deadline?", a: null },
  { q: "What should I wear?", a: null },
  { q: "Is there parking?", a: null },
  { q: "Can I cancel or get a refund?", a: null },
];

const GoodToKnow = () => {
  const [open, setOpen] = useState(null);

  return (
    <section className="relative w-full overflow-hidden bg-black text-white border-t border-white/10 py-14 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#ccf141]/[0.06] blur-[120px]" />

      <div className="relative mx-auto w-full max-w-[1240px] px-5 sm:px-10">
        <div className="max-w-4xl">
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mb-8 sm:mb-10 uppercase font-black leading-[0.95] tracking-tight text-5xl sm:text-6xl"
            style={headingFont}
          >
            <span className="text-white">Good to </span>
            <span className="text-[#ccf141]">know</span>
          </motion.h2>

          <div className="border-t border-white/15">
            {FAQS.map((item, i) => {
              const isOpen = open === i;
              return (
                <motion.div
                  key={item.q}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.4, delay: (i % 5) * 0.04 }}
                  className={`border-b border-white/15 transition-colors ${isOpen ? "bg-[#ccf141]/[0.04]" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="group flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 px-1 py-4 text-left sm:py-5"
                  >
                    <span
                      className={`text-base sm:text-lg font-bold transition-colors ${
                        isOpen ? "text-[#ccf141]" : "text-white group-hover:text-[#ccf141]"
                      }`}
                    >
                      {item.q}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                        isOpen
                          ? "rotate-180 border-[#ccf141] bg-[#ccf141] text-black"
                          : "border-[#ccf141]/50 text-[#ccf141]"
                      }`}
                    >
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <p className="px-1 pb-5 pr-12 text-sm sm:text-base leading-relaxed text-white/75">
                          {item.a ?? (
                            <>
                              We'll share the details soon. For now, call us on{" "}
                              <a href={PHONE_LINK} className="font-semibold text-[#ccf141] underline underline-offset-4">
                                {PHONE_DISPLAY}
                              </a>
                              .
                            </>
                          )}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default GoodToKnow;
