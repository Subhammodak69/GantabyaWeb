const { fetchDestinations, normaliseDestination, renderSitemap } = require("../../scripts/generate-sitemap");

describe("destination sitemap entries", () => {
  it("uses a destination slug, falling back to its id", () => {
    expect(normaliseDestination({ slug: "north-east-india" })).toMatchObject({
      path: "/destinations/north-east-india",
      changefreq: "monthly",
      priority: "0.7",
    });
    expect(normaliseDestination({ id: "cooch-behar" }).path).toBe("/destinations/cooch-behar");
    expect(normaliseDestination({ name: "Missing identifier" })).toBeNull();
  });

  it("fetches every destination page and encodes its URL in the sitemap", async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: [{ slug: "kashmir & ladakh" }],
          pagination: { has_next: true },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: [{ id: "vietnam" }],
          pagination: { has_next: false },
        }),
      });

    try {
      const destinations = await fetchDestinations();
      const sitemap = renderSitemap(destinations);

      expect(destinations).toHaveLength(2);
      expect(global.fetch).toHaveBeenCalledTimes(2);
      expect(sitemap).toContain("https://gantabyaa.com/destinations/kashmir%20%26%20ladakh");
      expect(sitemap).toContain("https://gantabyaa.com/destinations/vietnam");
    } finally {
      global.fetch = originalFetch;
    }
  });
});
