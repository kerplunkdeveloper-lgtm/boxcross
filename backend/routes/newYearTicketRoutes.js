const express = require("express");
const router = express.Router();
const c = require("../controllers/newYearTicketController");
const { protect, authorize } = require("../middleware/authMiddleware");

// Public
router.get("/config", c.getConfig);
router.get("/recent", c.getRecent);
router.post("/coupon", c.checkCoupon);
router.post("/order", c.createOrder);
router.post("/verify", c.verifyPayment);
router.post("/failed", c.markFailed);
router.post("/enquiry", c.createEnquiry);
router.get("/ticket/:code", c.getTicketByCode);
router.post("/webhook", c.razorpayWebhook); // signature-verified inside

// Admin
router.get("/", protect, authorize("admin"), c.listTickets);
router.get("/rates", protect, authorize("admin"), c.getRates);
router.put("/rates", protect, authorize("admin"), c.updateRates); // must stay above PUT /:id
router.post("/checkin", protect, authorize("admin"), c.checkIn);
router.post("/:id/resend", protect, authorize("admin"), c.resendTicket);
router.put("/:id", protect, authorize("admin"), c.updateTicket);
router.delete("/:id", protect, authorize("admin"), c.deleteTicket);

module.exports = router;
