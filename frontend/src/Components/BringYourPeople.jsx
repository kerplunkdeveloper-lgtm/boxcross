import React from "react";
import { motion } from "framer-motion";
import { Heart, Users, User, ArrowRight } from "lucide-react";
import StarBackground from "./StarBackground";
import couplesImg from "../assets/newyear/couples.png";
import friendsImg from "../assets/newyear/friends.png";
import soloImg from "../assets/newyear/solo.png";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

const BEAM =
  "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #ccf141 310deg, #ffffff 345deg, #ccf141 360deg)";

// `pass` = ticket type pre-selected in the booking form below
const GROUPS = [
  {
    title: "Couples",
    text: "Play the games together, eat, dance and count down side by side.",
    image: couplesImg,
    icon: Heart,
    pass: "couple",
  },
  {
    title: "Friend Groups",
    text: "Form a crew, take on the carnival, cheer the fights and own the dance floor.",
    image: friendsImg,
    icon: Users,
    pass: "group",
  },
  {
    title: "Stag",
    text: "Come alone. Tribe Wars puts you in a team the moment you walk in.",
    image: soloImg,
    icon: User,
    pass: "solo",
  },
];

// Same event the "Choose your pass" cards use: selects the ticket and smooth-scrolls to the form
const bookPass = (type) => window.dispatchEvent(new CustomEvent("ny:select-ticket", { detail: { type } }));

const BringYourPeople = () => (
  <section className="relative w-full overflow-hidden bg-black text-white border-t border-white/10 py-14 sm:py-20 lg:py-24">
    <StarBackground dots={80} sparkles={12} shooting={2} seed={11} />
    <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-[#ccf141]/[0.07] blur-[130px]" />

    <div className="relative mx-auto w-full max-w-[1240px] px-5 sm:px-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left"
      >
        <h2
          className="whitespace-nowrap text-[clamp(1.3rem,6.7vw,1.9rem)] sm:whitespace-normal sm:text-5xl lg:text-6xl font-black uppercase leading-[0.95] tracking-tight"
          style={headingFont}
        >
          {/* one line on phones, two lines from sm up */}
          <span className="text-white sm:block">Just bring</span>{" "}
          <span className="text-[#ccf141] sm:block">your people.</span>
        </h2>
        <span
          className="w-fit shrink-0 rounded-full border border-[#ccf141] bg-[#ccf141]/10 px-4 py-2 text-sm font-black uppercase tracking-widest text-[#ccf141]"
          style={headingFont}
        >
          18+ Entry only
        </span>
      </motion.div>

      <div className="mt-8 sm:mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-5 lg:gap-7">
        {GROUPS.map((g, i) => {
          const Icon = g.icon;
          return (
            <motion.article
              key={g.title}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: i * 0.12 }}
              className="group"
            >
              {/* Photo with spinning neon border */}
              <div className="relative overflow-hidden rounded-2xl p-[2.5px] shadow-[0_0_34px_rgba(204,241,65,0.18)] transition-shadow duration-500 group-hover:shadow-[0_0_46px_rgba(204,241,65,0.4)]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[-150%] animate-[spin_4s_linear_infinite] motion-reduce:animate-none"
                  style={{
                    background:
                      "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #ccf141 310deg, #ffffff 345deg, #ccf141 360deg)",
                  }}
                />
                <div className="relative aspect-[4/4.4] sm:aspect-[4/5] w-full overflow-hidden rounded-[14px] bg-[#0e0e0e]">
                  <img
                    src={g.image}
                    alt={g.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#ccf141] text-black shadow-[0_0_18px_rgba(204,241,65,0.6)]">
                    <Icon className="h-5 w-5" />
                  </span>

                  {/* Book now: spinning neon border, picks this pass and glides to the booking form */}
                  <button
                    type="button"
                    onClick={() => bookPass(g.pass)}
                    aria-label={`Book now: ${g.title}`}
                    className="group/btn absolute bottom-3 right-3 cursor-pointer overflow-hidden rounded-full p-[2px] shadow-[0_0_18px_rgba(204,241,65,0.45)] transition-transform duration-300 hover:scale-105 active:scale-95"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[-200%] animate-[spin_2.6s_linear_infinite] motion-reduce:animate-none"
                      style={{ background: BEAM }}
                    />
                    <span
                      className="relative flex items-center gap-1.5 rounded-full bg-black px-4 py-2 text-xs font-black uppercase tracking-widest text-[#ccf141] transition-colors duration-300 group-hover/btn:bg-[#ccf141] group-hover/btn:text-black sm:text-[13px]"
                      style={headingFont}
                    >
                      Book now
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
                    </span>
                  </button>
                </div>
              </div>

              <h3
                className="mt-5 text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#ccf141]"
                style={headingFont}
              >
                {g.title}
              </h3>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-white/85">{g.text}</p>
            </motion.article>
          );
        })}
      </div>
    </div>
  </section>
);

export default BringYourPeople;
