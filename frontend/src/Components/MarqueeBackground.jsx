import React from "react";
import { motion, useReducedMotion } from "framer-motion";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

const Row = ({ reverse, reduce, text }) => {
  const words = Array.from({ length: 8 }, () => `${text} ✦ `);
  return (
    <div className="flex overflow-hidden whitespace-nowrap" aria-hidden="true">
      <motion.div
        className="flex shrink-0"
        animate={reduce ? undefined : { x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
      >
        {[0, 1].map((k) => (
          <span
            key={k}
            className="shrink-0 pr-6 text-6xl font-black uppercase leading-none text-transparent sm:text-8xl"
            style={{ ...headingFont, WebkitTextStroke: "1px rgba(204,241,65,0.16)" }}
          >
            {words.join("")}
          </span>
        ))}
      </motion.div>
    </div>
  );
};

/**
 * Big outlined words drifting sideways behind a section (rows alternate direction), with a dark
 * vignette so the content on top stays readable. First child of a `relative overflow-hidden` section.
 */
const MarqueeBackground = ({ rows = 3, text = "BXC HYBRID TRIBE", justify = "justify-center", vignette = 0.2 }) => {
  const reduce = useReducedMotion();
  return (
    <>
      <div className={`pointer-events-none absolute inset-0 flex flex-col ${justify} gap-4 opacity-90`}>
        {Array.from({ length: rows }, (_, i) => (
          <Row key={i} reverse={i % 2 === 1} reduce={reduce} text={text} />
        ))}
      </div>
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,${vignette}), #000 80%)` }}
      />
    </>
  );
};

export default MarqueeBackground;
