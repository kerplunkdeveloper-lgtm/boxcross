import React, { useEffect, useRef, useState } from "react";
import { animate, motion, useInView } from "framer-motion";
import { User, WineOff, Zap } from "lucide-react";
import useNewYearConfig from "../hooks/useNewYearConfig";
import FillingBadge from "./FillingBadge";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };
const inr = (n) => Number(n).toLocaleString("en-IN");
const BEAM =
  "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #ccf141 310deg, #ffffff 345deg, #ccf141 360deg)";

// Everything here is managed in Dashboard → New Year Offer → NewYear Rates and comes from the
// server, so the cards can never disagree with checkout. These values only show until it loads.
const FALLBACK = {
  tickets: {
    solo: { cardTitle: "Stag entry", label: "Stag", tag: "", people: 1, price: 999, regularPrice: 0, showGst: true },
    couple: { cardTitle: "Couple entry", label: "Couple", tag: "", people: 2, price: 1599, regularPrice: 0, showGst: true },
    group: { cardTitle: "Group of 5", label: "Group", tag: "", people: 5, price: 3599, regularPrice: 0, showGst: true },
  },
  display: {
    heading: "Choose your pass",
    perkLine1: "Unlimited energy",
    perkLine2: "Complimentary welcome drink",
    pillText: "No alcohol. All the energy.",
    gstLabel: "+ GST",
  },
};

// Picks that ticket in the booking section below and scrolls the form into view
const selectTicket = (type) => (e) => {
  e.preventDefault();
  window.dispatchEvent(new CustomEvent("ny:select-ticket", { detail: { type } }));
};

// Number that counts up once when its card scrolls into view
const CountUp = ({ value, active, delay = 0 }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setN(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.3,
      delay,
      ease: "easeOut",
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => controls.stop();
  }, [active, value, delay]);
  return <>{inr(n)}</>;
};

const PassCard = ({ pass, index, gstLabel }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  // Cards fly in from alternating sides, which reads nicely in a single phone column
  const fromX = index % 2 === 0 ? -48 : 48;

  return (
    <motion.a
      ref={ref}
      href="#tickets"
      onClick={selectTicket(pass.type)}
      initial={{ opacity: 0, x: fromX, scale: 0.94 }}
      animate={inView ? { opacity: 1, x: 0, scale: 1 } : {}}
      transition={{ type: "spring", stiffness: 140, damping: 18, delay: index * 0.08 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.97 }}
      className="group relative block overflow-hidden rounded-xl bg-[#1f2600] p-[3px] shadow-[0_0_34px_rgba(204,241,65,0.22)]"
    >
      {/* spinning neon border */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-150%] animate-[spin_3.5s_linear_infinite] motion-reduce:animate-none"
        style={{ background: BEAM }}
      />

      <div className="relative overflow-hidden rounded-[9px] bg-[#d4ff00]">
        <div
          className="bg-[#161616] py-2 text-center text-xs font-black uppercase tracking-[0.3em] text-[#ccf141] sm:py-2.5 sm:text-base sm:tracking-[0.35em]"
          style={headingFont}
        >
          {pass.label}
        </div>

        <div className="relative flex min-h-24 flex-col items-center justify-center px-3 py-4 text-black sm:min-h-28 sm:py-5">
          {pass.price > 0 ? (
            <>
              {pass.was > pass.price && (
                <span className="text-sm font-bold text-black/55 line-through" style={headingFont}>
                  ₹{inr(pass.was)}
                </span>
              )}
              <span className="flex items-baseline justify-center gap-1.5">
                <span className="text-4xl font-black leading-none sm:text-6xl" style={headingFont}>
                  ₹<CountUp value={pass.price} active={inView} delay={0.25 + index * 0.1} />
                </span>
                {pass.showGst && (
                  <span className="text-xs font-black uppercase sm:text-base" style={headingFont}>
                    {gstLabel}
                  </span>
                )}
              </span>
              {/* how many people the pass covers: one icon per person */}
              <span className="mt-2.5 inline-flex items-center gap-2 rounded-full bg-[#161616] py-1 pl-2 pr-3 sm:mt-3">
                <span className="flex -space-x-1.5" aria-hidden="true">
                  {Array.from({ length: pass.people }).map((_, n) => (
                    <motion.span
                      key={n}
                      initial={{ opacity: 0, scale: 0.4 }}
                      animate={inView ? { opacity: 1, scale: 1 } : {}}
                      transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.5 + index * 0.1 + n * 0.07 }}
                      className="flex h-5 w-5 items-center justify-center rounded-full border border-[#161616] bg-[#ccf141] sm:h-6 sm:w-6"
                    >
                      <User className="h-3 w-3 text-black sm:h-3.5 sm:w-3.5" strokeWidth={2.75} />
                    </motion.span>
                  ))}
                </span>
                <span className="text-[11px] font-black uppercase tracking-widest text-[#ccf141] sm:text-xs" style={headingFont}>
                  {pass.tag || `${pass.name} (${pass.people} ${pass.people > 1 ? "people" : "person"})`}
                </span>
              </span>
            </>
          ) : (
            <span className="text-3xl font-black uppercase leading-none sm:text-5xl" style={headingFont}>
              On request
            </span>
          )}

          {/* light sweep across the price */}
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
            initial={{ x: "-150%" }}
            animate={inView ? { x: ["-150%", "420%"] } : {}}
            transition={{ duration: 1.6, delay: 0.6 + index * 0.15, repeat: Infinity, repeatDelay: 3.2, ease: "easeInOut" }}
          />
        </div>
      </div>
    </motion.a>
  );
};

const ChooseYourPass = () => {
  // live: updates by itself when the rates are changed in the dashboard
  const live = useNewYearConfig();
  const data = live?.tickets
    ? { tickets: { ...FALLBACK.tickets, ...live.tickets }, display: { ...FALLBACK.display, ...(live.display || {}) } }
    : FALLBACK;

  const { tickets, display } = data;
  const passes = ["solo", "couple", "group"].map((type) => {
    const t = tickets[type];
    return {
      type,
      label: t.cardTitle,
      name: t.label,
      price: t.price,
      was: t.regularPrice,
      people: t.people || 1,
      tag: t.tag,
      showGst: t.showGst !== false,
    };
  });

  // last word of the heading is highlighted in lime
  const words = String(display.heading || "").trim().split(/\s+/);
  const headLast = words.length > 1 ? words.pop() : "";
  const headFirst = words.join(" ");

  return (
    <section id="choose-pass" className="relative w-full scroll-mt-16 overflow-hidden bg-black px-5 py-12 sm:scroll-mt-20 sm:py-16">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ccf141]/10 blur-[110px]" />

      <div className="relative mx-auto w-full max-w-5xl">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.5 }}
          className="text-center text-[1.65rem] font-black uppercase leading-tight tracking-wide text-white sm:text-5xl"
          style={headingFont}
        >
          {headFirst} {headLast && <span className="text-[#ccf141]">{headLast}</span>}
        </motion.h2>
        <p className="mt-2 text-center text-xs text-white/55 sm:text-sm">Tap a pass to book it</p>
        <FillingBadge availability={live?.availability} className="mt-4" />

        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:mt-10 sm:grid-cols-3 sm:gap-5">
          {passes.map((p, i) => (
            <PassCard key={p.type} pass={p} index={i} gstLabel={display.gstLabel} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-7 flex flex-col items-center gap-4 text-center sm:mt-9"
        >
          <p
            className="flex flex-col items-center gap-0.5 text-[15px] font-black uppercase leading-snug tracking-wide text-white sm:flex-row sm:gap-3 sm:text-xl"
            style={headingFont}
          >
            {display.perkLine1 && <span>{display.perkLine1}</span>}
            {display.perkLine1 && display.perkLine2 && (
              <span aria-hidden="true" className="hidden text-[#ccf141] sm:inline">|</span>
            )}
            {display.perkLine2 && <span>{display.perkLine2}</span>}
          </p>

          {display.pillText && (
          <span className="relative inline-block overflow-hidden rounded-full bg-[#d4ff00] px-5 py-2.5 sm:px-8">
            <span
              className="relative z-10 flex items-center gap-2 text-sm font-black uppercase tracking-wide text-black sm:gap-2.5 sm:text-lg"
              style={headingFont}
            >
              <WineOff className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" strokeWidth={2.5} aria-hidden="true" />
              {display.pillText}
              <Zap className="h-4 w-4 shrink-0 fill-black sm:h-5 sm:w-5" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent"
              animate={{ x: ["-150%", "450%"] }}
              transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2.4, ease: "easeInOut" }}
            />
          </span>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default ChooseYourPass;
