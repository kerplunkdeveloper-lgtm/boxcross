const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
  getActiveNewYearBanners,
  getAllNewYearBanners,
  createNewYearBanner,
  updateNewYearBanner,
  deleteNewYearBanner,
} = require("../controllers/newYearBannerController");

const uploadFields = upload.fields([
  { name: "media", maxCount: 1 },
  { name: "mobileMedia", maxCount: 1 },
]);

// Public route
router.get("/", getActiveNewYearBanners);

// Admin-only routes
router.get("/admin", protect, authorize("admin"), getAllNewYearBanners);
router.post("/", protect, authorize("admin"), uploadFields, createNewYearBanner);
router.put("/:id", protect, authorize("admin"), uploadFields, updateNewYearBanner);
router.delete("/:id", protect, authorize("admin"), deleteNewYearBanner);

module.exports = router;
