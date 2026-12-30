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

function formatPricingBasis(basis = "Per person", occupancy = "Twin sharing") {
  const normalizedBasis = String(basis || "Per person").trim();
  const occupancyText = String(occupancy || "Twin sharing").trim();
  const normalizedOccupancy = occupancyText.toLowerCase().replace(/\s+/g, "-");
  if (normalizedBasis.toLowerCase() === "per person") {
    return `Per person on a ${normalizedOccupancy} basis`;
  }
  return normalizedOccupancy
    ? `${normalizedBasis} (${occupancyText})`
    : normalizedBasis;
}

function formatTourDuration(pkg, variant) {
  const days = Number(variant?.duration_days ?? pkg?.duration_days);
  const nights = Number(variant?.duration_nights ?? pkg?.duration_nights);
  const parts = [];

  if (Number.isInteger(days) && days > 0) parts.push(`${days} ${days === 1 ? "day" : "days"}`);
  if (Number.isInteger(nights) && nights >= 0) parts.push(`${nights} ${nights === 1 ? "night" : "nights"}`);
  return parts.join(" / ");
}

function concisePricingExclusions(exclusions = []) {
  const source = (Array.isArray(exclusions) ? exclusions : []).filter(Boolean).join(" ").toLowerCase();
  const isLandPackage = /\bland package\b|\bland tour programm?e\b/.test(source);
  const excludesRailFare = /\b(?:train|railway|rail)\s+fare\b/.test(source);
  const excludesAirFare = /\bair\s?fare\b/.test(source);
  const excludesGst = /\bgst\b/.test(source);

  return isLandPackage && excludesRailFare && excludesAirFare && excludesGst
    ? "Land package only. Train fare, airfare and GST extra."
    : "";
}

function packageDisplayName(pkg) {
  const title = plainText(pkg.seo_title) || plainText(pkg.title);
  const destination = plainText(pkg.destination || pkg.destination_name);
  return destination && !title.toLowerCase().includes(destination.toLowerCase())
    ? `${destination} Tour Package - ${title}`
    : title;
}

function packageDescription(pkg, variant = {}) {
  const description = plainText(pkg.seo_description) || plainText(pkg.description);
  const destination = plainText(pkg.destination || pkg.destination_name);
  const facts = [];

  if (destination && (
    !description.toLowerCase().includes(destination.toLowerCase())
    || !/\btour\s+packages?\b/i.test(description)
  )) {
    facts.push(`${destination} tour package`);
  }

  const duration = formatTourDuration(pkg, variant);
  const days = Number(variant.duration_days ?? pkg.duration_days);
  const nights = Number(variant.duration_nights ?? pkg.duration_nights);
  if (duration && (
    (Number.isInteger(days) && !new RegExp(`\\b${days}\\s*days?\\b`, "i").test(description))
    || (Number.isInteger(nights) && !new RegExp(`\\b${nights}\\s*nights?\\b`, "i").test(description))
  )) {
    facts.push(duration);
  }

  const price = Number(
    variant.selling_price ?? variant.starting_price ?? variant.price
    ?? pkg.selling_price ?? pkg.starting_price ?? pkg.price
  );
  if (Number.isFinite(price) && price > 0) {
    const currency = variant.currency || pkg.currency || "INR";
    const formattedPrice = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(price);
    if (!description.includes(formattedPrice) && !description.includes(String(price))) {
      facts.push(`From ${formattedPrice} ${formatPricingBasis(variant.pricing_basis, variant.occupancy_type).toLowerCase()}`);
    }
  }

  const fallback = `${packageDisplayName(pkg)}. Explore package details, pricing and upcoming departures with Gantabyaa.`;
  const sourceDescription = description || fallback;
  return facts.length
    ? `${facts.join(". ")}${sourceDescription ? `. ${sourceDescription}` : ""}`
    : sourceDescription;
}

function packageTitle(pkg) {
  const title = packageDisplayName(pkg);
  const withType = /\btour\s+packages?\b|\btours?\b/i.test(title) ? title : `${title} Tour Package`;
  return /\bGantabyaa\s*$/i.test(withType) ? withType : `${withType} | Gantabyaa`;
}

function metaDescription(value) {
  const description = plainText(value);
  const maxLength = 300;
  if (description.length <= maxLength) return description;

  const sentenceEnd = description.slice(0, maxLength).lastIndexOf(". ");
  if (sentenceEnd >= 100) return description.slice(0, sentenceEnd + 1);

  const wordEnd = description.lastIndexOf(" ", maxLength - 3);
  return `${description.slice(0, wordEnd > 0 ? wordEnd : maxLength - 3).trimEnd()}...`;
}

function replaceMeta(html, attribute, name, content) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matcher = new RegExp(`<meta\\s+${attribute}=["']${escapedName}["'][^>]*>`, "i");
  const replacement = `<meta ${attribute}="${escapeHtml(name)}" content="${escapeHtml(content)}" />`;
  return html.replace(matcher, replacement);
}

function upcomingDepartures(items) {
  const today = new Date();
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  return (Array.isArray(items) ? items : [])
    .filter((item) => String(item.departure_date || item.date || "").slice(0, 10) >= todayString)
    .sort((left, right) => String(left.departure_date || left.date).localeCompare(String(right.departure_date || right.date)));
}

function packageSchema(pkg, variant, details, departures, description, canonical) {
  const price = Number(variant.selling_price ?? variant.starting_price ?? variant.price);
  const nextDeparture = departures[0];
  const hasSeatData = departures.length > 0 && departures.every((item) => item.available_seats != null);
  const anySeatsAvailable = departures.some((item) => Number(item.available_seats) > 0);
  const exclusionSummary = concisePricingExclusions(details.exclusions || []);
  const offer = Number.isFinite(price) && price > 0 ? {
    "@type": "Offer",
    url: canonical,
    priceCurrency: variant.currency || "INR",
    price,
    description: `${formatPricingBasis(variant.pricing_basis, variant.occupancy_type)}${exclusionSummary ? `. ${exclusionSummary}` : ""}`,
    ...(nextDeparture ? { validFrom: nextDeparture.departure_date || nextDeparture.date } : {}),
    ...(hasSeatData ? {
      availability: anySeatsAvailable
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      inventoryLevel: {
        "@type": "QuantitativeValue",
        value: departures.reduce((total, item) => total + Number(item.available_seats || 0), 0),
      },
    } : {}),
    seller: { "@id": `${SITE_URL}/#organization` },
  } : null;
  const faqs = Array.isArray(details.faqs) ? details.faqs.filter((item) => item?.question && item?.answer) : [];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Gantabyaa",
        url: `${SITE_URL}/`,
      },
      {
        "@type": "Product",
        name: packageDisplayName(pkg),
        description,
        ...(pkg.tour_code ? { sku: pkg.tour_code } : {}),
        ...(variant.banner?.image ? { image: [variant.banner.image] } : {}),
        category: `${pkg.type === "DOMESTIC" ? "Domestic" : "International"} tour package`,
        brand: { "@id": `${SITE_URL}/#organization` },
        ...(offer ? { offers: offer } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Holidays", item: `${SITE_URL}/tours` },
          { "@type": "ListItem", position: 3, name: packageDisplayName(pkg), item: canonical },
        ],
      },
      ...(faqs.length ? [{
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      }] : []),
    ],
  };
}

function renderPackageContent(pkg, variant, details, departures, description) {
  const price = Number(variant.selling_price ?? variant.starting_price ?? variant.price);
  const duration = formatTourDuration(pkg, variant);
  const priceText = Number.isFinite(price) && price > 0
    ? new Intl.NumberFormat("en-IN", { style: "currency", currency: variant.currency || "INR", maximumFractionDigits: 0 }).format(price)
    : "Price on request";
  const exclusions = Array.isArray(details.exclusions) ? details.exclusions : [];
  const pricingBasis = formatPricingBasis(variant.pricing_basis, variant.occupancy_type);
  const pricingExclusions = concisePricingExclusions(exclusions)
    || (exclusions.length ? `Price exclusions: ${exclusions.join(" · ")}` : "");
  const memories = Array.isArray(details.travel_memories) ? details.travel_memories : [];
  const faqs = Array.isArray(details.faqs) ? details.faqs : [];
  const image = variant.banner?.image || DEFAULT_IMAGE;
  const imageAlt = variant.banner?.image_alt || pkg.title;
  const departureMarkup = departures.length
    ? `<ul>${departures.map((item) => {
      const date = item.departure_date || item.date;
      const seats = item.available_seats == null
        ? "Seat availability on enquiry"
        : `${escapeHtml(item.available_seats)} of ${escapeHtml(item.total_seats ?? "—")} seats available`;
      return `<li><time datetime="${escapeHtml(String(date).slice(0, 10))}">${escapeHtml(date)}</time> — ${seats}</li>`;
    }).join("")}</ul>`
    : "<p>No upcoming departures have been published yet.</p>";
  const memoryMarkup = memories.map((item) => (
    `<figure><img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.alt || "")}" loading="lazy" /><figcaption>${escapeHtml(item.caption || "")}</figcaption></figure>`
  )).join("");
  const faqMarkup = faqs.map((item) => (
    `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`
  )).join("");

  return `<main style="max-width:72rem;margin:2rem auto;padding:0 1rem;font-family:Arial,sans-serif;line-height:1.6;color:#172033">
    <article>
      <img src="${escapeHtml(image)}" alt="${escapeHtml(imageAlt)}" style="width:100%;max-height:28rem;object-fit:cover" />
      <h1>${escapeHtml(packageDisplayName(pkg))}</h1>
      ${pkg.destination ? `<p>${escapeHtml(pkg.destination)}</p>` : ""}
      <p>${escapeHtml(description)}</p>
      <section><h2>Recommended price</h2><p>${escapeHtml(priceText)}</p><p>${escapeHtml(pricingBasis)}.</p>
        ${pricingExclusions ? `<p>${escapeHtml(pricingExclusions)}</p>` : ""}
      </section>
      ${duration ? `<section><h2>Tour duration</h2><p>${escapeHtml(duration)}</p></section>` : ""}
      <section><h2>Upcoming departures and seat availability</h2>${departureMarkup}</section>
      ${details.brochure_url ? `<p><a href="${escapeHtml(details.brochure_url)}">Download PDF brochure</a></p>` : ""}
      ${memoryMarkup ? `<section><h2>Travel Memories - Our Guests, Our Pride</h2>${memoryMarkup}</section>` : ""}
      ${faqMarkup ? `<section><h2>Frequently Asked Questions</h2>${faqMarkup}</section>` : ""}
    </article>
  </main>`;
}

async function fetchJson(url) {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (response.status === 404) return { status: 404, data: null };
  if (!response.ok) throw new Error(`API request failed with status ${response.status}`);
  const payload = await response.json();
  const data = payload?.data ?? payload;
  return {
    status: response.status,
    data,
    pagination: payload?.pagination ?? data?.pagination ?? {},
  };
}

async function fetchPublishedPackages() {
  const packages = [];
  const pageSize = 100;

  for (let page = 1; page <= 1000; page += 1) {
    const response = await fetchJson(
      `${API_URL}/api/v1/tour-packages?page=${page}&page_size=${pageSize}&sort_by=created_at&sort_order=desc`
    );
    const data = response.data;
    const items = Array.isArray(data) ? data : data?.items || data?.results || data?.packages;
    if (!Array.isArray(items)) throw new Error("The tour package list API returned an invalid response.");
    packages.push(...items);

    const pagination = response.pagination;
    const totalPages = Number(pagination.total_pages || 0);
    if (!items.length || pagination.has_next === false || (totalPages && page >= totalPages)) {
      return packages;
    }
    if (pagination.has_next !== true && items.length < pageSize) return packages;
  }

  throw new Error("The tour package list API exceeded the pagination safety limit.");
}

async function fetchPackageData(slug, publishedPackages = null) {
  const packages = publishedPackages || await fetchPublishedPackages();
  const packageSummary = packages.find((item) => String(item.slug) === String(slug));
  if (!packageSummary) return null;

  const pkg = {
    ...packageSummary,
    destination: packageSummary.destination || packageSummary.destination_name,
  };
  const variantsResponse = await fetchJson(
    `${API_URL}/api/v1/tour-packages/${encodeURIComponent(String(slug))}/variants?page=1&page_size=100`
  );
  const variantsData = variantsResponse.data;
  const variants = Array.isArray(variantsData)
    ? variantsData
    : variantsData?.items || variantsData?.results || variantsData?.variants || [];
  if (!Array.isArray(variants)) throw new Error("The tour variant API returned an invalid response.");

  const selectedVariant = variants.find((item) => item.is_default) || variants[0] || {};
  let details = selectedVariant;
  if (selectedVariant.slug) {
    const detailsResponse = await fetchJson(
      `${API_URL}/api/v1/tour-packages/${encodeURIComponent(String(slug))}/variants/${encodeURIComponent(selectedVariant.slug)}/details`
    );
    if (detailsResponse.status === 200) details = { ...selectedVariant, ...detailsResponse.data };
  }

  const variant = {
    ...selectedVariant,
    ...details,
    selling_price: selectedVariant.selling_price ?? pkg.selling_price ?? pkg.price,
    currency: selectedVariant.currency || pkg.currency || "INR",
    banner: details.banner || selectedVariant.banner || pkg.banner || null,
  };
  return { pkg, variant, details };
}

function renderPackageHtml(shell, pkg, variant, details, slug) {
  const title = packageTitle(pkg);
  const description = packageDescription(pkg, variant);
  const descriptionSnippet = metaDescription(description);
  const canonical = `${SITE_URL}/${encodeURIComponent(slug)}/`;
  const image = variant.banner?.image || DEFAULT_IMAGE;
  const imageAlt = variant.banner?.image_alt || pkg.title;
  const departures = upcomingDepartures(details.departure_dates || variant.departure_dates);
  let html = shell.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = replaceMeta(html, "name", "description", descriptionSnippet);
  html = replaceMeta(html, "property", "og:title", title);
  html = replaceMeta(html, "property", "og:description", descriptionSnippet);
  html = replaceMeta(html, "property", "og:url", canonical);
  html = replaceMeta(html, "property", "og:image", image);
  html = replaceMeta(html, "property", "og:image:alt", imageAlt);
  html = replaceMeta(html, "name", "twitter:title", title);
  html = replaceMeta(html, "name", "twitter:description", descriptionSnippet);
  html = replaceMeta(html, "name", "twitter:image", image);
  html = replaceMeta(html, "name", "twitter:image:alt", imageAlt);
  html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  const structuredData = JSON.stringify(packageSchema(pkg, variant, details, departures, description, canonical))
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
  html = html.replace("</head>", `<script type="application/ld+json" data-seo-schema="true">${structuredData}</script></head>`);
  const content = renderPackageContent(pkg, variant, details, departures, description);
  return html.replace('<div id="root"></div>', `<div id="root">${content}</div>`);
}

function allowedShellHost(request) {
  const forwardedHost = String(request.headers["x-forwarded-host"] || request.headers.host || "");
  const host = forwardedHost.split(",")[0].trim().toLowerCase();
  return host === "gantabyaa.com" || host === "www.gantabyaa.com" || host.endsWith(".vercel.app")
    ? `https://${host}`
    : SITE_URL;
}

async function sendShell(request, response, statusCode) {
  const origin = allowedShellHost(request);
  const shellResponse = await fetch(`${origin}/index.html`, { headers: { Accept: "text/html" } });
  if (!shellResponse.ok) throw new Error(`Could not load the application shell (${shellResponse.status})`);
  response.statusCode = statusCode;
  response.setHeader("Content-Type", "text/html; charset=utf-8");
  response.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
  response.end(request.method === "HEAD" ? "" : await shellResponse.text());
}

module.exports = async function packageSeoHandler(request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.setHeader("Allow", "GET, HEAD");
    response.statusCode = 405;
    response.end("Method not allowed");
    return;
  }

  const rawSlug = request.query?.slug;
  const slug = Array.isArray(rawSlug) ? rawSlug[0] : rawSlug;
  if (!slug) {
    await sendShell(request, response, 404);
    return;
  }

  try {
    const encodedSlug = encodeURIComponent(String(slug));
    const redirect = await fetchJson(`${API_URL}/api/v1/tour-packages/slug-redirect/${encodedSlug}`);
    if (redirect.status === 200 && redirect.data?.slug && redirect.data.slug !== slug) {
      response.statusCode = 301;
      response.setHeader("Location", `${SITE_URL}/${encodeURIComponent(redirect.data.slug)}/`);
      response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      response.end();
      return;
    }

    const packageData = await fetchPackageData(String(slug));
    if (!packageData) {
      await sendShell(request, response, 404);
      return;
    }
    const { pkg, variant, details } = packageData;

    const origin = allowedShellHost(request);
    const shellResponse = await fetch(`${origin}/index.html`, { headers: { Accept: "text/html" } });
    if (!shellResponse.ok) throw new Error(`Could not load the application shell (${shellResponse.status})`);
    const html = renderPackageHtml(
      await shellResponse.text(),
      pkg,
      variant,
      details,
      pkg.slug || String(slug),
    );
    response.statusCode = 200;
    response.setHeader("Content-Type", "text/html; charset=utf-8");
    response.setHeader("Cache-Control", "public, max-age=0, s-maxage=300, stale-while-revalidate=600");
    response.end(request.method === "HEAD" ? "" : html);
  } catch (error) {
    console.error("Could not render tour package HTML", error);
    response.statusCode = 502;
    response.setHeader("Content-Type", "text/plain; charset=utf-8");
    response.end("Tour package page could not be rendered.");
  }
};

module.exports.fetchPublishedPackages = fetchPublishedPackages;
module.exports.fetchPackageData = fetchPackageData;
module.exports.renderPackageHtml = renderPackageHtml;
module.exports.packageDisplayName = packageDisplayName;
module.exports.packageTitle = packageTitle;
module.exports.packageDescription = packageDescription;
module.exports.formatTourDuration = formatTourDuration;
module.exports.metaDescription = metaDescription;
