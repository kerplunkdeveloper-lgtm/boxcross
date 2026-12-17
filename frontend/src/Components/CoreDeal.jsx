import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { ShieldCheck, ArrowRight } from "lucide-react";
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
}) => {
  const dealRef = useRef(null);
  const joinRef = useRef(null);
  const [deal, setDeal] = useState(DEFAULT_CORE_DEAL);
  const [payOpen, setPayOpen] = useState(false);
  const [enquiry, setEnquiry] = useState({ name: "", phone: "", email: "", programme: "" });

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
    if (!scrollSignal) return;
    dealRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [scrollSignal]);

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
    scrollTo(joinRef);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!enquiryProgramme) return toast.error("Please choose a programme");
    if (!enquiry.name.trim()) return toast.error("Please enter your name");
    if (!/^[6-9]\d{9}$/.test(enquiry.phone.trim())) {
      return toast.error("Enter a valid 10-digit mobile number");
    }
    if (!/\S+@\S+\.\S+/.test(enquiry.email.trim())) {
      return toast.error("Enter a valid email address");
    }
    if (enquiryProgramme !== selected) onSelect(enquiryProgramme);
    setPayOpen(true);
  };

  const fieldCls =
    "w-full rounded-lg border border-white/15 bg-[#0a0a0a] px-4 py-3.5 text-base text-white placeholder:text-white/35 focus:outline-none focus:border-[#ccf141]";

  const planDetails = {
    name: `${deal.membershipLabel} · ${current?.label || ""}`.trim(),
    price: String(price),
    monthsVal: Number(deal.totalMonths) || 1,
  };

  if (deal.isActive === false) return null;

  return (
    <>
      {/* ───────── The CORE Deal ───────── */}
      <section
        id="core-deal"
        ref={dealRef}
        className="scroll-mt-20 w-full bg-[#080808] text-white py-12 sm:py-16 lg:py-20"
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

          <div className="bg-[#ccf141] text-black p-5 sm:p-8 rounded-2xl flex flex-col">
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

      {/* ───────── Join form ───────── */}
      <section
        id="core-join"
        ref={joinRef}
        className="scroll-mt-20 w-full bg-[#080808] text-white pb-12 sm:pb-16 lg:pb-20"
      >
        <div className="w-full max-w-[1240px] mx-auto px-5 sm:px-10">
          <h2
            className="text-[28px] sm:text-4xl lg:text-5xl font-black uppercase leading-[1.04] tracking-tight"
            style={headingFont}
          >
            <span className="block text-white">{deal.joinHeadingLine1}</span>
            <span className="block text-[#ccf141]">{deal.joinHeadingLine2}</span>
          </h2>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 items-stretch">
            {/* Summary */}
            <div className="rounded-2xl border border-[#ccf141]/40 bg-[#0d0f08] p-5 sm:p-8 flex flex-col">
              <p
                className="text-base font-black uppercase tracking-wide"
                style={headingFont}
              >
                {deal.membershipLabel}
              </p>
              <p className="mt-1 text-sm text-white/60 uppercase">
                {current ? current.label : "Select a programme"} · {deal.totalMonths} months
              </p>
              <p
                className="mt-5 text-5xl sm:text-6xl font-black leading-none"
                style={headingFont}
              >
                {inr(price)}
              </p>
              <p className="mt-3 text-sm text-white/55">
                About {inr(monthly)}/month · {deal.durationLine1}
              </p>
              <p className="mt-auto pt-6 flex items-center gap-2 text-sm text-white/70">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#ccf141]" />
                Secure Razorpay checkout
              </p>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-white/10 bg-[#121212] p-5 sm:p-8 flex flex-col justify-center"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  aria-label="Full name"
                  autoComplete="name"
                  value={enquiry.name}
                  onChange={(e) => setEnquiry({ ...enquiry, name: e.target.value })}
                  placeholder="Full name"
                  className={fieldCls}
                />
                <select
                  aria-label="Programme"
                  value={enquiryProgramme}
                  onChange={(e) => {
                    setEnquiry({ ...enquiry, programme: e.target.value });
                    onSelect(e.target.value);
                  }}
                  className={`${fieldCls} cursor-pointer`}
                >
                  <option value="">Choose a programme</option>
                  {programmes.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  aria-label="Mobile number"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  value={enquiry.phone}
                  onChange={(e) =>
                    setEnquiry({ ...enquiry, phone: e.target.value.replace(/\D/g, "") })
                  }
                  placeholder="Mobile number"
                  className={fieldCls}
                />
                <input
                  type="email"
                  aria-label="Email"
                  autoComplete="email"
                  value={enquiry.email}
                  onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })}
                  placeholder="Email"
                  className={fieldCls}
                />
              </div>

              <button
                type="submit"
                className="group mt-5 w-full flex items-center justify-center gap-2 rounded-xl bg-[#ccf141] py-4 text-sm sm:text-base font-black uppercase tracking-wide text-black hover:bg-white transition-colors cursor-pointer"
                style={headingFont}
              >
                Continue to pay {inr(price)}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {payOpen && (
        <RazorpayMembershipModal
          isOpen={payOpen}
          onClose={() => setPayOpen(false)}
          planDetails={planDetails}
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
