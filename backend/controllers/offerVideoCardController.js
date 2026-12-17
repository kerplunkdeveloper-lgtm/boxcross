const OfferVideoCard = require("../models/OfferVideoCard");
const { uploadToS3, deleteFromS3, isS3Key } = require("../config/s3Upload");

const OFFER_KEYS = ["festival", "newyear"];

const parseBool = (val, fallback) => {
  if (typeof val === "boolean") return val;
  if (typeof val === "string") {
    const s = val.trim().toLowerCase();
    if (s === "true" || s === "1") return true;
    if (s === "false" || s === "0") return false;
  }
  return fallback;
};

const validate = (req, res) => {
  const { offerKey } = req.params;
  if (!OFFER_KEYS.includes(offerKey)) {
    res.status(400).json({ success: false, message: "Invalid offer key" });
    return null;
  }
  if (req.params.slot !== undefined) {
    const slot = Number(req.params.slot);
    if (!Number.isInteger(slot) || slot < 1 || slot > 5) {
      res.status(400).json({ success: false, message: "Slot must be between 1 and 5" });
      return null;
    }
    return { offerKey, slot };
  }
  return { offerKey };
};

// @route GET /api/offer-videos/:offerKey   (Public, active cards only)
const getVideoCards = async (req, res) => {
  try {
    const v = validate(req, res);
    if (!v) return;
    const cards = await OfferVideoCard.find({ offerKey: v.offerKey, isActive: true }).sort({ slot: 1 });
    res.status(200).json({ success: true, data: cards });
  } catch (error) {
    console.error("Get Video Cards Error:", error.message);
    res.status(500).json({ success: false, message: "Server error. Could not fetch video cards." });
  }
};

// @route GET /api/offer-videos/:offerKey/admin   (Admin, includes inactive)
const getVideoCardsAdmin = async (req, res) => {
  try {
    const v = validate(req, res);
    if (!v) return;
    const cards = await OfferVideoCard.find({ offerKey: v.offerKey }).sort({ slot: 1 });
    res.status(200).json({ success: true, data: cards });
  } catch (error) {
    console.error("Get Video Cards Admin Error:", error.message);
    res.status(500).json({ success: false, message: "Server error. Could not fetch video cards." });
  }
};

// @route PUT /api/offer-videos/:offerKey/:slot   (Admin) create or update one slot
const saveVideoCard = async (req, res) => {
  try {
    const v = validate(req, res);
    if (!v) return;
    const { offerKey, slot } = v;
    const { title, caption, isActive } = req.body;
    const file = req.file;

    let card = await OfferVideoCard.findOne({ offerKey, slot });

    if (!card && !file) {
      return res.status(400).json({ success: false, message: "Please upload a video or image for this card" });
    }

    if (file) {
      const result = await uploadToS3(
        file.buffer,
        file.mimetype,
        `boxcross_offer_videos/${offerKey}`,
        file.originalname
      );
      const mediaType = file.mimetype.startsWith("video/") ? "video" : "image";
      const oldKey = card?.publicId;

      if (!card) card = new OfferVideoCard({ offerKey, slot });
      card.mediaUrl = result.url;
      card.mediaType = mediaType;
      card.publicId = result.key;

      if (oldKey && isS3Key(oldKey)) await deleteFromS3(oldKey);
    }

    if (title !== undefined) card.title = String(title).trim();
    if (caption !== undefined) card.caption = String(caption).trim();
    if (isActive !== undefined) card.isActive = parseBool(isActive, card.isActive);

    await card.save();
    res.status(200).json({ success: true, message: "Card saved", data: card });
  } catch (error) {
    console.error("Save Video Card Error:", error.message);
    res.status(500).json({ success: false, message: "Server error. Could not save video card." });
  }
};

// @route DELETE /api/offer-videos/:offerKey/:slot   (Admin)
const deleteVideoCard = async (req, res) => {
  try {
    const v = validate(req, res);
    if (!v) return;
    const card = await OfferVideoCard.findOne({ offerKey: v.offerKey, slot: v.slot });
    if (!card) {
      return res.status(404).json({ success: false, message: "Card not found" });
    }
    if (card.publicId && isS3Key(card.publicId)) await deleteFromS3(card.publicId);
    await card.deleteOne();
    res.status(200).json({ success: true, message: "Card deleted" });
  } catch (error) {
    console.error("Delete Video Card Error:", error.message);
    res.status(500).json({ success: false, message: "Server error. Could not delete video card." });
  }
};

module.exports = { getVideoCards, getVideoCardsAdmin, saveVideoCard, deleteVideoCard };
