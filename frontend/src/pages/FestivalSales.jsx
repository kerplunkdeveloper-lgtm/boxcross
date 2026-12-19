import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Helmet } from "react-helmet-async";
import FestivalNavbar from "../Components/FestivalNavbar";
import FestivalSalesBanner from "../Components/FestivalSalesBanner";
import WorkFormatOffer from "../Components/WorkFormatOffer";
import OfferVideoCards from "../Components/OfferVideoCards";
import CoreDeal from "../Components/CoreDeal";
import GoodTraining from "../Components/GoodTraining";
import BeforeYouJoin from "../Components/BeforeYouJoin";

const BASE_URL = "https://membership.boxandcross.com";
const SEO_TITLE =
  "Biggest Fitness Sale | 12 Months + 1 On Us at ₹14,999 – Box & Cross";
const SEO_DESC =
  "Biggest Fitness Sale at Box & Cross! Get 12 months + 1 month on us for just ₹14,999. Choose your CORE – Boxing, Strength or HYROX Training – with coached sessions and full performance arena access. Limited time offer.";
const OG_IMAGE = `${BASE_URL}/og-festival-sale.jpg`;
const OG_ALT =
  "Biggest Fitness Sale – 12 Months + 1 On Us at ₹14,999. Choose your CORE: Boxing, Strength, HYROX Training";

const FestivalSales = () => {
  const [programme, setProgramme] = useState("");
  const [scrollSignal, setScrollSignal] = useState(0);
  const [joinSignal, setJoinSignal] = useState(0);

  const handleChoose = (id) => {
    setProgramme(id);
    setScrollSignal((n) => n + 1);
  };

  const payBar = (
    <div
      className="border-t-2 border-[#d4ff00] bg-gradient-to-b from-[#12121c] to-[#07070f] shadow-[0_-10px_30px_rgba(0,0,0,0.6)]"
      style={{ fontFamily: '"BrutalTypeBold", Impact, sans-serif' }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-4">
        <div className="min-w-0 uppercase leading-tight">
          <p className="text-[11px] sm:text-sm tracking-[0.15em] text-white/70 truncate">
            Biggest Fitness Sale
          </p>
          <p className="text-2xl sm:text-3xl tracking-wide text-[#d4ff00]">₹14,999</p>
        </div>
        <button
          type="button"
          onClick={() => setJoinSignal((n) => n + 1)}
          className="shrink-0 rounded-xl bg-[#d4ff00] px-8 py-3.5 text-base sm:px-12 sm:text-lg font-bold uppercase tracking-wide text-black shadow-[0_0_24px_rgba(212,255,0,0.35)] active:scale-95 transition hover:brightness-110"
        >
          Pay Now
        </button>
      </div>
    </div>
  );

  return (
    <div className="w-full bg-black text-white min-h-screen">
      <Helmet>
        <title>{SEO_TITLE}</title>
        <meta name="description" content={SEO_DESC} />
        <link rel="canonical" href={`${BASE_URL}/biggest-festival-sales`} />

        {/* Open Graph / Facebook / WhatsApp */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Box & Cross" />
        <meta property="og:url" content={`${BASE_URL}/biggest-festival-sales`} />
        <meta property="og:title" content={SEO_TITLE} />
        <meta property="og:description" content={SEO_DESC} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:secure_url" content={OG_IMAGE} />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1068" />
        <meta property="og:image:height" content="1473" />
        <meta property="og:image:alt" content={OG_ALT} />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={SEO_TITLE} />
        <meta name="twitter:description" content={SEO_DESC} />
        <meta name="twitter:image" content={OG_IMAGE} />
        <meta name="twitter:image:alt" content={OG_ALT} />
      </Helmet>

      {/* Simple navbar: logo + contact */}
      <FestivalNavbar />

      {/* Dynamic Festival Sales Banner Section */}
      <FestivalSalesBanner />

      {/* Workout Formats Slider Section */}
      <WorkFormatOffer onChoose={handleChoose} />

      {/* Video cards (managed from dashboard) */}
      <OfferVideoCards offerKey="festival" />

      {/* CORE Deal Section (offer details) */}
      <CoreDeal
        part="deal"
        offerKey="festival"
        selected={programme}
        onSelect={setProgramme}
        scrollSignal={scrollSignal}
      />

      {/* Good Training. Better Together. Section */}
      <GoodTraining />

      {/* Before You Join FAQ Section */}
      <BeforeYouJoin />

      {/* Join & pay form (last section) */}
      <CoreDeal
        part="join"
        offerKey="festival"
        selected={programme}
        onSelect={setProgramme}
        joinSignal={joinSignal}
      />

      {/* Fixed bottom payment bar */}
      {createPortal(
        <div
          className="fixed bottom-0 inset-x-0 z-[9995]"
        >
          {payBar}
        </div>,
        document.body
      )}
      {/* spacer so the fixed bar doesn't cover content */}
      <div className="h-[calc(5rem+env(safe-area-inset-bottom))]" />
    </div>
  );
};

export default FestivalSales;
