import React from "react";
import { motion } from "framer-motion";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

/**
 * "Fast filling" badge driven by REAL sales: the server counts people on paid tickets against the
 * capacity set in Dashboard → NewYear Rates and only turns `fastFilling` on past the chosen %.
 * Renders nothing until then (or when capacity is not set).
 */
const FillingBadge = ({ availability, className = "" }) => {
  if (!availability?.enabled || !availability.fastFilling) return null;
  const { percent, left } = availability;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className={`mx-auto w-full max-w-xs ${className}`}
      role="status"
    >
      <div className="flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-[0.25em] text-[#ccf141] sm:text-xs" style={headingFont}>
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ccf141] opacity-75 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ccf141]" />
        </span>
        Fast filling
      </div>
      <div
        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Tickets booked"
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          className="h-full rounded-full bg-linear-to-r from-[#ccf141] to-white"
        />
      </div>
      <p className="mt-1.5 text-center text-[11px] text-white/60 sm:text-xs">
        {percent}% booked
        {left > 0 ? ` · ${left} ${left === 1 ? "spot" : "spots"} left` : ""}
      </p>
    </motion.div>
  );
};

export default FillingBadge;
