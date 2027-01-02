import { normalizeHighlightRows } from "./tourHighlights";

describe("normalizeHighlightRows", () => {
  it("filters placeholder rows and derives highlights from real itinerary data", () => {
    const rows = normalizeHighlightRows({
      highlights: [{ text: "Good", photos: [] }],
      itinerary: [
        { title: "KOLKATA TO PHUKET", description: "Fly to Phuket and check in." },
        { title: "PHI PHI ISLANDS", description: "Take a full-day island cruise." },
        { title: "JAMES BOND ISLAND", description: "Explore Phang Nga Bay by boat." },
        { title: "FOUR ISLANDS TO BANGKOK", description: "Visit four islands, then fly to Bangkok." },
        { title: "CORAL ISLAND AND ALCAZAR SHOW", description: "Enjoy a coral island tour and evening show." },
      ],
    });

    expect(rows).toHaveLength(4);
    expect(rows.map((row) => row.title)).not.toContain("Good");
    expect(rows.map((row) => row.title)).toContain("PHI PHI ISLANDS");
  });

  it("keeps real highlight text and only explicit highlight photos", () => {
    const rows = normalizeHighlightRows({
      highlights: [{
        text: "Safari World & Marine Park",
        subtitle: "Wildlife and marine attractions",
        photos: ["https://example.com/safari.jpg"],
      }],
      itinerary: [],
    });

    expect(rows).toEqual([{
      title: "Safari World & Marine Park",
      subtitle: "Wildlife and marine attractions",
      photos: ["https://example.com/safari.jpg"],
    }]);
  });
});
