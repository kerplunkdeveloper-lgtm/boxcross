import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, UtensilsCrossed, IceCreamCone, GlassWater } from "lucide-react";

import chickenBitesImg from "../assets/newyear/menu/grilled-chicken-bites.png";
import paneerTikkaImg from "../assets/newyear/menu/paneer-tikka-bites.png";
import dipsImg from "../assets/newyear/menu/dips-and-sauces.png";
import penneImg from "../assets/newyear/menu/penne-pasta.png";
import garlicBreadImg from "../assets/newyear/menu/garlic-bread.png";
import chickenSlidersImg from "../assets/newyear/menu/mini-chicken-sliders.png";
import vegSlidersImg from "../assets/newyear/menu/mini-veg-sliders.png";
import saladImg from "../assets/newyear/menu/fresh-salad.png";
import tiramisuImg from "../assets/newyear/menu/tiramisu-cups.png";
import brownieImg from "../assets/newyear/menu/brownie-bites.png";
import watermelonImg from "../assets/newyear/menu/watermelon-lime-cooler.png";
import citrusFizzImg from "../assets/newyear/menu/ginger-citrus-fizz.png";
import gingerAleImg from "../assets/newyear/menu/ginger-ale.png";
import redBullImg from "../assets/newyear/menu/red-bull.png";
import waterImg from "../assets/newyear/menu/drinking-water.png";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

// diet: "veg" | "nonveg" | undefined (not marked)
const MENU = [
  {
    id: "starters",
    label: "Starters",
    icon: Flame,
    items: [
      { name: "Grilled chicken bites", diet: "nonveg", image: chickenBitesImg },
      { name: "Paneer tikka bites", diet: "veg", image: paneerTikkaImg },
      { name: "Dips & sauces", image: dipsImg },
    ],
  },
  {
    id: "mains",
    label: "Mains",
    icon: UtensilsCrossed,
    items: [
      { name: "Penne pasta", note: "Red or white sauce", image: penneImg },
      { name: "Garlic bread", image: garlicBreadImg },
      { name: "Mini chicken sliders / pies", diet: "nonveg", image: chickenSlidersImg },
      { name: "Mini veg sliders / pies", diet: "veg", image: vegSlidersImg },
      { name: "Fresh salad", diet: "veg", image: saladImg },
    ],
  },
  {
    id: "desserts",
    label: "Desserts",
    icon: IceCreamCone,
    items: [
      { name: "Tiramisu cups", note: "Alcohol-free", image: tiramisuImg },
      { name: "Chocolate brownie bites", image: brownieImg },
    ],
  },
  {
    id: "fuel",
    label: "BXC Fuel Bar",
    icon: GlassWater,
    items: [
      { name: "Watermelon lime cooler", image: watermelonImg },
      { name: "Ginger citrus fizz", image: citrusFizzImg },
      { name: "Ginger ale", image: gingerAleImg },
      { name: "Red Bull", note: "Optional", image: redBullImg },
      { name: "Drinking water", note: "All night", image: waterImg },
    ],
  },
];

const DietMark = ({ diet }) => {
  if (!diet) return null;
  const color = diet === "veg" ? "border-green-500" : "border-red-500";
  const dot = diet === "veg" ? "bg-green-500" : "bg-red-500";
  return (
    <span
      title={diet === "veg" ? "Vegetarian" : "Non-vegetarian"}
      aria-label={diet === "veg" ? "Vegetarian" : "Non-vegetarian"}
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-2 ${color}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
    </span>
  );
};

const RaveMenu = () => {
  const [active, setActive] = useState(MENU[0].id);
  const current = MENU.find((m) => m.id === active);
  const Icon = current.icon;

  return (
    <section className="relative w-full overflow-hidden bg-black text-white border-t border-white/10 py-14 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#ccf141]/[0.07] blur-[120px]" />
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#ccf141]/[0.05] blur-[110px]" />

      <div className="relative mx-auto w-full max-w-[1240px] px-5 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <h2
            className="uppercase font-black leading-[0.95] tracking-tight text-5xl sm:text-6xl text-[#ccf141]"
            style={headingFont}
          >
            The Rave Menu.
          </h2>
          <p className="text-sm sm:text-base text-white/70">
            Included with every ticket · Counters open 9:00 PM
          </p>
        </motion.div>

        {/* Category tabs */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className="-mx-5 mt-8 flex gap-2.5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0"
        >
          {MENU.map((m) => {
            const on = m.id === active;
            const TabIcon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActive(m.id)}
                className={`relative shrink-0 flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-black uppercase tracking-wider transition cursor-pointer active:scale-95 ${
                  on
                    ? "border-[#ccf141] bg-[#ccf141] text-black shadow-[0_0_24px_rgba(204,241,65,0.35)]"
                    : "border-white/15 bg-white/[0.03] text-white/80 hover:border-[#ccf141]/60 hover:text-[#ccf141]"
                }`}
                style={headingFont}
              >
                <TabIcon className="h-4 w-4" />
                {m.label}
                <span
                  className={`rounded-full px-1.5 text-[11px] leading-5 ${
                    on ? "bg-black/15" : "bg-white/10"
                  }`}
                >
                  {m.items.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Menu card */}
        <div className="mt-6 min-h-[320px] rounded-3xl border border-white/10 bg-gradient-to-b from-[#ccf141]/[0.06] to-white/[0.02] p-4 sm:p-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              role="tabpanel"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <div className="mb-4 flex items-center gap-3 px-1">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ccf141] text-black">
                  <Icon className="h-5 w-5" />
                </span>
                <h3
                  className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#ccf141]"
                  style={headingFont}
                >
                  {current.label}
                </h3>
              </div>

              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {current.items.map((it, i) => (
                  <motion.li
                    key={it.name}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06, duration: 0.35 }}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-black/60 transition duration-300 hover:-translate-y-1 hover:border-[#ccf141]/50 hover:shadow-[0_14px_34px_-14px_rgba(204,241,65,0.4)]"
                  >
                    {/* Photo — set `image` on the item; falls back to a styled tile */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#1a1f0a] to-[#0a0a0a]">
                      {it.image ? (
                        <img
                          src={it.image}
                          alt={it.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Icon className="h-14 w-14 text-[#ccf141]/25 transition-transform duration-500 group-hover:scale-110" />
                        </div>
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      <span
                        className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-black text-[#ccf141] backdrop-blur"
                        style={headingFont}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {it.diet && (
                        <span className="absolute right-3 top-3 rounded bg-black/70 p-1 backdrop-blur">
                          <DietMark diet={it.diet} />
                        </span>
                      )}
                    </div>
                    <div className="p-4 sm:p-5">
                      <p className="text-base sm:text-lg font-bold leading-snug text-white">{it.name}</p>
                      {it.note && (
                        <span className="mt-2 inline-block rounded-full bg-[#ccf141]/10 px-2.5 py-0.5 text-xs font-semibold text-[#ccf141]">
                          {it.note}
                        </span>
                      )}
                    </div>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Legend + note */}
        <div className="mt-5 flex flex-col gap-2 text-xs sm:text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>Final menu and portions subject to catering confirmation.</p>
          <p className="flex items-center gap-4">
            <span className="flex items-center gap-1.5"><DietMark diet="veg" /> Veg</span>
            <span className="flex items-center gap-1.5"><DietMark diet="nonveg" /> Non-veg</span>
          </p>
        </div>
      </div>
    </section>
  );
};

export default RaveMenu;
