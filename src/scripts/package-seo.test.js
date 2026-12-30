const packageSeo = require("../../api/package-seo");

describe("package SEO metadata", () => {
  it("avoids repeating tour package in generated titles and includes the brand", () => {
    expect(packageSeo.packageTitle({
      title: "Kashmir Tour Package with Vaishno Devi | 9 Nights 10 Days",
    })).toBe("Kashmir Tour Package with Vaishno Devi | 9 Nights 10 Days | Gantabyaa");
  });

  it("preserves the full package description for crawlable content", () => {
    const description = `${"Kashmir tour details. ".repeat(30)}Full itinerary details.`;
    expect(packageSeo.packageDescription({ description })).toBe(description);
    expect(packageSeo.metaDescription(description)).toBe("Kashmir tour details. ".repeat(13).trimEnd());
  });

  it("puts the destination and published price and duration into package search metadata", () => {
    const pkg = {
      title: "TEZPUR - BHALUKPONG - BOMDILA - TAWANG - KAZIRANGA - GUWAHATI",
      destination_name: "Arunachal Pradesh",
      description: "Explore Tezpur, Tawang and nearby destinations on a curated journey.",
    };
    const variant = {
      selling_price: 19000,
      currency: "INR",
      pricing_basis: "Per person",
      occupancy_type: "Twin sharing",
      duration_days: 9,
      duration_nights: 8,
    };

    expect(packageSeo.packageTitle(pkg)).toBe(
      "Arunachal Pradesh Tour Package - TEZPUR - BHALUKPONG - BOMDILA - TAWANG - KAZIRANGA - GUWAHATI | Gantabyaa"
    );
    expect(packageSeo.packageDescription(pkg, variant)).toContain(
      "Arunachal Pradesh tour package. 9 days / 8 nights. From ₹19,000 per person on a twin-sharing basis."
    );
  });
});
