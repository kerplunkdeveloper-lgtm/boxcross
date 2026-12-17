import React, { useEffect, useState } from "react";
import { Save, Loader2, Plus, Trash2, ExternalLink, RefreshCw } from "lucide-react";
import { toast } from "react-hot-toast";
import { getCoreDealAdmin, saveCoreDeal } from "../api/api";
import { DEFAULT_CORE_DEAL } from "../Components/coreDealDefaults";

const OFFERS = {
  festival: { title: "Festival Sale", livePath: "/biggest-festival-sales" },
  newyear: { title: "New Year Offer", livePath: "/newyear-offer" },
};

// Programme ids are tied to the cards in WorkFormatOffer.jsx
const FIXED_IDS = ["boxing", "strength-training", "hyrox"];

const inputCls =
  "w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#ccf141]";
const labelCls = "block text-xs font-semibold text-neutral-400 mb-1.5";

const Field = ({ label, children, hint }) => (
  <div>
    <label className={labelCls}>{label}</label>
    {children}
    {hint && <p className="mt-1 text-[11px] text-neutral-500">{hint}</p>}
  </div>
);

const DashboardCoreDeal = ({ offerKey = "festival" }) => {
  const meta = OFFERS[offerKey];
  const [form, setForm] = useState(DEFAULT_CORE_DEAL);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getCoreDealAdmin(offerKey);
      const data = res.data?.data;
      setForm(data ? { ...DEFAULT_CORE_DEAL, ...data } : DEFAULT_CORE_DEAL);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not load deal");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offerKey]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setRow = (i, k, v) =>
    set("rows", form.rows.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)));
  const setProg = (i, k, v) =>
    set(
      "programmes",
      form.programmes.map((p, idx) => (idx === i ? { ...p, [k]: v } : p))
    );

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.programmes.length) return toast.error("Add at least one programme");
    if (form.programmes.some((p) => !p.id || !p.label.trim())) {
      return toast.error("Every programme needs an id and a label");
    }
    setSaving(true);
    try {
      const res = await saveCoreDeal(offerKey, {
        ...form,
        price: Number(form.price) || 0,
        totalMonths: Number(form.totalMonths) || 1,
        programmes: form.programmes.map((p) => ({
          ...p,
          price: Number(p.price) || 0,
        })),
      });
      setForm({ ...DEFAULT_CORE_DEAL, ...res.data.data });
      toast.success("Saved. Live on the customer page.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-[#ccf141]" />
      </div>
    );
  }

  const card = "bg-[#0d0d0d] border border-white/10 rounded-2xl p-5 sm:p-6";
  const h3 = "text-sm font-bold text-white mb-4";

  return (
    <form onSubmit={handleSave} className="space-y-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{meta.title} · CORE Deal</h1>
          <p className="text-sm text-neutral-400 mt-1">
            Everything here shows on the customer page under the programme cards.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={meta.livePath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-neutral-200 hover:bg-white/10"
          >
            <ExternalLink className="w-4 h-4 text-[#ccf141]" /> View Live
          </a>
          <button
            type="button"
            onClick={load}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 cursor-pointer"
            title="Reload"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#ccf141] hover:bg-lime-300 disabled:opacity-60 text-black font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save
          </button>
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-sm text-neutral-300 cursor-pointer">
        <input
          type="checkbox"
          checked={form.isActive !== false}
          onChange={(e) => set("isActive", e.target.checked)}
          className="accent-[#ccf141] w-4 h-4"
        />
        Show this section on the customer page
      </label>

      {/* Deal heading + rows */}
      <section className={card}>
        <h3 className={h3}>Deal details (left side)</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Heading line 1 (white)">
            <input className={inputCls} value={form.headingLine1} onChange={(e) => set("headingLine1", e.target.value)} />
          </Field>
          <Field label="Heading line 2 (neon green)">
            <input className={inputCls} value={form.headingLine2} onChange={(e) => set("headingLine2", e.target.value)} />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Intro text">
            <input className={inputCls} value={form.intro} onChange={(e) => set("intro", e.target.value)} />
          </Field>
        </div>

        <div className="mt-5 space-y-2">
          <p className={labelCls}>Detail rows</p>
          {form.rows.map((row, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input className={inputCls} placeholder="Label" value={row.label} onChange={(e) => setRow(i, "label", e.target.value)} />
              <input className={inputCls} placeholder="Value" value={row.value} onChange={(e) => setRow(i, "value", e.target.value)} />
              <button
                type="button"
                onClick={() => set("rows", form.rows.filter((_, idx) => idx !== i))}
                className="p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer"
                title="Remove row"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => set("rows", [...form.rows, { label: "", value: "" }])}
            className="inline-flex items-center gap-1.5 text-sm text-[#ccf141] cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add row
          </button>
        </div>
      </section>

      {/* Price card */}
      <section className={card}>
        <h3 className={h3}>Membership card (right side)</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Field label="Card label">
            <input className={inputCls} value={form.membershipLabel} onChange={(e) => set("membershipLabel", e.target.value)} />
          </Field>
          <Field label="Default price (₹)">
            <input type="number" min="0" className={inputCls} value={form.price} onChange={(e) => set("price", e.target.value)} />
          </Field>
          <Field label="Total months">
            <input type="number" min="1" className={inputCls} value={form.totalMonths} onChange={(e) => set("totalMonths", e.target.value)} />
          </Field>
          <span />
          <Field label="Duration line 1">
            <input className={inputCls} value={form.durationLine1} onChange={(e) => set("durationLine1", e.target.value)} />
          </Field>
          <Field label="Duration line 2">
            <input className={inputCls} value={form.durationLine2} onChange={(e) => set("durationLine2", e.target.value)} />
          </Field>
        </div>
      </section>

      {/* Programmes */}
      <section className={card}>
        <h3 className={h3}>Programme dropdown</h3>
        <p className="text-xs text-neutral-500 mb-3">
          The id must match a card on the page (boxing, strength-training, hyrox) for the
          "Choose" buttons to select it. Price 0 = use the default price.
        </p>
        <div className="space-y-2">
          {form.programmes.map((p, i) => (
            <div key={i} className="grid grid-cols-[1fr_1.4fr_120px_auto] gap-2">
              <input
                className={inputCls}
                placeholder="id"
                value={p.id}
                list="core-programme-ids"
                onChange={(e) => setProg(i, "id", e.target.value.trim().toLowerCase())}
              />
              <input className={inputCls} placeholder="Label" value={p.label} onChange={(e) => setProg(i, "label", e.target.value)} />
              <input type="number" min="0" className={inputCls} placeholder="Price" value={p.price} onChange={(e) => setProg(i, "price", e.target.value)} />
              <button
                type="button"
                onClick={() => set("programmes", form.programmes.filter((_, idx) => idx !== i))}
                className="p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer"
                title="Remove programme"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <datalist id="core-programme-ids">
            {FIXED_IDS.map((id) => (
              <option key={id} value={id} />
            ))}
          </datalist>
          <button
            type="button"
            onClick={() => set("programmes", [...form.programmes, { id: "", label: "", price: 0 }])}
            className="inline-flex items-center gap-1.5 text-sm text-[#ccf141] cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add programme
          </button>
        </div>
      </section>

      {/* Join + enquiry */}
      <section className={card}>
        <h3 className={h3}>Join section heading</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Join heading line 1 (white)">
            <input className={inputCls} value={form.joinHeadingLine1} onChange={(e) => set("joinHeadingLine1", e.target.value)} />
          </Field>
          <Field label="Join heading line 2 (neon green)">
            <input className={inputCls} value={form.joinHeadingLine2} onChange={(e) => set("joinHeadingLine2", e.target.value)} />
          </Field>
        </div>
      </section>
    </form>
  );
};

export default DashboardCoreDeal;
