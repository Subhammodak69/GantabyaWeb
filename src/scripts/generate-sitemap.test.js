const {
  normaliseDestination,
  normalisePackage,
  renderSitemap,
} = require("../../scripts/generate-sitemap");
const destinationSeoHandler = require("../../api/destination-seo");
const {
  fetchPublishedDestinations,
  renderDestinationHtml,
  renderDestinationsIndexHtml,
} = destinationSeoHandler;

describe("destination sitemap entries", () => {
  it("uses a destination slug, falling back to its id", () => {
    expect(normaliseDestination({ slug: "north-east-india" })).toMatchObject({
      path: "/destinations/north-east-india/",
      changefreq: "monthly",
      priority: "0.7",
    });
    expect(normaliseDestination({ id: "cooch-behar" }).path).toBe("/destinations/cooch-behar/");
    expect(normaliseDestination({ name: "Missing identifier" })).toBeNull();
  });

  it("uses each package's final slash URL as the canonical sitemap entry", () => {
    expect(normalisePackage({ slug: "kashmir-tour" }).path).toBe("/kashmir-tour/");
  });

  it("fetches every destination and includes encoded final URLs in the sitemap", async () => {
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
      const destinations = await fetchPublishedDestinations();
      const sitemap = renderSitemap(destinations.map(normaliseDestination));

      expect(destinations).toHaveLength(2);
      expect(global.fetch).toHaveBeenCalledTimes(2);
      expect(sitemap).toContain("https://gantabyaa.com/destinations/kashmir%20%26%20ladakh/");
      expect(sitemap).toContain("https://gantabyaa.com/destinations/vietnam/");
    } finally {
      global.fetch = originalFetch;
    }
  });

  it("renders destination-specific metadata and crawlable content", () => {
    const shell = '<html><head><title>Gantabyaa</title><meta name="description" content="Default" /><link rel="canonical" href="https://gantabyaa.com/" /></head><body><div id="root"></div></body></html>';
    const html = renderDestinationHtml(shell, {
      name: "Kashmir",
      slug: "kashmir",
      country: "India",
      description: "Explore Kashmir tours",
    });

    expect(html).toContain("<title>Kashmir Travel Guide | Gantabyaa</title>");
    expect(html).toContain('<link rel="canonical" href="https://gantabyaa.com/destinations/kashmir/" />');
    expect(html).toContain("<h1>Kashmir</h1>");
    expect(html).toContain('"@type":"TouristDestination"');
  });

  it("renders a crawlable destination index for static directory hosting", () => {
    const shell = '<html><head><title>Gantabyaa</title><meta name="description" content="Default" /><link rel="canonical" href="https://gantabyaa.com/" /></head><body><div id="root"></div></body></html>';
    const html = renderDestinationsIndexHtml(shell, [
      { name: "Kashmir", slug: "kashmir", is_domestic: true },
      { name: "Vietnam", slug: "vietnam", is_domestic: false },
    ]);

    expect(html).toContain('<link rel="canonical" href="https://gantabyaa.com/destinations/" />');
    expect(html).toContain('<a href="/destinations/kashmir/">Kashmir</a>');
    expect(html).toContain('<a href="/destinations/vietnam/">Vietnam</a>');
    expect(html).toContain('"@type":"CollectionPage"');
  });

  it("returns a real 404 for unpublished destination slugs", async () => {
    const originalFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [], pagination: { has_next: false } }),
    });
    const response = {
      setHeader: jest.fn(),
      end: jest.fn(),
    };

    try {
      await destinationSeoHandler(
        { method: "GET", query: { slug: "not-a-destination" }, headers: {} },
        response
      );

      expect(response.statusCode).toBe(404);
      expect(response.end.mock.calls[0][0]).toContain("Destination not found");
    } finally {
      global.fetch = originalFetch;
    }
  });
});
