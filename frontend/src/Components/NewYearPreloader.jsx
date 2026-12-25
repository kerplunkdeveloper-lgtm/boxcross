import React, { useEffect, useState } from "react";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };
const FADE_MS = 500;

/**
 * Full-screen loader for /newyear-offer. Stays up until `ready` turns true
 * (banner image loaded), fades out, then unmounts. Locks page scroll meanwhile.
 */
const NewYearPreloader = ({ ready }) => {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (gone) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [gone]);

  useEffect(() => {
    if (!ready) return undefined;
    const t = setTimeout(() => setGone(true), FADE_MS);
    return () => clearTimeout(t);
  }, [ready]);

  if (gone) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className={`fixed inset-0 z-[9990] flex flex-col items-center justify-center bg-black transition-opacity ease-out ${
        ready ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ccf141]/10 blur-[90px]" />

      <div className="relative flex h-24 w-24 items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-[#ccf141]/15 border-t-[#ccf141] motion-reduce:animate-none" />
        <span className="absolute inset-3 animate-[spin_1.6s_linear_infinite_reverse] rounded-full border border-white/10 border-b-white/60 motion-reduce:animate-none" />
        <span className="text-2xl font-black tracking-tight text-[#ccf141]" style={headingFont}>
          BC
        </span>
      </div>

      <p className="relative mt-7 text-sm font-black uppercase tracking-[0.3em] text-white" style={headingFont}>
        Box &amp; Cross
      </p>
      <p className="relative mt-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#ccf141]/80">
        Fitness Rave 2027 · Loading
      </p>
    </div>
  );
};

export default NewYearPreloader;
