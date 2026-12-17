const mongoose = require("mongoose");

const festivalSaleBannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Banner title is required"],
      trim: true,
    },
    subtitle: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    badgeText: {
      type: String,
      trim: true,
      default: "LIMITED TIME OFFER",
    },
    discountText: {
      type: String,
      trim: true,
      default: "",
    },
    ctaText: {
      type: String,
      trim: true,
      default: "CLAIM OFFER",
    },
    ctaLink: {
      type: String,
      trim: true,
      default: "/#book-your-free-gym-tour",
    },
    mediaUrl: {
      type: String,
      required: [true, "Media URL is required"],
    },
    mediaType: {
      type: String,
      enum: ["image", "video"],
      default: "image",
    },
    publicId: {
      type: String,
      default: "",
    },
    mobileMediaUrl: {
      type: String,
      default: "",
    },
    mobileMediaType: {
      type: String,
      enum: ["image", "video", ""],
      default: "",
    },
    mobilePublicId: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    showTextOverlay: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

festivalSaleBannerSchema.index({ isActive: 1, order: 1, createdAt: -1 });

module.exports = mongoose.model("FestivalSaleBanner", festivalSaleBannerSchema);
