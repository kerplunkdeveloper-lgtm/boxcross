const mongoose = require("mongoose");

const rowSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, default: "" },
    value: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const programmeSchema = new mongoose.Schema(
  {
    id: { type: String, trim: true, required: true },
    label: { type: String, trim: true, required: true },
    // Optional per-programme price. 0 / empty = use the default price.
    price: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

// One document per offer page ("festival" | "newyear")
const coreDealSchema = new mongoose.Schema(
  {
    offerKey: {
      type: String,
      required: true,
      unique: true,
      enum: ["festival", "newyear"],
      index: true,
    },
    isActive: { type: Boolean, default: true },
    headingLine1: { type: String, trim: true, default: "The CORE Deal." },
    headingLine2: { type: String, trim: true, default: "Nothing to guess." },
    intro: {
      type: String,
      trim: true,
      default: "Everything you are buying, in one place.",
    },
    rows: { type: [rowSchema], default: [] },
    membershipLabel: { type: String, trim: true, default: "CORE Membership" },
    price: { type: Number, default: 14999, min: 0 },
    durationLine1: { type: String, trim: true, default: "12 months + 1 free" },
    durationLine2: { type: String, trim: true, default: "13 months total" },
    totalMonths: { type: Number, default: 13, min: 1 },
    programmes: { type: [programmeSchema], default: [] },

    // Join form section
    joinHeadingLine1: {
      type: String,
      trim: true,
      default: "Your next 13 months",
    },
    joinHeadingLine2: {
      type: String,
      trim: true,
      default: "Start with one decision.",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CoreDeal", coreDealSchema);
