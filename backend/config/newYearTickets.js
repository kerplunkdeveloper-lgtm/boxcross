// Ticket catalogue for the New Year party. Prices are decided HERE on the
// server — the browser only says which ticket.
//
// Every pass is a fixed bundle (price is for the whole pass, not per person).
// The values below are only the DEFAULTS: what admins save in
// Dashboard → New Year Offer → NewYear Rates (NewYearRate model) overrides them.
const NewYearRate = require("../models/NewYearRate");
const NewYearTicket = require("../models/NewYearTicket");

// Added on top of the pass price when the pass shows the "+ GST" label
const GST_PERCENT = 18;

// Base price in ₹ → GST and payable total, exact to the paisa
const withGst = (price, showGst) => {
  const gst = showGst ? Math.round(price * GST_PERCENT) / 100 : 0;
  return { gst, total: Math.round((price + gst) * 100) / 100 };
};

// Coupon codes. Checked on the server only: the codes are never sent to the browser.
// off = flat ₹ taken off the total (after GST), passes = ticket types it works on
const COUPONS = {
  BXCTRIBE: { off: 379.82, passes: ["solo"] }, // Stag: ₹1,178.82 → ₹799
};

const applyCoupon = (code, ticketType, total) => {
  const key = String(code || "").trim().toUpperCase();
  const coupon = Object.hasOwn(COUPONS, key) ? COUPONS[key] : null;
  if (!coupon) return { error: "Invalid coupon code" };
  if (!coupon.passes.includes(ticketType)) return { error: "This coupon doesn't work on this pass" };
  const payable = Math.round((total - coupon.off) * 100) / 100;
  if (payable < 1) return { error: "This coupon can't be used on this price" };
  return { code: key, discount: coupon.off, total: payable };
};

const DEFAULT_DISPLAY = {
  heading: "Choose your pass",
  perkLine1: "Unlimited energy",
  perkLine2: "Complimentary welcome drink",
  pillText: "No alcohol. All the energy.",
  gstLabel: "+ GST",
};

const DEFAULT_PASSES = {
  solo: {
    cardTitle: "Stag entry",
    label: "Stag",
    tag: "",
    people: 1,
    price: Number(process.env.NEWYEAR_SOLO_PRICE) || 999,
    strikePrice: 0,
    showGst: true,
  },
  couple: { cardTitle: "Couple entry", label: "Couple", tag: "", people: 2, price: 1599, strikePrice: 0, showGst: true },
  group: {
    cardTitle: "Group of 5",
    label: "Group",
    tag: "",
    people: 5,
    price: Number(process.env.NEWYEAR_GROUP_PRICE) || 3599,
    strikePrice: 0,
    showGst: true,
  },
};

const DEFAULT_FILL = { capacity: 150, fastFillingPercent: 50 }; // 150 spots (people) for the night

const KEYS = ["solo", "couple", "group"];

// Overlay saved values on the defaults, ignoring blanks so a half-filled save can't empty a card
const pick = (saved, def) => {
  const out = { ...def };
  Object.keys(def).forEach((k) => {
    const v = saved?.[k];
    if (v === undefined || v === null) return;
    if (typeof v === "string" && v.trim() === "" && k !== "tag") return; // tag may be blank on purpose
    out[k] = v;
  });
  return out;
};

async function loadRates() {
  const doc = await NewYearRate.findOne({ key: "default" }).lean();
  const display = pick(doc, DEFAULT_DISPLAY);
  const passes = {};
  KEYS.forEach((k) => {
    const saved = (doc?.passes || []).find((p) => p.key === k);
    passes[k] = pick(saved, DEFAULT_PASSES[k]);
  });
  const fill = pick(doc, DEFAULT_FILL);
  return { display, passes, fill };
}

// People with a PAID ticket (real sales only)
async function countSold() {
  const agg = await NewYearTicket.aggregate([
    { $match: { paymentStatus: "success" } },
    { $group: { _id: null, people: { $sum: "$people" } } },
  ]);
  return agg[0]?.people || 0;
}

// Real "how full are we" numbers for the public "Fast filling" badge
async function getAvailability(fill) {
  const f = fill || (await loadRates()).fill;
  if (!f.capacity) return { enabled: false, capacity: 0 };
  const sold = await countSold();
  const percent = Math.min(100, Math.round((sold / f.capacity) * 100));
  return {
    enabled: true,
    capacity: f.capacity,
    percent,
    left: Math.max(0, f.capacity - sold),
    fastFilling: percent >= f.fastFillingPercent,
  };
}

// Everything the checkout, pricing and the public page need, in one object.
async function getCatalogue() {
  const { display, passes } = await loadRates();
  const tickets = {};
  KEYS.forEach((k) => {
    const p = passes[k];
    tickets[k] = {
      cardTitle: p.cardTitle,
      label: p.label,
      tag: p.tag || "",
      people: p.people,
      price: p.price,
      regularPrice: p.strikePrice > p.price ? p.strikePrice : 0,
      showGst: p.showGst !== false,
      gstPercent: GST_PERCENT,
      ...withGst(p.price, p.showGst !== false), // total = what Razorpay charges
      acceptsCoupon: Object.values(COUPONS).some((x) => x.passes.includes(k)), // show the coupon box
      perPerson: false,
      payable: true,
    };
  });
  return {
    eventName: "Fitness Rave 2027",
    eventDate: "31 Dec 2026",
    MAX_GROUP_PEOPLE: 50, // enquiries (the "Submit" button) can still be for bigger crews
    tickets,
    display,
  };
}

module.exports = { getCatalogue, applyCoupon, loadRates, getAvailability, countSold, DEFAULT_DISPLAY, DEFAULT_PASSES, DEFAULT_FILL, KEYS };
