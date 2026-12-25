import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Heart, User, Users, X } from "lucide-react";
import { getRecentNewYearBookings } from "../api/api";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

const FIRST_DELAY = 5000; // first pop-up 5s after the intro is over
const SHOW_MS = 4500; // each one stays ~4.5s
const GAP_MS = 5000; // next one 5s later
const LOOP_PAUSE = 25000; // after every booking was shown once, rest a while (don't repeat the same ones nonstop)
const REFRESH_MS = 3 * 60 * 1000;

const PASS_ICON = { solo: User, couple: Heart, group: Users };

const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

const ago = (iso) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 2) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ${h === 1 ? "hour" : "hours"} ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "Yesterday" : `${d} days ago`;
};

/**
 * "Vasanth from Bangalore · booked Couple entry · ₹1,599" pop-up.
 * Shows REAL paid bookings only (from the backend). It never invents buyers: with no recent
 * bookings it stays hidden. `paused` hides it (e.g. while the visitor is at checkout).
 */
const LiveBookingToast = ({ enabled = true, paused = false }) => {
  const reduce = useReducedMotion();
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

  // show one, hide it, wait, show the next; rest after a full round
  const count = items.length;
  useEffect(() => {
    if (!enabled || dismissed || paused || !count) {
      setShown(null);
      return undefined;
    }
    let i = 0;
    let t1;
    let t2;
    const cycle = () => {
      setShown(i);
      t1 = setTimeout(() => {
        setShown(null);
        i += 1;
        const roundDone = i >= count;
        if (roundDone) i = 0;
        t2 = setTimeout(cycle, roundDone ? LOOP_PAUSE : GAP_MS);
      }, SHOW_MS);
    };
    t2 = setTimeout(cycle, FIRST_DELAY);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [count, enabled, paused, dismissed]);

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
  const PassIcon = PASS_ICON[b?.type] || User;

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-[5.5rem] z-[9960] sm:inset-x-auto sm:bottom-24 sm:left-5 sm:w-[22rem]">
      <AnimatePresence>
        {b && (
          <motion.div
            key={`${shown}-${b.paidAt}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 340, damping: 26 }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto relative mx-auto max-w-sm overflow-hidden rounded-2xl p-[1.5px] shadow-[0_14px_44px_rgba(0,0,0,0.75),0_0_28px_rgba(204,241,65,0.22)] sm:mx-0"
          >
            {/* slow neon border */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[-150%] animate-[spin_4s_linear_infinite] motion-reduce:animate-none"
              style={{
                background:
                  "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #ccf141 310deg, #ffffff 345deg, #ccf141 360deg)",
              }}
            />
            <div className="relative flex items-center gap-3 rounded-[15px] bg-[#0a0a0a]/95 py-3 pl-3 pr-9 backdrop-blur">
              {/* avatar with the pass icon badge */}
              <span className="relative shrink-0">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-linear-to-br from-[#ccf141] to-[#8fd600] text-xl font-black text-black sm:h-12 sm:w-12"
                  style={headingFont}
                >
                  {b.firstName.charAt(0)}
                </span>
                <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#0a0a0a] bg-white text-black">
                  <PassIcon className="h-2.5 w-2.5" strokeWidth={3} />
                </span>
              </span>

              <div className="min-w-0 flex-1 text-left">
                <p className="truncate text-[13px] leading-tight text-white sm:text-sm">
                  <span className="font-black text-[#ccf141]">{b.firstName}</span>
                  {b.city ? <span className="text-white/70"> from {b.city}</span> : null}
                </p>
                <p className="mt-0.5 text-[13px] leading-tight text-white/85 sm:text-sm">
                  booked <span className="font-bold text-white">{b.pass}</span>
                  <span className="ml-1.5 rounded-full bg-[#ccf141]/15 px-2 py-0.5 text-[11px] font-black text-[#ccf141]">{inr(b.amount)}</span>
                </p>
                <p className="mt-1 flex items-center gap-1 text-[10px] text-white/45 sm:text-[11px]">
                  <BadgeCheck className="h-3 w-3 text-[#ccf141]" aria-hidden="true" />
                  Payment confirmed · {ago(b.paidAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={close}
                aria-label="Hide booking notifications"
                className="absolute right-1.5 top-1.5 cursor-pointer rounded-full p-1.5 text-white/35 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>

              {/* time-left line */}
              {!reduce && (
                <motion.span
                  aria-hidden="true"
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: SHOW_MS / 1000, ease: "linear" }}
                  className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[#ccf141]/70"
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LiveBookingToast;
