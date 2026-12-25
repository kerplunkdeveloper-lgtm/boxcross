import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Loader2 } from "lucide-react";
import { getNewYearTicketByCode } from "../api/api";
import NewYearTicketCard from "../Components/NewYearTicketCard";

// Public page (secret link from the booking / WhatsApp): the ticket with its QR to scan at the entry
const NewYearTicketView = () => {
  const { code } = useParams();
  const [t, setT] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    getNewYearTicketByCode(code)
      .then((r) => setT(r.data.data))
      .catch(() => setErr("We couldn't find this ticket. Please check the link or contact us."));
  }, [code]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-5 py-10 text-white">
      <Helmet>
        <title>Your ticket | Box &amp; Cross</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      {!t && !err && <Loader2 className="h-8 w-8 animate-spin text-[#ccf141]" />}
      {err && <p className="max-w-xs text-center text-white/75">{err}</p>}
      {t && <NewYearTicketCard ticket={t} notch="#000" />}
    </div>
  );
};

export default NewYearTicketView;
