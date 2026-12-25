import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone } from "lucide-react";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

const PHONE_DISPLAY = "+91 89255 56800";
const PHONE_LINK = "tel:+918925556800";

// `a: null` = answer not confirmed yet. Those questions stay hidden (SHOW_UNANSWERED = false)
// until the organisers confirm the details: just fill in `a` and the question appears.
const SHOW_UNANSWERED = false; // true = also list unanswered ones with a "call us" line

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
  const [open, setOpen] = useState(0);
  const items = FAQS.filter((f) => SHOW_UNANSWERED || f.a);

  return (
    <section className="relative w-full overflow-hidden border-t border-white/10 bg-black py-12 text-white sm:py-16 lg:py-20">
      <div className="relative mx-auto grid w-full max-w-5xl gap-8 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        {/* heading + contact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="lg:sticky lg:top-28 lg:self-start"
        >
          <h2
            className="text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-5xl"
            style={headingFont}
          >
            Good to <span className="text-[#ccf141]">know</span>
          </h2>
          <a
            href={PHONE_LINK}
            className="mt-4 inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-[#ccf141]"
          >
            <Phone className="h-4 w-4 text-[#ccf141]" />
            More questions? {PHONE_DISPLAY}
          </a>
        </motion.div>

        {/* questions */}
        <div className="border-t border-white/10">
          {items.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className="relative border-b border-white/10">
                {/* lime marker on the open row */}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-0 h-full w-0.5 origin-top bg-[#ccf141] transition-transform duration-300 ${
                    isOpen ? "scale-y-100" : "scale-y-0"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="group flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 py-4 pl-4 pr-1 text-left"
                >
                  <span
                    className={`text-[15px] font-semibold leading-snug transition-colors sm:text-base ${
                      isOpen ? "text-[#ccf141]" : "text-white/90 group-hover:text-white"
                    }`}
                  >
                    {item.q}
                  </span>
                  {/* a thin plus that turns into a cross */}
                  <span
                    aria-hidden="true"
                    className={`relative h-3.5 w-3.5 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
                  >
                    <span className={`absolute left-0 top-1/2 h-px w-full -translate-y-1/2 transition-colors ${isOpen ? "bg-[#ccf141]" : "bg-white/60"}`} />
                    <span className={`absolute left-1/2 top-0 h-full w-px -translate-x-1/2 transition-colors ${isOpen ? "bg-[#ccf141]" : "bg-white/60"}`} />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.26, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 pl-4 pr-8 text-sm leading-relaxed text-white/65 sm:text-[15px]">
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
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default GoodToKnow;
