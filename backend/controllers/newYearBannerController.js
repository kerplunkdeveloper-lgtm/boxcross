const NewYearBanner = require("../models/NewYearBanner");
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

// @desc    Get active New Year offer banners (Public)
// @route   GET /api/newyear-banners
// @access  Public
const getActiveNewYearBanners = async (req, res) => {
  try {
    const banners = await NewYearBanner.find({ isActive: true }).sort({
      order: 1,
      createdAt: -1,
    });
    res.status(200).json({
      success: true,
      count: banners.length,
      data: banners,
    });
  } catch (error) {
    console.error("Get Active New Year Banners Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error. Could not fetch New Year banners.",
    });
  }
};

// @desc    Get all New Year offer banners (Admin)
// @route   GET /api/newyear-banners/admin
// @access  Private/Admin
const getAllNewYearBanners = async (req, res) => {
  try {
    const banners = await NewYearBanner.find().sort({
      order: 1,
      createdAt: -1,
    });
    res.status(200).json({
      success: true,
      count: banners.length,
      data: banners,
    });
  } catch (error) {
    console.error("Get All New Year Banners Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error. Could not fetch New Year banners.",
    });
  }
};

// @desc    Create a new New Year offer banner
// @route   POST /api/newyear-banners
// @access  Private/Admin
const createNewYearBanner = async (req, res) => {
  try {
    const { title, isActive, order } = req.body;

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
      "boxcross_newyear_banners",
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
        "boxcross_newyear_banners/mobile",
        mobileFile.originalname
      );
      mobileMediaUrl = mobileResult.url;
      mobileMediaType = mobileFile.mimetype.startsWith("video/") ? "video" : "image";
      mobilePublicId = mobileResult.key;
    }

    const banner = await NewYearBanner.create({
      title: title.trim(),
      mediaUrl: result.url,
      mediaType,
      publicId: result.key,
      mobileMediaUrl,
      mobileMediaType,
      mobilePublicId,
      isActive: parseBool(isActive, true),
      order: Number.isFinite(Number(order)) ? Number(order) : 0,
    });

    res.status(201).json({
      success: true,
      message: "New Year banner created successfully",
      data: banner,
    });
  } catch (error) {
    console.error("Create New Year Banner Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error. Could not create New Year banner.",
    });
  }
};

// @desc    Update a New Year offer banner
// @route   PUT /api/newyear-banners/:id
// @access  Private/Admin
const updateNewYearBanner = async (req, res) => {
  try {
    const banner = await NewYearBanner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "New Year banner not found",
      });
    }

    const { title, isActive, order, removeMobileMedia } = req.body;

    if (title !== undefined) banner.title = String(title).trim();
    if (isActive !== undefined) banner.isActive = parseBool(isActive, banner.isActive);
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
        "boxcross_newyear_banners",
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
        "boxcross_newyear_banners/mobile",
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
      message: "New Year banner updated successfully",
      data: banner,
    });
  } catch (error) {
    console.error("Update New Year Banner Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error. Could not update New Year banner.",
    });
  }
};

// @desc    Delete a New Year offer banner
// @route   DELETE /api/newyear-banners/:id
// @access  Private/Admin
const deleteNewYearBanner = async (req, res) => {
  try {
    const banner = await NewYearBanner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "New Year banner not found",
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
      message: "New Year banner deleted successfully",
    });
  } catch (error) {
    console.error("Delete New Year Banner Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error. Could not delete New Year banner.",
    });
  }
};

module.exports = {
  getActiveNewYearBanners,
  getAllNewYearBanners,
  createNewYearBanner,
  updateNewYearBanner,
  deleteNewYearBanner,
};
