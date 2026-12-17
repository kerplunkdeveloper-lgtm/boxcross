import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import FestivalNavbar from "../Components/FestivalNavbar";
import FestivalSalesBanner from "../Components/FestivalSalesBanner";
import WorkFormatOffer from "../Components/WorkFormatOffer";
import OfferVideoCards from "../Components/OfferVideoCards";
import CoreDeal from "../Components/CoreDeal";
import GoodTraining from "../Components/GoodTraining";
import BeforeYouJoin from "../Components/BeforeYouJoin";
import Footer from "../Components/Footer";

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

  const handleChoose = (id) => {
    setProgramme(id);
    setScrollSignal((n) => n + 1);
  };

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

      {/* CORE Deal Section */}
      <CoreDeal
        offerKey="festival"
        selected={programme}
        onSelect={setProgramme}
        scrollSignal={scrollSignal}
      />

      {/* Good Training. Better Together. Section */}
      <GoodTraining />

      {/* Before You Join FAQ Section */}
      <BeforeYouJoin />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default FestivalSales;
