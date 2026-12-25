import React, { useRef } from "react";
import { Download, MapPin, Phone, User, Users } from "lucide-react";
import TicketQR from "./TicketQR";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };
const BEAM =
  "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #ccf141 310deg, #ffffff 345deg, #ccf141 360deg)";

const VENUE = "Box & Cross Performance Arena, Lawspet, Pondicherry";
const WHEN = "31 Dec 2026 · Gates open 8 PM";

const passText = (t) => `${t.ticketLabel || t.ticketType} · ${t.people} ${t.people > 1 ? "people" : "person"}`;

// Draws the whole ticket onto a canvas so the customer can save it as one image
async function saveTicketImage(t, qrCanvas) {
  try {
    await document.fonts?.ready;
  } catch {
    /* ignore */
  }
  const W = 900;
  const H = 1460;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  const heading = '"BrutalTypeBold", Impact, sans-serif';
  const body = "Inter, Arial, sans-serif";

  const rr = (x, y, w, h, r) => {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  };

  g.fillStyle = "#000";
  g.fillRect(0, 0, W, H);

  // card
  rr(40, 40, W - 80, H - 80, 48);
  g.fillStyle = "#0b0b0b";
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = "#ccf141";
  g.stroke();

  // lime header
  g.save();
  rr(40, 40, W - 80, 190, 48);
  g.clip();
  g.fillStyle = "#ccf141";
  g.fillRect(40, 40, W - 80, 190);
  g.restore();
  g.fillStyle = "#000";
  g.textAlign = "left";
  g.font = `64px ${heading}`;
  g.fillText("FITNESS RAVE 2027", 90, 135);
  g.font = `600 28px ${body}`;
  g.fillText(WHEN.toUpperCase(), 90, 188);

  // ticket no
  g.fillStyle = "rgba(255,255,255,0.55)";
  g.font = `600 26px ${body}`;
  g.fillText("TICKET NO", 90, 310);
  g.fillStyle = "#ccf141";
  g.font = `118px ${heading}`;
  g.fillText(t.ticketNo || t.ticketCode, 90, 420);

  // details
  const row = (label, value, x, y) => {
    g.fillStyle = "rgba(255,255,255,0.5)";
    g.font = `600 24px ${body}`;
    g.fillText(label.toUpperCase(), x, y);
    g.fillStyle = "#fff";
    g.font = `600 38px ${body}`;
    g.fillText(String(value || "—").slice(0, 26), x, y + 48);
  };
  row("Name", t.name, 90, 500);
  row("Phone", `+91 ${t.phone}`, 90, 610);
  row("From", t.city, 480, 610);
  row("Pass", passText(t), 90, 720);

  // perforation
  g.setLineDash([14, 12]);
  g.strokeStyle = "rgba(255,255,255,0.3)";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(90, 800);
  g.lineTo(W - 90, 800);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = "#000";
  g.beginPath();
  g.arc(40, 800, 28, 0, Math.PI * 2);
  g.arc(W - 40, 800, 28, 0, Math.PI * 2);
  g.fill();

  // QR
  rr(W / 2 - 220, 860, 440, 440, 32);
  g.fillStyle = "#fff";
  g.fill();
  if (qrCanvas) g.drawImage(qrCanvas, W / 2 - 200, 880, 400, 400);

  g.textAlign = "center";
  g.fillStyle = "rgba(255,255,255,0.7)";
  g.font = `600 26px ${body}`;
  g.fillText("SHOW THIS QR AT THE ENTRY · 18+ · ID CHECKED", W / 2, 1350);
  g.fillStyle = "rgba(255,255,255,0.45)";
  g.font = `500 24px ${body}`;
  g.fillText(VENUE, W / 2, 1392);

  const a = document.createElement("a");
  a.href = c.toDataURL("image/png");
  a.download = `${t.ticketNo || t.ticketCode}-Fitness-Rave.png`;
  a.click();
}

const Detail = ({ icon: Icon, label, value, className = "" }) => (
  <div className={`min-w-0 ${className}`}>
    <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
      <Icon className="h-3 w-3 text-[#ccf141]" aria-hidden="true" /> {label}
    </p>
    <p className="mt-0.5 truncate text-[15px] font-semibold text-white">{value || "—"}</p>
  </div>
);

/**
 * Boarding-pass style ticket: name, phone, city, running ticket no (BXC-001…) and the entry QR.
 * `notch` = colour of whatever sits behind the card (for the cut-outs on the tear line).
 */
const NewYearTicketCard = ({ ticket, notch = "#000" }) => {
  const qrWrap = useRef(null);
  const t = ticket;

  return (
    <div className="mx-auto w-full max-w-sm text-left">
      <div className="relative overflow-hidden rounded-3xl p-[2px] shadow-[0_0_40px_rgba(204,241,65,0.18)]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[-150%] animate-[spin_6s_linear_infinite] motion-reduce:animate-none"
          style={{ background: BEAM }}
        />
        <div className="relative overflow-hidden rounded-[22px] bg-[#0b0b0b]">
          {/* header */}
          <div className="flex items-center justify-between gap-3 bg-[#ccf141] px-5 py-4 text-black">
            <div className="min-w-0">
              <p className="truncate text-xl font-black uppercase leading-none" style={headingFont}>Fitness Rave 2027</p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.15em]">{WHEN}</p>
            </div>
            <span className="shrink-0 rounded-full bg-black px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-[#ccf141]">18+</span>
          </div>

          {/* ticket no */}
          <div className="px-5 pt-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/45">Ticket no</p>
            <p className="mt-1 text-[2.6rem] font-black leading-none tracking-wide text-[#ccf141]" style={headingFont}>
              {t.ticketNo || t.ticketCode}
            </p>
          </div>

          {/* details */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-4 px-5 pb-6 pt-5">
            <Detail icon={User} label="Name" value={t.name} className="col-span-2" />
            <Detail icon={Phone} label="Phone" value={t.phone ? `+91 ${t.phone}` : ""} />
            <Detail icon={MapPin} label="From" value={t.city} />
            <Detail icon={Users} label="Pass" value={passText(t)} className="col-span-2" />
          </div>

          {/* tear line */}
          <div className="relative h-6">
            <span aria-hidden="true" className="absolute -left-3 top-0 h-6 w-6 rounded-full" style={{ background: notch }} />
            <span aria-hidden="true" className="absolute -right-3 top-0 h-6 w-6 rounded-full" style={{ background: notch }} />
            <span aria-hidden="true" className="absolute inset-x-6 top-1/2 border-t-2 border-dashed border-white/25" />
          </div>

          {/* QR */}
          <div className="px-5 pb-5 pt-4 text-center">
            <div ref={qrWrap} className="mx-auto w-fit rounded-2xl bg-white p-2">
              <TicketQR value={t.ticketCode} size={190} />
            </div>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Scan at the entry</p>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-[11px] text-white/45">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" /> {VENUE}
            </p>
            {typeof t.checkedInCount === "number" && (
              <p className="mt-1 text-[11px] text-white/40">
                Admits {t.people} · {t.checkedInCount}/{t.people} checked in
              </p>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => saveTicketImage(t, qrWrap.current?.querySelector("canvas"))}
        className="mx-auto mt-5 flex cursor-pointer items-center gap-2 rounded-lg bg-[#ccf141] px-5 py-3 text-sm font-black uppercase tracking-wide text-black transition hover:brightness-110"
        style={headingFont}
      >
        <Download className="h-4 w-4" /> Save ticket
      </button>
    </div>
  );
};

export default NewYearTicketCard;
