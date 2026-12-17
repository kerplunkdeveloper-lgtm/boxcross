const mongoose = require("mongoose");

const newYearBannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Banner title is required"],
      trim: true,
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
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

newYearBannerSchema.index({ isActive: 1, order: 1, createdAt: -1 });

module.exports = mongoose.model("NewYearBanner", newYearBannerSchema);
