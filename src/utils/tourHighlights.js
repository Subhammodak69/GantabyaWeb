const PLACEHOLDER_HIGHLIGHT_TEXT = /^(good|great|excellent|nice|okay|ok|highlight|tour highlight|n\/a|na|tbd|test)$/i;

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function normalizePhoto(photo) {
  if (typeof photo === "string") return photo.trim();
  if (!photo || typeof photo !== "object") return "";
  return String(photo.url || photo.src || photo.image || photo.image_url || photo.imageUrl || "").trim();
}

export function normalizeHighlightRows(active = {}) {
  return (Array.isArray(active.highlights) ? active.highlights : [])
    .map((highlight) => {
      const title = cleanText(
        typeof highlight === "string" ? highlight : highlight?.title || highlight?.text,
      );
      if (!title || PLACEHOLDER_HIGHLIGHT_TEXT.test(title)) return null;

      const rawPhotos = [
        ...(Array.isArray(highlight?.photos) ? highlight.photos : []),
        ...(Array.isArray(highlight?.images) ? highlight.images : []),
        ...(Array.isArray(highlight?.pictures) ? highlight.pictures : []),
      ];
      return {
        title,
        description: cleanText(highlight?.description || highlight?.subtitle),
        image: normalizePhoto(highlight?.image || rawPhotos[0]),
      };
    })
    .filter(Boolean);
}
