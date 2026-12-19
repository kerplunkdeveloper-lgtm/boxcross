import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import { Minus, Plus, MessageCircle, ShieldCheck, Download, CheckCircle2, Loader2 } from "lucide-react";
import {
  getNewYearTicketConfig,
  createNewYearOrder,
  verifyNewYearPayment,
  markNewYearPaymentFailed,
  createNewYearEnquiry,
} from "../api/api";
import TicketQR from "./TicketQR";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };
const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const WHATSAPP = "918925556800";

// Shown until the live config loads (the server stays the source of truth for prices)
const FALLBACK = {
  eventName: "Fitness Rave 2027",
  eventDate: "31 Dec 2026",
  maxGroupPeople: 50,
  tickets: {
    solo: { label: "Solo", people: 1, price: 2499, regularPrice: 3499 },
    couple: { label: "Couple", people: 2, price: 4999 },
    group: { label: "Group", min: 0, price: 0, perPerson: true, payable: false },
  },
};

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

const inputCls =
  "w-full rounded-lg border border-white/15 bg-black px-4 py-3 text-base text-white placeholder:text-white/35 focus:border-[#ccf141] focus:outline-none focus:ring-2 focus:ring-[#ccf141]/20";

const PickYourTicket = () => {
  const [cfg, setCfg] = useState(FALLBACK);
  const [type, setType] = useState("couple");
  const [people, setPeople] = useState(4);
  const [form, setForm] = useState({ name: "", phone: "", email: "", consent: false });
  const [paying, setPaying] = useState(false);
  const [holding, setHolding] = useState(false);
  const [ticket, setTicket] = useState(null); // paid ticket → shows QR

  useEffect(() => {
    getNewYearTicketConfig()
      .then((r) => r.data?.success && setCfg({ ...FALLBACK, ...r.data.data }))
      .catch(() => {});
  }, []);

  const t = cfg.tickets[type];
  const groupMin = Math.max(cfg.tickets.group.min || 0, 2);
  useEffect(() => {
    if (type === "group") setPeople((p) => Math.max(p, groupMin));
  }, [type, groupMin]);

  const count = type === "group" ? people : t.people;
  const total = type === "group" ? people * (t.price || 0) : t.price;
  const payable = type === "group" ? !!t.payable : true;

  const set = (k) => (e) =>
    setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const validate = (needEmail) => {
    if (form.name.trim().length < 2) return toast.error("Enter your full name"), false;
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) return toast.error("Enter a valid 10-digit mobile number"), false;
    if (needEmail && form.email.trim() && !/\S+@\S+\.\S+/.test(form.email.trim()))
      return toast.error("Enter a valid email address"), false;
    if (!form.consent) return toast.error("Please confirm you are 18+ and agree to the terms"), false;
    return true;
  };

  const pay = async () => {
    if (!payable) return toast.error("Group pricing isn't open for online payment yet. Use Hold my spot.");
    if (!validate(true)) return;
    setPaying(true);
    const toastId = toast.loading("Preparing secure payment…");
    try {
      const ok = await loadRazorpay();
      if (!ok) throw new Error("Could not load the payment window. Check your connection.");
      const { data } = await createNewYearOrder({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        ticketType: type,
        people: count,
        consent: form.consent,
      });
      toast.dismiss(toastId);

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        order_id: data.orderId,
        name: "Box & Cross",
        description: `${cfg.eventName} · ${cfg.tickets[type].label} (${count} ${count > 1 ? "people" : "person"})`,
        prefill: { name: form.name.trim(), email: form.email.trim(), contact: form.phone.trim() },
        theme: { color: "#ccf141" },
        modal: {
          ondismiss: () => {
            markNewYearPaymentFailed({ ticketId: data.ticketId });
            setPaying(false);
          },
        },
        handler: async (resp) => {
          const v = toast.loading("Confirming your payment…");
          try {
            const res = await verifyNewYearPayment({
              ticketId: data.ticketId,
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
            });
            toast.success("You're in! Ticket booked.", { id: v });
            setTicket(res.data.data);
          } catch (e) {
            toast.error(
              e.response?.data?.message ||
                "Payment received but confirmation failed. Please contact us with your payment ID: " +
                  resp.razorpay_payment_id,
              { id: v, duration: 10000 },
            );
          } finally {
            setPaying(false);
          }
        },
      });
      rzp.on("payment.failed", () => {
        markNewYearPaymentFailed({ ticketId: data.ticketId });
        toast.error("Payment failed. You can try again.");
        setPaying(false);
      });
      rzp.open();
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || "Could not start the payment", { id: toastId });
      setPaying(false);
    }
  };

  const hold = async () => {
    if (!validate(false)) return;
    setHolding(true);
    try {
      const { data } = await createNewYearEnquiry({
        name: form.name.trim(),
        phone: form.phone.trim(),
        people: count,
        consent: form.consent,
      });
      toast.success(data.message || "We'll contact you shortly");
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not save your request");
    } finally {
      setHolding(false);
    }
  };

  const whatsappHref = useMemo(() => {
    const msg = `Hi Box & Cross! I'd like to book ${cfg.eventName} (${cfg.eventDate}) — ${t.label}, ${count} ${count > 1 ? "people" : "person"}.${
      form.name ? ` Name: ${form.name}.` : ""
    }`;
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  }, [cfg, t.label, count, form.name]);

  const downloadQR = () => {
    const canvas = document.querySelector("#ny-ticket-qr canvas");
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${ticket.ticketCode}.png`;
    a.click();
  };

  const cards = ["solo", "couple", "group"];

  return (
    <section id="tickets" className="relative w-full scroll-mt-20 overflow-hidden bg-black text-white border-t border-white/10 py-14 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#ccf141]/[0.06] blur-[120px]" />
      <div className="relative mx-auto w-full max-w-[1240px] px-5 sm:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h2 className="uppercase font-black leading-[0.95] tracking-tight text-5xl sm:text-6xl" style={headingFont}>
            <span className="text-white">Pick your </span>
            <span className="text-[#ccf141]">ticket.</span>
          </h2>
          <p className="mt-3 max-w-3xl text-sm sm:text-base text-white/70">
            Every ticket includes the full night: carnival, games, boxing showcases, Box &amp; Beat, DJ, food and mocktails. 18+ only, ID checked at entry.
          </p>
        </motion.div>

        {/* Ticket cards */}
        <div role="radiogroup" aria-label="Ticket type" className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {cards.map((k) => {
            const c = cfg.tickets[k];
            const active = type === k;
            const sub =
              k === "solo" ? "1 person · Early bird" : k === "couple" ? "2 people" : c.min ? `${c.min}+ people` : "Friend crews & teams";
            const note =
              k === "solo" ? (c.regularPrice ? `Regular ${inr(c.regularPrice)}` : "") : k === "couple" ? "One ticket for two" : "Per person";
            return (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setType(k)}
                className={`flex items-center justify-between gap-4 rounded-2xl border p-4 text-left transition cursor-pointer sm:flex-col sm:items-start sm:justify-start sm:gap-0 sm:p-5 ${
                  active
                    ? "border-[#ccf141] bg-[#ccf141]/[0.08] shadow-[0_0_28px_rgba(204,241,65,0.22)]"
                    : "border-white/12 bg-white/[0.03] hover:border-[#ccf141]/50"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        active ? "border-[#ccf141] bg-[#ccf141]" : "border-white/30"
                      }`}
                    >
                      {active && <span className="h-2 w-2 rounded-full bg-black" />}
                    </span>
                    <p className="text-2xl font-black uppercase leading-none sm:text-3xl" style={headingFont}>{c.label}</p>
                  </div>
                  <p className="mt-1.5 pl-[30px] text-sm text-white/65">{sub}</p>
                </div>
                <div className="shrink-0 text-right sm:mt-4 sm:text-left">
                  <p className="text-3xl font-black leading-none text-[#ccf141] sm:text-4xl" style={headingFont}>
                    {k === "group" && !c.price ? <span className="text-xl sm:text-2xl">On request</span> : inr(c.price)}
                  </p>
                  {note && <p className="mt-1.5 text-xs text-white/55">{note}</p>}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1fr]">
          {/* Your booking */}
          <div className={`${ticket ? "order-1" : "order-2"} rounded-2xl border border-[#ccf141]/60 bg-[#050509] p-4 sm:p-7`}>
            <AnimatePresence mode="wait">
              {ticket ? (
                <motion.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#ccf141]" />
                  <h3 className="mt-3 text-3xl font-black uppercase text-[#ccf141]" style={headingFont}>You're in!</h3>
                  <p className="mt-1 text-sm text-white/70">
                    {ticket.name} · {cfg.tickets[ticket.ticketType]?.label} · {ticket.people} {ticket.people > 1 ? "people" : "person"}
                  </p>
                  <div id="ny-ticket-qr" className="mx-auto mt-5 w-fit rounded-2xl bg-white p-2">
                    <TicketQR value={ticket.ticketCode} size={200} />
                  </div>
                  <p className="mt-3 text-lg font-black tracking-widest text-white" style={headingFont}>{ticket.ticketCode}</p>
                  <p className="mt-1 text-xs text-white/55">Show this QR at the entry. Save a screenshot — it's your ticket.</p>
                  <button type="button" onClick={downloadQR}
                    className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#ccf141]/60 px-4 py-2.5 text-sm font-bold uppercase text-[#ccf141] hover:bg-[#ccf141] hover:text-black transition">
                    <Download className="h-4 w-4" /> Download QR
                  </button>
                </motion.div>
              ) : (
                <motion.div key="book" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.25em] text-[#ccf141]" style={headingFont}>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#ccf141] text-[11px] text-black">2</span>
                    Review &amp; pay
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-2xl sm:text-3xl font-black uppercase" style={headingFont}>{t.label} ticket</h3>
                    {type === "group" && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-white/65">People</span>
                        <button type="button" aria-label="Fewer people" onClick={() => setPeople((p) => Math.max(groupMin, p - 1))}
                          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-white/20 hover:border-[#ccf141]"><Minus className="h-4 w-4" /></button>
                        <span className="w-8 text-center text-2xl font-black" style={headingFont}>{people}</span>
                        <button type="button" aria-label="More people" onClick={() => setPeople((p) => Math.min(cfg.maxGroupPeople, p + 1))}
                          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-white/20 hover:border-[#ccf141]"><Plus className="h-4 w-4" /></button>
                      </div>
                    )}
                  </div>
                  <dl className="mt-5 divide-y divide-white/10 border-t border-white/10 text-sm sm:text-base">
                    <div className="flex justify-between py-3"><dt className="text-white/65">People</dt><dd className="font-bold">{count}</dd></div>
                    <div className="flex items-end justify-between py-4">
                      <dt className="text-white/65">Total</dt>
                      <dd className="text-4xl font-black text-white" style={headingFont}>
                        {payable ? inr(total) : "On request"}
                      </dd>
                    </div>
                  </dl>
                  <button type="button" onClick={pay} disabled={paying || !payable}
                    className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#ccf141] py-4 text-base font-black uppercase tracking-wide text-black shadow-[0_10px_30px_-10px_rgba(204,241,65,0.5)] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                    style={headingFont}>
                    {paying ? <><Loader2 className="h-5 w-5 animate-spin" /> Processing…</> : payable ? "Pay & book securely" : "Group pricing coming soon"}
                  </button>
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-white/55">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#ccf141]" /> Secure payment via Razorpay (UPI, cards, netbanking)
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Details + enquiry */}
          <div className={`${ticket ? "order-2" : "order-1"} rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-7`}>
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-[#ccf141]" style={headingFont}>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#ccf141] text-[11px] text-black">1</span>
              Your details
            </p>
            <p className="mt-1 text-xs text-white/50">Crew booking or a question? Use Submit or WhatsApp below.</p>
            <div className="mt-4 space-y-4">
              <label className="block text-sm font-semibold">Full name
                <input className={`${inputCls} mt-1.5 font-normal`} placeholder="Your name" value={form.name} onChange={set("name")} autoComplete="name" />
              </label>
              <label className="block text-sm font-semibold">Mobile / WhatsApp number
                <input className={`${inputCls} mt-1.5 font-normal`} placeholder="10-digit mobile number" inputMode="numeric" maxLength={10}
                  value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, "") }))} autoComplete="tel-national" />
              </label>
              <label className="block text-sm font-semibold">Email <span className="font-normal text-white/50">(for your payment receipt)</span>
                <input className={`${inputCls} mt-1.5 font-normal`} type="email" placeholder="you@example.com" value={form.email} onChange={set("email")} autoComplete="email" />
              </label>
              <label className="flex cursor-pointer items-start gap-3 text-sm text-white/75">
                <input type="checkbox" checked={form.consent} onChange={set("consent")} className="mt-1 h-5 w-5 shrink-0 accent-[#ccf141]" />
                <span>I am 18+ and agree that BXC may call or WhatsApp me about this booking.</span>
              </label>
              <div className="grid gap-3 min-[420px]:grid-cols-2">
              <button type="button" onClick={hold} disabled={holding}
                className="w-full cursor-pointer rounded-lg border border-white/70 py-3.5 text-sm font-black uppercase tracking-wide transition hover:border-[#ccf141] hover:text-[#ccf141] disabled:opacity-50"
                style={headingFont}>
                {holding ? "Submitting…" : "Submit"}
              </button>
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 py-3.5 text-sm font-bold uppercase tracking-wide transition hover:border-[#ccf141] hover:text-[#ccf141]">
                <MessageCircle className="h-4 w-4 text-[#ccf141]" /> WhatsApp
              </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PickYourTicket;
