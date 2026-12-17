const mongoose = require("mongoose");

// Up to 5 media cards (slots 1-5) per offer page ("festival" | "newyear")
const offerVideoCardSchema = new mongoose.Schema(
  {
    offerKey: {
      type: String,
      required: true,
      enum: ["festival", "newyear"],
      index: true,
    },
    slot: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, default: "" },
    caption: { type: String, trim: true, default: "" },
    mediaUrl: { type: String, required: true },
    mediaType: { type: String, enum: ["video", "image"], default: "video" },
    publicId: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

offerVideoCardSchema.index({ offerKey: 1, slot: 1 }, { unique: true });

module.exports = mongoose.model("OfferVideoCard", offerVideoCardSchema);
