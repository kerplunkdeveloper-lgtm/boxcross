import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight } from "lucide-react";
import { Helmet } from "react-helmet-async";
import FestivalNavbar from "../Components/FestivalNavbar";
import NewYearOfferBanner from "../Components/NewYearOfferBanner";
import LimitedSlots from "../Components/LimitedSlots";
import ChooseYourPass from "../Components/ChooseYourPass";
import DJShowcase from "../Components/DJShowcase";
import BringYourPeople from "../Components/BringYourPeople";
import EventLineup from "../Components/EventLineup";
import FireworksIntro from "../Components/FireworksIntro";
import NewYearPreloader from "../Components/NewYearPreloader";
import LiveBookingToast from "../Components/LiveBookingToast";
import PickYourTicket from "../Components/PickYourTicket";
import GoodToKnow from "../Components/GoodToKnow";
import FollowUs from "../Components/FollowUs";

const BASE_URL = "https://membership.boxandcross.com";
const SEO_TITLE = "New Year Fitness Rave 2027 | Box & Cross Pondicherry";
const SEO_DESC =
  "Celebrate New Year’s Eve in Pondicherry at Box & Cross on 31 Dec 2026, 8 PM. Fitness challenges, DJ takeover, community games and alcohol-free fun. Book now!";
// new file name (not og-newyear.jpg) so WhatsApp / Facebook don't keep showing the old cached poster
const OG_IMAGE = `${BASE_URL}/og-newyear-v2.jpg`;

const PRELOAD_MAX_MS = 8000; // never keep a visitor on the loader longer than this (slow network / failed image)

const NewYearOffer = () => {
  const [bannerReady, setBannerReady] = useState(false);
  const markBannerReady = useCallback(() => setBannerReady(true), []);
  const [introDone, setIntroDone] = useState(false);
  const markIntroDone = useCallback(() => setIntroDone(true), []);
  useEffect(() => {
    const t = setTimeout(markBannerReady, PRELOAD_MAX_MS);
    return () => clearTimeout(t);
  }, [markBannerReady]);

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
        <meta property="og:image:width" content="1280" />
        <meta property="og:image:height" content="1600" />
        <meta property="og:image:alt" content="New Year Fitness Rave 2027 at Box & Cross Performance Arena, Pondicherry. 31 December 2026, 8 PM onwards. Stag ₹999, Couple ₹1,599, Group of 5 ₹3,599 + GST." />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={SEO_TITLE} />
        <meta name="twitter:description" content={SEO_DESC} />
        <meta name="twitter:image" content={OG_IMAGE} />
      </Helmet>

      {/* Loader stays until the banner image is in */}
      <NewYearPreloader ready={bannerReady} />

      {/* Rocket + cracker show (with sound) starts only once the preloader is done */}
      <FireworksIntro start={bannerReady} onDone={markIntroDone} />

      {/* Real "just booked" pop-ups (hidden while the visitor is in the booking form) */}
      <LiveBookingToast enabled={introDone} paused={ticketsInView} />

      {/* Same transparent navbar as the festival sales page */}
      <FestivalNavbar bookTarget="choose-pass" />

      {/* Dynamic New Year Offer Banner Section */}
      <NewYearOfferBanner onReady={markBannerReady} />

      {/* Limited slots + countdown to gates opening */}
      <LimitedSlots />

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
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 pt-2.5 pb-[max(0.7rem,env(safe-area-inset-bottom))] sm:gap-4 sm:px-8 sm:py-4">
            <div className="min-w-0 uppercase leading-tight">
              <p className="truncate text-xs sm:text-sm tracking-[0.12em] sm:tracking-[0.15em] text-white/70">
                <span className="hidden sm:inline">Fitness Rave 2027 · </span>31 Dec · 8 PM
              </p>
              <p className="text-xl sm:text-2xl tracking-wide text-[#d4ff00]">Tickets open</p>
            </div>
            <button
              type="button"
              onClick={goToTickets}
              className="group flex shrink-0 items-center gap-2 rounded-lg bg-[#d4ff00] px-5 py-3 text-[15px] font-bold uppercase tracking-wide text-black sm:rounded-xl sm:py-3.5 sm:text-base shadow-[0_0_24px_rgba(212,255,0,0.35)] transition hover:brightness-110 active:scale-95 sm:px-10 sm:text-lg"
            >
              Book ticket
              <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>,
        document.body
      )}
      {/* spacer so the bar never covers the last section */}
      <div className="h-[calc(4.5rem+env(safe-area-inset-bottom))] sm:h-[calc(5rem+env(safe-area-inset-bottom))]" />
    </div>
  );
};

export default NewYearOffer;
