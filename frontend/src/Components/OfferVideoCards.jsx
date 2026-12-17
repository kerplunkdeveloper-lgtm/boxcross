import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { getOfferVideos } from "../api/api";

const SLOTS = [1, 2, 3, 4, 5];
const headingFont = { fontFamily: '"BrutalTypeBold", Impact, sans-serif' };

// One card: plays only while visible, muted by default
const VideoCard = ({ card }) => {
  const videoRef = useRef(null);
  const wrapRef = useRef(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    const wrap = wrapRef.current;
    if (!video || !wrap) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 }
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, [card.mediaUrl]);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      {card.mediaType === "image" ? (
        <img
          src={card.mediaUrl}
          alt={card.title || `Card ${card.slot}`}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      ) : (
        <>
          <video
            ref={videoRef}
            src={card.mediaUrl}
            muted={muted}
            loop
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute video" : "Mute video"}
            className="absolute right-3 top-3 z-10 rounded-full border border-white/20 bg-black/55 p-2 text-white backdrop-blur-sm transition hover:bg-black/80 cursor-pointer"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-neutral-300" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#ccf141]" />
            )}
          </button>
        </>
      )}

      {(card.title || card.caption) && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
            {card.title && (
              <p
                className="text-sm sm:text-base font-black uppercase leading-tight text-white"
                style={headingFont}
              >
                {card.title}
              </p>
            )}
            {card.caption && (
              <p className="mt-1 text-xs text-white/70 line-clamp-2">{card.caption}</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

const OfferVideoCards = ({ offerKey = "festival" }) => {
  const [cards, setCards] = useState([]);

  useEffect(() => {
    let cancelled = false;
    getOfferVideos(offerKey)
      .then((res) => {
        if (!cancelled) setCards(res.data?.data || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [offerKey]);

  const bySlot = Object.fromEntries(cards.map((c) => [c.slot, c]));

  return (
    <section id="offer-videos" className="w-full bg-black pb-10 sm:pb-14 lg:pb-16">
      <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-6 lg:px-10">
        <h2
          className="mb-6 sm:mb-8 px-1 sm:px-2 text-2xl sm:text-3xl lg:text-5xl font-black uppercase leading-none tracking-tight text-white"
          style={headingFont}
        >
          More Than Just a <span className="text-[#ccf141]">Gym</span>
        </h2>
        <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0 md:grid md:grid-cols-5 md:gap-4 md:overflow-visible md:pb-0 scroll-smooth">
          {SLOTS.map((slot) => {
            const card = bySlot[slot];
            return (
              <div
                key={slot}
                className="relative aspect-[9/16] w-[58vw] max-w-[260px] shrink-0 snap-center overflow-hidden rounded-2xl border border-white/10 bg-[#111] sm:w-[34vw] md:w-auto md:max-w-none"
              >
                {card ? (
                  <VideoCard card={card} />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#161616] to-[#0b0b0b]">
                    <span
                      className="text-7xl font-black text-[#ccf141]/80"
                      style={headingFont}
                    >
                      {slot}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default OfferVideoCards;
