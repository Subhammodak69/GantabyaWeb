const PLACEHOLDER_HIGHLIGHT_TEXT = /^(good|great|excellent|nice|okay|ok|highlight|tour highlight|n\/a|na|tbd|test)$/i;

const HIGHLIGHT_KEYWORDS = [
  "island",
  "bond",
  "krabi",
  "coral",
  "alcazar",
  "safari",
  "marine",
  "cruise",
  "river",
  "world",
  "park",
  "temple",
  "palace",
  "beach",
  "view",
  "tour",
  "heritage",
];

const TRANSFER_ONLY_PATTERN = /(arrival|departure|transfer|airport|hotel|check[- ]?in|check[- ]?out|transit|^kolkata to\b)/i;

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function firstSubtitle(description) {
  const text = cleanText(description);
  if (!text) return "";
  const firstSentence = text.split(/(?<=[.!?])\s+/)[0] || text;
  if (firstSentence.length <= 92) return firstSentence;
  return `${firstSentence.slice(0, 89).trimEnd()}...`;
}

function normalizePhoto(photo) {
  if (typeof photo === "string") return photo.trim();
  if (!photo || typeof photo !== "object") return "";
  return String(photo.url || photo.src || photo.image || photo.image_url || photo.imageUrl || "").trim();
}

export function normalizeHighlightRows(active = {}) {
  const realRows = (Array.isArray(active.highlights) ? active.highlights : [])
    .map((highlight) => {
      if (typeof highlight === "string") {
        const title = cleanText(highlight);
        if (!title || PLACEHOLDER_HIGHLIGHT_TEXT.test(title)) return null;
        return { title, subtitle: "", photos: [] };
      }

      const title = cleanText(highlight?.text || highlight?.title);
      if (!title || PLACEHOLDER_HIGHLIGHT_TEXT.test(title)) return null;

      const rawPhotos = [
        ...(Array.isArray(highlight?.photos) ? highlight.photos : []),
        ...(Array.isArray(highlight?.images) ? highlight.images : []),
        ...(Array.isArray(highlight?.pictures) ? highlight.pictures : []),
      ];
      return {
        title,
        subtitle: cleanText(highlight?.subtitle || highlight?.description || ""),
        photos: rawPhotos.map(normalizePhoto).filter(Boolean).slice(0, 3),
      };
    })
    .filter(Boolean);

  if (realRows.length > 0) return realRows.slice(0, 6);

  return (Array.isArray(active.itinerary) ? active.itinerary : [])
    .map((item, index) => {
      const title = cleanText(item?.title || item?.name);
      if (!title || TRANSFER_ONLY_PATTERN.test(title)) return null;
      const text = `${title} ${cleanText(item?.description || "")}`;
      const score = HIGHLIGHT_KEYWORDS.reduce(
        (total, keyword) => total + (text.toLowerCase().includes(keyword) ? 1 : 0),
        0,
      );
      return {
        title,
        subtitle: firstSubtitle(item?.description),
        photos: [],
        score,
        index,
      };
    })
    .filter(Boolean)
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .map(({ score, index, ...row }) => row)
    .slice(0, 6);
}
