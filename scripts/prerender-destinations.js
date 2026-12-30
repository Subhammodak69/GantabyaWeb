const fs = require("node:fs/promises");
const path = require("node:path");
const {
  fetchPublishedDestinations,
  renderDestinationHtml,
  renderDestinationsIndexHtml,
} = require("../api/destination-seo");

const buildDirectory = path.join(__dirname, "..", "build");

function readJsonLd(html, context) {
  const scripts = [...html.matchAll(
    /<script\b(?=[^>]*type=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/gi
  )];
  if (!scripts.length) throw new Error(`${context} has no JSON-LD scripts.`);

  return scripts.map((match) => {
    try {
      return JSON.parse(match[1]);
    } catch (error) {
      throw new Error(`${context} contains invalid JSON-LD: ${error.message}`);
    }
  });
}

function validateDestinationHtml(html, destination) {
  const name = String(destination.name || "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character]);
  const slug = destination.slug || destination.id;
  const canonical = `https://gantabyaa.com/destinations/${encodeURIComponent(slug)}/`;
  if (!html.includes(`<link rel="canonical" href="${canonical}" />`)) {
    throw new Error(`${slug} is missing its destination canonical URL.`);
  }
  if (!html.includes(`<h1>${name}</h1>`)) {
    throw new Error(`${slug} is missing its name in crawlable page content.`);
  }

  const schemas = readJsonLd(html, slug);
  const hasDestination = schemas.some((schema) => (
    Array.isArray(schema["@graph"])
      ? schema["@graph"].some((item) => item["@type"] === "TouristDestination" && item.name === destination.name)
      : schema["@type"] === "TouristDestination" && schema.name === destination.name
  ));
  if (!hasDestination) throw new Error(`${slug} is missing destination structured data.`);
}

function validateDestinationsIndexHtml(html, destinations) {
  if (!html.includes("<title>Explore Destinations | Gantabyaa</title>")) {
    throw new Error("The destination index is missing its page title.");
  }
  if (!html.includes('<link rel="canonical" href="https://gantabyaa.com/destinations/" />')) {
    throw new Error("The destination index is missing its canonical URL.");
  }
  if (!html.includes("<h1>Explore Destinations</h1>")) {
    throw new Error("The destination index is missing crawlable page content.");
  }

  const schemas = readJsonLd(html, "The destination index");
  const itemList = schemas.flatMap((schema) => schema["@graph"] || [])
    .find((item) => item["@type"] === "ItemList");
  if (!itemList || itemList.itemListElement.length !== destinations.length) {
    throw new Error("The destination index is missing its destination list structured data.");
  }
}

async function main() {
  const shell = await fs.readFile(path.join(buildDirectory, "index.html"), "utf8");
  const destinations = await fetchPublishedDestinations();
  if (!destinations.length) throw new Error("The public destination API returned no published destinations.");

  const destinationDirectory = path.join(buildDirectory, "destinations");
  await fs.mkdir(destinationDirectory, { recursive: true });
  const indexHtml = renderDestinationsIndexHtml(shell, destinations);
  validateDestinationsIndexHtml(indexHtml, destinations);
  await fs.writeFile(path.join(destinationDirectory, "index.html"), indexHtml, "utf8");

  for (const destination of destinations) {
    const slug = String(destination.slug || destination.id || "");
    if (!/^[a-z0-9][a-z0-9-]{0,199}$/i.test(slug)) {
      throw new Error(`Refusing to prerender a destination with an invalid slug: ${slug}`);
    }

    const html = renderDestinationHtml(shell, destination);
    validateDestinationHtml(html, destination);

    const pageDirectory = path.join(destinationDirectory, slug);
    await fs.mkdir(pageDirectory, { recursive: true });
    await fs.writeFile(path.join(pageDirectory, "index.html"), html, "utf8");
  }

  console.log(`SEO: prerendered and validated ${destinations.length} destination page(s).`);
}

main().catch((error) => {
  console.error("Destination prerender failed:", error);
  process.exitCode = 1;
});
