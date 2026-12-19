import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { ShieldCheck, ArrowRight, Check, Lock, AlertCircle } from "lucide-react";
import { getCoreDeal } from "../api/api";
import RazorpayMembershipModal from "./RazorpayMembershipModal";
import { DEFAULT_CORE_DEAL } from "./coreDealDefaults";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };
const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

const CoreDeal = ({
  offerKey = "festival",
  selected = "",
  onSelect = () => {},
  scrollSignal = 0,
  joinSignal = 0,
  part = "all", // "all" | "deal" | "join"
}) => {
  const showDeal = part !== "join";
  const showJoin = part !== "deal";
  const dealRef = useRef(null);
  const joinRef = useRef(null);
  const [deal, setDeal] = useState(DEFAULT_CORE_DEAL);
  const [payOpen, setPayOpen] = useState(false);
  const [enquiry, setEnquiry] = useState({ name: "", phone: "", email: "", programme: "" });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Load the content managed from the dashboard (falls back to defaults)
  useEffect(() => {
    let cancelled = false;
    getCoreDeal(offerKey)
      .then((res) => {
        const data = res.data?.data;
        if (!cancelled && data) setDeal({ ...DEFAULT_CORE_DEAL, ...data });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [offerKey]);

  // Scroll here whenever a "Choose ..." button on the cards is clicked
  useEffect(() => {
    if (!scrollSignal || !showDeal) return;
    dealRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [scrollSignal]);

  // Fixed bottom "Pay" bar: same logic as the Secure button
  useEffect(() => {
    if (!joinSignal || !showJoin) return;
    if (!selected) {
      toast.error("Please choose a programme first");
    }
    (joinRef.current || document.getElementById("core-join"))?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, [joinSignal]);

  const programmes = deal.programmes?.length
    ? deal.programmes
    : DEFAULT_CORE_DEAL.programmes;
  const current = programmes.find((p) => p.id === (selected || enquiry.programme));
  const price = current?.price > 0 ? current.price : deal.price;
  const monthly = Math.round(price / (deal.totalMonths || 1));
  const enquiryProgramme = selected || enquiry.programme;

  const scrollTo = (ref) =>
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });

  const handleSecure = () => {
    if (!selected) {
      dealRef.current?.querySelector("select")?.focus();
      toast.error("Please choose a programme first");
      return;
    }
    const target = joinRef.current || document.getElementById("core-join");
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const validate = (v, prog) => ({
    programme: prog ? "" : "Choose a programme to continue",
    name: v.name.trim().length >= 2 ? "" : "Enter your full name",
    phone: /^[6-9]\d{9}$/.test(v.phone.trim()) ? "" : "Enter a valid 10-digit mobile number",
    email: /\S+@\S+\.\S+/.test(v.email.trim()) ? "" : "Enter a valid email address",
  });
  const errors = validate(enquiry, enquiryProgramme);
  const show = (k) => (touched[k] || submitted) && errors[k];
  const ok = (k) => touched[k] && !errors[k];
  const touch = (k) => setTouched((t) => ({ ...t, [k]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const firstBad = ["programme", "name", "phone", "email"].find((k) => errors[k]);
    if (firstBad) {
      document.getElementById(`core-${firstBad}`)?.focus({ preventScroll: false });
      return;
    }
    if (enquiryProgramme !== selected) onSelect(enquiryProgramme);
    setPayOpen(true);
  };

  const labelCls = "block text-xs font-semibold uppercase tracking-wider text-white/50";
  const fieldBase =
    "w-full rounded-xl border bg-black/40 px-4 py-3.5 text-base text-white placeholder:text-white/30 transition focus:outline-none focus:ring-4";
  const fieldCls = (k) =>
    `${fieldBase} ${
      show(k)
        ? "border-red-400/70 focus:border-red-400 focus:ring-red-400/10"
        : "border-white/10 hover:border-white/25 focus:border-[#ccf141] focus:ring-[#ccf141]/10"
    }`;
  const Err = ({ k }) =>
    show(k) ? (
      <p id={`core-${k}-err`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        {errors[k]}
      </p>
    ) : null;

  const planDetails = {
    name: `${deal.membershipLabel} · ${current?.label || ""}`.trim(),
    price: String(price),
    monthsVal: Number(deal.totalMonths) || 1,
  };

  if (deal.isActive === false) return null;

  return (
    <>
      {/* ───────── The CORE Deal ───────── */}
      {showDeal && (
      <section
        id="core-deal"
        ref={dealRef}
        className="scroll-mt-20 w-full bg-[#080808] text-white py-10 sm:py-16 lg:py-20"
      >
        <div className="w-full max-w-[1240px] mx-auto px-5 sm:px-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 items-stretch">
          <div>
            <h2
              className="text-[28px] sm:text-4xl lg:text-5xl font-black uppercase leading-[1.04] tracking-tight"
              style={headingFont}
            >
              <span className="block text-white">{deal.headingLine1}</span>
              <span className="block text-[#ccf141]">{deal.headingLine2}</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/75">{deal.intro}</p>

            <dl className="mt-6 border-t border-white/15">
              {deal.rows.map((row, i) => (
                <div
                  key={`${row.label}-${i}`}
                  className="flex flex-col items-start gap-0.5 py-3 border-b border-white/15 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-3.5 sm:text-[15px]"
                >
                  <dt className="text-white/60">{row.label}</dt>
                  <dd className="text-white sm:text-right">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="order-first lg:order-none bg-[#ccf141] text-black p-5 sm:p-8 rounded-2xl flex flex-col">
            <p
              className="text-xs font-black uppercase tracking-[0.2em]"
              style={headingFont}
            >
              {deal.membershipLabel}
            </p>
            <p
              className="mt-3 text-5xl sm:text-6xl font-black leading-none"
              style={headingFont}
            >
              {inr(price)}
            </p>
            <p
              className="mt-3 text-base sm:text-lg font-black uppercase leading-tight"
              style={headingFont}
            >
              {deal.durationLine1}
              <br />
              {deal.durationLine2}
            </p>

            <div className="my-5 border-t border-black/80" />

            <label htmlFor="core-programme" className="block text-xs font-semibold">
              Selected programme
            </label>
            <div className="relative mt-1.5">
              <select
                id="core-programme"
                value={selected}
                onChange={(e) => onSelect(e.target.value)}
                className="w-full appearance-none rounded-lg border-2 border-black bg-[#f5f5f5] px-4 py-3.5 pr-10 text-base font-bold text-black cursor-pointer focus:outline-none focus:ring-2 focus:ring-black/40"
              >
                <option value="">Choose a programme</option>
                {programmes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 9l7 7 7-7" />
              </svg>
            </div>

            <p className="mt-4 text-xs sm:text-sm leading-relaxed">
              Approx. {inr(monthly)}/month across {deal.totalMonths} months.
              Equivalent cost only: the membership is charged as one full-plan
              payment.
            </p>

            <button
              type="button"
              onClick={handleSecure}
              className="mt-5 lg:mt-auto w-full rounded-xl bg-[#0a0a0a] py-4 text-sm sm:text-base font-black uppercase tracking-wide text-[#ccf141] hover:bg-black transition-colors cursor-pointer"
              style={headingFont}
            >
              Secure my CORE membership
            </button>
          </div>
        </div>
      </section>
      )}

      {/* ───────── Join form ───────── */}
      {showJoin && (
      <section
        id="core-join"
        ref={joinRef}
        className="scroll-mt-20 w-full bg-[#080808] text-white py-10 sm:py-16 lg:py-20"
      >
        <div className="w-full max-w-[1100px] mx-auto px-5 sm:px-8">
          <h2
            className="text-2xl sm:text-4xl lg:text-[42px] font-black uppercase leading-[1.05] tracking-tight"
            style={headingFont}
          >
            <span className="block text-white">{deal.joinHeadingLine1}</span>
            <span className="block text-[#ccf141]">{deal.joinHeadingLine2}</span>
          </h2>

          <div className="mt-8 sm:mt-10 overflow-hidden rounded-3xl border border-white/10 bg-[#0e0e0e] shadow-[0_24px_70px_-30px_rgba(0,0,0,0.9)] grid md:grid-cols-[0.85fr_1.15fr]">
            {/* Summary — updates live as the programme changes */}
            <div className="relative p-5 sm:p-8 flex flex-col bg-gradient-to-b from-[#ccf141]/[0.07] to-transparent border-b border-white/10 md:border-b-0 md:border-r">
              <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#ccf141]/70 to-transparent" />
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ccf141]" style={headingFont}>
                {deal.membershipLabel}
              </p>
              <p className={`mt-1.5 text-sm ${current ? "text-white" : "text-white/45"}`}>
                {current ? current.label : "No programme selected yet"}
              </p>

              <p className="mt-4 md:mt-6 text-4xl sm:text-6xl font-black leading-none tracking-tight" style={headingFont}>
                {inr(price)}
              </p>
              <p className="mt-2.5 text-sm text-white/55">About {inr(monthly)}/month</p>

              <dl className="hidden md:block mt-6 divide-y divide-white/10 border-t border-white/10 text-sm">
                <div className="flex items-center justify-between py-3">
                  <dt className="text-white/55">Duration</dt>
                  <dd className="font-medium text-white">{deal.totalMonths} months</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-white/55">Plan</dt>
                  <dd className="font-medium text-white">{deal.durationLine1}</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-white/55">Payment</dt>
                  <dd className="font-medium text-white">One-time</dd>
                </div>
              </dl>

              <p className="mt-auto pt-4 md:pt-5 hidden md:flex items-center gap-2 text-sm text-white/55">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#ccf141]" />
                UPI, cards &amp; netbanking via Razorpay
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-8 flex flex-col">
              {/* Step 1 */}
              <div>
                <p className={labelCls}>
                  <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#ccf141] text-[11px] font-black text-black">1</span>
                  Choose your programme
                </p>
                <div
                  id="core-programme"
                  tabIndex={-1}
                  className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 outline-none"
                  role="radiogroup"
                  aria-label="Programme"
                  aria-invalid={!!show("programme")}
                >
                  {programmes.map((p) => {
                    const active = enquiryProgramme === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setEnquiry({ ...enquiry, programme: p.id });
                          touch("programme");
                          onSelect(p.id);
                        }}
                        className={`relative flex items-center justify-between gap-2 rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition cursor-pointer ${
                          active
                            ? "border-[#ccf141] bg-[#ccf141]/10 text-white"
                            : show("programme")
                              ? "border-red-400/60 text-white/80"
                              : "border-white/15 text-white/75 hover:border-white/40 hover:text-white"
                        }`}
                      >
                        <span>{p.label}</span>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                            active ? "border-[#ccf141] bg-[#ccf141]" : "border-white/25"
                          }`}
                        >
                          {active && <Check className="h-3 w-3 text-black" strokeWidth={4} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <Err k="programme" />
              </div>

              {/* Step 2 */}
              <p className={`${labelCls} mt-7`}>
                <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#ccf141] text-[11px] font-black text-black">2</span>
                Your details
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="core-name" className="sr-only">Full name</label>
                  <div className="relative">
                    <input
                      id="core-name"
                      type="text"
                      autoComplete="name"
                      enterKeyHint="next"
                      value={enquiry.name}
                      onChange={(e) => setEnquiry({ ...enquiry, name: e.target.value })}
                      onBlur={() => touch("name")}
                      aria-invalid={!!show("name")}
                      aria-describedby={show("name") ? "core-name-err" : undefined}
                      placeholder="Full name"
                      className={`${fieldCls("name")} pr-11`}
                    />
                    {ok("name") && <Check className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#ccf141]" strokeWidth={3} />}
                  </div>
                  <Err k="name" />
                </div>

                <div>
                  <label htmlFor="core-phone" className="sr-only">Mobile number</label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-white/50">+91</span>
                    <input
                      id="core-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      enterKeyHint="next"
                      maxLength={10}
                      value={enquiry.phone}
                      onChange={(e) =>
                        setEnquiry({ ...enquiry, phone: e.target.value.replace(/\D/g, "") })
                      }
                      onBlur={() => touch("phone")}
                      aria-invalid={!!show("phone")}
                      aria-describedby={show("phone") ? "core-phone-err" : undefined}
                      placeholder="Mobile number"
                      className={`${fieldCls("phone")} pl-14 pr-11`}
                    />
                    {ok("phone") && <Check className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#ccf141]" strokeWidth={3} />}
                  </div>
                  <Err k="phone" />
                </div>

                <div>
                  <label htmlFor="core-email" className="sr-only">Email</label>
                  <div className="relative">
                    <input
                      id="core-email"
                      type="email"
                      autoComplete="email"
                      enterKeyHint="go"
                      value={enquiry.email}
                      onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })}
                      onBlur={() => touch("email")}
                      aria-invalid={!!show("email")}
                      aria-describedby={show("email") ? "core-email-err" : undefined}
                      placeholder="Email address"
                      className={`${fieldCls("email")} pr-11`}
                    />
                    {ok("email") && <Check className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#ccf141]" strokeWidth={3} />}
                  </div>
                  <Err k="email" />
                </div>
              </div>

              <button
                type="submit"
                className="group mt-7 md:mt-auto w-full flex items-center justify-center gap-2 rounded-xl bg-[#ccf141] py-4 text-sm sm:text-base font-black uppercase tracking-wide text-black shadow-[0_10px_30px_-10px_rgba(204,241,65,0.5)] hover:bg-white active:scale-[0.99] transition cursor-pointer"
                style={headingFont}
              >
                Continue to pay {inr(price)}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-white/40">
                <Lock className="h-3 w-3" />
                Payments are encrypted and secured by Razorpay
              </p>
            </form>
          </div>
        </div>
      </section>
      )}

      {showJoin && payOpen && (
        <RazorpayMembershipModal
          isOpen={payOpen}
          onClose={() => setPayOpen(false)}
          planDetails={planDetails}
          source={offerKey}
          prefill={{
            name: enquiry.name.trim(),
            phone: enquiry.phone.trim(),
            email: enquiry.email.trim(),
          }}
        />
      )}
    </>
  );
};

export default CoreDeal;
