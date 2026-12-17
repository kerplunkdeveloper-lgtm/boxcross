const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
  getActiveFestivalBanners,
  getAllFestivalBanners,
  createFestivalBanner,
  updateFestivalBanner,
  deleteFestivalBanner,
} = require("../controllers/festivalSaleBannerController");

// Public route
router.get("/", getActiveFestivalBanners);

const uploadFields = upload.fields([
  { name: "media", maxCount: 1 },
  { name: "mobileMedia", maxCount: 1 },
]);

// Admin-only routes
router.get("/admin", protect, authorize("admin"), getAllFestivalBanners);
router.post("/", protect, authorize("admin"), uploadFields, createFestivalBanner);
router.put("/:id", protect, authorize("admin"), uploadFields, updateFestivalBanner);
router.delete("/:id", protect, authorize("admin"), deleteFestivalBanner);

module.exports = router;
