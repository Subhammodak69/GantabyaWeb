const fs = require("node:fs/promises");
const path = require("node:path");
const {
  fetchPublishedDestinations,
  renderDestinationHtml,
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

async function main() {
  const shell = await fs.readFile(path.join(buildDirectory, "index.html"), "utf8");
  const destinations = await fetchPublishedDestinations();
  if (!destinations.length) throw new Error("The public destination API returned no published destinations.");

  for (const destination of destinations) {
    const slug = String(destination.slug || destination.id || "");
    if (!/^[a-z0-9][a-z0-9-]{0,199}$/i.test(slug)) {
      throw new Error(`Refusing to prerender a destination with an invalid slug: ${slug}`);
    }

    const html = renderDestinationHtml(shell, destination);
    validateDestinationHtml(html, destination);

    const destinationDirectory = path.join(buildDirectory, "destinations", slug);
    await fs.mkdir(destinationDirectory, { recursive: true });
    await fs.writeFile(path.join(destinationDirectory, "index.html"), html, "utf8");
  }

  console.log(`SEO: prerendered and validated ${destinations.length} destination page(s).`);
}

main().catch((error) => {
  console.error("Destination prerender failed:", error);
  process.exitCode = 1;
});
