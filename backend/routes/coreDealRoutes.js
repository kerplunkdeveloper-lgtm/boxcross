const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const {
  getCoreDeal,
  getCoreDealAdmin,
  saveCoreDeal,
} = require("../controllers/coreDealController");

// Admin routes (declared before the generic public route)
router.get("/:offerKey/admin", protect, authorize("admin"), getCoreDealAdmin);
router.put("/:offerKey", protect, authorize("admin"), saveCoreDeal);

// Public route
router.get("/:offerKey", getCoreDeal);

module.exports = router;
