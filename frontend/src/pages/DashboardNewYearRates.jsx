import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { Loader2, Save, User, RotateCcw } from "lucide-react";
import { getNewYearRates, updateNewYearRates } from "../api/api";

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const inputCls =
  "w-full rounded-lg border border-white/15 bg-black px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-[#ccf141] focus:outline-none";

const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-white/60">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-[11px] text-white/40">{hint}</span>}
  </label>
);

const TITLES = { solo: "Stag pass", couple: "Couple pass", group: "Group pass" };

// Small copy of the public rate card so changes can be checked before saving
const Preview = ({ pass, gstLabel }) => (
  <div className="overflow-hidden rounded-lg border-2 border-[#ccf141] bg-[#d4ff00] text-black">
    <div className="bg-[#161616] py-1.5 text-center text-[11px] font-black uppercase tracking-[0.25em] text-[#ccf141]">
      {pass.cardTitle || "—"}
    </div>
    <div className="flex flex-col items-center px-2 py-3">
      {Number(pass.strikePrice) > Number(pass.price) && (
        <span className="text-xs font-bold text-black/55 line-through">{inr(pass.strikePrice)}</span>
      )}
      <span className="flex items-baseline gap-1">
        <span className="text-2xl font-black leading-none">{inr(pass.price)}</span>
        {pass.showGst && <span className="text-[10px] font-black uppercase">{gstLabel}</span>}
      </span>
      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#161616] py-0.5 pl-1.5 pr-2.5">
        <span className="flex -space-x-1">
          {Array.from({ length: Math.min(Number(pass.people) || 1, 8) }).map((_, n) => (
            <span key={n} className="flex h-4 w-4 items-center justify-center rounded-full border border-[#161616] bg-[#ccf141]">
              <User className="h-2.5 w-2.5 text-black" strokeWidth={3} />
            </span>
          ))}
        </span>
        <span className="text-[10px] font-black uppercase tracking-wider text-[#ccf141]">
          {pass.tag || `${pass.label} (${pass.people} ${Number(pass.people) > 1 ? "people" : "person"})`}
        </span>
      </span>
    </div>
  </div>
);

const DashboardNewYearRates = () => {
  const [data, setData] = useState(null);
  const [orig, setOrig] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () =>
    getNewYearRates()
      .then((r) => {
        setData(r.data.data);
        setOrig(JSON.stringify(r.data.data));
      })
      .catch((e) => toast.error(e.response?.data?.message || "Could not load rates"));

  useEffect(() => {
    load();
  }, []);

  const dirty = useMemo(() => !!data && JSON.stringify(data) !== orig, [data, orig]);

  const setDisplay = (k) => (e) => setData((d) => ({ ...d, display: { ...d.display, [k]: e.target.value } }));
  const setPass = (key, k, isCheck) => (e) =>
    setData((d) => ({
      ...d,
      passes: d.passes.map((p) => (p.key === key ? { ...p, [k]: isCheck ? e.target.checked : e.target.value } : p)),
    }));

  const save = async () => {
    setSaving(true);
    try {
      const r = await updateNewYearRates(data);
      setData(r.data.data);
      setOrig(JSON.stringify(r.data.data));
      toast.success("Rates saved. The website is updated.");
    } catch (e) {
      toast.error(e.response?.data?.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  if (!data) {
    return (
      <div className="flex items-center justify-center p-16 text-white/60">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading rates…
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 pb-28 text-white sm:p-6">
      <div>
        <h1 className="text-2xl font-bold">NewYear Rates</h1>
        <p className="text-sm text-white/55">
          Controls the "Choose your pass" section and what customers are charged at checkout. Price is for the whole pass.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {data.passes.map((p) => (
          <div key={p.key} className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
            <h2 className="text-sm font-black uppercase tracking-widest text-[#ccf141]">{TITLES[p.key]}</h2>

            <Preview pass={p} gstLabel={data.display.gstLabel} />

            <div className="grid grid-cols-2 gap-3">
              <Field label="Price (₹)">
                <input className={inputCls} type="number" min="1" inputMode="numeric" value={p.price} onChange={setPass(p.key, "price")} />
              </Field>
              <Field label="People">
                <input className={inputCls} type="number" min="1" max="50" inputMode="numeric" value={p.people} onChange={setPass(p.key, "people")} />
              </Field>
            </div>
            <Field label="Card title" hint='Header of the rate card, e.g. "Stag entry"'>
              <input className={inputCls} maxLength={30} value={p.cardTitle} onChange={setPass(p.key, "cardTitle")} />
            </Field>
            <Field label="Ticket name" hint='Shown at checkout, receipt and WhatsApp, e.g. "Stag"'>
              <input className={inputCls} maxLength={20} value={p.label} onChange={setPass(p.key, "label")} />
            </Field>
            <Field label="Pill text" hint='Leave blank to show "Stag (1 person)" automatically'>
              <input className={inputCls} maxLength={30} placeholder="e.g. Single pasanga" value={p.tag} onChange={setPass(p.key, "tag")} />
            </Field>
            <Field label="Crossed-out price (optional)" hint="Shown struck through above the price. Must be higher than the price.">
              <input className={inputCls} type="number" min="0" inputMode="numeric" placeholder="none" value={p.strikePrice || ""} onChange={setPass(p.key, "strikePrice")} />
            </Field>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-[#ccf141]" checked={!!p.showGst} onChange={setPass(p.key, "showGst", true)} />
              Show "{data.display.gstLabel}" next to the price
            </label>
          </div>
        ))}
      </div>

      <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
        <h2 className="text-sm font-black uppercase tracking-widest text-[#ccf141]">Section text</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Heading" hint="Last word is highlighted in lime">
            <input className={inputCls} maxLength={60} value={data.display.heading} onChange={setDisplay("heading")} />
          </Field>
          <Field label="GST label">
            <input className={inputCls} maxLength={15} value={data.display.gstLabel} onChange={setDisplay("gstLabel")} />
          </Field>
          <Field label="Perk line 1">
            <input className={inputCls} maxLength={60} value={data.display.perkLine1} onChange={setDisplay("perkLine1")} />
          </Field>
          <Field label="Perk line 2">
            <input className={inputCls} maxLength={60} value={data.display.perkLine2} onChange={setDisplay("perkLine2")} />
          </Field>
          <Field label="Bottom pill" hint="Leave blank to hide the lime pill">
            <input className={inputCls} maxLength={60} value={data.display.pillText} onChange={setDisplay("pillText")} />
          </Field>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
        <h2 className="text-sm font-black uppercase tracking-widest text-[#ccf141]">"Fast filling" badge</h2>
        <p className="text-sm text-white/55">
          Shows automatically on the website once enough tickets are really sold. It counts people on <b>paid</b> tickets,
          so it can never show before it is true. It only controls the badge; it does not stop sales.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Total spots (people)" hint="Whole night capacity. 0 = badge off.">
            <input className={inputCls} type="number" min="0" inputMode="numeric" value={data.fill?.capacity ?? 0}
              onChange={(e) => setData((d) => ({ ...d, fill: { ...d.fill, capacity: e.target.value } }))} />
          </Field>
          <Field label="Show badge from (% sold)" hint="e.g. 50 = badge appears once half the spots are sold">
            <input className={inputCls} type="number" min="1" max="100" inputMode="numeric" value={data.fill?.fastFillingPercent ?? 50}
              onChange={(e) => setData((d) => ({ ...d, fill: { ...d.fill, fastFillingPercent: e.target.value } }))} />
          </Field>
          <div className="rounded-lg border border-white/10 bg-black/40 p-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/60">Sold right now</p>
            <p className="mt-1 text-2xl font-black text-white">{data.sold ?? 0} <span className="text-sm font-semibold text-white/50">people</span></p>
            {Number(data.fill?.capacity) > 0 && (
              <p className="mt-1 text-xs text-white/55">
                {Math.min(100, Math.round(((data.sold ?? 0) / Number(data.fill.capacity)) * 100))}% of {data.fill.capacity} ·{" "}
                {Math.round(((data.sold ?? 0) / Number(data.fill.capacity)) * 100) >= Number(data.fill.fastFillingPercent || 50)
                  ? "badge is ON"
                  : "badge is off for now"}
              </p>
            )}
          </div>
        </div>
      </div>

      <p className="text-xs text-white/45">
        New prices apply to new bookings only. Tickets already paid keep the amount they were charged.
      </p>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-end gap-3 border-t border-white/10 bg-black/90 px-4 py-3 backdrop-blur sm:left-auto sm:right-0 sm:rounded-tl-2xl sm:border-l sm:px-6">
        {dirty && (
          <button type="button" onClick={() => setData(JSON.parse(orig))}
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold text-white/80 hover:border-white/50">
            <RotateCcw className="h-4 w-4" /> Discard
          </button>
        )}
        <button type="button" onClick={save} disabled={!dirty || saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[#ccf141] px-6 py-2.5 text-sm font-bold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving…" : "Save rates"}
        </button>
      </div>
    </div>
  );
};

export default DashboardNewYearRates;
