const CoreDeal = require("../models/CoreDeal");

const OFFER_KEYS = ["festival", "newyear"];

const num = (v, fallback) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

const str = (v) => (v === undefined || v === null ? undefined : String(v).trim());

const cleanRows = (rows) =>
  (Array.isArray(rows) ? rows : [])
    .map((r) => ({ label: str(r?.label) || "", value: str(r?.value) || "" }))
    .filter((r) => r.label || r.value);

const cleanProgrammes = (list) =>
  (Array.isArray(list) ? list : [])
    .map((p) => ({
      id: str(p?.id) || "",
      label: str(p?.label) || "",
      price: num(p?.price, 0),
    }))
    .filter((p) => p.id && p.label);

// @desc    Get the CORE deal content for an offer page (Public)
// @route   GET /api/core-deals/:offerKey
// @access  Public
// Returns { data: null } when nothing is saved yet; the page falls back to defaults.
const getCoreDeal = async (req, res) => {
  try {
    const { offerKey } = req.params;
    if (!OFFER_KEYS.includes(offerKey)) {
      return res.status(400).json({ success: false, message: "Invalid offer key" });
    }
    const deal = await CoreDeal.findOne({ offerKey, isActive: true });
    res.status(200).json({ success: true, data: deal });
  } catch (error) {
    console.error("Get Core Deal Error:", error.message);
    res.status(500).json({ success: false, message: "Server error. Could not fetch deal." });
  }
};

// @desc    Get the CORE deal content for the dashboard (Admin, includes inactive)
// @route   GET /api/core-deals/:offerKey/admin
// @access  Private/Admin
const getCoreDealAdmin = async (req, res) => {
  try {
    const { offerKey } = req.params;
    if (!OFFER_KEYS.includes(offerKey)) {
      return res.status(400).json({ success: false, message: "Invalid offer key" });
    }
    const deal = await CoreDeal.findOne({ offerKey });
    res.status(200).json({ success: true, data: deal });
  } catch (error) {
    console.error("Get Core Deal Admin Error:", error.message);
    res.status(500).json({ success: false, message: "Server error. Could not fetch deal." });
  }
};

// @desc    Create or update the CORE deal content
// @route   PUT /api/core-deals/:offerKey
// @access  Private/Admin
const saveCoreDeal = async (req, res) => {
  try {
    const { offerKey } = req.params;
    if (!OFFER_KEYS.includes(offerKey)) {
      return res.status(400).json({ success: false, message: "Invalid offer key" });
    }

    const b = req.body || {};
    const update = {};

    [
      "headingLine1",
      "headingLine2",
      "intro",
      "membershipLabel",
      "durationLine1",
      "durationLine2",
      "joinHeadingLine1",
      "joinHeadingLine2",
    ].forEach((k) => {
      if (b[k] !== undefined) update[k] = str(b[k]);
    });

    if (b.price !== undefined) {
      if (!Number.isFinite(Number(b.price)) || Number(b.price) < 0) {
        return res.status(400).json({ success: false, message: "Price must be a valid number" });
      }
      update.price = Number(b.price);
    }
    if (b.totalMonths !== undefined) {
      const m = Number(b.totalMonths);
      if (!Number.isFinite(m) || m < 1) {
        return res.status(400).json({ success: false, message: "Total months must be at least 1" });
      }
      update.totalMonths = Math.round(m);
    }
    if (b.isActive !== undefined) {
      update.isActive = b.isActive === true || b.isActive === "true";
    }
    if (b.rows !== undefined) update.rows = cleanRows(b.rows);
    if (b.programmes !== undefined) {
      update.programmes = cleanProgrammes(b.programmes);
      if (!update.programmes.length) {
        return res
          .status(400)
          .json({ success: false, message: "Add at least one programme" });
      }
    }

    const deal = await CoreDeal.findOneAndUpdate(
      { offerKey },
      { $set: update, $setOnInsert: { offerKey } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      message: "CORE deal saved successfully",
      data: deal,
    });
  } catch (error) {
    console.error("Save Core Deal Error:", error.message);
    res.status(500).json({ success: false, message: "Server error. Could not save deal." });
  }
};

module.exports = { getCoreDeal, getCoreDealAdmin, saveCoreDeal };
