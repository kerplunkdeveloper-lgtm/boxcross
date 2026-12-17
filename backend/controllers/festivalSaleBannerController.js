const FestivalSaleBanner = require("../models/FestivalSaleBanner");
const { uploadToS3, deleteFromS3, isS3Key } = require("../config/s3Upload");

const parseBool = (val, fallback = true) => {
  if (typeof val === "boolean") return val;
  if (typeof val === "string") {
    const s = val.trim().toLowerCase();
    if (s === "true" || s === "1" || s === "yes") return true;
    if (s === "false" || s === "0" || s === "no") return false;
  }
  return fallback;
};

// @desc    Get active festival sale banners (Public)
// @route   GET /api/festival-banners
// @access  Public
const getActiveFestivalBanners = async (req, res) => {
  try {
    const banners = await FestivalSaleBanner.find({ isActive: true }).sort({
      order: 1,
      createdAt: -1,
    });
    res.status(200).json({
      success: true,
      count: banners.length,
      data: banners,
    });
  } catch (error) {
    console.error("Get Active Festival Banners Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error. Could not fetch festival banners.",
    });
  }
};

// @desc    Get all festival sale banners (Admin)
// @route   GET /api/festival-banners/admin
// @access  Private/Admin
const getAllFestivalBanners = async (req, res) => {
  try {
    const banners = await FestivalSaleBanner.find().sort({
      order: 1,
      createdAt: -1,
    });
    res.status(200).json({
      success: true,
      count: banners.length,
      data: banners,
    });
  } catch (error) {
    console.error("Get All Festival Banners Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error. Could not fetch festival banners.",
    });
  }
};

// @desc    Create a new festival sale banner
// @route   POST /api/festival-banners
// @access  Private/Admin
const createFestivalBanner = async (req, res) => {
  try {
    const {
      title,
      subtitle,
      description,
      badgeText,
      discountText,
      ctaText,
      ctaLink,
      isActive,
      showTextOverlay,
      order,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title is required",
      });
    }

    const desktopFile = req.files?.media?.[0] || req.file;
    const mobileFile = req.files?.mobileMedia?.[0];

    if (!desktopFile) {
      return res.status(400).json({
        success: false,
        message: "Please upload a desktop image or video file",
      });
    }

    const result = await uploadToS3(
      desktopFile.buffer,
      desktopFile.mimetype,
      "boxcross_festival_banners",
      desktopFile.originalname
    );
    const mediaType = desktopFile.mimetype.startsWith("video/") ? "video" : "image";

    let mobileMediaUrl = "";
    let mobileMediaType = "";
    let mobilePublicId = "";

    if (mobileFile) {
      const mobileResult = await uploadToS3(
        mobileFile.buffer,
        mobileFile.mimetype,
        "boxcross_festival_banners/mobile",
        mobileFile.originalname
      );
      mobileMediaUrl = mobileResult.url;
      mobileMediaType = mobileFile.mimetype.startsWith("video/") ? "video" : "image";
      mobilePublicId = mobileResult.key;
    }

    const banner = await FestivalSaleBanner.create({
      title: title.trim(),
      subtitle: subtitle ? subtitle.trim() : "",
      description: description ? description.trim() : "",
      badgeText: badgeText !== undefined ? String(badgeText).trim() : "LIMITED TIME OFFER",
      discountText: discountText ? discountText.trim() : "",
      ctaText: ctaText !== undefined ? String(ctaText).trim() : "CLAIM OFFER",
      ctaLink: ctaLink ? ctaLink.trim() : "/#book-your-free-gym-tour",
      mediaUrl: result.url,
      mediaType,
      publicId: result.key,
      mobileMediaUrl,
      mobileMediaType,
      mobilePublicId,
      isActive: parseBool(isActive, true),
      showTextOverlay: parseBool(showTextOverlay, true),
      order: Number.isFinite(Number(order)) ? Number(order) : 0,
    });

    res.status(201).json({
      success: true,
      message: "Festival sale banner created successfully",
      data: banner,
    });
  } catch (error) {
    console.error("Create Festival Banner Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error. Could not create festival banner.",
    });
  }
};

// @desc    Update a festival sale banner
// @route   PUT /api/festival-banners/:id
// @access  Private/Admin
const updateFestivalBanner = async (req, res) => {
  try {
    const banner = await FestivalSaleBanner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Festival banner not found",
      });
    }

    const {
      title,
      subtitle,
      description,
      badgeText,
      discountText,
      ctaText,
      ctaLink,
      isActive,
      showTextOverlay,
      order,
      removeMobileMedia,
    } = req.body;

    if (title !== undefined) banner.title = String(title).trim();
    if (subtitle !== undefined) banner.subtitle = String(subtitle).trim();
    if (description !== undefined) banner.description = String(description).trim();
    if (badgeText !== undefined) banner.badgeText = String(badgeText).trim();
    if (discountText !== undefined) banner.discountText = String(discountText).trim();
    if (ctaText !== undefined) banner.ctaText = String(ctaText).trim();
    if (ctaLink !== undefined) banner.ctaLink = String(ctaLink).trim();
    if (isActive !== undefined) banner.isActive = parseBool(isActive, banner.isActive);
    if (showTextOverlay !== undefined) {
      banner.showTextOverlay = parseBool(showTextOverlay, banner.showTextOverlay);
    }
    if (order !== undefined && !Number.isNaN(Number(order))) {
      banner.order = Number(order);
    }

    const desktopFile = req.files?.media?.[0] || req.file;
    const mobileFile = req.files?.mobileMedia?.[0];

    if (desktopFile) {
      const oldKey = banner.publicId;
      const result = await uploadToS3(
        desktopFile.buffer,
        desktopFile.mimetype,
        "boxcross_festival_banners",
        desktopFile.originalname
      );
      banner.mediaUrl = result.url;
      banner.mediaType = desktopFile.mimetype.startsWith("video/") ? "video" : "image";
      banner.publicId = result.key;

      if (oldKey && isS3Key(oldKey)) {
        await deleteFromS3(oldKey);
      }
    }

    if (mobileFile) {
      const oldMobileKey = banner.mobilePublicId;
      const mobileResult = await uploadToS3(
        mobileFile.buffer,
        mobileFile.mimetype,
        "boxcross_festival_banners/mobile",
        mobileFile.originalname
      );
      banner.mobileMediaUrl = mobileResult.url;
      banner.mobileMediaType = mobileFile.mimetype.startsWith("video/") ? "video" : "image";
      banner.mobilePublicId = mobileResult.key;

      if (oldMobileKey && isS3Key(oldMobileKey)) {
        await deleteFromS3(oldMobileKey);
      }
    } else if (parseBool(removeMobileMedia, false)) {
      if (banner.mobilePublicId && isS3Key(banner.mobilePublicId)) {
        await deleteFromS3(banner.mobilePublicId);
      }
      banner.mobileMediaUrl = "";
      banner.mobileMediaType = "";
      banner.mobilePublicId = "";
    }

    await banner.save();

    res.status(200).json({
      success: true,
      message: "Festival sale banner updated successfully",
      data: banner,
    });
  } catch (error) {
    console.error("Update Festival Banner Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error. Could not update festival banner.",
    });
  }
};

// @desc    Delete a festival sale banner
// @route   DELETE /api/festival-banners/:id
// @access  Private/Admin
const deleteFestivalBanner = async (req, res) => {
  try {
    const banner = await FestivalSaleBanner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Festival banner not found",
      });
    }

    if (banner.publicId && isS3Key(banner.publicId)) {
      await deleteFromS3(banner.publicId);
    }
    if (banner.mobilePublicId && isS3Key(banner.mobilePublicId)) {
      await deleteFromS3(banner.mobilePublicId);
    }

    await banner.deleteOne();

    res.status(200).json({
      success: true,
      message: "Festival sale banner deleted successfully",
    });
  } catch (error) {
    console.error("Delete Festival Banner Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error. Could not delete festival banner.",
    });
  }
};

module.exports = {
  getActiveFestivalBanners,
  getAllFestivalBanners,
  createFestivalBanner,
  updateFestivalBanner,
  deleteFestivalBanner,
};
