import { useEffect, useState, createElement } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, Award, Headphones, HeartHandshake, MapPin,
  MessageCircle, Search, ShieldCheck, Sparkle, Star,
} from "lucide-react";
import PackageCard from "../PackageCard";
import CustomSelect from "../CustomSelect";
import { fetchDestinations } from "../../api";
import usePackages from "../../hooks/usePackages";

const HERO_ICON = Award;
const FEATURE_ICONS = { Award, ShieldCheck, Headphones, HeartHandshake };
const INTERNAL_LINKS = new Set([
  "/tours",
  "/tours?is_featured=true",
  "/tours?type=DOMESTIC",
  "/tours?type=INTERNATIONAL",
  "/tours?badge=SPECIAL_OFFER",
  "/destinations",
  "/custom-tour-enquiry",
]);
const ALLOWED_RICH_TAGS = new Set(["p", "br", "strong", "em", "ul", "ol", "li", "h2", "h3", "a"]);
const BLOCKED_RICH_TAGS = new Set(["script", "style", "iframe", "object", "embed"]);

function internalLink(value, fallback = "/tours") {
  return INTERNAL_LINKS.has(value) ? value : fallback;
}

function getResponsiveHeroImage(image) {
  try {
    const parsed = new URL(image);
    if (parsed.hostname !== "images.unsplash.com") return { src: image };

    const widths = [480, 640, 768, 1024, 1280, 1600];
    const srcSet = widths.map((width) => {
      const candidate = new URL(parsed);
      candidate.searchParams.set("w", String(width));
      candidate.searchParams.set("q", "75");
      return `${candidate.toString()} ${width}w`;
    }).join(", ");
    const src = new URL(parsed);
    src.searchParams.set("w", "1600");
    src.searchParams.set("q", "75");

    return { src: src.toString(), srcSet, sizes: "100vw" };
  } catch {
    return { src: image };
  }
}

function safeRichLink(value) {
  if (!value || value.startsWith("//") || value.startsWith("\\\\")) return "";
  try {
    const parsed = new URL(value, window.location.origin);
    return ["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol) ? value : "";
  } catch {
    return "";
  }
}

function renderRichNode(node, key) {
  if (node.nodeType === 3) return node.textContent;
  if (node.nodeType !== 1) return null;
  const tag = node.tagName.toLowerCase();
  if (BLOCKED_RICH_TAGS.has(tag)) return null;
  const children = Array.from(node.childNodes).map((child, index) => renderRichNode(child, `${key}-${index}`));
  if (!ALLOWED_RICH_TAGS.has(tag)) return children;
  if (tag === "a") {
    const href = safeRichLink(node.getAttribute("href"));
    return createElement("a", {
      key,
      href: href || undefined,
      title: node.getAttribute("title") || undefined,
      rel: "noopener noreferrer",
      className: "text-primary underline",
    }, ...children);
  }
  return createElement(tag, { key }, ...children);
}

function RichText({ html, alignment }) {
  const safeNodes = typeof window === "undefined"
    ? []
    : Array.from(new DOMParser().parseFromString(html || "", "text/html").body.childNodes)
      .map((node, index) => renderRichNode(node, `rich-${index}`));
  return (
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-10" data-reveal>
      <div className={`prose max-w-none text-slate-700 ${alignment === "center" ? "text-center" : "text-left"}`}>
        {safeNodes}
      </div>
    </section>
  );
}

function SectionHeader({ eyebrow, title, subtitle, link, linkLabel = "View All" }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {link && (
        <Link to={link} className="group inline-flex items-center gap-1 text-sm font-bold text-primary hover:text-primary-700">
          <span>{linkLabel}</span>
          <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

function PackageSection({ props, filters, emptyMessage }) {
  const query = { ...filters, page_size: props.itemCount };
  const { packages, loading } = usePackages(undefined, query);
  const viewAllLink = internalLink(props.viewAllLink);
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10" data-reveal>
      <SectionHeader eyebrow={props.eyebrow} title={props.title} subtitle={props.subtitle} link={viewAllLink} />
      {loading ? (
        <div className="home-page-stagger-grid grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: Math.min(props.itemCount, 4) }, (_, index) => (
            <div key={index} className="animate-pulse rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="h-44 rounded-xl bg-slate-200" />
              <div className="mt-3 h-3 w-1/3 rounded bg-slate-200" />
              <div className="mt-2 h-4 w-3/4 rounded bg-slate-200" />
              <div className="mt-4 h-8 w-full rounded-lg bg-slate-200" />
            </div>
          ))}
        </div>
      ) : packages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-slate-500">
          <p className="text-sm">{emptyMessage || "No packages currently available in this section."}</p>
          <Link to={viewAllLink} className="mt-2 inline-block text-xs font-bold text-primary hover:underline">
            Browse all packages →
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {packages.slice(0, props.itemCount).map((pack, index) => (
            <PackageCard key={pack.id || pack.slug} pack={pack} index={index} />
          ))}
        </div>
      )}
    </section>
  );
}

export function HeroSection({ props }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [tourTypeFilter, setTourTypeFilter] = useState("ALL");
  const [destinations, setDestinations] = useState([]);
  const [loadingDestinations, setLoadingDestinations] = useState(true);

  useEffect(() => {
    let active = true;
    fetchDestinations(1, 20)
      .then(({ items }) => {
        if (active) setDestinations(items);
      })
      .catch(() => {
        if (active) setDestinations([]);
      })
      .finally(() => {
        if (active) setLoadingDestinations(false);
      });
    return () => { active = false; };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (tourTypeFilter !== "ALL") params.set("type", tourTypeFilter);
    navigate(`/tours?${params.toString()}`);
  };
  const image = props.image;
  const heroImage = getResponsiveHeroImage(image);
  const titleStart = props.highlight ? props.heading.indexOf(props.highlight) : -1;
  const Icon = HERO_ICON;
  const darkOverlay = props.overlay === "dark";

  return (
    <section className="relative flex min-h-[560px] items-center justify-center overflow-hidden bg-navy-dark px-4 pb-14 pt-12 text-white sm:px-6 lg:min-h-[620px] lg:px-12">
      {image && (
        <img
          className="absolute inset-0 h-full w-full object-cover object-center brightness-75 transition-all duration-1000"
          style={{ opacity: (props.imageOpacity ?? 55) / 100 }}
          src={heroImage.src}
          srcSet={heroImage.srcSet}
          sizes={heroImage.sizes}
          alt={props.imageAlt || ""}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      )}
      <div
        className={`absolute inset-0 ${darkOverlay ? "bg-gradient-to-r from-navy-dark/95 via-navy/80 to-primary-950/70" : "bg-gradient-to-r from-white/90 via-white/70 to-white/30"}`}
        style={{ opacity: (props.overlayOpacity ?? 65) / 100 }}
      />
      <div className={`relative z-10 mx-auto w-full max-w-5xl ${props.alignment === "center" ? "text-center" : "text-left"}`}>
        {props.eyebrow && (
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 backdrop-blur-md">
            <Icon size={14} className="text-accent" />
            <span className={`text-xs font-semibold uppercase tracking-[0.18em] ${darkOverlay ? "text-white" : "text-navy"}`}>{props.eyebrow}</span>
          </div>
        )}
        <h1 className={`font-display text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl ${darkOverlay ? "text-white" : "text-navy"}`}>
          {titleStart >= 0 ? (
            <>
              {props.heading.slice(0, titleStart)}
              <span className={darkOverlay ? "text-primary-300" : "text-primary-700"}>{props.highlight}</span>
              {props.heading.slice(titleStart + props.highlight.length)}
            </>
          ) : props.heading}
        </h1>
        {props.subtitle && <p className={`mx-auto mt-3 max-w-2xl text-sm sm:text-base leading-relaxed ${darkOverlay ? "text-white/80" : "text-slate-700"}`}>{props.subtitle}</p>}
        {props.searchEnabled && (
          <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-white/20 bg-white/95 p-3 shadow-2xl backdrop-blur-xl text-slate-800">
            <form onSubmit={handleSearch} className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary" size={18} />
                <input
                  type="text"
                  placeholder="Where do you want to go? (e.g. Kashmir, Bhutan, Goa...)"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="sm:w-48 text-left">
                <CustomSelect
                  value={tourTypeFilter}
                  options={[
                    { label: "All Regions", value: "ALL" },
                    { label: "Domestic (India)", value: "DOMESTIC" },
                    { label: "International", value: "INTERNATIONAL" },
                  ]}
                  onChange={setTourTypeFilter}
                  triggerClassName="h-12 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs sm:text-sm font-medium text-slate-700 hover:border-primary"
                />
              </div>
              <button type="submit" className="btn-accent h-12 rounded-xl px-6 text-sm font-bold shadow-lg">
                <Search size={16} /><span>Search Tours</span>
              </button>
            </form>
            {props.popularDestinationsEnabled && (
              <div className="mt-3 flex w-full flex-nowrap items-center gap-1.5 overflow-x-auto pt-2.5 pb-1 border-t border-slate-100 text-xs">
                <span className="mr-1 shrink-0 text-[11px] font-semibold text-slate-500">Popular:</span>
                {!loadingDestinations && destinations.slice(0, 5).map((destination) => (
                  <Link
                    key={destination.id || destination.slug || destination.name}
                    to={`/destinations/${encodeURIComponent(destination.slug || destination.id)}/`}
                    className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-primary-50 hover:text-primary"
                  >
                    {destination.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export function CategoryTabsSection({ props }) {
  return (
    <section className="border-y border-slate-200 bg-white py-5" data-reveal>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="font-display text-xl font-bold text-navy">{props.title || "Popular Categories"}</h2>
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible">
          {props.items.map((category, index) => {
            const link = internalLink(category.link);
            return (
              <Link
                key={`${category.title}-${index}`}
                to={link}
                className="home-page-category-pill shrink-0 rounded-full border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-navy transition hover:border-primary hover:bg-primary-50 hover:text-primary"
                style={{ animationDelay: `${index * 90}ms` }}
              >
                {category.title}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FeaturedPackagesSection({ props }) {
  return <PackageSection props={props} filters={{ is_featured: "true" }} emptyMessage="No featured tours currently available." />;
}

export function PackageGridSection({ props }) {
  const filters = {};
  if (props.filters?.type && props.filters.type !== "ALL") filters.type = props.filters.type;
  if (props.filters?.featuredOnly) filters.is_featured = "true";
  const emptyMessage = props.filters?.type === "DOMESTIC"
    ? "No domestic packages available currently."
    : props.filters?.type === "INTERNATIONAL"
      ? "No international packages available currently."
      : undefined;
  return <PackageSection props={props} filters={filters} emptyMessage={emptyMessage} />;
}

export function DestinationGridSection({ props }) {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    fetchDestinations(1, Math.min(Math.max(props.itemCount, 6), 20))
      .then(({ items }) => { if (active) setDestinations(items); })
      .catch(() => { if (active) setDestinations([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [props.itemCount]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10" data-reveal>
      <SectionHeader eyebrow={props.eyebrow} title={props.title} subtitle={props.subtitle} link={internalLink(props.viewAllLink, "/destinations")} linkLabel="Browse All Destinations" />
      {loading ? (
        <div className="home-page-stagger-grid grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: props.itemCount }, (_, index) => <div key={index} className="aspect-[3/4] animate-pulse rounded-2xl bg-slate-200" />)}
        </div>
      ) : destinations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Destinations will appear here when they are available.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {destinations.slice(0, props.itemCount).map((destination) => {
            const image = destination.image_url || "";
            const link = `/destinations/${encodeURIComponent(destination.slug || destination.id)}/`;
            const tag = destination.is_featured ? "Featured" : destination.is_domestic ? "India" : destination.country || "International";
            return (
              <Link key={destination.id || destination.slug || destination.name} to={link} className="group relative aspect-[3/4] overflow-hidden rounded-2xl shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
                {image ? (
                  <img src={image} alt={destination.image_alt || destination.name || ""} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-primary-500 via-primary-800 to-navy" aria-hidden="true" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <span className="rounded bg-accent px-1.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">{tag}</span>
                  <h3 className="mt-1 text-sm font-bold text-white">{destination.name}</h3>
                  <span className="text-[10px] text-white/75 group-hover:text-primary-200">Explore →</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

function Action({ action }) {
  const safeUrl = safeRichLink(action.url);
  const external = /^(https?:|mailto:|tel:)/i.test(action.url);
  const opensNewTab = /^https?:\/\//i.test(action.url);
  const className = action.style === "accent"
    ? "btn-accent rounded-xl text-sm font-bold"
    : action.style === "outline"
      ? "btn-outline rounded-xl text-sm font-bold"
      : action.style === "whatsapp"
        ? "btn-whatsapp rounded-xl text-sm font-bold"
        : "btn-primary rounded-xl text-sm font-bold";
  const content = <>{action.style === "whatsapp" && <MessageCircle size={16} />}<span>{action.label}</span></>;
  return external
    ? <a href={safeUrl || undefined} target={opensNewTab ? "_blank" : undefined} rel={opensNewTab ? "noopener noreferrer" : undefined} className={className}>{content}</a>
    : <Link to={internalLink(action.url)} className={className}>{content}</Link>;
}

export function CtaSection({ props }) {
  const isDark = props.style === "navy_gradient";
  const isSocialBar = props.style === "light";

  if (isSocialBar) {
    return (
      <section className="border-y border-slate-200 bg-white py-5" data-reveal>
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-navy">{props.title}</h2>
            {props.body && <p className="mt-1 text-sm text-slate-500">{props.body}</p>}
          </div>
          <div className="home-page-social-links flex flex-wrap gap-3">
            {props.actions.map((action, index) => <Action key={`${action.url}-${index}`} action={action} />)}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6" data-reveal>
      <div className={`relative overflow-hidden rounded-2xl ${isDark ? "bg-gradient-to-r from-navy via-navy-light to-primary-900 text-white" : "bg-white text-navy"} p-6 shadow-xl sm:p-10`}>
        <div className="relative z-10 max-w-2xl">
          {props.eyebrow && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent/20 px-3 py-1 text-xs font-bold text-accent uppercase tracking-wider">
              <Sparkle size={12} /> {props.eyebrow}
            </span>
          )}
          <h2 className={`mt-3 font-display text-2xl font-bold sm:text-3xl ${isDark ? "text-white" : "text-navy"}`}>{props.title}</h2>
          {props.body && <p className={`mt-2 text-sm leading-relaxed ${isDark ? "text-white/80" : "text-slate-600"}`}>{props.body}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-3">{props.actions.map((action, index) => <Action key={`${action.url}-${index}`} action={action} />)}</div>
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection({ props }) {
  return (
    <section className="bg-white py-12 border-y border-slate-200" data-reveal>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="eyebrow">{props.eyebrow}</p>
          <h2 className="section-title">{props.title}</h2>
          {props.subtitle && <p className="mt-2 text-sm text-slate-500">{props.subtitle}</p>}
        </div>
        <div className="home-page-stagger-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {props.items.map((item, index) => (
            <div key={`${item.name}-${index}`} className="card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-accent mb-3">
                  {Array.from({ length: item.rating }, (_, starIndex) => <Star key={starIndex} size={16} fill="currentColor" />)}
                </div>
                <p className="text-sm text-slate-700 italic leading-relaxed">"{item.quote}"</p>
              </div>
              <div className="mt-6 flex items-center gap-3 pt-4 border-t border-slate-100">
                {item.avatar && <img src={item.avatar} alt={item.name} loading="lazy" className="h-10 w-10 rounded-full object-cover border border-primary-200" />}
                <div>
                  <h3 className="text-sm font-bold text-navy">{item.name}</h3>
                  <p className="text-[11px] text-slate-400">{[item.location, item.trip].filter(Boolean).join(" · ")}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeatureGridSection({ props }) {
  return (
    <section className="bg-slate-50 py-12" data-reveal>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="eyebrow">{props.eyebrow}</p>
          <h2 className="section-title">{props.title}</h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {props.items.map((item, index) => {
            const Icon = FEATURE_ICONS[item.icon] || Award;
            return (
              <div key={`${item.title}-${index}`} className="card p-6 text-center hover:border-primary-300">
                <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-primary-50 text-primary"><Icon size={26} /></div>
                <h3 className="font-display text-base font-bold text-navy">{item.title}</h3>
                <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ImageTextSection({ props }) {
  const [videoFailed, setVideoFailed] = useState(false);

  return (
    <section className="border-t border-slate-200 bg-white" data-reveal>
      <div className="mx-auto grid max-w-7xl lg:grid-cols-2 p-4">
        <div
          className="relative min-h-[300px] overflow-hidden group lg:min-h-[420px]"
          onMouseEnter={(event) => {
            const video = event.currentTarget.querySelector("video");
            if (!video) return;
            video.play()?.catch(() => setVideoFailed(true));
          }}
          onMouseLeave={(event) => {
            const video = event.currentTarget.querySelector("video");
            if (video) { video.pause(); video.currentTime = 0; }
          }}
        >
          {props.image && <img className="absolute inset-0 h-full w-full object-contain transition-opacity duration-700 group-hover:opacity-0" src={props.image} alt={props.imageAlt || ""} loading="lazy" />}
          {props.video && !videoFailed && (
            <video
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
              src={props.video}
              aria-label={props.videoAlt || undefined}
              muted
              loop
              playsInline
              preload="none"
              onError={() => setVideoFailed(true)}
            />
          )}
          {props.imageLabel && <span className="absolute bottom-4 left-4 rounded-lg bg-navy/90 backdrop-blur px-3 py-1 text-xs font-bold text-white">{props.imageLabel}</span>}
        </div>
        <div className="flex flex-col justify-center p-8 sm:p-12">
          <p className="eyebrow">{props.eyebrow}</p>
          <h2 className="section-title">
            {props.highlight && props.title.includes(props.highlight)
              ? <>{props.title.split(props.highlight)[0]}<span className="text-primary">{props.highlight}</span>{props.title.split(props.highlight).slice(1).join(props.highlight)}</>
              : props.title}
          </h2>
          {props.body && <p className="mt-3 text-sm text-slate-600 leading-relaxed">{props.body}</p>}
          {props.badges.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {props.badges.map((badge, index) => <span key={`${badge}-${index}`} className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary">{badge}</span>)}
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3">{props.actions.map((action, index) => <Action key={`${action.url}-${index}`} action={action} />)}</div>
        </div>
      </div>
    </section>
  );
}

export function RichTextSection({ props }) {
  return <RichText html={props.html} alignment={props.alignment} />;
}

export const HOME_PAGE_SECTION_REGISTRY = {
  hero: HeroSection,
  category_tabs: CategoryTabsSection,
  featured_packages: FeaturedPackagesSection,
  destination_grid: DestinationGridSection,
  package_grid: PackageGridSection,
  cta: CtaSection,
  testimonials: TestimonialsSection,
  feature_grid: FeatureGridSection,
  image_text: ImageTextSection,
  rich_text: RichTextSection,
};
