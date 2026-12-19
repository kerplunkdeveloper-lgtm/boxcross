import React from "react";
import { Helmet } from "react-helmet-async";
import FestivalNavbar from "../Components/FestivalNavbar";
import NewYearOfferBanner from "../Components/NewYearOfferBanner";
import TicketRatesCard from "../Components/TicketRatesCard";
import BringYourPeople from "../Components/BringYourPeople";
import HowNightRuns from "../Components/HowNightRuns";
import RaveMenu from "../Components/RaveMenu";
import FireworksIntro from "../Components/FireworksIntro";
import PickYourTicket from "../Components/PickYourTicket";
import GoodToKnow from "../Components/GoodToKnow";
import closingBanner from "../assets/newyear/closing-banner.png";
import closingBannerMobile from "../assets/newyear/closing-banner-mobile.png";

const BASE_URL = "https://membership.boxandcross.com";
const SEO_TITLE = "New Year Offer & Exclusive Plans | Box & Cross";
const SEO_DESC =
  "Explore exclusive New Year Offer membership plans and special training deals at Box & Cross Performance Arena.";
// TODO: replace with a New Year poster (og-newyear.jpg) once available
const OG_IMAGE = `${BASE_URL}/og-membership.png`;

const NewYearOffer = () => {
  return (
    <div className="w-full overflow-x-hidden bg-black text-white min-h-screen scroll-smooth">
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

      {/* Rocket + cracker effect on page open */}
      <FireworksIntro />

      {/* Same transparent navbar as the festival sales page */}
      <FestivalNavbar />

      {/* Dynamic New Year Offer Banner Section */}
      <NewYearOfferBanner />

      {/* Ticket rates */}
      <TicketRatesCard />

      {/* Who can come */}
      <BringYourPeople />

      {/* Event schedule */}
      <HowNightRuns />

      {/* Food & drinks menu */}
      <RaveMenu />

      {/* Tickets + Razorpay payment */}
      <PickYourTicket />

      {/* FAQ */}
      <GoodToKnow />

      {/* Closing banner */}
      <section className="w-full bg-black border-t border-white/10">
        <picture>
          <source media="(max-width: 767px)" srcSet={closingBannerMobile} />
          <img
            src={closingBanner}
            alt="Fitness Rave 2027 — Last night of 2026. First beat of 2027. 31 Dec 2026, Box & Cross Performance Arena, Lawspet, Pondicherry."
            loading="lazy"
            className="block w-full h-auto"
          />
        </picture>
      </section>

    </div>
  );
};

export default NewYearOffer;
