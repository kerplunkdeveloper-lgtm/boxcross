const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
  getVideoCards,
  getVideoCardsAdmin,
  saveVideoCard,
  deleteVideoCard,
} = require("../controllers/offerVideoCardController");

router.get("/:offerKey/admin", protect, authorize("admin"), getVideoCardsAdmin);
router.put("/:offerKey/:slot", protect, authorize("admin"), upload.single("media"), saveVideoCard);
router.delete("/:offerKey/:slot", protect, authorize("admin"), deleteVideoCard);

// Public
router.get("/:offerKey", getVideoCards);

module.exports = router;
