import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Video,
  Image as ImageIcon,
  Save,
  X,
  Upload,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
  Monitor,
  Smartphone,
  ExternalLink,
  Copy,
} from "lucide-react";
import {
  getAllFestivalBanners,
  createFestivalBanner,
  updateFestivalBanner,
  deleteFestivalBanner,
} from "../api/api";
import { toast } from "react-hot-toast";

const DashboardFestivalSales = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  const [title, setTitle] = useState("");
  const [order, setOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  // Desktop media
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState("");
  const [previewType, setPreviewType] = useState("");

  // Mobile media
  const [mobileMediaFile, setMobileMediaFile] = useState(null);
  const [mobileMediaPreview, setMobileMediaPreview] = useState("");
  const [mobilePreviewType, setMobilePreviewType] = useState("");
  const [removeMobileMedia, setRemoveMobileMedia] = useState(false);

  // Live preview mode in modal ("desktop" | "mobile")
  const [previewMode, setPreviewMode] = useState("desktop");
  // Card preview mode map { [bannerId]: "desktop" | "mobile" }
  const [cardPreviewMode, setCardPreviewMode] = useState({});

  const desktopInputRef = useRef(null);
  const mobileInputRef = useRef(null);

  const livePath = "/biggest-festival-sales";
  const liveFullUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${livePath}`
      : `https://membership.boxandcross.com${livePath}`;

  const notifyBannerChange = () => {
    if (typeof BroadcastChannel !== "undefined") {
      const bc = new BroadcastChannel("bxc_banner_updates");
      bc.postMessage({ type: "festival-banners" });
      bc.close();
    }
  };

  const handleCopyLiveUrl = () => {
    navigator.clipboard?.writeText(liveFullUrl);
    toast.success("Live page URL copied!");
  };

  const fetchBanners = async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const { data } = await getAllFestivalBanners();
      if (data?.success) {
        setBanners(data.data || []);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load festival banners");
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners(true);
  }, []);

  const handleFileChange = (e, target) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) {
      toast.error("File is too large. Max size is 100MB.");
      return;
    }
    const url = URL.createObjectURL(file);
    const type = file.type.startsWith("video/") ? "video" : "image";

    if (target === "desktop") {
      setMediaFile(file);
      setMediaPreview(url);
      setPreviewType(type);
    } else {
      setMobileMediaFile(file);
      setMobileMediaPreview(url);
      setMobilePreviewType(type);
      setRemoveMobileMedia(false);
    }
  };

  const handleClearMobileMedia = (e) => {
    e.stopPropagation();
    setMobileMediaFile(null);
    setMobileMediaPreview("");
    setMobilePreviewType("");
    setRemoveMobileMedia(true);
    if (mobileInputRef.current) mobileInputRef.current.value = "";
  };

  const resetForm = () => {
    setTitle("");
    setOrder(0);
    setIsActive(true);
    setMediaFile(null);
    setMediaPreview("");
    setPreviewType("");
    setMobileMediaFile(null);
    setMobileMediaPreview("");
    setMobilePreviewType("");
    setRemoveMobileMedia(false);
    setPreviewMode("desktop");
  };

  const handleOpenCreate = () => {
    setEditMode(false);
    setCurrentId(null);
    resetForm();
    setShowModal(true);
  };

  const handleOpenEdit = (banner) => {
    setEditMode(true);
    setCurrentId(banner._id);
    setTitle(banner.title || "");
    setOrder(banner.order ?? 0);
    setIsActive(banner.isActive !== false);
    setMediaFile(null);
    setMediaPreview(banner.mediaUrl || "");
    setPreviewType(banner.mediaType || "image");
    setMobileMediaFile(null);
    setMobileMediaPreview(banner.mobileMediaUrl || "");
    setMobilePreviewType(banner.mobileMediaType || "");
    setRemoveMobileMedia(false);
    setPreviewMode("desktop");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Banner title is required");
      return;
    }
    if (!editMode && !mediaFile) {
      toast.error("Please upload a Desktop image or video for the banner");
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("order", String(order));
    formData.append("isActive", String(isActive));
    formData.append("showTextOverlay", "false");
    if (mediaFile) {
      formData.append("media", mediaFile);
    }
    if (mobileMediaFile) {
      formData.append("mobileMedia", mobileMediaFile);
    } else if (removeMobileMedia) {
      formData.append("removeMobileMedia", "true");
    }

    setSubmitting(true);
    try {
      if (editMode && currentId) {
        const { data } = await updateFestivalBanner(currentId, formData);
        if (data?.data) {
          setBanners((prev) =>
            prev.map((b) => (b._id === currentId ? data.data : b))
          );
        }
        toast.success("Festival banner updated");
      } else {
        const { data } = await createFestivalBanner(formData);
        if (data?.data) {
          setBanners((prev) => [data.data, ...prev]);
        }
        toast.success("Festival banner created");
      }
      setShowModal(false);
      notifyBannerChange();
      fetchBanners(false);
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to save banner");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (banner) => {
    const formData = new FormData();
    formData.append("isActive", String(!banner.isActive));
    try {
      const { data } = await updateFestivalBanner(banner._id, formData);
      if (data?.data) {
        setBanners((prev) =>
          prev.map((b) => (b._id === banner._id ? data.data : b))
        );
      }
      toast.success(
        !banner.isActive ? "Banner activated" : "Banner hidden from public page"
      );
      notifyBannerChange();
      fetchBanners(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to update banner status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this festival banner permanently?")) return;
    try {
      await deleteFestivalBanner(id);
      setBanners((prev) => prev.filter((b) => b._id !== id));
      toast.success("Festival banner deleted");
      notifyBannerChange();
      fetchBanners(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete banner");
    }
  };

  const liveMediaUrl =
    previewMode === "mobile" && mobileMediaPreview
      ? mobileMediaPreview
      : mediaPreview;
  const liveMediaType =
    previewMode === "mobile" && mobileMediaPreview
      ? mobilePreviewType || "image"
      : previewType || "image";

  return (
    <div className="p-4 md:p-8 space-y-6 text-white">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight">
            Biggest Festival Sales Banners
          </h1>
          <p className="text-sm text-neutral-400 mt-1 flex flex-wrap items-center gap-2">
            <span>Upload Desktop &amp; Mobile image/video banners for</span>
            <a
              href={livePath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#ccf141] hover:underline font-semibold"
            >
              <span>{liveFullUrl}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleCopyLiveUrl}
              className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/15 border border-white/10 text-neutral-300 cursor-pointer"
              title="Copy Live URL"
            >
              <Copy className="w-3 h-3" />
              Copy
            </button>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={livePath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-sm font-bold text-white transition"
          >
            <ExternalLink className="w-4 h-4 text-[#ccf141]" />
            View Live
          </a>
          <button
            type="button"
            onClick={() => fetchBanners(true)}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 bg-[#ccf141] hover:bg-lime-300 text-black font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Festival Banner
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#ccf141]" />
        </div>
      ) : banners.length === 0 ? (
        <div className="bg-[#0d0d0d] border border-white/10 rounded-2xl p-12 text-center">
          <p className="text-neutral-400 mb-4">
            No festival sales banners created yet.
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 bg-[#ccf141] text-black font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create First Banner
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {banners.map((banner) => {
            const mode = cardPreviewMode[banner._id] || "desktop";
            const showingMobile = mode === "mobile" && Boolean(banner.mobileMediaUrl);
            const cardUrl = showingMobile ? banner.mobileMediaUrl : banner.mediaUrl;
            const cardType = showingMobile
              ? banner.mobileMediaType || "image"
              : banner.mediaType;

            return (
              <div
                key={banner._id}
                className="bg-[#0d0d0d] border border-white/10 rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="relative h-52 bg-black flex items-center justify-center">
                  {cardType === "video" ? (
                    <video
                      key={cardUrl}
                      src={cardUrl}
                      muted
                      loop
                      autoPlay
                      playsInline
                      className={
                        showingMobile
                          ? "h-full w-auto max-w-[55%] object-cover rounded-lg border border-white/15"
                          : "w-full h-full object-cover"
                      }
                    />
                  ) : (
                    <img
                      src={cardUrl}
                      alt={banner.title}
                      className={
                        showingMobile
                          ? "h-full w-auto max-w-[55%] object-cover rounded-lg border border-white/15"
                          : "w-full h-full object-cover"
                      }
                    />
                  )}

                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-black/75 border border-white/15">
                      {cardType === "video" ? (
                        <Video className="w-3.5 h-3.5 text-[#ccf141]" />
                      ) : (
                        <ImageIcon className="w-3.5 h-3.5 text-[#ccf141]" />
                      )}
                      {cardType}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        banner.isActive
                          ? "bg-[#ccf141] text-black"
                          : "bg-neutral-800 text-neutral-300"
                      }`}
                    >
                      {banner.isActive ? "Active" : "Hidden"}
                    </span>
                  </div>

                  <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/80 border border-white/15 rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() =>
                        setCardPreviewMode((p) => ({ ...p, [banner._id]: "desktop" }))
                      }
                      className={`p-1.5 rounded-md transition cursor-pointer ${
                        mode === "desktop"
                          ? "bg-[#ccf141] text-black"
                          : "text-neutral-400 hover:text-white"
                      }`}
                      title="Desktop Media"
                    >
                      <Monitor className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCardPreviewMode((p) => ({ ...p, [banner._id]: "mobile" }))
                      }
                      disabled={!banner.mobileMediaUrl}
                      className={`p-1.5 rounded-md transition ${
                        !banner.mobileMediaUrl
                          ? "opacity-35 cursor-not-allowed text-neutral-500"
                          : mode === "mobile"
                          ? "bg-[#ccf141] text-black cursor-pointer"
                          : "text-neutral-400 hover:text-white cursor-pointer"
                      }`}
                      title={
                        banner.mobileMediaUrl
                          ? "Mobile Media"
                          : "No separate mobile media uploaded"
                      }
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold uppercase truncate">
                      {banner.title}
                    </h3>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 border border-white/10 text-neutral-300 shrink-0">
                      {banner.mobileMediaUrl ? "Desktop + Mobile" : "Desktop Only"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <span className="text-xs text-neutral-500">
                      Order: {banner.order ?? 0}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(banner)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-neutral-300 cursor-pointer"
                        title={banner.isActive ? "Hide" : "Activate"}
                      >
                        {banner.isActive ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4 text-[#ccf141]" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(banner)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-neutral-300 cursor-pointer"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(banner._id)}
                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal with Desktop + Mobile Upload & Live Preview */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-[#111] border border-white/15 rounded-2xl w-full max-w-6xl max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="text-xl font-black uppercase">
                  {editMode ? "Edit Festival Banner" : "Create Festival Banner"}
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Upload Desktop (16:9) &amp; Mobile (9:16) Image or Video and preview live.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* LEFT: Form & Uploads */}
              <form onSubmit={handleSubmit} className="lg:col-span-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Desktop Upload */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold uppercase text-neutral-300 mb-2">
                      <Monitor className="w-3.5 h-3.5 text-[#ccf141]" />
                      Desktop View (16:9) {!editMode && "*"}
                    </label>
                    <div
                      onClick={() => desktopInputRef.current?.click()}
                      className="border border-dashed border-white/20 hover:border-[#ccf141]/60 rounded-xl p-3 text-center cursor-pointer transition bg-black/50 h-44 flex items-center justify-center overflow-hidden"
                    >
                      {mediaPreview ? (
                        previewType === "video" ? (
                          <video
                            key={mediaPreview}
                            src={mediaPreview}
                            muted
                            loop
                            autoPlay
                            playsInline
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <img
                            src={mediaPreview}
                            alt="Desktop Preview"
                            className="w-full h-full object-cover rounded-lg"
                          />
                        )
                      ) : (
                        <div className="flex flex-col items-center gap-1.5 text-neutral-400">
                          <Upload className="w-5 h-5 text-[#ccf141]" />
                          <span className="text-xs font-semibold">
                            Upload Image or Video
                          </span>
                          <span className="text-[10px] text-neutral-500">
                            JPG, PNG, WEBP, MP4, MOV (1920×1080)
                          </span>
                        </div>
                      )}
                      <input
                        ref={desktopInputRef}
                        type="file"
                        accept="image/*,video/*"
                        onChange={(e) => handleFileChange(e, "desktop")}
                        className="hidden"
                      />
                    </div>
                  </div>

                  {/* Mobile Upload */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="flex items-center gap-1.5 text-xs font-bold uppercase text-neutral-300">
                        <Smartphone className="w-3.5 h-3.5 text-[#ccf141]" />
                        Mobile View (9:16)
                      </label>
                      {mobileMediaPreview && (
                        <button
                          type="button"
                          onClick={handleClearMobileMedia}
                          className="text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div
                      onClick={() => mobileInputRef.current?.click()}
                      className="border border-dashed border-white/20 hover:border-[#ccf141]/60 rounded-xl p-3 text-center cursor-pointer transition bg-black/50 h-44 flex items-center justify-center overflow-hidden"
                    >
                      {mobileMediaPreview ? (
                        mobilePreviewType === "video" ? (
                          <video
                            key={mobileMediaPreview}
                            src={mobileMediaPreview}
                            muted
                            loop
                            autoPlay
                            playsInline
                            className="h-full w-auto object-cover rounded-lg"
                          />
                        ) : (
                          <img
                            src={mobileMediaPreview}
                            alt="Mobile Preview"
                            className="h-full w-auto object-cover rounded-lg"
                          />
                        )
                      ) : (
                        <div className="flex flex-col items-center gap-1.5 text-neutral-400">
                          <Upload className="w-5 h-5 text-[#ccf141]" />
                          <span className="text-xs font-semibold">
                            Upload Image or Video
                          </span>
                          <span className="text-[10px] text-neutral-500">
                            JPG, PNG, MP4, MOV (1080×1920 optional)
                          </span>
                        </div>
                      )}
                      <input
                        ref={mobileInputRef}
                        type="file"
                        accept="image/*,video/*"
                        onChange={(e) => handleFileChange(e, "mobile")}
                        className="hidden"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">
                      Banner Name (Admin Reference) *
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Diwali Offer Banner 1"
                      required
                      className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#ccf141]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-400 mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      value={order}
                      onChange={(e) => setOrder(Number(e.target.value))}
                      className="w-full bg-black border border-white/15 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#ccf141]"
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="accent-[#ccf141] w-4 h-4"
                  />
                  <span>Active (Visible on /biggest-festival-sales)</span>
                </label>

                <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ccf141] hover:bg-lime-300 text-black text-sm font-extrabold cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {editMode ? "Update Banner" : "Save Banner"}
                  </button>
                </div>
              </form>

              {/* RIGHT: Pure Media Live Preview */}
              <div className="lg:col-span-6 flex flex-col bg-black/60 border border-white/10 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                    Live Banner Preview
                  </span>
                  <div className="inline-flex items-center gap-1 bg-black border border-white/15 rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => setPreviewMode("desktop")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        previewMode === "desktop"
                          ? "bg-[#ccf141] text-black"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode("mobile")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        previewMode === "mobile"
                          ? "bg-[#ccf141] text-black"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      Mobile
                    </button>
                  </div>
                </div>

                <div className="flex-1 flex items-center justify-center bg-[#070707] rounded-xl p-3 min-h-[320px]">
                  <div
                    className={`relative overflow-hidden rounded-xl border border-white/15 bg-black transition-all duration-300 ${
                      previewMode === "mobile"
                        ? "w-[220px] h-[390px]"
                        : "w-full aspect-video"
                    }`}
                  >
                    {liveMediaUrl ? (
                      liveMediaType === "video" ? (
                        <video
                          key={liveMediaUrl}
                          src={liveMediaUrl}
                          muted
                          loop
                          autoPlay
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={liveMediaUrl}
                          alt="Live Preview"
                          className="w-full h-full object-cover"
                        />
                      )
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-600 text-xs">
                        Upload image or video to preview
                      </div>
                    )}
                  </div>
                </div>

                {previewMode === "mobile" && !mobileMediaPreview && mediaPreview && (
                  <p className="text-[11px] text-neutral-400 text-center mt-2">
                    Showing Desktop media as fallback (upload Mobile media for 9:16 portrait view).
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardFestivalSales;
