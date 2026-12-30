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
});
