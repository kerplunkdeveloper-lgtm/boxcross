import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { getNewYearTicketConfig } from "../api/api";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };
const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
const BEAM =
  "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #ccf141 310deg, #ffffff 345deg, #ccf141 360deg)";

// Prices come from the server so this card can never disagree with checkout
const FALLBACK = {
  solo: { price: 2499, regularPrice: 3499 },
  couple: { price: 4999 },
  group: { price: 0 },
};

const TicketRatesCard = () => {
  const [t, setT] = useState(FALLBACK);

  useEffect(() => {
    getNewYearTicketConfig()
      .then((r) => r.data?.success && setT({ ...FALLBACK, ...r.data.data.tickets }))
      .catch(() => {});
  }, []);

  const rows = [
    ["Early bird", inr(t.solo.price)],
    ["Regular", t.solo.regularPrice ? inr(t.solo.regularPrice) : "—"],
    ["Couple (2 people)", inr(t.couple.price)],
    ["Group · per person", t.group.price ? inr(t.group.price) : "On request"],
  ];

  return (
    <section className="relative w-full overflow-hidden bg-black px-5 py-12 sm:py-16">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ccf141]/[0.10] blur-[110px]" />

      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative mx-auto w-full max-w-md"
      >
        {/* spinning neon border */}
        <div className="relative overflow-hidden rounded-3xl p-[3px] shadow-[0_0_44px_rgba(204,241,65,0.28)]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-150%] animate-[spin_3.5s_linear_infinite] motion-reduce:animate-none"
            style={{ background: BEAM }}
          />
          <div className="relative rounded-[21px] bg-[#07070f] p-6 sm:p-8">
            <p className="text-sm font-black uppercase tracking-[0.3em] text-[#ccf141]" style={headingFont}>
              Tickets
            </p>

            <dl className="mt-4 divide-y divide-white/10 border-t border-white/10">
              {rows.map(([label, price], i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.15 + i * 0.08 }}
                  className="flex items-center justify-between py-3.5"
                >
                  <dt className="text-base text-white/85">{label}</dt>
                  <dd className="text-xl font-black text-white sm:text-2xl" style={headingFont}>
                    {price}
                  </dd>
                </motion.div>
              ))}
            </dl>

            <a
              href="#tickets"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("tickets")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="group mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#ccf141] py-4 text-base font-black uppercase tracking-wide text-black shadow-[0_10px_30px_-10px_rgba(204,241,65,0.6)] transition hover:bg-white active:scale-[0.99]"
              style={headingFont}
            >
              Book my tickets
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default TicketRatesCard;
