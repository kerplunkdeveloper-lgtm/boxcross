import React, { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "../assets/images/logo-new.png";

const PHONE_DISPLAY = "+91 89255 56800";
const PHONE_LINK = "tel:+918925556800";

const FestivalNavbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-[9990] flex h-16 md:h-20 items-center justify-between px-4 sm:px-8 md:px-12 transition-colors duration-300 ${
        scrolled ? "bg-black/90 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <Link to="/" className="flex items-center" aria-label="Box & Cross home">
        <img
          src={logo}
          alt="Box & Cross"
          className="h-9 md:h-11 w-auto object-contain"
        />
      </Link>

      <a
        href={PHONE_LINK}
        className="group flex items-center gap-2 rounded-full bg-[#ccf141] px-4 py-2.5 md:px-5 md:py-3 text-black shadow-[0_6px_20px_rgba(204,241,65,0.25)] hover:bg-white transition-colors"
        aria-label={`Contact us on ${PHONE_DISPLAY}`}
      >
        <Phone size={16} className="shrink-0" />
        <span
          className="text-xs md:text-sm font-black uppercase tracking-wide"
          style={{ fontFamily: '"BrutalTypeBold", sans-serif' }}
        >
          <span className="md:hidden">Contact</span>
          <span className="hidden md:inline">Contact · {PHONE_DISPLAY}</span>
        </span>
      </a>
    </nav>
  );
};

export default FestivalNavbar;
