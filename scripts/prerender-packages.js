const fs = require("node:fs/promises");
const path = require("node:path");
const {
  fetchPackageData,
  fetchPublishedPackages,
  packageDisplayName,
  renderPackageHtml,
} = require("../api/package-seo");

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

function validatePackageHtml(html, pkg) {
  const schemas = readJsonLd(html, pkg.slug);
  const hasProduct = schemas.some((schema) => (
    Array.isArray(schema["@graph"])
      ? schema["@graph"].some((item) => item["@type"] === "Product" && item.name === packageDisplayName(pkg))
      : schema["@type"] === "Product" && schema.name === packageDisplayName(pkg)
  ));
  if (!hasProduct) throw new Error(`${pkg.slug} is missing package-specific Product structured data.`);

  const canonical = `https://gantabyaa.com/${encodeURIComponent(pkg.slug)}/`;
  if (!html.includes(`<link rel="canonical" href="${canonical}" />`)) {
    throw new Error(`${pkg.slug} is missing its package-specific canonical URL.`);
  }
  if (!html.includes(`<h1>${packageDisplayName(pkg).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character])}</h1>`)) {
    throw new Error(`${pkg.slug} is missing its package title in crawlable page content.`);
  }
}

async function main() {
  const shell = await fs.readFile(path.join(buildDirectory, "index.html"), "utf8");
  readJsonLd(shell, "The application shell");

  const packages = await fetchPublishedPackages();
  if (!packages.length) throw new Error("The public package API returned no published packages.");

  for (const summary of packages) {
    const slug = String(summary.slug || "");
    if (!/^[a-z0-9][a-z0-9-]{0,199}$/i.test(slug)) {
      throw new Error(`Refusing to prerender a package with an invalid slug: ${slug}`);
    }

    const packageData = await fetchPackageData(slug, packages);
    if (!packageData) throw new Error(`The package API did not return ${slug}.`);
    const html = renderPackageHtml(
      shell,
      packageData.pkg,
      packageData.variant,
      packageData.details,
      slug,
    );
    validatePackageHtml(html, packageData.pkg);

    const packageDirectory = path.join(buildDirectory, slug);
    await fs.mkdir(packageDirectory, { recursive: true });
    await fs.writeFile(path.join(packageDirectory, "index.html"), html, "utf8");
  }

  console.log(`SEO: prerendered and validated ${packages.length} package page(s).`);
}

main().catch((error) => {
  console.error("Package prerender failed:", error);
  process.exitCode = 1;
});
