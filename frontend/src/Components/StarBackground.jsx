import React, { useMemo } from "react";

// Same stars every render (seeded), so they never jump around when the page re-renders
const rng = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const SPARKLE = "M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z";

/**
 * Twinkling star field for a dark section: tiny dots, bigger 4-point lime sparkles and a few shooting stars.
 * Put it as the first child of a `relative overflow-hidden` section; content needs `relative` to sit above.
 */
const StarBackground = ({ dots = 70, sparkles = 10, shooting = 2, seed = 7 }) => {
  const { d, s, m } = useMemo(() => {
    const r = rng(seed);
    return {
      d: Array.from({ length: dots }, () => ({
        x: r() * 100,
        y: r() * 100,
        size: 1 + r() * 2.2,
        lime: r() < 0.3,
        dur: 2.2 + r() * 3.5,
        delay: r() * 5,
      })),
      s: Array.from({ length: sparkles }, () => ({
        x: 3 + r() * 94,
        y: 3 + r() * 94,
        size: 10 + r() * 14,
        dur: 3 + r() * 3,
        delay: r() * 5,
      })),
      m: Array.from({ length: shooting }, (_, i) => ({
        x: 55 + r() * 40,
        y: 4 + r() * 30,
        delay: i * 5.5 + r() * 3,
      })),
    };
  }, [dots, sparkles, shooting, seed]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {d.map((o, i) => (
        <span
          key={`d${i}`}
          className="ny-star absolute rounded-full"
          style={{
            left: `${o.x}%`,
            top: `${o.y}%`,
            width: o.size,
            height: o.size,
            background: o.lime ? "#ccf141" : "#ffffff",
            boxShadow: o.lime ? "0 0 6px rgba(204,241,65,0.9)" : "0 0 4px rgba(255,255,255,0.7)",
            animation: `ny-twinkle ${o.dur}s ease-in-out ${o.delay}s infinite`,
          }}
        />
      ))}
      {s.map((o, i) => (
        <svg
          key={`s${i}`}
          viewBox="0 0 24 24"
          className="ny-sparkle absolute"
          style={{
            left: `${o.x}%`,
            top: `${o.y}%`,
            width: o.size,
            height: o.size,
            filter: "drop-shadow(0 0 6px rgba(204,241,65,0.85))",
            animation: `ny-sparkle ${o.dur}s ease-in-out ${o.delay}s infinite`,
          }}
        >
          <path d={SPARKLE} fill="#ccf141" />
        </svg>
      ))}
      {m.map((o, i) => (
        <span
          key={`m${i}`}
          className="ny-shoot absolute h-[2px] w-28 rounded-full opacity-0"
          style={{
            left: `${o.x}%`,
            top: `${o.y}%`,
            background: "linear-gradient(90deg, transparent, rgba(204,241,65,0.2), #fff)",
            animation: `ny-shoot 11s ease-out ${o.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
};

export default StarBackground;
