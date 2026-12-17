import React, { useEffect, useState } from "react";
import { Upload, Trash2, Save, Loader2, ExternalLink, RefreshCw } from "lucide-react";
import { toast } from "react-hot-toast";
import { getOfferVideosAdmin, saveOfferVideo, deleteOfferVideo } from "../api/api";

const OFFERS = {
  festival: { title: "Festival Sale", livePath: "/biggest-festival-sales" },
  newyear: { title: "New Year Offer", livePath: "/newyear-offer" },
};
const SLOTS = [1, 2, 3, 4, 5];
const MAX_MB = 100;

const inputCls =
  "w-full bg-[#0a0a0a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#ccf141]";

const SlotCard = ({ offerKey, slot, card, onChanged }) => {
  const [title, setTitle] = useState(card?.title || "");
  const [caption, setCaption] = useState(card?.caption || "");
  const [isActive, setIsActive] = useState(card ? card.isActive : true);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [progress, setProgress] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(card?.title || "");
    setCaption(card?.caption || "");
    setIsActive(card ? card.isActive : true);
    setFile(null);
    setPreview("");
  }, [card]);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview]
  );

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("video/") && !f.type.startsWith("image/")) {
      return toast.error("Only video or image files are allowed");
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      return toast.error(`File must be under ${MAX_MB} MB`);
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSave = async () => {
    if (!card && !file) return toast.error("Upload a video or image first");
    const fd = new FormData();
    if (file) fd.append("media", file);
    fd.append("title", title);
    fd.append("caption", caption);
    fd.append("isActive", String(isActive));
    setSaving(true);
    setProgress(0);
    try {
      await saveOfferVideo(offerKey, slot, fd, (ev) => {
        if (ev.total) setProgress(Math.round((ev.loaded / ev.total) * 100));
      });
      toast.success(`Card ${slot} saved`);
      onChanged();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!card || !window.confirm(`Delete card ${slot}?`)) return;
    setSaving(true);
    try {
      await deleteOfferVideo(offerKey, slot);
      toast.success(`Card ${slot} deleted`);
      onChanged();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete");
    } finally {
      setSaving(false);
    }
  };

  const shownUrl = preview || card?.mediaUrl || "";
  const shownType = file
    ? file.type.startsWith("video/")
      ? "video"
      : "image"
    : card?.mediaType;

  return (
    <div className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-[#ccf141]">Card {slot}</span>
        <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-[#ccf141]"
          />
          Show
        </label>
      </div>

      <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-black border border-white/10">
        {shownUrl ? (
          shownType === "image" ? (
            <img src={shownUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <video
              key={shownUrl}
              src={shownUrl}
              muted
              loop
              playsInline
              controls
              preload="metadata"
              className="h-full w-full object-cover"
            />
          )
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-neutral-600">
            <span className="text-5xl font-black">{slot}</span>
            <span className="mt-1 text-xs">No video yet</span>
          </div>
        )}
      </div>

      <label className="inline-flex items-center justify-center gap-2 rounded-lg border border-dashed border-white/20 px-3 py-2 text-xs text-neutral-300 hover:border-[#ccf141] cursor-pointer">
        <Upload className="h-4 w-4 text-[#ccf141]" />
        {card || file ? "Replace video / image" : "Upload video / image"}
        <input type="file" accept="video/*,image/*" onChange={pickFile} className="hidden" />
      </label>
      {file && (
        <p className="truncate text-[11px] text-neutral-500">
          {file.name} · {(file.size / 1024 / 1024).toFixed(1)} MB
        </p>
      )}

      <input className={inputCls} placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input className={inputCls} placeholder="Caption (optional)" value={caption} onChange={(e) => setCaption(e.target.value)} />

      {saving && file && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full bg-[#ccf141] transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      <div className="mt-auto flex gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#ccf141] py-2 text-sm font-bold text-black disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save
        </button>
        {card && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={saving}
            className="rounded-lg bg-red-500/10 px-3 text-red-400 hover:bg-red-500/20 disabled:opacity-60 cursor-pointer"
            title="Delete card"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};

const DashboardOfferVideos = ({ offerKey = "festival" }) => {
  const meta = OFFERS[offerKey];
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await getOfferVideosAdmin(offerKey);
      setCards(res.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not load cards");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offerKey]);

  const bySlot = Object.fromEntries(cards.map((c) => [c.slot, c]));

  return (
    <div className="space-y-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{meta.title} · Video Cards</h1>
          <p className="text-sm text-neutral-400 mt-1">
            5 cards shown below the programme cards. Empty slots show the number (1-5) on the page.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={meta.livePath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-neutral-200 hover:bg-white/10"
          >
            <ExternalLink className="w-4 h-4 text-[#ccf141]" /> View Live
          </a>
          <button
            type="button"
            onClick={load}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 cursor-pointer"
            title="Reload"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-[#ccf141]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {SLOTS.map((slot) => (
            <SlotCard
              key={slot}
              offerKey={offerKey}
              slot={slot}
              card={bySlot[slot]}
              onChanged={load}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardOfferVideos;
