const mongoose = require("mongoose");

const newYearTicketSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "", maxlength: 40 }, // optional, shown in the live-booking pop-up
    // customer agreed that their first name / city may show in the public "just booked" pop-up
    publicNotice: { type: Boolean, default: false },

    ticketType: { type: String, enum: ["solo", "couple", "group"], required: true },
    people: { type: Number, required: true, min: 1 },
    amount: { type: Number, default: 0 }, // ₹ actually charged (0 for enquiries)
    couponCode: { type: String, default: "" }, // coupon used on this booking, if any
    discount: { type: Number, default: 0 }, // ₹ taken off by the coupon

    // pending → success / failed   |   enquiry = "hold my spot" (no payment)
    paymentStatus: {
      type: String,
      enum: ["enquiry", "pending", "success", "failed"],
      default: "pending",
    },
    razorpayOrderId: { type: String, index: true, sparse: true },
    razorpayPaymentId: { type: String },
    paidAt: { type: Date },

    // What the QR code encodes. Only created once payment succeeds.
    // (secret, unguessable: goes in the QR and the ticket link)
    ticketCode: { type: String, unique: true, sparse: true },
    // Human ticket number printed on the ticket, running from BXC-001. Admins can type it to check in.
    ticketNo: { type: String, unique: true, sparse: true },

    // Attendance: one scan admits one person, up to `people`
    checkedInCount: { type: Number, default: 0 },
    checkIns: [{ at: { type: Date, default: Date.now }, by: { type: String } }],

    // WhatsApp ticket delivery
    whatsappStatus: { type: String, enum: ["none", "sending", "sent", "failed"], default: "none" },
    whatsappError: { type: String, default: "" },
    whatsappMessageId: { type: String, default: "" },
    whatsappSentAt: { type: Date },

    consent: { type: Boolean, default: false },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("NewYearTicket", newYearTicketSchema);
