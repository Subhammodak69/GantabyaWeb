import { normalizeHighlightRows } from "./tourHighlights";

describe("normalizeHighlightRows", () => {
  it("uses backend highlight title, description, and image without deriving rows from the itinerary", () => {
    const rows = normalizeHighlightRows({
      highlights: [
        {
          title: "Visit the ancient temples",
          description: "Explore historic temple architecture.",
          image: "https://example.com/temple.jpg",
        },
        { text: "Good", photos: [] },
      ],
      itinerary: [{ title: "PHI PHI ISLANDS", description: "Take a full-day island cruise." }],
    });

    expect(rows).toEqual([{
      title: "Visit the ancient temples",
      description: "Explore historic temple architecture.",
      image: "https://example.com/temple.jpg",
    }]);
  });

  it("returns no highlights when the backend has none, even if itinerary data exists", () => {
    expect(normalizeHighlightRows({
      highlights: [],
      itinerary: [{ title: "A tour day", description: "A day description." }],
    })).toEqual([]);
  });

  it("normalizes legacy text and photos into the new highlight fields", () => {
    const rows = normalizeHighlightRows({
      highlights: [{
        text: "Safari World & Marine Park",
        photos: ["https://example.com/safari.jpg"],
      }],
      itinerary: [],
    });

    expect(rows).toEqual([{
      title: "Safari World & Marine Park",
      description: "",
      image: "https://example.com/safari.jpg",
    }]);
  });
});
