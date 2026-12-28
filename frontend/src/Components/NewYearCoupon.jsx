import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BadgePercent, Check, Loader2 } from "lucide-react";
import { checkNewYearCoupon } from "../api/api";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };
const rupees = (n) => `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

// Coupon box on "Review & pay". The server decides whether a code is valid and how much it takes off.
const NewYearCoupon = ({ ticketType, applied, onApply, onRemove, disabled }) => {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const reduceMotion = useReducedMotion();

  const apply = async (e) => {
    e.preventDefault();
    if (!code) return setError("Enter a coupon code");
    setChecking(true);
    setError("");
    try {
      const { data } = await checkNewYearCoupon({ code, ticketType });
      onApply({ code: data.code, discount: data.discount, ticketType });
      setCode("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not check the code. Please try again.");
    } finally {
      setChecking(false);
    }
  };

  if (applied) {
    return (
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        role="status"
        className="relative mt-2 flex items-center gap-3 overflow-hidden rounded-xl border border-[#ccf141] bg-[#ccf141]/10 px-3 py-2 shadow-[0_0_28px_rgba(204,241,65,0.22)]"
      >
        {!reduceMotion && (
          // one light sweep across the card when the code is accepted
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#ccf141]/35 to-transparent"
            initial={{ x: "-150%" }}
            animate={{ x: "420%" }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        )}
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ccf141] text-black">
          <Check className="h-4 w-4" strokeWidth={3} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black uppercase tracking-wider text-white" style={headingFont}>{applied.code} applied</p>
          <p className="text-xs font-semibold text-[#ccf141]">You save {rupees(applied.discount)}</p>
        </div>
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          className="shrink-0 cursor-pointer text-xs font-bold uppercase tracking-wide text-white/55 underline underline-offset-4 transition hover:text-white disabled:opacity-40"
        >
          Remove
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={apply} noValidate className="mt-2">
      <label htmlFor="ny-coupon" className="sr-only">Coupon code</label>
      <div className={`flex items-center gap-2 rounded-xl border border-dashed bg-black p-1 pl-3 transition focus-within:ring-2 ${
        error ? "border-red-500/70 focus-within:ring-red-500/20" : "border-[#ccf141]/45 focus-within:border-[#ccf141] focus-within:ring-[#ccf141]/20"
      }`}>
        <BadgePercent className="h-4 w-4 shrink-0 text-[#ccf141]" aria-hidden="true" />
        <input
          id="ny-coupon"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase().replace(/\s/g, ""));
            setError("");
          }}
          placeholder="Coupon code"
          maxLength={20}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          enterKeyHint="go"
          aria-invalid={!!error}
          aria-describedby={error ? "ny-coupon-err" : undefined}
          className="min-w-0 flex-1 bg-transparent px-1 text-base font-bold tracking-[0.2em] text-white placeholder:font-normal placeholder:tracking-normal placeholder:text-white/35 focus:outline-none"
        />
        <button
          type="submit"
          disabled={checking || disabled || !code}
          className="flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#ccf141] px-4 py-2 text-sm font-black uppercase tracking-wide text-black transition hover:bg-white active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
          style={headingFont}
        >
          {checking ? <Loader2 className="h-4 w-4 animate-spin" aria-label="Checking" /> : "Apply"}
        </button>
      </div>
      {error && (
        <p id="ny-coupon-err" role="alert" className="mt-2 px-1 text-xs font-medium text-red-400">
          {error}
        </p>
      )}
    </form>
  );
};

export default NewYearCoupon;
