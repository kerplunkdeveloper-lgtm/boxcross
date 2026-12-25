const mongoose = require("mongoose");

// One document ("default") holding everything the "Choose your pass" section and
// the ticket checkout show: pass titles, people, prices and the text around them.
// Edited from Dashboard → New Year Offer → NewYear Rates.
const passSchema = new mongoose.Schema(
  {
    key: { type: String, enum: ["solo", "couple", "group"], required: true },
    cardTitle: { type: String, trim: true, maxlength: 30 }, // "Stag entry" (rate card header)
    label: { type: String, trim: true, maxlength: 20 }, // "Stag" (ticket name in checkout / WhatsApp)
    tag: { type: String, trim: true, maxlength: 30 }, // pill text, e.g. "Single pasanga" (blank = "N people")
    people: { type: Number, min: 1, max: 50 },
    price: { type: Number, min: 1 }, // ₹ for the whole pass
    strikePrice: { type: Number, min: 0 }, // optional "was" price (0 = none)
    showGst: { type: Boolean, default: true },
  },
  { _id: false }
);

const newYearRateSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    heading: { type: String, trim: true, maxlength: 60 },
    perkLine1: { type: String, trim: true, maxlength: 60 },
    perkLine2: { type: String, trim: true, maxlength: 60 },
    pillText: { type: String, trim: true, maxlength: 60 },
    gstLabel: { type: String, trim: true, maxlength: 15 },
    // "Fast filling" badge: total spots (people) for the night and the % at which the badge turns on.
    // capacity 0 = badge and the "only N spots" line off. This is only used for the badge, it does not stop sales.
    capacity: { type: Number, min: 0, default: 150 },
    fastFillingPercent: { type: Number, min: 1, max: 100, default: 50 },
    passes: [passSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("NewYearRate", newYearRateSchema);
