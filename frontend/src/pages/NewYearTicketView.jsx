import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Download, Loader2 } from "lucide-react";
import { getNewYearTicketByCode } from "../api/api";
import TicketQR from "../Components/TicketQR";

const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

// Public page the WhatsApp message links to: shows the QR to scan at the entry
const NewYearTicketView = () => {
  const { code } = useParams();
  const [t, setT] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    getNewYearTicketByCode(code)
      .then((r) => setT(r.data.data))
      .catch(() => setErr("We couldn't find this ticket. Please check the link or contact us."));
  }, [code]);

  const download = () => {
    const c = document.querySelector("#ticket-qr canvas");
    if (!c) return;
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `${t.ticketCode}.png`;
    a.click();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-5 py-10 text-white">
      <Helmet>
        <title>Your ticket | Box &amp; Cross</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-[#ccf141]/50 bg-[#07070f] shadow-[0_0_40px_rgba(204,241,65,0.15)]">
        {!t && !err && (
          <div className="flex items-center justify-center p-16"><Loader2 className="h-8 w-8 animate-spin text-[#ccf141]" /></div>
        )}
        {err && <p className="p-8 text-center text-white/75">{err}</p>}
        {t && (
          <>
            <div className="bg-[#ccf141] px-6 py-4 text-black">
              <p className="text-xs font-black uppercase tracking-[0.2em]" style={headingFont}>{t.eventName}</p>
              <p className="text-2xl font-black uppercase" style={headingFont}>{t.eventDate}</p>
            </div>
            <div className="p-6 text-center">
              <p className="text-lg font-bold">{t.name}</p>
              <p className="text-sm capitalize text-white/65">{t.ticketType} · {t.people} {t.people > 1 ? "people" : "person"}</p>
              <div id="ticket-qr" className="mx-auto mt-5 w-fit rounded-2xl bg-white p-2">
                <TicketQR value={t.ticketCode} size={220} />
              </div>
              <p className="mt-3 text-xl font-black tracking-widest" style={headingFont}>{t.ticketCode}</p>
              <p className="mt-1 text-xs text-white/55">
                Admits {t.people} · {t.checkedInCount}/{t.people} checked in. 18+ · ID checked at entry.
              </p>
              <button type="button" onClick={download}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#ccf141] px-5 py-3 text-sm font-black uppercase text-black hover:brightness-110">
                <Download className="h-4 w-4" /> Save QR
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default NewYearTicketView;
