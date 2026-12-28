import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { toast } from "react-hot-toast";
import {
  MessageCircle,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  User,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  ArrowLeft,
  Pencil,
  Lock,
  Clock,
  X,
} from "lucide-react";
import {
  createNewYearOrder,
  verifyNewYearPayment,
  markNewYearPaymentFailed,
  createNewYearEnquiry,
} from "../api/api";
import NewYearTicketCard from "./NewYearTicketCard";
import NewYearCoupon from "./NewYearCoupon";
import useNewYearConfig, { refreshNewYearConfig } from "../hooks/useNewYearConfig";
import FillingBadge from "./FillingBadge";
import MarqueeBackground from "./MarqueeBackground";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };
const inr = (n) => {
  const v = Number(n || 0);
  return `₹${v.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 })}`;
};
const WHATSAPP = "918925556800";
const HOLD_MS = 20 * 60 * 1000; // checkout window: 20 minutes from reaching the payment step
const hms = (ms) => {
  const t = Math.ceil(ms / 1000);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(Math.floor(t / 3600))}:${p(Math.floor((t % 3600) / 60))}:${p(t % 60)}`;
};

// Shown until the live config loads (the server stays the source of truth for prices)
const FALLBACK = {
  eventName: "Fitness Rave 2027",
  eventDate: "31 Dec 2026",
  maxGroupPeople: 50,
  tickets: {
    solo: { label: "Stag", people: 1, price: 999 },
    couple: { label: "Couple", people: 2, price: 1599 },
    group: { label: "Group", people: 5, price: 3599, payable: true },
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

// One form field: icon, optional prefix, inline error and a green tick once it is valid.
// Defined outside PickYourTicket so typing never remounts the input.
const Field = ({ id, label, optional, icon: Icon, error, ok, prefix, ...inputProps }) => (
  <div>
    {/* visible label removed on purpose — the placeholder says it; kept for screen readers */}
    <label htmlFor={id} className="sr-only">
      {label}
      {optional ? " (optional)" : ""}
    </label>
    <div
      className={`flex items-center rounded-xl border bg-black transition focus-within:ring-2 ${
        error
          ? "border-red-500/70 focus-within:ring-red-500/20"
          : ok
            ? "border-[#ccf141]/50 focus-within:border-[#ccf141] focus-within:ring-[#ccf141]/20"
            : "border-white/15 focus-within:border-[#ccf141] focus-within:ring-[#ccf141]/20"
      }`}
    >
      <Icon className="ml-4 h-5 w-5 shrink-0 text-white/40" aria-hidden="true" />
      {prefix && <span className="ml-3 border-r border-white/15 pr-3 text-base text-white/70">{prefix}</span>}
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className="ny-input min-w-0 flex-1 bg-transparent px-3 py-3 text-base text-white placeholder:text-white/35 focus:outline-none lg:py-2.5 lg:text-[15px]"
        {...inputProps}
      />
      {ok && !error && <CheckCircle2 className="mr-3.5 h-5 w-5 shrink-0 text-[#ccf141]" aria-hidden="true" />}
    </div>
    {error && (
      <p id={`${id}-err`} role="alert" className="mt-1.5 text-xs font-medium text-red-400">
        {error}
      </p>
    )}
  </div>
);

const STEPS = ["Your details", "Review & pay", "Your ticket"];

const Stepper = ({ current }) => (
  <>
    {/* phone: one quiet line + thin progress bar */}
    <div className="sm:hidden" aria-label="Booking progress">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold uppercase tracking-wider text-[#ccf141]">{STEPS[current - 1]}</span>
        <span className="text-white/45">{current >= 3 ? "Done" : `Step ${current} of 2`}</span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-[#ccf141] transition-all duration-500"
          style={{ width: current >= 2 ? "100%" : "50%" }}
        />
      </div>
    </div>
    <StepperFull current={current} />
  </>
);

const StepperFull = ({ current }) => (
  <ol className="mx-auto hidden w-full max-w-md items-center sm:flex" aria-label="Booking progress">
    {STEPS.map((label, i) => {
      const n = i + 1;
      const done = current > n;
      const active = current === n;
      return (
        <li key={label} className={`flex items-center ${i < STEPS.length - 1 ? "flex-1" : ""}`}>
          <div className="flex flex-col items-center gap-1.5" aria-current={active ? "step" : undefined}>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-black transition-all duration-300 ${
                done
                  ? "bg-[#ccf141] text-black"
                  : active
                    ? "bg-[#ccf141] text-black shadow-[0_0_18px_rgba(204,241,65,0.55)]"
                    : "border border-white/25 text-white/50"
              }`}
              style={headingFont}
            >
              {done ? <CheckCircle2 className="h-5 w-5" /> : n}
            </span>
            <span
              className={`whitespace-nowrap text-[10px] font-bold uppercase tracking-wider sm:text-xs ${
                active || done ? "text-[#ccf141]" : "text-white/40"
              }`}
            >
              {label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <span className="relative mx-2 mb-5 h-0.5 flex-1 overflow-hidden rounded bg-white/15 sm:mx-3">
              <span
                className="absolute inset-y-0 left-0 rounded bg-[#ccf141] transition-all duration-500"
                style={{ width: done ? "100%" : "0%" }}
              />
            </span>
          )}
        </li>
      );
    })}
  </ol>
);

const slide = {
  initial: (dir) => ({ opacity: 0, x: dir * 36 }),
  animate: { opacity: 1, x: 0 },
  exit: (dir) => ({ opacity: 0, x: dir * -36 }),
};

const PickYourTicket = () => {
  // live: prices/labels update by themselves when an admin saves new rates in the dashboard
  const live = useNewYearConfig();
  const cfg = useMemo(() => (live ? { ...FALLBACK, ...live } : FALLBACK), [live]);
  const [type, setType] = useState("couple");
  const [form, setForm] = useState({ name: "", phone: "", email: "", city: "", consent: false });
  const [touched, setTouched] = useState({});
  const [step, setStep] = useState(1); // 1 details → 2 review & pay
  const [dir, setDir] = useState(1);
  const [deadline, setDeadline] = useState(null); // when the 20-minute payment window ends
  const [now, setNow] = useState(() => Date.now());
  const [timedOut, setTimedOut] = useState(false); // payment window ran out → back on the form with a notice
  const [flash, setFlash] = useState(false); // brief highlight when arriving from a pass card
  const [paying, setPaying] = useState(false);
  const [holding, setHolding] = useState(false);
  const [ticket, setTicket] = useState(null); // paid ticket → shows QR
  const [coupon, setCoupon] = useState(null); // { code, discount, ticketType } once the server accepts it
  const panelRef = useRef(null);

  const t = cfg.tickets[type];
  const count = t.people;
  const fullTotal = t.total ?? t.price; // includes GST, calculated by the server
  const applied = coupon?.ticketType === type ? coupon : null; // a coupon only counts on the pass it was accepted for
  const total = applied ? Math.round((fullTotal - applied.discount) * 100) / 100 : fullTotal;

  // A pass card in "Choose your pass" picks the ticket and brings the form into view
  useEffect(() => {
    let flashTimer;
    const onSelect = (e) => {
      const k = e.detail?.type;
      if (!ticket) {
        if (["solo", "couple", "group"].includes(k)) setType(k);
        setDir(-1);
        setStep(1);
        setFlash(true);
        flashTimer = setTimeout(() => setFlash(false), 1600);
      }
      // wait a tick so the new step has rendered before measuring
      setTimeout(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    };
    window.addEventListener("ny:select-ticket", onSelect);
    return () => {
      window.removeEventListener("ny:select-ticket", onSelect);
      clearTimeout(flashTimer);
    };
  }, [ticket]);

  const errors = {
    name: form.name.trim().length < 2 ? "Enter your full name" : "",
    phone: !/^[6-9]\d{9}$/.test(form.phone.trim()) ? "Enter a valid 10-digit mobile number" : "",
    email: form.email.trim() && !/\S+@\S+\.\S+/.test(form.email.trim()) ? "Enter a valid email address" : "",
    consent: !form.consent ? "Please confirm to continue" : "",
  };
  const showErr = (k) => (touched[k] ? errors[k] : "");
  const touch = (k) => () => setTouched((x) => ({ ...x, [k]: true }));

  const set = (k) => (e) =>
    setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  // Marks every field as touched and focuses the first invalid one
  const validateAll = (fields) => {
    setTouched((x) => ({ ...x, ...Object.fromEntries(fields.map((k) => [k, true])) }));
    const bad = fields.find((k) => errors[k]);
    if (bad) {
      document.getElementById(`ny-${bad}`)?.focus();
      return false;
    }
    return true;
  };

  // 20-minute payment window: starts the first time the customer reaches "Review & pay"
  useEffect(() => {
    if (!deadline || ticket) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [deadline, ticket]);
  const remaining = deadline ? Math.max(0, deadline - now) : HOLD_MS;
  const reduceMotion = useReducedMotion();
  const blinkOn = reduceMotion || Math.ceil(remaining / 1000) % 2 === 0;
  const expired = !!deadline && remaining === 0 && !paying;
  const restartCheckout = () => {
    setDeadline(null);
    goStep(1);
  };

  const goStep = (n) => {
    if (n === 2 && !deadline) {
      setNow(Date.now());
      setDeadline(Date.now() + HOLD_MS);
    }
    setDir(n > step ? 1 : -1);
    setStep(n);
    requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  // Window over: send the customer back to the form (details are kept) with a clear notice
  useEffect(() => {
    if (!expired || ticket) return;
    setTimedOut(true);
    setDeadline(null);
    goStep(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expired]);

  const next = (e) => {
    e?.preventDefault();
    setTimedOut(false);
    if (!validateAll(["name", "phone", "email", "consent"])) return;
    goStep(2);
  };

  const pay = async () => {
    if (expired) return;
    if (!validateAll(["name", "phone", "email", "consent"])) return goStep(1);
    setPaying(true);
    const toastId = toast.loading("Preparing secure payment…");
    try {
      const ok = await loadRazorpay();
      if (!ok) throw new Error("Could not load the payment window. Check your connection.");
      const { data } = await createNewYearOrder({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        city: form.city.trim(),
        ticketType: type,
        people: count,
        consent: form.consent,
        couponCode: applied?.code,
      });
      toast.dismiss(toastId);

      // The rate changed after this page last refreshed: don't charge a price the customer hasn't seen
      if (data.amount !== Math.round(total * 100)) {
        markNewYearPaymentFailed({ ticketId: data.ticketId });
        if (applied) setCoupon({ ...applied, discount: data.summary.discount });
        toast.error(`The price was just updated to ${inr(data.amount / 100)}. Please review and pay again.`, { duration: 6000 });
        refreshNewYearConfig();
        setPaying(false);
        return;
      }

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
            setDir(1);
            setTicket(res.data.data);
            setDeadline(null);
            requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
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
      if (e.response?.data?.couponError) setCoupon(null);
      toast.error(e.response?.data?.message || e.message || "Could not start the payment", { id: toastId });
      setPaying(false);
    }
  };

  const hold = async () => {
    if (!validateAll(["name", "phone", "consent"])) return;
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

  const cards = ["solo", "couple", "group"];
  // Both lines come from the saved rates (Dashboard → NewYear Rates)
  const subOf = (k) => {
    const n = cfg.tickets[k].people;
    return `${n} ${n > 1 ? "people" : "person"}`;
  };
  const noteOf = (k) => {
    const c = cfg.tickets[k];
    return c.regularPrice > c.price ? `Regular ${inr(c.regularPrice)}` : c.tag || "";
  };
  const currentStep = ticket ? 3 : step;

  return (
    <section id="tickets" className="relative w-full scroll-mt-20 overflow-hidden bg-black text-white border-t border-white/10 py-12 sm:py-14 lg:py-20">
      {/* same drifting outlined words as the Follow us section */}
      <MarqueeBackground rows={6} justify="justify-between" vignette={0.35} />
      <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#ccf141]/6 blur-[120px]" />
      <div className="relative mx-auto w-full max-w-4xl lg:max-w-5xl px-5 sm:px-8">
        <div className="lg:grid lg:grid-cols-[420px_460px] lg:items-start lg:justify-center lg:gap-24 xl:gap-32">
          <div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h2 className="uppercase font-black leading-[0.95] tracking-tight text-[2.5rem] sm:text-5xl lg:text-[2.6rem]" style={headingFont}>
            <span className="text-white">Pick your </span>
            <span className="text-[#ccf141]">ticket.</span>
          </h2>
          <p className="mt-2 text-sm text-white/60 sm:hidden">Full night access · 18+ only</p>
          {live?.availability?.fastFilling && <FillingBadge availability={live.availability} className="mx-0 mt-4" />}
          <p className="mt-3 hidden max-w-md text-sm text-white/65 sm:block lg:mt-4 lg:max-w-xs lg:text-[13px] lg:leading-relaxed">
            Every ticket includes the full night: carnival, games, boxing showcases, Box &amp; Beat, DJ, food and mocktails. 18+ only, ID checked at entry.
          </p>
        </motion.div>

        {/* Ticket cards */}
        {!ticket && (
          <>
          <div id="ny-ticket-cards" role="radiogroup" aria-label="Ticket type" className="mt-6 grid grid-cols-3 gap-2 sm:mt-8 sm:gap-4 lg:mt-7 lg:grid-cols-1 lg:gap-3.5">
            {cards.map((k) => {
              const c = cfg.tickets[k];
              const active = type === k;
              const sub = subOf(k);
              const note = noteOf(k);
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setType(k)}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3.5 text-center transition cursor-pointer active:scale-[0.97] sm:items-start sm:justify-start sm:gap-0 sm:rounded-2xl sm:p-4 sm:text-left lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:px-5 lg:py-3.5 ${
                    active
                      ? "border-[#ccf141] bg-[#ccf141]/10 shadow-[0_0_24px_rgba(204,241,65,0.22)]"
                      : "border-white/12 bg-white/3 hover:border-[#ccf141]/50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`hidden h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition sm:flex ${
                          active ? "border-[#ccf141] bg-[#ccf141]" : "border-white/30"
                        }`}
                      >
                        {active && <span className="h-2 w-2 rounded-full bg-black" />}
                      </span>
                      <p className={`text-base font-black uppercase leading-none sm:text-2xl lg:text-xl ${active ? "text-white" : "text-white/80 sm:text-white"}`} style={headingFont}>{c.label}</p>
                    </div>
                    <p className="mt-1.5 hidden pl-7.5 text-xs text-white/65 sm:block">{sub}</p>
                  </div>
                  <div className="shrink-0 sm:mt-3 lg:mt-0 lg:text-right">
                    <p className="text-lg font-black leading-none text-[#ccf141] sm:text-3xl lg:text-2xl" style={headingFont}>
                      {inr(c.price)}
                      {c.gst > 0 && <span className="ml-1 text-[10px] sm:text-xs">+ GST</span>}
                    </p>
                    {note && <p className="mt-1.5 hidden text-xs text-white/55 sm:block">{note}</p>}
                  </div>
                </button>
              );
            })}
          </div>
          {/* phone: one quiet line for the selected pass instead of text inside every tile */}
          <p className="mt-2.5 text-center text-xs text-white/55 sm:hidden">
            {[subOf(type), noteOf(type)].filter(Boolean).join(" · ")}
          </p>
          </>
        )}
          </div>

        {/* Booking steps */}
        <div ref={panelRef} className="mx-auto mt-8 w-full max-w-xl scroll-mt-24 lg:mx-0 lg:mt-1 lg:max-w-none">
          <Stepper current={currentStep} />

          {/* spinning neon border around the whole form panel */}
          {/* (no border once the ticket is shown: the ticket card has its own) */}
          <div className={`relative mt-6 overflow-hidden rounded-2xl ${ticket ? "" : "p-[2px] shadow-[0_0_36px_rgba(204,241,65,0.14)]"}`}>
            {!ticket && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[-150%] animate-[spin_5s_linear_infinite] motion-reduce:animate-none"
                style={{ background: "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #ccf141 310deg, #ffffff 345deg, #ccf141 360deg)" }}
              />
            )}
          <div className={`relative overflow-hidden bg-[#050509] p-4 sm:p-6 lg:p-5 ${ticket ? "rounded-2xl" : "rounded-[14px]"}`}>
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              {ticket ? (
                <motion.div key="done" variants={slide} custom={dir} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.25 }} className="text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#ccf141]" />
                  <h3 className="mt-3 text-3xl font-black uppercase text-[#ccf141]" style={headingFont}>You're in!</h3>
                  <p className="mt-1 mb-5 text-sm text-white/70">Your ticket is ready. Save it or take a screenshot to show at the entry.</p>
                  <NewYearTicketCard
                    ticket={{ ...ticket, ticketLabel: cfg.tickets[ticket.ticketType]?.label }}
                    notch="#050509"
                  />
                </motion.div>
              ) : step === 1 ? (
                <motion.form
                  key="details"
                  noValidate
                  onSubmit={next}
                  variants={slide}
                  custom={dir}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={{ duration: 0.25 }}
                >
                  {timedOut && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      role="alert"
                      className="mb-3 flex items-start gap-3 rounded-xl border border-amber-400/60 bg-amber-400/10 px-4 py-3 shadow-[0_0_22px_rgba(251,191,36,0.18)]"
                    >
                      <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" strokeWidth={2.25} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-black uppercase tracking-wide text-amber-300" style={headingFont}>Time out</p>
                        <p className="mt-0.5 text-[13px] leading-snug text-white/75">
                          Your 20 minute payment window ended. Your details are saved, just continue to start again.
                        </p>
                      </div>
                      <button type="button" onClick={() => setTimedOut(false)} aria-label="Dismiss"
                        className="shrink-0 cursor-pointer rounded-full p-1 text-white/50 transition hover:text-white">
                        <X className="h-4 w-4" />
                      </button>
                    </motion.div>
                  )}

                  {/* what they are booking: pass name and rate + GST = total, all on one line */}
                  <div className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1 whitespace-nowrap rounded-xl border bg-[#ccf141]/8 px-3 py-3 transition-all duration-500 sm:px-4 ${
                    flash ? "border-[#ccf141] shadow-[0_0_28px_rgba(204,241,65,0.45)]" : "border-[#ccf141]/30"
                  }`}>
                    {/* on phones, tapping the name jumps back to the ticket cards */}
                    <button type="button"
                      onClick={() => document.getElementById("ny-ticket-cards")?.scrollIntoView({ behavior: "smooth", block: "center" })}
                      className="cursor-pointer text-sm font-black uppercase underline decoration-[#ccf141] underline-offset-4 sm:text-base lg:cursor-default lg:no-underline"
                      style={headingFont}>
                      {t.label}
                    </button>
                    <p className="flex items-baseline gap-1.5 text-xs text-white/65 sm:text-sm">
                      {applied ? (
                        <>
                          <s className="text-white/45">{inr(fullTotal)}</s>
                          <span className="font-bold text-[#ccf141]">{applied.code}</span>
                        </>
                      ) : (
                        t.gst > 0 && <span>{inr(t.price)} + {t.gstPercent}% GST =</span>
                      )}
                      <span className="text-lg font-black text-[#ccf141] sm:text-xl" style={headingFont}>{inr(total)}</span>
                    </p>
                  </div>

                  <div className="mt-4 space-y-3">
                    <Field
                      id="ny-name"
                      label="Full name"
                      icon={User}
                      placeholder="Full name"
                      value={form.name}
                      onChange={set("name")}
                      onBlur={touch("name")}
                      error={showErr("name")}
                      ok={!errors.name}
                      autoComplete="name"
                      enterKeyHint="next"
                    />
                    <Field
                      id="ny-phone"
                      label="Mobile / WhatsApp number"
                      icon={Phone}
                      prefix="+91"
                      placeholder="WhatsApp number (10 digits)"
                      inputMode="numeric"
                      type="tel"
                      maxLength={10}
                      value={form.phone}
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, "") }))}
                      onBlur={touch("phone")}
                      error={showErr("phone")}
                      ok={!errors.phone}
                      autoComplete="tel-national"
                      enterKeyHint="next"
                    />
                    <Field
                      id="ny-email"
                      label="Email"
                      optional
                      icon={Mail}
                      type="email"
                      placeholder="Email for receipt (optional)"
                      value={form.email}
                      onChange={set("email")}
                      onBlur={touch("email")}
                      error={showErr("email")}
                      ok={!!form.email.trim() && !errors.email}
                      autoComplete="email"
                      enterKeyHint="next"
                    />
                    <Field
                      id="ny-city"
                      label="City"
                      optional
                      icon={MapPin}
                      placeholder="Your city (optional)"
                      maxLength={40}
                      value={form.city}
                      onChange={set("city")}
                      autoComplete="address-level2"
                      enterKeyHint="done"
                    />

                    <div>
                      <label className={`flex cursor-pointer items-center gap-3 px-1 text-xs transition sm:text-[13px] ${showErr("consent") ? "text-red-300" : ""}`}>
                        <input id="ny-consent" type="checkbox" checked={form.consent} onChange={set("consent")} onBlur={touch("consent")}
                          className="h-4 w-4 shrink-0 accent-[#ccf141]" />
                        <span className="text-white/65">
                          I'm 18+ and OK to be contacted. My first name and city may show in the booking pop-up.
                        </span>
                      </label>
                      {showErr("consent") && <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">{errors.consent}</p>}
                    </div>
                  </div>

                    <button
                      type="submit"
                      className="group mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#ccf141] py-4 text-base font-black uppercase tracking-wide text-black shadow-[0_10px_30px_-10px_rgba(204,241,65,0.5)] transition hover:bg-white active:scale-[0.99]"
                      style={headingFont}
                    >
                      Continue to payment
                      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </button>

                  <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-white/55">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#ccf141]" />
                    <span className="font-semibold text-white/75">Secure payment</span>
                    <span aria-hidden="true">·</span>
                    <span>UPI, cards, netbanking via Razorpay</span>
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-white/55">
                    {(
                      <button type="button" onClick={hold} disabled={holding}
                        className="cursor-pointer font-bold text-white underline decoration-white/30 underline-offset-4 transition hover:text-[#ccf141] disabled:opacity-50">
                        {holding ? "Submitting…" : "Submit"}
                      </button>
                    )}
                    <a href={whatsappHref} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-white underline decoration-white/30 underline-offset-4 transition hover:text-[#ccf141]">
                      <MessageCircle className="h-4 w-4 text-[#ccf141]" /> WhatsApp us
                    </a>
                  </div>
                </motion.form>
              ) : (
                <motion.div key="pay" variants={slide} custom={dir} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.25 }}>
                  {/* payment window: one slim neon bar, text on the left, running clock on the right */}
                  <motion.div
                    role="timer"
                    aria-live="off"
                    animate={reduceMotion || expired ? undefined : { boxShadow: ["0 0 8px rgba(204,241,65,0.12)", "0 0 26px rgba(204,241,65,0.45)", "0 0 8px rgba(204,241,65,0.12)"] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 transition-colors duration-500 sm:px-4 ${
                      expired ? "border-red-500/60 bg-red-500/10" : "border-[#ccf141]/50 bg-[#ccf141]/10"
                    }`}
                  >
                    <span className="text-[13px] font-semibold text-white/90 sm:text-sm">
                      {expired ? "Time's up, start again" : "Complete your booking in"}
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span className="relative flex h-5 w-5 items-center justify-center">
                        {!expired && (
                          <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-[#ccf141]/30 motion-reduce:animate-none" />
                        )}
                        <Clock className={`relative h-5 w-5 ${expired ? "text-red-400" : "text-[#ccf141]"}`} strokeWidth={2.25} />
                      </span>
                      <span
                        className={`text-lg font-black tabular-nums leading-none sm:text-xl ${
                          expired
                            ? "text-red-400"
                            : "text-[#ccf141] drop-shadow-[0_0_10px_rgba(204,241,65,0.7)]"
                        } ${!expired && remaining < 5 * 60 * 1000 ? "animate-pulse motion-reduce:animate-none" : ""}`}
                        style={headingFont}
                      >
                        {hms(remaining).split(":").map((part, i) => (
                          <React.Fragment key={i}>
                            {i > 0 && (
                              // the colons blink once a second, like a digital clock
                              <span className={`transition-opacity duration-150 ${blinkOn ? "opacity-100" : "opacity-15"}`}>:</span>
                            )}
                            {part}
                          </React.Fragment>
                        ))}
                      </span>
                    </span>
                  </motion.div>

                  <h3 className="mt-3 text-lg font-black uppercase leading-tight" style={headingFont}>Review your booking</h3>

                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-white/3 px-3 py-2">
                    <User className="h-4 w-4 shrink-0 text-white/40" aria-hidden="true" />
                    <div className="min-w-0 flex-1 leading-snug">
                      <p className="truncate text-sm font-semibold">{form.name.trim()}</p>
                      {/* wraps instead of cutting off: the customer must be able to check their number */}
                      <p className="flex flex-wrap gap-x-2 text-xs text-white/60">
                        <span>+91 {form.phone}</span>
                        {form.email.trim() && <span className="break-all">{form.email.trim()}</span>}
                      </p>
                    </div>
                    <button type="button" onClick={() => goStep(1)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#ccf141] transition hover:text-white">
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                  </div>

                  {/* the bill, shaped like a ticket stub: lines on top, total under the tear line */}
                  <div className="mt-2 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02]">
                    <dl className="space-y-1.5 px-4 pt-3 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-base font-black uppercase tracking-wide" style={headingFont}>{t.label} pass</dt>
                        <dd className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white/70">
                          {count} {count > 1 ? "people" : "person"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3"><dt className="text-white/60">Ticket price</dt><dd className="font-semibold tabular-nums">{inr(t.price)}</dd></div>
                      {t.gst > 0 && (
                        <div className="flex justify-between gap-3"><dt className="text-white/60">GST ({t.gstPercent}%)</dt><dd className="font-semibold tabular-nums">{inr(t.gst)}</dd></div>
                      )}
                      <AnimatePresence initial={false}>
                        {applied && (
                          <motion.div
                            key="discount"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="flex justify-between gap-3 overflow-hidden font-bold text-[#ccf141]"
                          >
                            <dt>Coupon {applied.code}</dt>
                            <dd className="tabular-nums">−{inr(applied.discount)}</dd>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </dl>

                    <div className="relative mt-3" aria-hidden="true">
                      <div className="mx-4 border-t border-dashed border-white/20" />
                      <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full border border-white/10 bg-[#050509]" />
                      <span className="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full border border-white/10 bg-[#050509]" />
                    </div>

                    <div className="flex items-center justify-between gap-3 px-4 py-2.5" aria-live="polite">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-white/50">Total payable</p>
                        {applied && <p className="text-xs text-white/45"><s>{inr(fullTotal)}</s></p>}
                      </div>
                      <motion.p
                        key={total}
                        initial={reduceMotion ? false : { scale: 0.85, opacity: 0.4 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 320, damping: 18 }}
                        className="origin-right text-3xl font-black leading-none text-[#ccf141] drop-shadow-[0_0_14px_rgba(204,241,65,0.35)]"
                        style={headingFont}
                      >
                        {inr(total)}
                      </motion.p>
                    </div>
                  </div>

                  {t.acceptsCoupon && (
                    <NewYearCoupon ticketType={type} applied={applied} onApply={setCoupon} onRemove={() => setCoupon(null)} disabled={paying} />
                  )}

                  {expired ? (
                    <button type="button" onClick={restartCheckout}
                      className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#ccf141] py-3 text-base font-black uppercase tracking-wide text-[#ccf141] transition hover:bg-[#ccf141] hover:text-black active:scale-[0.99]"
                      style={headingFont}>
                      Start again
                    </button>
                  ) : (
                  <button type="button" onClick={pay} disabled={paying}
                    className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#ccf141] py-3 text-base font-black uppercase tracking-wide text-black shadow-[0_10px_30px_-10px_rgba(204,241,65,0.5)] transition hover:bg-white active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                    style={headingFont}>
                    {paying ? <><Loader2 className="h-5 w-5 animate-spin" /> Processing…</> : <><Lock className="h-4 w-4" /> Pay {inr(total)} securely</>}
                  </button>
                  )}

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-white/55">
                    <button type="button" onClick={() => goStep(1)} disabled={paying}
                      className="flex cursor-pointer items-center gap-1.5 font-semibold text-white/60 transition hover:text-white disabled:opacity-40">
                      <ArrowLeft className="h-3.5 w-3.5" /> Back to details
                    </button>
                    <p className="flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#ccf141]" /> Secure payment via Razorpay
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
};

export default PickYourTicket;
