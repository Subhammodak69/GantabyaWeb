const API_URL = (process.env.API_BASE_URL || "https://api.gantabyaa.in").replace(/\/+$/, "");
const SITE_URL = "https://gantabyaa.com";
const DEFAULT_IMAGE = `${SITE_URL}/gantabyaa_og.png`;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function plainText(value) {
  return String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function replaceMeta(html, attribute, name, content) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matcher = new RegExp(`<meta\\s+${attribute}=["']${escapedName}["'][^>]*>`, "i");
  const replacement = `<meta ${attribute}="${escapeHtml(name)}" content="${escapeHtml(content)}" />`;
  return html.replace(matcher, replacement);
}

function destinationSlug(destination) {
  return String(destination.slug || destination.id || "");
}

function destinationDescription(destination) {
  return plainText(destination.description)
    || `Explore curated tour packages in ${plainText(destination.name)} with Gantabyaa.`;
}

function destinationSchema(destination, canonical, description) {
  const country = destination.country && destination.country.toLowerCase() !== "international"
    ? destination.country
    : destination.is_domestic
      ? "India"
      : "";

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TouristDestination",
        "@id": `${canonical}#destination`,
        name: destination.name,
        description,
        url: canonical,
        ...(destination.image_url ? { image: destination.image_url } : {}),
        ...(country ? {
          containedInPlace: {
            "@type": "Country",
            name: country,
          },
        } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Destinations", item: `${SITE_URL}/destinations/` },
          { "@type": "ListItem", position: 3, name: destination.name, item: canonical },
        ],
      },
    ],
  };
}

function renderDestinationContent(destination, description) {
  const name = escapeHtml(destination.name);
  const country = escapeHtml(destination.country || (destination.is_domestic ? "India" : "International"));
  const image = destination.image_url
    ? `<img src="${escapeHtml(destination.image_url)}" alt="${escapeHtml(destination.image_alt || destination.name)}" style="width:100%;max-height:28rem;object-fit:cover" />`
    : "";

  return `<main style="max-width:72rem;margin:2rem auto;padding:0 1rem;font-family:Arial,sans-serif;line-height:1.6;color:#172033">
    <nav aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; <a href="/destinations/">Destinations</a> &rsaquo; ${name}</nav>
    <article>
      ${image}
      <p>${country}</p>
      <h1>${name}</h1>
      <p>${escapeHtml(description)}</p>
      <section><h2>Plan a trip to ${name}</h2>
        <p>Explore curated tour packages and travel experiences in ${name} with Gantabyaa.</p>
        <p><a href="/destinations/">Browse all destinations</a></p>
      </section>
    </article>
  </main>`;
}

function renderDestinationHtml(shell, destination) {
  const name = plainText(destination.name);
  const slug = destinationSlug(destination);
  const description = destinationDescription(destination);
  const title = `${name} Travel Guide | Gantabyaa`;
  const canonical = `${SITE_URL}/destinations/${encodeURIComponent(slug)}/`;
  const image = destination.image_url || DEFAULT_IMAGE;
  const imageAlt = destination.image_alt || name;
  const structuredData = JSON.stringify(destinationSchema(destination, canonical, description))
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");

  let html = shell.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = replaceMeta(html, "name", "description", description);
  html = replaceMeta(html, "property", "og:title", title);
  html = replaceMeta(html, "property", "og:description", description);
  html = replaceMeta(html, "property", "og:url", canonical);
  html = replaceMeta(html, "property", "og:image", image);
  html = replaceMeta(html, "property", "og:image:alt", imageAlt);
  html = replaceMeta(html, "name", "twitter:title", title);
  html = replaceMeta(html, "name", "twitter:description", description);
  html = replaceMeta(html, "name", "twitter:image", image);
  html = replaceMeta(html, "name", "twitter:image:alt", imageAlt);
  html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  html = html.replace("</head>", `<script type="application/ld+json" data-seo-schema="true">${structuredData}</script></head>`);
  return html.replace('<div id="root"></div>', `<div id="root">${renderDestinationContent(destination, description)}</div>`);
}

function renderDestinationsIndexHtml(shell, destinations) {
  const title = "Explore Destinations | Gantabyaa";
  const description = "Explore Gantabyaa destinations and discover curated tour packages for your next trip.";
  const canonical = `${SITE_URL}/destinations/`;
  const itemList = destinations.map((destination, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: plainText(destination.name),
    url: `${SITE_URL}/destinations/${encodeURIComponent(destinationSlug(destination))}/`,
  }));
  const structuredData = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", name: title, description, url: canonical },
      { "@type": "ItemList", itemListElement: itemList },
    ],
  }).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
  const content = `<main style="max-width:72rem;margin:2rem auto;padding:0 1rem;font-family:Arial,sans-serif;line-height:1.6;color:#172033">
    <nav aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; Destinations</nav>
    <h1>Explore Destinations</h1>
    <p>${escapeHtml(description)}</p>
    <ul>${destinations.map((destination) => {
      const slug = destinationSlug(destination);
      const name = escapeHtml(destination.name);
      const url = `/destinations/${encodeURIComponent(slug)}/`;
      const country = escapeHtml(destination.country || (destination.is_domestic ? "India" : "International"));
      const summary = escapeHtml(destinationDescription(destination));
      return `<li><article><h2><a href="${url}">${name}</a></h2><p>${country}</p><p>${summary}</p></article></li>`;
    }).join("")}</ul>
  </main>`;

  let html = shell.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = replaceMeta(html, "name", "description", description);
  html = replaceMeta(html, "property", "og:title", title);
  html = replaceMeta(html, "property", "og:description", description);
  html = replaceMeta(html, "property", "og:url", canonical);
  html = replaceMeta(html, "name", "twitter:title", title);
  html = replaceMeta(html, "name", "twitter:description", description);
  html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  html = html.replace("</head>", `<script type="application/ld+json" data-seo-schema="true">${structuredData}</script></head>`);
  return html.replace('<div id="root"></div>', `<div id="root">${content}</div>`);
}

async function fetchPublishedDestinations() {
  const destinations = [];
  const pageSize = 100;

  for (let page = 1; page <= 1000; page += 1) {
    const response = await fetch(
      `${API_URL}/api/v1/destinations?page=${page}&page_size=${pageSize}`,
      { headers: { Accept: "application/json" } }
    );
    if (!response.ok) throw new Error(`Destination API returned ${response.status}`);

    const body = await response.json();
    const items = body?.data;
    if (!Array.isArray(items)) throw new Error("Destination API returned an invalid response.");
    destinations.push(...items);

    const pagination = body?.pagination || {};
    const totalPages = Number(pagination.total_pages || 0);
    if (!items.length || pagination.has_next === false || (totalPages && page >= totalPages)) {
      return destinations;
    }
    if (pagination.has_next !== true && items.length < pageSize) return destinations;
  }

  throw new Error("The destination list API exceeded the pagination safety limit.");
}

function notFoundHtml() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="robots" content="noindex,follow" /><title>Destination Not Found | Gantabyaa</title></head><body><main><h1>Destination not found</h1><p>This destination is not currently available.</p><a href="/destinations/">Browse destinations</a></main></body></html>`;
}

function allowedShellHost(request) {
  const forwardedHost = String(request.headers["x-forwarded-host"] || request.headers.host || "");
  const host = forwardedHost.split(",")[0].trim().toLowerCase();
  return host === "gantabyaa.com" || host === "www.gantabyaa.com" || host.endsWith(".vercel.app")
    ? `https://${host}`
    : SITE_URL;
}

module.exports = async function destinationSeoHandler(request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.setHeader("Allow", "GET, HEAD");
    response.statusCode = 405;
    response.end("Method not allowed");
    return;
  }

  const rawSlug = request.query?.slug;
  const slug = Array.isArray(rawSlug) ? rawSlug[0] : rawSlug;
  if (!slug) {
    response.statusCode = 404;
    response.setHeader("Content-Type", "text/html; charset=utf-8");
    response.end(request.method === "HEAD" ? "" : notFoundHtml());
    return;
  }

  try {
    const destinations = await fetchPublishedDestinations();
    const destination = destinations.find((item) => destinationSlug(item) === String(slug));
    if (!destination) {
      response.statusCode = 404;
      response.setHeader("Content-Type", "text/html; charset=utf-8");
      response.setHeader("Cache-Control", "public, max-age=60, s-maxage=60");
      response.end(request.method === "HEAD" ? "" : notFoundHtml());
      return;
    }

    const destinationPath = destinationSlug(destination);
    if (!/^[a-z0-9][a-z0-9-]{0,199}$/i.test(destinationPath)) {
      throw new Error(`Destination has an invalid slug: ${destinationPath}`);
    }

    const origin = allowedShellHost(request);
    const shellResponse = await fetch(`${origin}/index.html`, { headers: { Accept: "text/html" } });
    if (!shellResponse.ok) throw new Error(`Could not load the application shell (${shellResponse.status})`);
    const html = renderDestinationHtml(await shellResponse.text(), destination);
    response.statusCode = 200;
    response.setHeader("Content-Type", "text/html; charset=utf-8");
    response.setHeader("Cache-Control", "public, max-age=0, s-maxage=300, stale-while-revalidate=600");
    response.end(request.method === "HEAD" ? "" : html);
  } catch (error) {
    console.error("Could not render destination HTML", error);
    response.statusCode = 502;
    response.setHeader("Content-Type", "text/plain; charset=utf-8");
    response.end("Destination page could not be rendered.");
  }
};

module.exports.fetchPublishedDestinations = fetchPublishedDestinations;
module.exports.renderDestinationHtml = renderDestinationHtml;
module.exports.destinationSchema = destinationSchema;
module.exports.renderDestinationsIndexHtml = renderDestinationsIndexHtml;
