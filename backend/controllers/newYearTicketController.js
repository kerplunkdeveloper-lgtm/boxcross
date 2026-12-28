const crypto = require("crypto");
const Razorpay = require("razorpay");
const NewYearTicket = require("../models/NewYearTicket");
const cfg = require("../config/newYearTickets");
const NewYearRate = require("../models/NewYearRate");
const Counter = require("../models/Counter");

const MAX_ENQUIRY_PEOPLE = 50;
const { sendNewYearTicket } = require("../services/whatsapp");

// Express 4 doesn't catch rejected promises — keep one bad request from crashing the server
const safe = (fn) => (req, res) =>
  Promise.resolve(fn(req, res)).catch((err) => {
    console.error("NewYear ticket error:", err.message);
    if (!res.headersSent) res.status(500).json({ success: false, message: "Server error" });
  });

// Free text that may be shown publicly: letters, spaces and . ' - only
const cleanWord = (v, max) =>
  String(v ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/[^\p{L}\p{M}\s.'-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

const phoneOk = (p) => /^[6-9]\d{9}$/.test(String(p || "").trim());
const emailOk = (e) => !e || /\S+@\S+\.\S+/.test(String(e).trim());

const razorpayClient = () => {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) return null;
  return { rzp: new Razorpay({ key_id, key_secret }), key_id, key_secret };
};

// Unambiguous characters only (no 0/O, 1/I) so codes can be typed by hand
const makeTicketCode = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  const bytes = crypto.randomBytes(8);
  for (let i = 0; i < 8; i++) out += chars[bytes[i] % chars.length];
  return `BXC-${out}`;
};

// Work out people + amount from the ticket type (never trust the browser)
const priceTicket = async (ticketType, couponCode) => {
  const t = (await cfg.getCatalogue()).tickets[ticketType];
  if (!t) return { error: "Invalid ticket type" };
  // Every pass (stag / couple / group) is a fixed bundle: people and price come from config
  const priced = { people: t.people, amount: t.total, discount: 0, couponCode: "", payable: true };
  if (!String(couponCode || "").trim()) return priced;
  const c = cfg.applyCoupon(couponCode, ticketType, t.total);
  if (c.error) return { error: c.error, couponError: true };
  return { ...priced, amount: c.total, discount: c.discount, couponCode: c.code };
};

// Mark a ticket paid, issue its code, and send it on WhatsApp.
// Used by BOTH the browser verify call and the Razorpay webhook, so whichever
// arrives first wins and the other is a harmless no-op.
async function finalizePaid(ticket, paymentId) {
  // Atomic: only the first caller (browser verify OR webhook) can issue the code,
  // so the code in the DB is always the one the customer receives.
  let fresh = null;
  for (let i = 0; i < 5 && !fresh; i++) {
    const code = makeTicketCode();
    try {
      fresh = await NewYearTicket.findOneAndUpdate(
        { _id: ticket._id, $or: [{ ticketCode: { $exists: false } }, { ticketCode: null }] },
        { $set: { paymentStatus: "success", razorpayPaymentId: paymentId, paidAt: new Date(), ticketCode: code } },
        { new: true }
      );
      if (!fresh) break; // someone else already finalized it
    } catch (e) {
      if (e.code !== 11000) throw e; // code collision → try another code
    }
  }
  // Only the caller that issued the code hands out the next BXC-00N number (no gaps, no duplicates)
  const settled = await settleTicketNo(ticket._id, !!fresh);
  await deliverWhatsApp(settled);
  return NewYearTicket.findById(ticket._id);
}

/* ── Ticket numbers: BXC-001, BXC-002, … ── */
const formatTicketNo = (n) => `BXC-${String(n).padStart(3, "0")}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ensureTicketNo(t) {
  if (!t || t.ticketNo || t.paymentStatus !== "success" || !t.ticketCode) return t;
  const c = await Counter.findOneAndUpdate({ _id: "newyear-ticket" }, { $inc: { seq: 1 } }, { upsert: true, new: true });
  const done = await NewYearTicket.findOneAndUpdate(
    { _id: t._id, $or: [{ ticketNo: { $exists: false } }, { ticketNo: null }] },
    { $set: { ticketNo: formatTicketNo(c.seq) } },
    { new: true }
  );
  return done || (await NewYearTicket.findById(t._id));
}

// winner = the request that just issued the ticket code → allocates the number.
// The other request (browser verify vs webhook) waits a moment for it instead of taking a second number.
async function settleTicketNo(id, winner) {
  let t = await NewYearTicket.findById(id);
  if (t.ticketNo) return t;
  if (!winner) {
    for (let i = 0; i < 8; i++) {
      await sleep(250);
      t = await NewYearTicket.findById(id);
      if (t.ticketNo) return t;
    }
  }
  return ensureTicketNo(t);
}

// "BXC-001", "bxc001", "1", "001" → ticket number lookup; anything else is the secret QR code
const parseTicketInput = (raw) => {
  const s = String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
  const m = s.match(/^(?:BXC-?)?(\d{1,6})$/);
  return m ? { ticketNo: formatTicketNo(parseInt(m[1], 10)) } : { ticketCode: s };
};

// Sends the ticket on WhatsApp at most once at a time. force=true is for the admin "Resend".
async function deliverWhatsApp(ticket, force = false) {
  const claim = await NewYearTicket.findOneAndUpdate(
    { _id: ticket._id, ticketCode: { $ne: null }, ...(force ? {} : { whatsappStatus: { $in: ["none", "failed"] } }) },
    { $set: { whatsappStatus: "sending" } },
    { new: true }
  );
  if (!claim) return { ok: true, skipped: true }; // already sent / being sent elsewhere
  const r = await sendNewYearTicket(claim, await cfg.getCatalogue());
  claim.whatsappStatus = r.ok ? "sent" : "failed";
  claim.whatsappError = r.ok ? "" : r.error || "";
  claim.whatsappMessageId = r.id || "";
  if (r.ok) claim.whatsappSentAt = new Date();
  await claim.save();
  if (!r.ok) console.error(`WhatsApp ticket failed for ${claim.ticketCode}: ${r.error}`);
  return r;
}

// @route GET /api/newyear-tickets/config   (public)
exports.getConfig = safe(async (req, res) => {
  const [c, availability] = await Promise.all([cfg.getCatalogue(), cfg.getAvailability()]);
  res.set("Cache-Control", "no-store"); // rates must always be fresh
  res.json({
    success: true,
    data: {
      eventName: c.eventName,
      eventDate: c.eventDate,
      maxGroupPeople: c.MAX_GROUP_PEOPLE,
      tickets: c.tickets,
      display: c.display,
      availability,
    },
  });
});

// @route GET /api/newyear-tickets/recent   (public)
// REAL paid bookings only, for the "just booked" pop-up. Exposes first name, city, pass, price
// and time, nothing else, and only for customers who agreed (publicNotice).
const RECENT_DAYS = 7;
exports.getRecent = safe(async (req, res) => {
  const since = new Date(Date.now() - RECENT_DAYS * 24 * 3600 * 1000);
  const rows = await NewYearTicket.find({
    paymentStatus: "success",
    publicNotice: true,
    paidAt: { $gte: since },
  })
    .sort({ paidAt: -1 })
    .limit(12)
    .select("name city ticketType amount paidAt");
  const { tickets } = await cfg.getCatalogue();
  const data = rows
    .map((t) => {
      const firstName = cleanWord(String(t.name).split(/\s+/)[0], 14);
      if (firstName.length < 2) return null; // skip initials / junk
      return {
        firstName: firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase(),
        city: cleanWord(t.city, 30),
        pass: tickets[t.ticketType]?.cardTitle || t.ticketType,
        type: t.ticketType,
        amount: t.amount,
        paidAt: t.paidAt,
      };
    })
    .filter(Boolean);
  res.set("Cache-Control", "public, max-age=30");
  res.json({ success: true, data });
});

// @route POST /api/newyear-tickets/coupon   (public) — check a code for a pass
exports.checkCoupon = safe(async (req, res) => {
  const { code, ticketType } = req.body || {};
  if (!String(code || "").trim()) return res.status(400).json({ success: false, message: "Enter a coupon code" });
  const priced = await priceTicket(ticketType, code);
  if (priced.error) return res.status(400).json({ success: false, message: priced.error });
  res.json({ success: true, code: priced.couponCode, discount: priced.discount, total: priced.amount });
});

// @route POST /api/newyear-tickets/order   (public)
// Creates the pending ticket + a Razorpay order for the server-calculated amount.
exports.createOrder = async (req, res) => {
  try {
    const { name, phone, email, ticketType, people, consent } = req.body;
    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ success: false, message: "Please enter your full name" });
    }
    if (!phoneOk(phone)) {
      return res.status(400).json({ success: false, message: "Enter a valid 10-digit mobile number" });
    }
    if (!emailOk(email)) {
      return res.status(400).json({ success: false, message: "Enter a valid email address" });
    }
    if (!consent) {
      return res.status(400).json({ success: false, message: "Please confirm you are 18+ and accept the terms" });
    }
    const priced = await priceTicket(ticketType, req.body.couponCode);
    if (priced.error) {
      return res.status(400).json({ success: false, message: priced.error, couponError: !!priced.couponError });
    }
    if (!priced.payable) {
      return res.status(400).json({
        success: false,
        message: "Group pricing isn't open for online payment yet. Please use Hold my spot or WhatsApp.",
      });
    }

    const client = razorpayClient();
    if (!client) {
      console.error("Razorpay keys are not configured");
      return res.status(503).json({ success: false, message: "Online payment is not available right now" });
    }

    const ticket = await NewYearTicket.create({
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: String(email || "").trim(),
      city: cleanWord(req.body.city, 40),
      publicNotice: true, // the consent line on the form tells the customer their first name may be shown
      ticketType,
      people: priced.people,
      amount: priced.amount,
      couponCode: priced.couponCode,
      discount: priced.discount,
      paymentStatus: "pending",
      consent: true,
    });

    let order;
    try {
      order = await client.rzp.orders.create({
        amount: Math.round(priced.amount * 100),
        currency: "INR",
        receipt: `ny_${ticket._id}`,
        notes: { ticketId: String(ticket._id), ticketType, people: String(priced.people), coupon: priced.couponCode },
      });
    } catch (e) {
      console.error("Razorpay order failed:", e?.error?.description || e.message);
      await ticket.deleteOne();
      return res.status(502).json({ success: false, message: "Could not start the payment. Please try again." });
    }

    ticket.razorpayOrderId = order.id;
    await ticket.save();

    res.status(201).json({
      success: true,
      ticketId: ticket._id,
      keyId: client.key_id,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      summary: { ticketType, people: priced.people, discount: priced.discount, total: priced.amount },
    });
  } catch (err) {
    console.error("NewYear createOrder:", err.message);
    res.status(500).json({ success: false, message: "Server error. Please try again." });
  }
};

// @route POST /api/newyear-tickets/verify   (public)
// Verifies Razorpay's signature (always — no bypass) then issues the ticket code.
exports.verifyPayment = async (req, res) => {
  try {
    const { ticketId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!ticketId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Missing payment details" });
    }
    const client = razorpayClient();
    if (!client) return res.status(503).json({ success: false, message: "Payment is not available" });

    const ticket = await NewYearTicket.findById(ticketId);
    if (!ticket || ticket.razorpayOrderId !== razorpay_order_id) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }
    if (ticket.paymentStatus === "success" && ticket.ticketCode) {
      // idempotent (webhook may have won); wait for its ticket number if it is still being assigned
      return res.json({ success: true, data: publicTicket(await settleTicketNo(ticket._id, false)) });
    }

    const expected = crypto
      .createHmac("sha256", client.key_secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(String(razorpay_signature));
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      ticket.paymentStatus = "failed";
      await ticket.save();
      return res.status(400).json({ success: false, message: "Payment verification failed" });
    }

    const done = await finalizePaid(ticket, razorpay_payment_id);
    res.json({ success: true, data: publicTicket(done) });
  } catch (err) {
    console.error("NewYear verify:", err.message);
    res.status(500).json({ success: false, message: "Server error verifying payment" });
  }
};

// @route POST /api/newyear-tickets/failed   (public) — checkout closed / failed
exports.markFailed = async (req, res) => {
  try {
    const { ticketId } = req.body;
    const t = ticketId && (await NewYearTicket.findById(ticketId));
    if (t && t.paymentStatus === "pending") {
      t.paymentStatus = "failed";
      await t.save();
    }
    res.json({ success: true });
  } catch {
    res.json({ success: true });
  }
};

// @route POST /api/newyear-tickets/enquiry   (public) — "Hold my spot"
exports.createEnquiry = async (req, res) => {
  try {
    const { name, phone, people, consent } = req.body;
    const n = Math.floor(Number(people));
    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ success: false, message: "Please enter your name" });
    }
    if (!phoneOk(phone)) {
      return res.status(400).json({ success: false, message: "Enter a valid 10-digit mobile number" });
    }
    if (!Number.isFinite(n) || n < 1 || n > MAX_ENQUIRY_PEOPLE) {
      return res.status(400).json({ success: false, message: "Enter how many people (1-" + MAX_ENQUIRY_PEOPLE + ")" });
    }
    if (!consent) {
      return res.status(400).json({ success: false, message: "Please confirm you are 18+ and agree to be contacted" });
    }
    await NewYearTicket.create({
      name: String(name).trim(),
      phone: String(phone).trim(),
      ticketType: n === 1 ? "solo" : n === 2 ? "couple" : "group",
      people: n,
      amount: 0,
      paymentStatus: "enquiry",
      consent: true,
    });
    res.status(201).json({ success: true, message: "Your spot request is in. We'll contact you shortly." });
  } catch (err) {
    console.error("NewYear enquiry:", err.message);
    res.status(500).json({ success: false, message: "Server error. Please try again." });
  }
};

// Minimal public view of a paid ticket (used for the QR / ticket page)
function publicTicket(t) {
  return {
    ticketCode: t.ticketCode,
    ticketNo: t.ticketNo || "",
    name: t.name,
    phone: t.phone,
    city: t.city || "",
    ticketType: t.ticketType,
    people: t.people,
    amount: t.amount,
    paymentStatus: t.paymentStatus,
    checkedInCount: t.checkedInCount,
  };
}

// @route GET /api/newyear-tickets/ticket/:code   (public)
exports.getTicketByCode = safe(async (req, res) => {
  const code = String(req.params.code || "").toUpperCase();
  // lookup is by the SECRET code only (BXC-001 style numbers are guessable and must not open someone's ticket)
  let t = await NewYearTicket.findOne({ ticketCode: code, paymentStatus: "success" });
  if (!t) return res.status(404).json({ success: false, message: "Ticket not found" });
  t = await ensureTicketNo(t); // tickets paid before numbering existed get theirs on first view
  const c = await cfg.getCatalogue();
  res.json({
    success: true,
    data: {
      ...publicTicket(t),
      ticketLabel: c.tickets[t.ticketType]?.label || t.ticketType,
      eventName: c.eventName,
      eventDate: c.eventDate,
    },
  });
});

// @route POST /api/newyear-tickets/webhook   (Razorpay → server)
// Safety net: confirms payments even if the customer closed the browser before
// the verify call. Configure in Razorpay Dashboard → Webhooks with events
// payment.captured, order.paid, payment.failed and secret = RAZORPAY_WEBHOOK_SECRET.
exports.razorpayWebhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
      console.error("RAZORPAY_WEBHOOK_SECRET is not set — rejecting webhook");
      return res.status(503).json({ success: false });
    }
    const sig = req.get("x-razorpay-signature") || "";
    const raw = req.rawBody;
    if (!raw || !sig) return res.status(400).json({ success: false });
    const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(sig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(400).json({ success: false, message: "Invalid signature" });
    }

    const event = req.body?.event;
    const payment = req.body?.payload?.payment?.entity;
    const orderId = payment?.order_id || req.body?.payload?.order?.entity?.id;
    if (!orderId) return res.json({ success: true }); // not an event we use

    const ticket = await NewYearTicket.findOne({ razorpayOrderId: orderId });
    if (!ticket) return res.json({ success: true }); // someone else's order on this account

    if (event === "payment.captured" || event === "order.paid") {
      // never trust an amount mismatch
      if (payment?.amount != null && Number(payment.amount) !== Math.round(ticket.amount * 100)) {
        console.error(`Webhook amount mismatch for ${orderId}`);
        return res.json({ success: true });
      }
      await finalizePaid(ticket, payment?.id || ticket.razorpayPaymentId || "");
    } else if (event === "payment.failed" && ticket.paymentStatus === "pending") {
      ticket.paymentStatus = "failed";
      await ticket.save();
    }
    res.json({ success: true });
  } catch (err) {
    console.error("NewYear webhook:", err.message);
    // 500 makes Razorpay retry later
    res.status(500).json({ success: false });
  }
};

/* ───────────── Admin ───────────── */

// @route GET /api/newyear-tickets   (admin)
exports.listTickets = safe(async (req, res) => {
  const data = await NewYearTicket.find({}).sort({ createdAt: -1 });
  res.json({ success: true, count: data.length, data });
});

// @route POST /api/newyear-tickets/checkin   (admin)
// body: { code, count? } — scan a QR / type a code. Admits `count` people (default 1).
exports.checkIn = async (req, res) => {
  try {
    const lookup = parseTicketInput(req.body.code); // QR scan (secret code) or typed ticket no. (BXC-001 / 1)
    const count = Math.max(1, Math.floor(Number(req.body.count) || 1));
    if (!lookup.ticketNo && !lookup.ticketCode) return res.status(400).json({ success: false, message: "Ticket number is required" });

    let t = await NewYearTicket.findOne(lookup);
    if (!t) return res.status(404).json({ success: false, status: "invalid", message: "Invalid ticket" });
    t = await ensureTicketNo(t);
    if (t.paymentStatus !== "success") {
      return res.status(400).json({ success: false, status: "unpaid", message: "Payment not completed for this ticket" });
    }
    const remaining = t.people - t.checkedInCount;
    if (remaining <= 0) {
      return res.status(409).json({
        success: false,
        status: "already",
        message: "Everyone on this ticket has already checked in",
        data: t,
      });
    }
    const admit = Math.min(count, remaining);
    // atomic so two scanners can't over-admit
    const updated = await NewYearTicket.findOneAndUpdate(
      { _id: t._id, checkedInCount: t.checkedInCount },
      {
        $inc: { checkedInCount: admit },
        $push: { checkIns: { $each: Array(admit).fill({ at: new Date(), by: req.user?.name || req.user?.email || "admin" }) } },
      },
      { new: true }
    );
    if (!updated) {
      return res.status(409).json({ success: false, status: "retry", message: "Scanned at the same time elsewhere. Please scan again." });
    }
    res.json({
      success: true,
      status: "ok",
      message: `Checked in ${admit} · ${updated.checkedInCount}/${updated.people}`,
      data: updated,
    });
  } catch (err) {
    console.error("NewYear checkIn:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// @route PUT /api/newyear-tickets/:id   (admin) — notes / manual status fix
exports.updateTicket = safe(async (req, res) => {
  const allowed = {};
  if (typeof req.body.notes === "string") allowed.notes = req.body.notes;
  if (typeof req.body.publicNotice === "boolean") allowed.publicNotice = req.body.publicNotice; // hide/show in the pop-up
  if (["enquiry", "pending", "success", "failed"].includes(req.body.paymentStatus)) {
    allowed.paymentStatus = req.body.paymentStatus;
  }
  const t = await NewYearTicket.findById(req.params.id);
  if (!t) return res.status(404).json({ success: false, message: "Not found" });
  Object.assign(t, allowed);
  if (t.paymentStatus === "success" && !t.ticketCode) {
    for (let i = 0; i < 5 && !t.ticketCode; i++) {
      const code = makeTicketCode();
      if (!(await NewYearTicket.exists({ ticketCode: code }))) t.ticketCode = code;
    }
  }
  await t.save();
  res.json({ success: true, data: await ensureTicketNo(t) });
});

// @route DELETE /api/newyear-tickets/:id   (admin)
exports.deleteTicket = safe(async (req, res) => {
  const t = await NewYearTicket.findById(req.params.id);
  if (!t) return res.status(404).json({ success: false, message: "Not found" });
  await t.deleteOne();
  res.json({ success: true });
});

// @route POST /api/newyear-tickets/:id/resend   (admin) — send the ticket on WhatsApp again
exports.resendTicket = safe(async (req, res) => {
  const t = await NewYearTicket.findById(req.params.id);
  if (!t || t.paymentStatus !== "success" || !t.ticketCode) {
    return res.status(400).json({ success: false, message: "Only paid tickets can be sent" });
  }
  await ensureTicketNo(t);
  const r = await deliverWhatsApp(t, true);
  const fresh = await NewYearTicket.findById(t._id);
  res.status(r.ok ? 200 : 502).json({
    success: r.ok,
    message: r.ok ? "Ticket sent on WhatsApp" : `WhatsApp failed: ${r.error}`,
    data: fresh,
  });
});

// ── Rates (admin) ─────────────────────────────────────────────

// @route GET /api/newyear-tickets/rates   (admin)
exports.getRates = safe(async (req, res) => {
  const { display, passes, fill } = await cfg.loadRates();
  const sold = await cfg.countSold();
  res.json({ success: true, data: { display, fill, sold, passes: cfg.KEYS.map((key) => ({ key, ...passes[key] })) } });
});

const str = (v, max) => String(v ?? "").trim().slice(0, max);
const whole = (v) => Math.round(Number(v));

// @route PUT /api/newyear-tickets/rates   (admin)
// Only changes what customers are charged from now on; existing bookings keep their amount.
exports.updateRates = safe(async (req, res) => {
  const { display = {}, passes = [], fill = {} } = req.body || {};
  const bad = (message) => res.status(400).json({ success: false, message });

  const capacity = fill.capacity === "" || fill.capacity == null ? 0 : whole(fill.capacity);
  const fastFillingPercent = fill.fastFillingPercent === "" || fill.fastFillingPercent == null ? 50 : whole(fill.fastFillingPercent);
  if (!Number.isFinite(capacity) || capacity < 0 || capacity > 100000) return bad("Total spots must be 0 (off) or a number up to 1,00,000");
  if (!Number.isFinite(fastFillingPercent) || fastFillingPercent < 1 || fastFillingPercent > 100) {
    return bad('"Show Fast filling from" must be between 1% and 100%');
  }

  const cleanPasses = [];
  for (const key of cfg.KEYS) {
    const p = passes.find((x) => x && x.key === key);
    if (!p) return bad(`Missing the ${key} pass`);
    const price = whole(p.price);
    const people = whole(p.people);
    const strikePrice = p.strikePrice === "" || p.strikePrice == null ? 0 : whole(p.strikePrice);
    const cardTitle = str(p.cardTitle, 30);
    const label = str(p.label, 20);
    if (!cardTitle || !label) return bad("Every pass needs a card title and a ticket name");
    if (!Number.isFinite(price) || price < 1 || price > 1000000) return bad(`${cardTitle}: enter a price between ₹1 and ₹10,00,000`);
    if (!Number.isFinite(people) || people < 1 || people > MAX_ENQUIRY_PEOPLE) return bad(`${cardTitle}: people must be 1 to ${MAX_ENQUIRY_PEOPLE}`);
    if (!Number.isFinite(strikePrice) || strikePrice < 0) return bad(`${cardTitle}: invalid crossed-out price`);
    cleanPasses.push({ key, cardTitle, label, tag: str(p.tag, 30), people, price, strikePrice, showGst: p.showGst !== false });
  }

  const set = {
    heading: str(display.heading, 60) || cfg.DEFAULT_DISPLAY.heading,
    perkLine1: str(display.perkLine1, 60),
    perkLine2: str(display.perkLine2, 60),
    pillText: str(display.pillText, 60),
    gstLabel: str(display.gstLabel, 15) || cfg.DEFAULT_DISPLAY.gstLabel,
    capacity,
    fastFillingPercent,
    passes: cleanPasses,
  };
  await NewYearRate.findOneAndUpdate({ key: "default" }, { $set: set }, { upsert: true, new: true, setDefaultsOnInsert: true });
  const { display: d, passes: ps, fill: f } = await cfg.loadRates();
  res.json({
    success: true,
    message: "Rates saved",
    data: { display: d, fill: f, sold: await cfg.countSold(), passes: cfg.KEYS.map((key) => ({ key, ...ps[key] })) },
  });
});
