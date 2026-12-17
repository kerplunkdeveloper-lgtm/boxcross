import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Volume2, VolumeX, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getActiveFestivalBanners } from "../api/api";

const FestivalSalesBanner = () => {
  const navigate = useNavigate();
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [direction, setDirection] = useState(0);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const autoPlayRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const update = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchBanners = async () => {
      try {
        const { data } = await getActiveFestivalBanners();
        if (!isMounted) return;
        if (data?.success && Array.isArray(data.data)) {
          setBanners(data.data);
          setCurrentIndex((prev) =>
            data.data.length === 0 ? 0 : Math.min(prev, data.data.length - 1)
          );
        }
      } catch (error) {
        console.error("Failed to load active festival banners:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchBanners();

    // Instant cross-tab sync when Dashboard creates/updates/deletes
    let bc = null;
    if (typeof BroadcastChannel !== "undefined") {
      bc = new BroadcastChannel("bxc_banner_updates");
      bc.onmessage = (event) => {
        if (event.data?.type === "festival-banners") {
          fetchBanners();
        }
      };
    }

    // Re-fetch when tab regains focus or visibility
    const handleVisibility = () => {
      if (document.visibilityState === "visible") fetchBanners();
    };
    window.addEventListener("focus", fetchBanners);
    document.addEventListener("visibilitychange", handleVisibility);

    // Lightweight 5s poll while tab is visible
    const pollInterval = setInterval(() => {
      if (document.visibilityState === "visible") fetchBanners();
    }, 5000);

    return () => {
      isMounted = false;
      if (bc) bc.close();
      window.removeEventListener("focus", fetchBanners);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(pollInterval);
    };
  }, []);

  const displayBanners = banners;

  const stopAutoplay = () => {
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
      autoPlayRef.current = null;
    }
  };

  const handlePrev = () => {
    setDirection(-1);
    setCurrentIndex((prev) =>
      prev === 0 ? displayBanners.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setDirection(1);
    setCurrentIndex((prev) =>
      prev === displayBanners.length - 1 ? 0 : prev + 1
    );
  };

  useEffect(() => {
    if (displayBanners.length > 1) {
      stopAutoplay();
      autoPlayRef.current = setInterval(() => {
        setDirection(1);
        setCurrentIndex((prev) =>
          prev === displayBanners.length - 1 ? 0 : prev + 1
        );
      }, 7000);
    }
    return () => stopAutoplay();
  }, [displayBanners.length, currentIndex]);

  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? "100%" : "-100%",
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { type: "spring", stiffness: 280, damping: 30 },
        opacity: { duration: 0.45 },
      },
    },
    exit: (dir) => ({
      x: dir < 0 ? "100%" : "-100%",
      opacity: 0,
      transition: { duration: 0.35 },
    }),
  };

  const currentBanner = displayBanners[currentIndex] || null;
  const activeMediaUrl = currentBanner
    ? isMobile && currentBanner.mobileMediaUrl
      ? currentBanner.mobileMediaUrl
      : currentBanner.mediaUrl
    : "";
  const activeMediaType = currentBanner
    ? isMobile && currentBanner.mobileMediaUrl
      ? currentBanner.mobileMediaType || "image"
      : currentBanner.mediaType
    : "image";

  return (
    <section
      className={`relative w-full bg-black overflow-x-hidden ${
        loading || displayBanners.length === 0 ? "min-h-screen" : ""
      }`}
    >
      {loading ? (
        <div className="w-full min-h-screen flex items-center justify-center bg-[#080808]">
          <div className="w-10 h-10 border-2 border-[#ccf141]/20 border-t-[#ccf141] rounded-full animate-spin" />
        </div>
      ) : displayBanners.length === 0 ? (
        <div className="w-full min-h-screen flex flex-col items-center justify-center bg-[#050505] px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ccf141]/10 border border-[#ccf141]/30 text-[#ccf141] text-xs font-bold uppercase tracking-widest mb-6">
            <Clock className="w-4 h-4" />
            Biggest Festival Sales
          </div>
          <h1
            className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-white mb-4"
            style={{ fontFamily: '"BrutalTypeBold", Impact, sans-serif' }}
          >
            COMING <span className="text-[#ccf141]">SOON</span>
          </h1>
          <p className="text-neutral-400 text-sm sm:text-base max-w-md">
            Our Biggest Festival Sales offers are launching shortly. Stay tuned!
          </p>
        </div>
      ) : (
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={currentBanner._id || currentIndex}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            onClick={() => navigate("/")}
            className="relative w-full cursor-pointer"
            title="Go to Home"
          >
            {activeMediaType === "video" ? (
              <video
                key={activeMediaUrl}
                src={activeMediaUrl}
                autoPlay
                loop
                muted={isMuted}
                playsInline
                className="w-full h-auto block"
              />
            ) : (
              <img
                src={activeMediaUrl}
                alt={currentBanner.title || "Biggest Festival Sales"}
                className="w-full h-auto block"
              />
            )}

            {activeMediaType === "video" && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMuted((m) => !m);
                }}
                aria-label={isMuted ? "Unmute video" : "Mute video"}
                className="absolute bottom-6 right-6 z-20 p-3 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 text-white transition cursor-pointer"
              >
                {isMuted ? (
                  <VolumeX className="w-5 h-5 text-neutral-300" />
                ) : (
                  <Volume2 className="w-5 h-5 text-[#ccf141]" />
                )}
              </button>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {!loading && displayBanners.length > 0 && (
        <button
          type="button"
          onClick={() =>
            document
              .getElementById("goal-game")
              ?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
          className="group relative z-20 mx-auto mt-5 mb-5 flex w-fit overflow-hidden rounded-full p-[2.5px] shadow-[0_0_30px_rgba(204,241,65,0.35)] cursor-pointer md:absolute md:mx-0 md:my-0 md:right-24 md:bottom-8"
        >
          {/* Spinning neon border beam */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-150%] animate-[spin_3s_linear_infinite]"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, #ccf141 310deg, #ffffff 345deg, #ccf141 360deg)",
            }}
          />
          <span
            className="relative flex items-center gap-2 rounded-full bg-black px-6 py-2.5 md:px-8 md:py-3 text-sm md:text-base font-black uppercase tracking-wider text-[#ccf141] transition-colors group-hover:bg-[#ccf141] group-hover:text-black"
            style={{ fontFamily: '"BrutalTypeBold", Impact, sans-serif' }}
          >
            Get Access
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </button>
      )}

      {!loading && displayBanners.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous banner"
            className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-20 p-2.5 md:p-3 rounded-full bg-black/55 hover:bg-[#ccf141] text-white hover:text-black border border-white/15 transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next banner"
            className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-20 p-2.5 md:p-3 rounded-full bg-black/55 hover:bg-[#ccf141] text-white hover:text-black border border-white/15 transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
          </button>

          <div className="relative z-20 flex items-center justify-center gap-2.5 pb-5 md:pb-0 md:absolute md:bottom-6 md:left-1/2 md:-translate-x-1/2">
            {displayBanners.map((b, idx) => (
              <button
                key={b._id || idx}
                type="button"
                onClick={() => {
                  setDirection(idx > currentIndex ? 1 : -1);
                  setCurrentIndex(idx);
                }}
                aria-label={`Go to banner ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentIndex
                    ? "w-8 bg-[#ccf141]"
                    : "w-2.5 bg-white/40 hover:bg-white/75"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default FestivalSalesBanner;
