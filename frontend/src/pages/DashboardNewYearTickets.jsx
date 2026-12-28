import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import jsQR from "jsqr";
import {
  Search, ScanLine, X, QrCode, Trash2, CheckCircle2, AlertTriangle, Users, IndianRupee, Ticket, UserCheck, Keyboard, MessageCircle,
} from "lucide-react";
import { getNewYearTickets, checkInNewYearTicket, deleteNewYearTicket, resendNewYearTicket } from "../api/api";
import TicketQR from "../Components/TicketQR";

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const STATUS = {
  success: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  pending: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  failed: "bg-red-500/15 text-red-400 border-red-500/30",
  enquiry: "bg-sky-500/15 text-sky-400 border-sky-500/30",
};
const fmt = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";

/* ───────── Scanner: camera QR + typed / USB-scanner input ───────── */
const ScanModal = ({ onClose, onDone }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const busyRef = useRef(false);
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null); // {ok, message, data}
  const [camErr, setCamErr] = useState("");

  const submit = useCallback(async (raw) => {
    const value = String(raw || "").trim();
    if (!value || busyRef.current) return;
    busyRef.current = true;
    try {
      const { data } = await checkInNewYearTicket({ code: value });
      setResult({ ok: true, message: data.message, data: data.data });
      onDone();
    } catch (e) {
      const r = e.response?.data;
      setResult({ ok: false, status: r?.status, message: r?.message || "Check-in failed", data: r?.data });
    }
    setCode("");
    // pause so the same QR isn't scanned repeatedly
    setTimeout(() => { busyRef.current = false; }, 2500);
  }, [onDone]);

  useEffect(() => {
    let raf;
    let stopped = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (stopped) return stream.getTracks().forEach((t) => t.stop());
        streamRef.current = stream;
        const v = videoRef.current;
        v.srcObject = stream;
        await v.play();
        const c = canvasRef.current;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        const tick = () => {
          if (stopped) return;
          if (v.readyState === v.HAVE_ENOUGH_DATA && !busyRef.current) {
            c.width = v.videoWidth;
            c.height = v.videoHeight;
            ctx.drawImage(v, 0, 0, c.width, c.height);
            const img = ctx.getImageData(0, 0, c.width, c.height);
            const hit = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
            if (hit?.data) submit(hit.data);
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        setCamErr("Camera not available. Type the ticket number (e.g. BXC-001) below instead.");
      }
    })();
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [submit]);

  const tone = result ? (result.ok ? "border-emerald-500 bg-emerald-500/10" : "border-red-500 bg-red-500/10") : "";

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#0c0c10] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h3 className="flex items-center gap-2 text-lg font-bold"><ScanLine className="h-5 w-5 text-[#ccf141]" /> Scan ticket</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 hover:bg-white/10"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-5">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-black">
            <video ref={videoRef} muted playsInline className="h-full w-full object-cover" />
            <canvas ref={canvasRef} className="hidden" />
            {!camErr && <span className="pointer-events-none absolute inset-8 rounded-2xl border-2 border-[#ccf141]/80" />}
            {camErr && <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-white/70">{camErr}</p>}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); submit(code); }} className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Keyboard className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input autoFocus value={code} onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Ticket no. e.g. BXC-001 (or scan the QR)"
                className="w-full rounded-lg border border-white/15 bg-black py-3 pl-9 pr-3 text-sm tracking-wider focus:border-[#ccf141] focus:outline-none" />
            </div>
            <button type="submit" className="rounded-lg bg-[#ccf141] px-4 text-sm font-bold text-black">Check in</button>
          </form>

          <AnimatePresence>
            {result && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className={`mt-4 rounded-xl border p-4 ${tone}`}>
                <p className="flex items-center gap-2 font-bold">
                  {result.ok ? <CheckCircle2 className="h-5 w-5 text-emerald-400" /> : <AlertTriangle className="h-5 w-5 text-red-400" />}
                  {result.message}
                </p>
                {result.data && (
                  <p className="mt-1 text-sm text-white/75">
                    {result.data.ticketNo ? `${result.data.ticketNo} · ` : ""}{result.data.name}{result.data.city ? ` (${result.data.city})` : ""} · {result.data.ticketType} · {result.data.checkedInCount}/{result.data.people} in
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

/* ───────── Page ───────── */
const DashboardNewYearTickets = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [scan, setScan] = useState(false);
  const [qrFor, setQrFor] = useState(null);

  const load = useCallback(async (spin) => {
    try {
      if (spin) setLoading(true);
      const { data } = await getNewYearTickets();
      if (data.success) setRows(data.data);
    } catch {
      toast.error("Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(true); }, [load]);

  const stats = useMemo(() => {
    const paid = rows.filter((r) => r.paymentStatus === "success");
    return {
      revenue: paid.reduce((s, r) => s + (r.amount || 0), 0),
      tickets: paid.length,
      people: paid.reduce((s, r) => s + r.people, 0),
      in: paid.reduce((s, r) => s + r.checkedInCount, 0),
    };
  }, [rows]);

  const filtered = rows.filter((r) => {
    if (status !== "all" && r.paymentStatus !== status) return false;
    const s = q.trim().toLowerCase();
    return !s || [r.name, r.phone, r.email, r.city, r.ticketNo, r.ticketCode].some((v) => String(v || "").toLowerCase().includes(s));
  });

  const admit = async (r) => {
    try {
      const { data } = await checkInNewYearTicket({ code: r.ticketCode });
      toast.success(data.message);
      load(false);
    } catch (e) {
      toast.error(e.response?.data?.message || "Check-in failed");
    }
  };
  const resend = async (r) => {
    const id = toast.loading("Sending on WhatsApp…");
    try {
      const { data } = await resendNewYearTicket(r._id);
      toast.success(data.message, { id });
    } catch (e) {
      toast.error(e.response?.data?.message || "WhatsApp send failed", { id, duration: 8000 });
    }
    load(false);
  };
  const remove = async (r) => {
    if (!window.confirm(`Delete booking of ${r.name}?`)) return;
    try {
      await deleteNewYearTicket(r._id);
      setRows((p) => p.filter((x) => x._id !== r._id));
      toast.success("Deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const Stat = ({ icon: Icon, label, value }) => (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-white/55"><Icon className="h-4 w-4 text-[#ccf141]" />{label}</div>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
    </div>
  );

  return (
    <div className="space-y-6 p-4 sm:p-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">NewYear Party Payments</h1>
          <p className="text-sm text-white/55">Customers, payment status and QR attendance for Fitness Rave 2027</p>
        </div>
        <button onClick={() => setScan(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#ccf141] px-5 py-3 text-sm font-bold text-black hover:brightness-110">
          <ScanLine className="h-5 w-5" /> Scan ticket
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={IndianRupee} label="Revenue" value={inr(stats.revenue)} />
        <Stat icon={Ticket} label="Paid bookings" value={stats.tickets} />
        <Stat icon={Users} label="Total people" value={stats.people} />
        <Stat icon={UserCheck} label="Checked in" value={`${stats.in} / ${stats.people}`} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, city or ticket no. (BXC-001)"
            className="w-full rounded-lg border border-white/15 bg-black py-2.5 pl-9 pr-3 text-sm focus:border-[#ccf141] focus:outline-none" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-white/15 bg-black px-3 py-2.5 text-sm focus:border-[#ccf141] focus:outline-none">
          <option value="all">All status</option>
          <option value="success">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="enquiry">Enquiry (hold spot)</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[1000px] text-left text-sm">
          <thead className="bg-white/[0.05] text-xs uppercase tracking-wide text-white/55">
            <tr>
              {["Customer", "Contact", "Ticket", "Amount", "Payment", "Ticket no.", "WhatsApp", "Attendance", "Booked", ""].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {loading ? (
              <tr><td colSpan={10} className="px-4 py-10 text-center text-white/50">Loading…</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={10} className="px-4 py-10 text-center text-white/50">No bookings found</td></tr>
            ) : filtered.map((r) => (
              <tr key={r._id} className="hover:bg-white/[0.03]">
                <td className="px-4 py-3 font-semibold">{r.name}</td>
                <td className="px-4 py-3 text-white/75">
                  <div>{r.phone}</div>
                  {r.city && <div className="text-xs text-white/55">{r.city}</div>}
                  {r.email && <div className="text-xs text-white/45">{r.email}</div>}
                </td>
                <td className="px-4 py-3 capitalize">{r.ticketType} · {r.people} {r.people > 1 ? "people" : "person"}</td>
                <td className="px-4 py-3">
                  {r.amount ? inr(r.amount) : "—"}
                  {r.couponCode && <div className="text-[11px] font-semibold text-[#ccf141]">{r.couponCode} · −{inr(r.discount)}</div>}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS[r.paymentStatus]}`}>
                    {r.paymentStatus === "success" ? "Paid" : r.paymentStatus}
                  </span>
                  {r.razorpayPaymentId && <div className="mt-1 text-[11px] text-white/40">{r.razorpayPaymentId}</div>}
                </td>
                <td className="px-4 py-3"><div className="font-mono text-sm font-bold tracking-wider text-[#ccf141]">{r.ticketNo || (r.ticketCode ? "—" : "—")}</div>{r.ticketCode && <div className="font-mono text-[10px] tracking-wider text-white/35" title="Secret code inside the QR">{r.ticketCode}</div>}</td>
                <td className="px-4 py-3">
                  {r.paymentStatus === "success" ? (
                    <div>
                      <span className={`text-xs font-semibold ${r.whatsappStatus === "sent" ? "text-emerald-400" : r.whatsappStatus === "failed" ? "text-red-400" : "text-white/50"}`}>
                        {r.whatsappStatus === "sent" ? "Sent" : r.whatsappStatus === "failed" ? "Failed" : r.whatsappStatus === "sending" ? "Sending…" : "Not sent"}
                      </span>
                      {r.whatsappStatus === "failed" && r.whatsappError && (
                        <div title={r.whatsappError} className="max-w-[140px] truncate text-[11px] text-red-300/70">{r.whatsappError}</div>
                      )}
                      {r.whatsappSentAt && <div className="text-[11px] text-white/40">{fmt(r.whatsappSentAt)}</div>}
                    </div>
                  ) : "—"}
                </td>
                <td className="px-4 py-3">
                  {r.paymentStatus === "success" ? (
                    <div>
                      <span className={`font-bold ${r.checkedInCount >= r.people ? "text-emerald-400" : "text-white"}`}>
                        {r.checkedInCount}/{r.people}
                      </span>{" "}
                      <span className="text-xs text-white/45">in</span>
                      {r.checkIns?.length > 0 && <div className="text-[11px] text-white/40">Last: {fmt(r.checkIns[r.checkIns.length - 1].at)}</div>}
                    </div>
                  ) : "—"}
                </td>
                <td className="px-4 py-3 text-white/60">{fmt(r.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    {r.paymentStatus === "success" && (
                      <>
                        <button onClick={() => resend(r)} title="Send ticket on WhatsApp" className="rounded-lg p-2 hover:bg-white/10"><MessageCircle className="h-4 w-4 text-emerald-400" /></button>
                        <button onClick={() => setQrFor(r)} title="Show QR" className="rounded-lg p-2 hover:bg-white/10"><QrCode className="h-4 w-4 text-[#ccf141]" /></button>
                        <button onClick={() => admit(r)} disabled={r.checkedInCount >= r.people} title="Check in one person"
                          className="rounded-lg bg-[#ccf141] px-3 py-1.5 text-xs font-bold text-black disabled:opacity-30">+1 In</button>
                      </>
                    )}
                    <button onClick={() => remove(r)} title="Delete" className="rounded-lg p-2 hover:bg-red-500/15"><Trash2 className="h-4 w-4 text-red-400" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {scan && <ScanModal onClose={() => setScan(false)} onDone={() => load(false)} />}

      {qrFor && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 p-4" onClick={() => setQrFor(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-xs rounded-2xl border border-white/10 bg-[#0c0c10] p-6 text-center text-white">
            <p className="font-mono text-lg font-bold tracking-widest text-[#ccf141]">{qrFor.ticketNo || "—"}</p>
            <p className="font-bold">{qrFor.name}</p>
            <p className="text-xs text-white/55 capitalize">{qrFor.ticketType} · {qrFor.people} people</p>
            <div className="mx-auto mt-4 w-fit rounded-xl bg-white p-2"><TicketQR value={qrFor.ticketCode} size={220} /></div>
            <p className="mt-3 font-mono text-[11px] tracking-widest text-white/40">{qrFor.ticketCode}</p>
            <button onClick={() => setQrFor(null)} className="mt-4 rounded-lg border border-white/20 px-4 py-2 text-sm">Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardNewYearTickets;
