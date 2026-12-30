// PackageGallery.jsx - Fixed hooks ordering
import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";

// Helper to check if item is video
const isVideo = (item) => {
  return item.type === "video" || /\.(mp4|webm|ogg)(\?|$)/i.test(item.url);
};

export default function PackageGallery({ pack, openThumbnailsInModal = false }) {
  const [active, setActive] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalIndex, setModalIndex] = useState(0);

  // Filter gallery - only images, no videos (MUST be before early return)
  const gallery = (pack.gallery || [])
    .filter((item) => {
      const url = typeof item === "string" ? item : item?.url;
      return url && (typeof item === "string" || item.type !== "video") && !/\.(mp4|webm|ogg)(\?|$)/i.test(url);
    })
    .map((item) => typeof item === "string" ? { url: item, type: "image" } : item);

  useEffect(() => {
    setActive((current) => Math.min(current, Math.max(gallery.length - 1, 0)));
  }, [gallery.length]);

  // Hooks must be called before any early return
  const openModal = (index) => {
    setModalIndex(index);
    setModalOpen(true);
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setModalOpen(false);
    document.body.style.overflow = "";
  };

  const prevImage = useCallback(() => {
    setModalIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  }, [gallery.length]);

  const nextImage = useCallback(() => {
    setModalIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  }, [gallery.length]);

  // Keyboard navigation
  useEffect(() => {
    if (!modalOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") prevImage();
      if (e.key === "ArrowRight") nextImage();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [modalOpen, prevImage, nextImage]);

  // Early return AFTER all hooks
  if (!gallery.length) return null;

  const selected = gallery[active] || gallery[0];

  return (
    <>
      <section className="bg-slate-50 px-4 py-8 sm:px-6 lg:px-8 border-t border-slate-200">
        <div className="mx-auto max-w-7xl">
          {/* HEADER */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="eyebrow">Captured Moments</p>
              <h2 className="section-title text-xl sm:text-2xl">
                Photo Gallery
              </h2>
            </div>
            <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
              Authentic glimpses and highlights from this holiday destination.
            </p>
          </div>

          {/* GALLERY GRID */}
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_300px]">
            {/* Main Image */}
            <div 
              className="relative h-64 w-full rounded-2xl overflow-hidden bg-slate-200 cursor-pointer group lg:h-[450px] shadow-card"
              onClick={() => openModal(active)}
            >
              {isVideo(selected) ? (
                <video className="h-full w-full object-cover" src={selected.url} aria-label={selected.alt || undefined} controls />
              ) : (
                <>
                  <img 
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105" 
                    src={selected.url} 
                    alt={selected.alt || pack.title + " gallery"} 
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition flex items-center justify-center">
                    <Maximize2 className="text-white opacity-0 group-hover:opacity-100 transition" size={24} />
                  </div>
                </>
              )}
            </div>

            {/* Thumbnails */}
            <div className="grid grid-cols-4 gap-2 lg:grid-cols-2 lg:grid-rows-3">
              {gallery.slice(0, 6).map((item, index) => {
                const hasMore = gallery.length > 6 && index === 5;
                const extraCount = gallery.length - 5;
                return (
                  <button
                    key={item.id || item.url + index}
                    className={`relative aspect-square h-14 overflow-hidden rounded-xl border-2 transition hover:scale-[1.03] lg:h-auto ${
                      index === active ? "border-primary opacity-100 shadow-md shadow-primary/20" : "border-transparent opacity-60 hover:opacity-80"
                    }`}
                    onClick={() => {
                      if (hasMore) {
                        setActive(index);
                        openModal(index);
                        return;
                      }
                      setActive(index);
                      if (openThumbnailsInModal) openModal(index);
                    }}
                    aria-label={hasMore ? `View ${extraCount} more gallery images` : `View ${item.alt || "gallery item"}`}
                  >
                    {isVideo(item) ? (
                      <video className="h-full w-full object-cover" src={item.url} aria-label={item.alt || undefined} muted />
                    ) : (
                      <img className="h-full w-full object-cover" src={item.url} alt={item.alt || ""} />
                    )}
                    {hasMore && (
                      <span className="absolute inset-0 flex items-center justify-center bg-slate-950/65 text-lg font-bold text-white">
                        +{extraCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Counter */}
        <div className="mt-3 text-center text-[10px] text-slate-400">
          {active + 1} / {gallery.length}
        </div>
      </section>

      {/* FULL-SCREEN MODAL */}
      {modalOpen && (
        <div 
          className="modal-viewport fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={closeModal}
        >
          {/* Close Button */}
          <button
            onClick={closeModal}
            className="absolute top-4 right-4 z-10 text-white/70 hover:text-white transition p-2 rounded-full hover:bg-white/10"
            aria-label="Close gallery"
          >
            <X size={28} />
          </button>

          {/* Image Counter */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white/50 text-xs font-medium bg-black/50 px-3 py-1 rounded-full">
            {modalIndex + 1} / {gallery.length}
          </div>

          {/* Main Image */}
          <div 
            className="w-full h-full flex items-center justify-center p-4 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {gallery[modalIndex] && (
              <img
                src={gallery[modalIndex].url}
                alt={gallery[modalIndex].alt || "Gallery image"}
                className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg shadow-2xl"
              />
            )}
          </div>

          {/* Navigation Arrows */}
          {gallery.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); prevImage(); }}
                className="absolute left-2 sm:left-4 p-2 sm:p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition border border-white/10"
                aria-label="Previous image"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); nextImage(); }}
                className="absolute right-2 sm:right-4 p-2 sm:p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition border border-white/10"
                aria-label="Next image"
              >
                <ChevronRight size={24} />
              </button>

              {/* Thumbnail strip at bottom */}
              <div className="absolute bottom-4 left-1/2 flex max-w-[90vw] -translate-x-1/2 flex-wrap justify-center gap-2 rounded-xl bg-black/50 px-4 py-2 backdrop-blur-sm max-h-24 overflow-y-auto">
                {gallery.map((item, index) => (
                  <button
                    key={index}
                    onClick={(e) => { e.stopPropagation(); setModalIndex(index); }}
                    className={`h-12 w-12 sm:h-14 sm:w-14 flex-shrink-0 rounded-lg overflow-hidden border-2 transition ${
                      index === modalIndex ? "border-amber-400" : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={item.url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Minimize hint */}
          <div className="absolute bottom-20 text-white/20 text-[10px] hidden sm:block">
            Press ESC to close · Arrow keys to navigate
          </div>
        </div>
      )}
    </>
  );
}
