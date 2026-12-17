import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import NewYearOfferBanner from "../Components/NewYearOfferBanner";
import WorkFormatOffer from "../Components/WorkFormatOffer";
import OfferVideoCards from "../Components/OfferVideoCards";
import CoreDeal from "../Components/CoreDeal";
import GoodTraining from "../Components/GoodTraining";
import BeforeYouJoin from "../Components/BeforeYouJoin";
import Footer from "../Components/Footer";

const BASE_URL = "https://membership.boxandcross.com";
const SEO_TITLE = "New Year Offer & Exclusive Plans | Box & Cross";
const SEO_DESC =
  "Explore exclusive New Year Offer membership plans and special training deals at Box & Cross Performance Arena.";
// TODO: replace with a New Year poster (og-newyear.jpg) once available
const OG_IMAGE = `${BASE_URL}/og-membership.png`;

const NewYearOffer = () => {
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
        <link rel="canonical" href={`${BASE_URL}/newyear-offer`} />

        {/* Open Graph / Facebook / WhatsApp */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Box & Cross" />
        <meta property="og:url" content={`${BASE_URL}/newyear-offer`} />
        <meta property="og:title" content={SEO_TITLE} />
        <meta property="og:description" content={SEO_DESC} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:secure_url" content={OG_IMAGE} />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="675" />
        <meta property="og:image:alt" content={SEO_TITLE} />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={SEO_TITLE} />
        <meta name="twitter:description" content={SEO_DESC} />
        <meta name="twitter:image" content={OG_IMAGE} />
      </Helmet>

      {/* Dynamic New Year Offer Banner Section */}
      <NewYearOfferBanner />

      {/* Workout Formats Slider Section */}
      <WorkFormatOffer onChoose={handleChoose} />

      {/* Video cards (managed from dashboard) */}
      <OfferVideoCards offerKey="newyear" />

      {/* CORE Deal Section */}
      <CoreDeal
        offerKey="newyear"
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

export default NewYearOffer;
