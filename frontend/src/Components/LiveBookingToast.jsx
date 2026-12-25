import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, X } from "lucide-react";
import { getRecentNewYearBookings } from "../api/api";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

const FIRST_DELAY = 12000; // let the loader + fireworks finish first
const SHOW_MS = 6000;
const GAP_MS = 9000;
const REFRESH_MS = 3 * 60 * 1000;

const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

const ago = (iso) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 2) return "Just now";
  if (m < 60) return `${m} minutes ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ${h === 1 ? "hour" : "hours"} ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "Yesterday" : `${d} days ago`;
};

/**
 * "Karthik from Pondicherry booked Couple entry · ₹1,599" pop-up.
 * Shows REAL paid bookings only (from the backend), one at a time, bottom-left.
 * Shows nothing when there are no recent bookings. `paused` hides it (e.g. while the visitor is at checkout).
 */
const LiveBookingToast = ({ paused = false }) => {
  const [items, setItems] = useState([]);
  const [shown, setShown] = useState(null); // index being displayed, or null
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem("nyToastOff") === "1";
    } catch {
      return false;
    }
  });

  // real recent bookings, refreshed every few minutes
  useEffect(() => {
    if (dismissed) return undefined;
    let alive = true;
    const load = async () => {
      try {
        const { data } = await getRecentNewYearBookings();
        if (alive && data?.success && Array.isArray(data.data)) setItems(data.data);
      } catch {
        /* no pop-up if the call fails */
      }
    };
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [dismissed]);

  // show one, hide it, pause, show the next
  const count = items.length;
  useEffect(() => {
    if (dismissed || paused || !count) {
      setShown(null);
      return undefined;
    }
    let i = 0;
    let t1;
    let t2;
    const cycle = () => {
      setShown(i % count);
      t1 = setTimeout(() => {
        setShown(null);
        i += 1;
        t2 = setTimeout(cycle, GAP_MS);
      }, SHOW_MS);
    };
    t2 = setTimeout(cycle, FIRST_DELAY);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [count, paused, dismissed]);

  const close = () => {
    setDismissed(true);
    setShown(null);
    try {
      sessionStorage.setItem("nyToastOff", "1");
    } catch {
      /* ignore */
    }
  };

  const b = shown != null ? items[shown] : null;

  return (
    <div className="pointer-events-none fixed bottom-24 left-3 z-[9960] w-[calc(100vw-1.5rem)] max-w-sm sm:bottom-24 sm:left-5">
      <AnimatePresence>
        {b && (
          <motion.div
            key={`${shown}-${b.paidAt}`}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto relative flex items-center gap-3 overflow-hidden rounded-2xl border border-[#ccf141]/40 bg-[#0b0b0b]/95 py-3 pl-3 pr-9 shadow-[0_10px_40px_rgba(0,0,0,0.7),0_0_24px_rgba(204,241,65,0.15)] backdrop-blur"
          >
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-[#ccf141]" />
            <span
              className="ml-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ccf141] text-lg font-black text-black"
              style={headingFont}
            >
              {b.firstName.charAt(0)}
            </span>
            <div className="min-w-0 text-left">
              <p className="truncate text-[13px] leading-snug text-white sm:text-sm">
                <span className="font-bold text-[#ccf141]">{b.firstName}</span>
                {b.city ? ` from ${b.city}` : ""} booked
              </p>
              <p className="truncate text-[13px] font-bold leading-snug text-white sm:text-sm">
                {b.pass} · {inr(b.amount)}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-white/50">
                <BadgeCheck className="h-3.5 w-3.5 text-[#ccf141]" aria-hidden="true" />
                Payment confirmed · {ago(b.paidAt)}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Hide booking notifications"
              className="absolute right-1.5 top-1.5 cursor-pointer rounded-full p-1.5 text-white/40 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LiveBookingToast;
