import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight } from "lucide-react";
import { Helmet } from "react-helmet-async";
import FestivalNavbar from "../Components/FestivalNavbar";
import NewYearOfferBanner from "../Components/NewYearOfferBanner";
import ChooseYourPass from "../Components/ChooseYourPass";
import DJShowcase from "../Components/DJShowcase";
import BringYourPeople from "../Components/BringYourPeople";
import EventLineup from "../Components/EventLineup";
import FireworksIntro from "../Components/FireworksIntro";
import PickYourTicket from "../Components/PickYourTicket";
import GoodToKnow from "../Components/GoodToKnow";
import FollowUs from "../Components/FollowUs";

const BASE_URL = "https://membership.boxandcross.com";
const SEO_TITLE = "New Year Fitness Rave 2027 | 31 Dec 2026 | Box & Cross";
const SEO_DESC =
  "A guilt-free New Year's Eve party. No alcohol. All the energy. Fitness Rave 2027 on 31 December 2026 at Box & Cross Performance Arena, Lawspet, Pondicherry. 18+. Book your tickets.";
const OG_IMAGE = `${BASE_URL}/og-newyear.jpg`;

const NewYearOffer = () => {
  // hide the bar while the ticket section itself is on screen
  const [ticketsInView, setTicketsInView] = useState(false);
  useEffect(() => {
    const el = document.getElementById("tickets");
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([e]) => setTicketsInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const goToTickets = () =>
    document.getElementById("tickets")?.scrollIntoView({ behavior: "smooth", block: "start" });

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
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1130" />
        <meta property="og:image:height" content="1570" />
        <meta property="og:image:alt" content="New Year Fitness Rave 2027 at Box & Cross Performance Arena, 31 December 2026. No alcohol. All the energy." />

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
      <ChooseYourPass />

      {/* Headline DJ */}
      <DJShowcase />

      {/* Who can come */}
      <BringYourPeople />

      {/* Event lineup */}
      <EventLineup />

      {/* Food & drinks menu — hidden for now. To show it again: import RaveMenu from "../Components/RaveMenu" and render <RaveMenu /> here */}

      {/* Tickets + Razorpay payment */}
      <PickYourTicket />

      {/* FAQ */}
      <GoodToKnow />

      {/* Final section: follow us */}
      <FollowUs />

      {/* Fixed bottom "Book tickets" bar */}
      {createPortal(
        <div
          className={`fixed bottom-0 inset-x-0 z-[9970] border-t-2 border-[#d4ff00] bg-gradient-to-b from-[#12121c] to-[#07070f] shadow-[0_-10px_30px_rgba(0,0,0,0.6)] transition-transform duration-300 ${
            ticketsInView ? "translate-y-full" : "translate-y-0"
          }`}
          style={{ fontFamily: '"BrutalTypeBold", Impact, sans-serif' }}
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-4">
            <div className="min-w-0 uppercase leading-tight">
              <p className="truncate text-[11px] sm:text-sm tracking-[0.15em] text-white/70">Fitness Rave 2027 · 31 Dec</p>
              <p className="text-xl sm:text-2xl tracking-wide text-[#d4ff00]">Tickets open</p>
            </div>
            <button
              type="button"
              onClick={goToTickets}
              className="group flex shrink-0 items-center gap-2 rounded-xl bg-[#d4ff00] px-6 py-3.5 text-base font-bold uppercase tracking-wide text-black shadow-[0_0_24px_rgba(212,255,0,0.35)] transition hover:brightness-110 active:scale-95 sm:px-10 sm:text-lg"
            >
              Book ticket
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>,
        document.body
      )}
      {/* spacer so the bar never covers the last section */}
      <div className="h-[calc(5rem+env(safe-area-inset-bottom))]" />
    </div>
  );
};

export default NewYearOffer;
