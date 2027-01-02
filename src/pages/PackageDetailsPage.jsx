import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useTravel } from "../contexts/TravelContext";
import usePackages from "../hooks/usePackages";
import Seo from "../components/Seo";
import { addToWishlist, checkReviewEligibility, fetchRecommendedPackages, fetchReviews, fetchRulesRegulations, fetchVariant, removeFromWishlist, submitReview, trackVisitorEvent, updateReview } from "../api";
import {
  Heart, LoaderCircle, MapPin, Clock, Check, X as CloseIcon,
  Video, Image as ImageIcon, MessageCircle, Share2, CalendarDays, ChevronDown,
  Route, Tag, CircleCheck, Star
} from "lucide-react";
import PackageGallery from "../components/PackageGallery";
import PackageCard from "../components/PackageCard";
import Reviews from "../components/Reviews";
import CustomSelect from "../components/CustomSelect";
import DepartureDateModal from "../components/DepartureDateModal";
import { normalizeHighlightRows } from "../utils/tourHighlights";

const OCCUPANCY_PRICE_COLUMNS = [
  "Double/Twin/Triple sharing",
  "Single supplement",
  "Child with bed",
  "Child without bed",
];

function formatPrice(value, currency = "INR") {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatTableAmount(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return "";
  return amount.toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 2 });
}

function formatMixedPrice(row, field) {
  const inr = formatTableAmount(row?.[field]);
  const usd = formatTableAmount(row?.[`${field}_usd`]);
  return [
    inr ? `INR ${inr}` : "",
    usd ? `$${usd}` : "",
  ].filter(Boolean).join(" + ");
}

function normalizeOccupancyType(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (["double/twin/triple sharing", "double sharing", "twin sharing", "triple sharing"].includes(normalized)) {
    return OCCUPANCY_PRICE_COLUMNS[0];
  }
  return OCCUPANCY_PRICE_COLUMNS.find((category) => category.toLowerCase() === normalized) || "";
}

function costingPeriod(active = {}) {
  const seasonName = String(active.season_name || "").trim();
  if (seasonName) return seasonName;

  const validFrom = String(active.valid_from || "").slice(0, 10);
  if (validFrom) {
    const date = new Date(`${validFrom}T00:00:00`);
    if (Number.isFinite(date.getTime())) {
      return new Intl.DateTimeFormat("en", { month: "long" }).format(date);
    }
  }
  return String(active.name || "").trim();
}

function hasListPriceDiscount(row) {
  const inrDiscount = Number(row.list_price) > Number(row.selling_price);
  const usdDiscount = Number(row.list_price_usd) > Number(row.selling_price_usd);
  return inrDiscount || usdDiscount;
}

function packageSeoTitle(pack) {
  const title = String(pack.seo_title || pack.title || "").trim();
  const withType = /\btour\s+packages?\b|\btours?\b/i.test(title) ? title : `${title} Tour Package`;
  return /\bGantabyaa\s*$/i.test(withType) ? withType : `${withType} | Gantabyaa`;
}

function formatMetaDescription(value) {
  const description = String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const maxLength = 300;
  if (description.length <= maxLength) return description;

  const sentenceEnd = description.slice(0, maxLength).lastIndexOf(". ");
  if (sentenceEnd >= 100) return description.slice(0, sentenceEnd + 1);

  const wordEnd = description.lastIndexOf(" ", maxLength - 3);
  return `${description.slice(0, wordEnd > 0 ? wordEnd : maxLength - 3).trimEnd()}...`;
}

function normalizePersonPricing(value = []) {
  if (!Array.isArray(value)) return [];
  const unique = new Map();
  value.forEach((row) => {
    const persons = Number(row?.persons);
    const sellingPrice = Number(row?.selling_price);
    const listPrice = Number(row?.list_price);
    const sellingPriceUsd = Number(row?.selling_price_usd);
    const listPriceUsd = Number(row?.list_price_usd);
    if (persons >= 1) {
      const occupancyType = String(row?.occupancy_type || "Twin sharing").trim() || "Twin sharing";
      unique.set(`${persons}-${occupancyType}`, {
        persons,
        occupancy_type: occupancyType,
        selling_price: Number.isFinite(sellingPrice) ? sellingPrice : 0,
        list_price: Number.isFinite(listPrice) ? listPrice : 0,
        selling_price_usd: Number.isFinite(sellingPriceUsd) ? sellingPriceUsd : 0,
        list_price_usd: Number.isFinite(listPriceUsd) ? listPriceUsd : 0,
      });
    }
  });
  return [...unique.values()]
    .filter((row) => row.selling_price > 0 || row.list_price > 0 || row.selling_price_usd > 0 || row.list_price_usd > 0)
    .sort((left, right) => left.persons - right.persons);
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

function formatDepartureDate(value) {
  if (!value) return "";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function PackageDetailsSkeleton() {
  return (
    <main className="min-h-screen bg-slate-50" role="status" aria-label="Loading tour package details">
      <div className="h-10 bg-slate-100" />
      <section className="relative min-h-[470px] overflow-hidden bg-slate-200">
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-slate-300 via-slate-200 to-slate-300" />
        <div className="relative z-10 mx-auto flex min-h-[470px] w-full max-w-7xl items-end px-4 pb-12 sm:px-6">
          <div className="w-full max-w-3xl animate-pulse">
            <div className="flex gap-2">
              <div className="h-6 w-24 rounded-md bg-white/70" />
              <div className="h-6 w-28 rounded-md bg-white/70" />
              <div className="h-6 w-20 rounded-md bg-white/70" />
            </div>
            <div className="mt-5 h-10 max-w-2xl rounded-lg bg-white/70" />
            <div className="mt-3 h-10 max-w-xl rounded-lg bg-white/70" />
            <div className="mt-5 h-5 w-56 rounded-md bg-white/60" />
            <div className="mt-5 h-8 w-44 rounded-md bg-white/70" />
            <div className="mt-7 flex gap-3">
              <div className="h-11 w-28 rounded-xl bg-white/70" />
              <div className="h-11 w-36 rounded-xl bg-white/60" />
              <div className="h-11 w-28 rounded-xl bg-white/60" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-4">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:px-6 sm:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="animate-pulse">
              <div className="h-3 w-20 rounded bg-slate-200" />
              <div className="mt-2 h-4 w-28 max-w-full rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="animate-pulse">
          <div className="h-3 w-28 rounded bg-slate-200" />
          <div className="mt-2 h-7 w-72 max-w-full rounded bg-slate-200" />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-4">
              <div className="h-4 w-24 rounded bg-slate-200" />
              <div className="mt-3 h-3 w-32 rounded bg-slate-100" />
              <div className="mt-5 h-7 w-28 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="card p-6 sm:p-8">
            <div className="animate-pulse">
              <div className="h-3 w-24 rounded bg-slate-200" />
              <div className="mt-3 h-7 w-52 rounded bg-slate-200" />
              {[0, 1, 2, 3].map((line) => (
                <div key={line} className="mt-3 h-4 rounded bg-slate-100" style={{ width: `${92 - line * 8}%` }} />
              ))}
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl bg-slate-200">
            <div className="h-64 animate-pulse bg-gradient-to-b from-slate-200 to-slate-300" />
          </div>
        </div>
      </section>
    </main>
  );
}
// If your site header is fixed/sticky, change these to its height (e.g. "top-16" / "lg:top-32").
const SECTION_NAV_TOP = "top-0";

const SECTION_SCROLL_OFFSET = "scroll-mt-20";
const DEPARTURES_PREVIEW_COUNT = 6;

function SectionCard({ id, eyebrow, title, action, children }) {
  const headingId = id ? `${id}-heading` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`${SECTION_SCROLL_OFFSET} rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7`}
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 id={headingId} className="section-title text-xl sm:text-2xl">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function PackageDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { goHome, isMember, selectedPackage } = useTravel();
  const { pack, loading, error } = usePackages(id, selectedPackage || {});
  const [selected, setSelected] = useState(0);
  const [variant, setVariant] = useState(null);
  const [showBannerVideo, setShowBannerVideo] = useState(false);
  const [highlightPreview, setHighlightPreview] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, review: "" });
  const [editingReview, setEditingReview] = useState(false);
  const [reviewState, setReviewState] = useState({ loading: false, message: "", error: "" });
  const [reviews, setReviews] = useState([]);
  const [rulesRegulations, setRulesRegulations] = useState([]);
  const [rulesLoading, setRulesLoading] = useState(false);
  const [rulesError, setRulesError] = useState("");
  const [eligibility, setEligibility] = useState(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [wishlistState, setWishlistState] = useState("idle");
  const [openItineraryDays, setOpenItineraryDays] = useState({});
  const [showAllDates, setShowAllDates] = useState(false);
  const [selectedDepartureDate, setSelectedDepartureDate] = useState(null);
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [shareNotice, setShareNotice] = useState("");
  const [recommendedPackages, setRecommendedPackages] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  const [recommendationsError, setRecommendationsError] = useState("");
  const [recommendationsRetry, setRecommendationsRetry] = useState(0);
  const trackedPackageId = pack?.id || id;
  const trackedPackageSlug = pack?.slug || id;
  const hasLoadedPackage = Boolean(pack);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  useEffect(() => {
    if (!highlightPreview) return undefined;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setHighlightPreview(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [highlightPreview]);

  useEffect(() => {
    if (hasLoadedPackage) {
      trackVisitorEvent("tour_package_view", window.location.pathname, {
        package_id: trackedPackageId,
        slug: trackedPackageSlug,
      });
    }
  }, [hasLoadedPackage, trackedPackageId, trackedPackageSlug]);

  useEffect(() => {
    if (!pack?.slug) return undefined;

    let cancelled = false;
    setRecommendationsLoading(true);
    setRecommendationsError("");
    fetchRecommendedPackages({ currentSlug: pack.slug, limit: 6 })
      .then((items) => {
        if (!cancelled) setRecommendedPackages(items);
      })
      .catch((requestError) => {
        if (!cancelled) {
          setRecommendedPackages([]);
          setRecommendationsError(requestError.message || "Recommendations could not be loaded.");
        }
      })
      .finally(() => {
        if (!cancelled) setRecommendationsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pack?.slug, recommendationsRetry]);

  useEffect(() => {
    if (pack) {
      setSelected(0);
      setVariant(pack.seasons?.[0] || null);
      setOpenItineraryDays({});
      setShowAllDates(false);
      setSelectedDepartureDate(null);
      setShowBannerVideo(false);
      setWishlistState(pack.is_wishlist ? "added" : "idle");
    }
  }, [pack]);

  const loadRulesRegulations = useCallback(async () => {
    if (!pack?.type) return;
    setRulesLoading(true);
    setRulesError("");
    try {
      const rules = await fetchRulesRegulations(pack.type);
      setRulesRegulations(rules);
    } catch (requestError) {
      setRulesRegulations([]);
      setRulesError(requestError?.message || "Could not load package rules and regulations.");
    } finally {
      setRulesLoading(false);
    }
  }, [pack?.type]);

  useEffect(() => {
    setRulesRegulations([]);
    setRulesError("");
    if (pack?.type) loadRulesRegulations();
  }, [loadRulesRegulations, pack?.type]);

  const toggleWishlist = async () => {
    if (!isMember) {
      window.location.assign("/login");
      return;
    }
    setWishlistState("loading");
    try {
      if (wishlistState === "added") {
        await removeFromWishlist(pack.slug || id);
        setWishlistState("idle");
      } else {
        await addToWishlist(pack.slug || id);
        setWishlistState("added");
      }
    } catch {
      setWishlistState(pack.is_wishlist ? "added" : "idle");
    }
  };

  const handleShare = async () => {
    if (!pack) return;
    const shareUrl = `${window.location.origin}/${encodeURIComponent(pack.slug || id)}`;
    const shareData = {
      title: pack.title,
      text: `Check out ${pack.title} with Gantabyaa!`,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement("textarea");
        input.value = shareUrl;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }
      setShareNotice("Link copied");
      window.setTimeout(() => setShareNotice(""), 2200);
    } catch (error) {
      if (error?.name !== "AbortError") setShareNotice("Could not share");
      window.setTimeout(() => setShareNotice(""), 2200);
    }
  };

  useEffect(() => {
    const slug = pack?.slug || id;
    if (!slug) return;
    fetchReviews(slug)
      .then((r) => setReviews(Array.isArray(r?.data) ? r.data : []))
      .catch(() => {});
  }, [pack?.slug, id]);

    useEffect(() => {
    if (!isMember) {
      setEligibility(null);
      setEligibilityLoading(false);
      return;
    }
    const slug = pack?.slug || id;
    if (!slug) return;
    setEligibilityLoading(true);
    checkReviewEligibility(slug)
      .then((r) => {
        setEligibility(r?.data || null);
        if (r?.data?.has_reviewed && r?.data?.review) {
          setReviewForm({
            rating: r.data.review.rating || 5,
            review: r.data.review.review || "",
          });
          setEditingReview(false);
        } else {
          setReviewForm({ rating: 5, review: "" });
          setEditingReview(false);
        }
      })
      .catch(() => setEligibility(null))
      .finally(() => setEligibilityLoading(false));
  }, [isMember, pack?.slug, id]);

  if (loading) {
    return <PackageDetailsSkeleton />;
  }

  if (error || !pack) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-slate-50 px-4 text-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy">Package Not Found</h2>
          <p className="mt-2 text-sm text-slate-500">{error || "The requested journey could not be located."}</p>
          <button className="btn-primary mt-6 text-sm font-bold" onClick={goHome}>
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const active = variant || pack.seasons?.[selected] || {};
  const highlightRows = normalizeHighlightRows(active);
  const normalizedPersonPricing = normalizePersonPricing(active.person_pricing);
  const personPricing = normalizedPersonPricing.some((row) => row.persons === 1)
    ? normalizedPersonPricing
    : [
      {
        persons: 1,
        occupancy_type: active.occupancy_type || "Twin sharing",
        list_price: Number(active.list_price) || 0,
        selling_price: Number(active.selling_price ?? active.starting_price ?? active.price) || 0,
      },
      ...normalizedPersonPricing,
    ].filter((row) => Number(row.selling_price) > 0 || Number(row.list_price) > 0);
  const occupancyPricing = OCCUPANCY_PRICE_COLUMNS.map((category) => ({
    category,
    row: personPricing.find((item) => normalizeOccupancyType(item.occupancy_type) === category),
  }));
  const costingPeriodLabel = costingPeriod(active);
  const startingPersonPrice = personPricing.find((row) => Number(row.selling_price) > 0);
  const activeSellingPrice = startingPersonPrice?.selling_price
    ?? active.selling_price
    ?? active.starting_price
    ?? active.price
    ?? pack.price;
  const activePriceLabel = formatPrice(activeSellingPrice, active.currency || pack.currency);
  const activeListPriceLabel = formatPrice(startingPersonPrice?.list_price || active.list_price, active.currency || pack.currency);
  const pricingExclusionsText = concisePricingExclusions(active.exclusions || [])
    || (active.exclusions?.length ? `Price exclusions: ${active.exclusions.join(" · ")}` : "");
  const today = new Date();
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const upcomingDepartures = (active.dates || [])
    .filter((departure) => String(departure.departure_date || departure.date || "").slice(0, 10) >= todayString)
    .sort((left, right) => String(left.departure_date || left.date).localeCompare(String(right.departure_date || right.date)));
  const showActiveDiscount = activePriceLabel
    && activeListPriceLabel
    && Number(startingPersonPrice?.list_price || active.list_price) > Number(activeSellingPrice);
  const seoTitle = packageSeoTitle(pack);
  const seoDescriptionSource = pack.seo_description?.trim()
    || pack.description
    || `${pack.title} tour package${pack.destination ? ` in ${pack.destination}` : ""}. Explore package details, pricing and upcoming departures with Gantabyaa.`;
  const seoDescription = formatMetaDescription(seoDescriptionSource);
  const packageSchema = (() => {
    const price = Number(activeSellingPrice);
    const nextDeparture = upcomingDepartures[0];
    const hasSeatData = upcomingDepartures.length > 0
      && upcomingDepartures.every((departure) => departure.available_seats != null);
    const anySeatsAvailable = upcomingDepartures.some((departure) => Number(departure.available_seats) > 0);
    const offer = Number.isFinite(price) && price > 0 ? {
      "@type": "Offer",
      url: `https://gantabyaa.com/${encodeURIComponent(pack.slug || id)}/`,
      priceCurrency: active.currency || pack.currency || "INR",
      price,
      description: `People-based package pricing${concisePricingExclusions(active.exclusions || []) ? `. ${concisePricingExclusions(active.exclusions || [])}` : ""}`,
      ...(nextDeparture ? { validFrom: nextDeparture.departure_date || nextDeparture.date } : {}),
      ...(hasSeatData ? {
        availability: anySeatsAvailable
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
        inventoryLevel: {
          "@type": "QuantitativeValue",
          value: upcomingDepartures.reduce((total, departure) => total + Number(departure.available_seats || 0), 0),
        },
      } : {}),
      seller: { "@id": "https://gantabyaa.com/#organization" },
    } : null;
    const questions = (active.faqs || []).filter((item) => item?.question && item?.answer);
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": "https://gantabyaa.com/#organization",
          name: "Gantabyaa",
          url: "https://gantabyaa.com/",
        },
        {
          "@type": "Product",
          name: pack.title,
          description: seoDescription,
          ...(pack.tour_code ? { sku: pack.tour_code } : {}),
          ...(pack.image ? { image: [pack.image] } : {}),
          category: `${pack.type === "DOMESTIC" ? "Domestic" : "International"} tour package`,
          brand: { "@id": "https://gantabyaa.com/#organization" },
          ...(offer ? { offers: offer } : {}),
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://gantabyaa.com/" },
            { "@type": "ListItem", position: 2, name: "Holidays", item: "https://gantabyaa.com/tours" },
            { "@type": "ListItem", position: 3, name: pack.title, item: `https://gantabyaa.com/${encodeURIComponent(pack.slug || id)}/` },
          ],
        },
        ...(questions.length ? [{
          "@type": "FAQPage",
          mainEntity: questions.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }] : []),
      ],
    };
  })();

  const handleCustomize = () => {
    navigate("/custom-tour-enquiry", {
      state: {
        customTourPrefill: {
          packageId: pack.package_id || pack.id || id,
          variantId: active?.id || "",
          travelDate: selectedDepartureDate?.departure_date
            || selectedDepartureDate?.date
            || active?.dates?.[0]?.departure_date
            || active?.dates?.[0]?.date
            || "",
          durationDays: active?.duration_days || 0,
          durationNights: active?.duration_nights || 0,
        },
      },
    });
  };

  const handleShareEnquiry = (dateInfo = selectedDepartureDate) => {
    if (!pack) return;
    trackVisitorEvent("enquiry_form_open", window.location.pathname, {
      package_id: pack.id || id,
    });
    navigate(`/${pack.slug || id}/enquiry`, {
      state: {
        fixedTourEnquiry: {
          packageId: pack.package_id || pack.id || id,
          packageSlug: pack.slug || id,
          variantId: active?.id || "",
          packageTitle: pack.title,
          packageDestination: pack.destination || "",
          variantName: active?.name || active?.season_name || "",
          variantPrice: active?.starting_price || active?.price || 0,
          destinationId: pack.destination_id || "",
          travelDate: dateInfo?.departure_date
            || dateInfo?.date
            || active?.dates?.[0]?.departure_date
            || active?.dates?.[0]?.date
            || "",
          departureDates: active?.dates || [],
          durationDays: active?.duration_days || 0,
          durationNights: active?.duration_nights || 0,
          packageImage: active?.cover_image || active?.banner?.image || pack.image || pack.cover_image || pack.banner?.image || "",
        },
      },
    });
  };
  const route = (active.route || pack.route || []).map((place) => place.city || place.place || place).join(" → ");

  const chooseVariant = async (index) => {
    setSelected(index);
    setSelectedDepartureDate(null);
    setShowBannerVideo(false);
    setOpenItineraryDays({});
    setShowAllDates(false);
    const option = pack.seasons[index];
    const variantKey = option.slug || option.variant_slug || option.key || option.id;
    if (variantKey) {
      try {
        setVariant(await fetchVariant(pack.slug, variantKey, pack.seasons));
      } catch {
        setVariant(option);
      }
    } else {
      setVariant(option);
    }
  };

  // Day 1 starts open, the rest start closed.
  const isDayOpen = (idx) => openItineraryDays[idx] ?? idx === 0;
  const itinerary = active.itinerary || [];
  const allDaysOpen = itinerary.every((_, idx) => isDayOpen(idx));

  const toggleItineraryDay = (idx) => {
    setOpenItineraryDays((prev) => ({ ...prev, [idx]: !(prev[idx] ?? idx === 0) }));
  };

  const toggleAllDays = () => {
    setOpenItineraryDays(Object.fromEntries(itinerary.map((_, idx) => [idx, !allDaysOpen])));
  };

  const scrollToElement = (elementId) => {
    document.getElementById(elementId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const jumpToDay = (idx) => {
    setOpenItineraryDays((prev) => ({ ...prev, [idx]: true }));
    scrollToElement(`itinerary-day-${idx + 1}`);
  };

  const handleSubmitReview = async (event) => {
    event.preventDefault();
    if (!reviewForm.review.trim()) {
      return setReviewState({ loading: false, message: "", error: "Please write your review before submitting." });
    }
    setReviewState({ loading: true, message: "", error: "" });
    try {
      const pkgId = pack.package_id || pack.id;
      const slug = pack.slug || id;
      if (editingReview) {
        const existingReview = eligibility?.review;
        if (!existingReview?.id) throw new Error("Could not find your review to update. Please refresh and try again.");
        await updateReview(existingReview.id, {
          ...reviewForm,
          review: reviewForm.review.trim(),
          review_gallery: existingReview.review_gallery || [],
        });
        setReviewState({ loading: false, message: "Your review has been updated.", error: "" });
      } else {
        await submitReview({ package_id: pkgId, ...reviewForm, review: reviewForm.review.trim() });
        setReviewForm({ rating: 5, review: "" });
        setReviewState({ loading: false, message: "Thank you! Your review has been submitted.", error: "" });
      }
      setEditingReview(false);
      fetchReviews(slug).then((r) => setReviews(Array.isArray(r?.data) ? r.data : [])).catch(() => {});
      checkReviewEligibility(slug).then((r) => setEligibility(r?.data || null)).catch(() => {});
    } catch (err) {
      setReviewState({ loading: false, message: "", error: err.message || "Could not submit your review." });
    }
  };

  const visibleDepartures = showAllDates ? upcomingDepartures : upcomingDepartures.slice(0, DEPARTURES_PREVIEW_COUNT);
  const selectedDateText = selectedDepartureDate
    ? formatDepartureDate(selectedDepartureDate.departure_date || selectedDepartureDate.date || selectedDepartureDate)
    : "";

  const sectionLinks = [
    { id: "overview", label: "Overview" },
    itinerary.length > 0 && { id: "itinerary", label: "Itinerary" },
    { id: "inclusions", label: "Inclusions" },
    { id: "rules", label: "Rules" },
    active.faqs?.length > 0 && { id: "faqs", label: "FAQs" },
    { id: "reviews", label: "Reviews" },
  ].filter(Boolean);

  const quickFacts = [
    { icon: Route, label: "Route", value: route || "Customized Route" },
    { icon: Clock, label: "Duration", value: active.duration || "Multi-Day Journey" },
    { icon: CircleCheck, label: "Availability", value: active.availability || "Available for Booking" },
    { icon: Tag, label: "Season / Category", value: active.season_name || pack.type || "All Seasons" },
  ];

  const inclusionLists = [
    { title: "What's Included", items: active.inclusions, Icon: Check, tone: "bg-emerald-50/60 border-emerald-100", icon: "text-success", empty: "No inclusion details found yet." },
    { title: "What's Not Included", items: active.exclusions, Icon: CloseIcon, tone: "bg-rose-50/60 border-rose-100", icon: "text-rose-500", empty: "No exclusion details found yet." },
  ];

  return (
    <div className="bg-slate-50 pb-28">
      <Seo
        title={seoTitle}
        description={seoDescription}
        path={`/${encodeURIComponent(pack.slug || id)}/`}
        image={pack.image || pack.cover_image || "https://gantabyaa.com/gantabyaa_og.png"}
        imageAlt={pack.image_alt || pack.title}
        robots="index,follow"
        schema={packageSchema}
      />
      {/* Breadcrumbs */}
      <div className="bg-white border-b border-slate-200">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2.5 text-xs text-slate-500 sm:px-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <Link to="/tours" className="hover:text-primary">Holidays</Link>
          <span>/</span>
          <span className="font-semibold text-navy truncate">{pack.title}</span>
        </div>
      </div>

      {/* Hero Banner Section */}
      <section className="relative flex min-h-[480px] items-end overflow-hidden bg-navy-dark px-4 pb-12 pt-8 text-white sm:px-6 lg:min-h-[520px] lg:px-12">
        {!showBannerVideo && (
          <img
            className="absolute inset-0 h-full w-full object-cover brightness-75"
            src={active.cover_image || pack.image}
            alt={active.banner?.image_alt || pack.banner?.image_alt || pack.title || ""}
          />
        )}
        {showBannerVideo && active.banner?.video && (
          <video
            className="absolute inset-0 h-full w-full object-cover"
            src={active.banner.video}
            aria-label={active.banner.video_alt || pack.banner?.video_alt || pack.title || undefined}
            autoPlay
            muted
            loop
            playsInline
            controls
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-dark via-navy-dark/60 to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-7xl animate-fade-up">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="rounded-md bg-accent px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
              {pack.badge || "Featured"}
            </span>
            <span className="rounded-md bg-white/20 backdrop-blur px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
              {pack.type === "DOMESTIC" ? "Incredible India" : "International Tour"}
            </span>
            <span className="text-xs text-white/75 font-semibold">
              Code: {pack.tour_code || "COB"}
            </span>
          </div>

          <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl text-white max-w-4xl">
            {pack.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-white/90">
            <span className="flex items-center gap-1.5 font-medium">
              <MapPin size={16} className="text-primary-300" />
              <span>{pack.destination}</span>
            </span>
            {active.duration && (
              <span className="flex items-center gap-1.5 font-medium">
                <Clock size={16} className="text-primary-300" />
                <span>{active.duration}</span>
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/70">Starting price</span>
            <span className="font-display text-xl font-extrabold text-white">
              {activePriceLabel || "Price on request"}
            </span>
            {showActiveDiscount && (
              <span className="text-sm font-medium text-white/60 line-through">{activeListPriceLabel}</span>
            )}
          </div>
          {pricingExclusionsText && (
            <p className="mt-1 max-w-3xl text-xs leading-5 text-white/75">
              {pricingExclusionsText}
            </p>
          )}

          {/* Action Buttons in Hero */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={handleCustomize}
              className="btn-accent rounded-xl text-sm font-bold shadow-lg"
            >
              Customise
            </button>
            {active.brochure_url && (
              <a
                href={active.brochure_url}
                target="_blank"
                rel="noreferrer"
                download
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/25"
              >
                Download PDF Brochure
              </a>
            )}
            <button
              onClick={toggleWishlist}
              disabled={wishlistState === "loading"}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold backdrop-blur transition-all ${
                wishlistState === "added"
                  ? "bg-rose-500 text-white"
                  : "bg-white/15 text-white hover:bg-white/25"
              }`}
            >
              <Heart size={16} fill={wishlistState === "added" ? "currentColor" : "none"} />
              <span>{wishlistState === "added" ? "Saved to Wishlist" : "Save Journey"}</span>
            </button>
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/25"
            >
              <Share2 size={16} />
              <span>Share</span>
            </button>
            {shareNotice && <span className="rounded-lg bg-white/15 px-3 py-2 text-xs font-semibold text-white backdrop-blur">{shareNotice}</span>}
            {active.banner?.video && (
              <button
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/25"
                onClick={() => setShowBannerVideo((v) => !v)}
              >
                {showBannerVideo ? <ImageIcon size={16} /> : <Video size={16} />}
                <span>{showBannerVideo ? "View Photos" : "Watch Video"}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {(personPricing.length > 0 || upcomingDepartures.length > 0) && (
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
          <section id="pricing" aria-labelledby="pricing-heading" className={SECTION_SCROLL_OFFSET}>
            <div className="mb-3">
              <p id="pricing-heading" className="eyebrow">Plan Your Trip</p>
            </div>
            <div className={upcomingDepartures.length > 0 && personPricing.length > 0 ? "grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]" : ""}>
              {upcomingDepartures.length > 0 && (
                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-navy">
                    <CalendarDays size={16} className="text-primary" aria-hidden="true" />
                    Upcoming Departures
                  </h3>
                  <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                    {visibleDepartures.map((departure, index) => {
                      const seats = departure.available_seats;
                      const hasSeats = seats !== undefined && seats !== null;
                      const isSoldOut = hasSeats && Number(seats) <= 0;
                      const isFewSeats = hasSeats && Number(seats) > 0 && Number(seats) <= 5;
                      const isSelected = selectedDepartureDate === departure;
                      return (
                        <button
                          key={departure.id || index}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setSelectedDepartureDate(departure);
                            setDateModalOpen(true);
                          }}
                          className={`rounded-xl border-2 p-3 text-left transition hover:border-primary ${
                            isSelected ? "border-primary bg-primary-50/40" : "border-slate-200"
                          }`}
                        >
                          <p className="text-sm font-bold text-navy">{formatDepartureDate(departure.departure_date || departure.date || departure)}</p>
                          {departure.return_date && (
                            <p className="text-[11px] text-slate-500">Return: {formatDepartureDate(departure.return_date)}</p>
                          )}
                          <p className={`mt-2 text-xs font-bold ${
                            !hasSeats ? "text-primary" : isSoldOut ? "text-rose-600" : isFewSeats ? "text-amber-600" : "text-emerald-600"
                          }`}>
                            {!hasSeats
                              ? "View seats →"
                              : isSoldOut
                                ? "Sold out"
                                : `${seats}${departure.total_seats ? ` / ${departure.total_seats}` : ""} seats${isFewSeats ? " · filling fast" : " left"}`}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                  {upcomingDepartures.length > DEPARTURES_PREVIEW_COUNT && (
                    <button type="button" onClick={() => setShowAllDates((v) => !v)} className="mt-3 text-sm font-bold text-primary hover:underline">
                      {showAllDates ? "Show fewer dates" : `Show all ${upcomingDepartures.length} dates`}
                    </button>
                  )}
                </div>
              )}

              {personPricing.length > 0 && (
                <div className={upcomingDepartures.length > 0 ? "border-t border-slate-100 pt-5 lg:border-t-0 lg:pt-0" : ""}>
                  <div className="mb-2">
                    <h3 className="text-sm font-extrabold uppercase text-navy">
                      {costingPeriodLabel ? `Costing for ${costingPeriodLabel}` : "Costing"}
                    </h3>
                  </div>
                  <dl
                    className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 shadow-sm sm:grid-cols-2 xl:grid-cols-4"
                    aria-label={`Package cost by occupancy category${costingPeriodLabel ? ` for ${costingPeriodLabel}` : ""}`}
                  >
                    {occupancyPricing.map(({ category, row }) => {
                      const sellingLabel = row ? formatMixedPrice(row, "selling_price") : "";
                      const listLabel = row ? formatMixedPrice(row, "list_price") : "";
                      return (
                        <div key={category} className="flex min-w-0 items-center gap-2 bg-white p-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                            <Tag size={20} aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{category}</dt>
                            <dd className="mt-0.5 flex flex-col items-start">
                              {listLabel && hasListPriceDiscount(row) && (
                                <span className="text-xs font-medium text-slate-400 line-through">{listLabel}</span>
                              )}
                              <span className="text-sm font-semibold text-navy">{sellingLabel || "Price on request"}</span>
                            </dd>
                          </div>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Gallery Section */}
      <PackageGallery pack={{ ...pack, gallery: active.gallery || pack.gallery || [] }} />

      {/* Quick facts */}
      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6" aria-label="Trip at a glance">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 shadow-sm lg:grid-cols-4">
          {quickFacts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3 bg-white p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</dt>
                <dd className="mt-0.5 line-clamp-2 text-sm font-semibold text-navy" title={value}>{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      {/* Sticky section navigation */}
      <nav aria-label="Package sections" className={`sticky ${SECTION_NAV_TOP} z-30 mt-5 border-y border-slate-200 bg-white/95 backdrop-blur`}>
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6">
          {sectionLinks.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollToElement(link.id)}
              className="shrink-0 border-b-2 border-transparent px-3 py-3.5 text-sm font-semibold text-slate-600 transition hover:border-primary hover:text-primary"
            >
              {link.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
          {/* Variants come first: they change the price, dates and itinerary below */}
          {pack.seasons?.length > 1 && (
            <SectionCard id="options" eyebrow="Select Itinerary Variant" title="Available Tour Options">
              <div className={`grid gap-3 sm:grid-cols-2 ${pack.seasons.length > 2 ? "lg:grid-cols-3" : ""}`}>
                {pack.seasons.map((option, index) => {
                  const isSelected = index === selected;
                  const optionPrice = option.selling_price ?? option.starting_price ?? option.price;
                  return (
                    <button
                      key={option.id || option.slug || index}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => chooseVariant(index)}
                      className={`rounded-xl border-2 p-4 text-left transition ${
                        isSelected ? "border-primary bg-primary-50/40" : "border-slate-200 hover:border-primary-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-base font-bold leading-tight text-navy">{option.season_name || option.name}</h3>
                        <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${isSelected ? "border-primary bg-primary text-white" : "border-slate-300"}`}>
                          {isSelected && <Check size={12} aria-hidden="true" />}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{option.duration || "Flexible dates"}</p>
                      <div className="mt-3 flex flex-wrap items-baseline gap-x-2">
                        <span className="text-lg font-extrabold text-navy">
                          {formatPrice(optionPrice, option.currency || "INR") || "Price on request"}
                        </span>
                        {Number(option.list_price) > Number(optionPrice) && (
                          <span className="text-xs text-slate-400 line-through">{formatPrice(option.list_price, option.currency || "INR")}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </SectionCard>
          )}

          <SectionCard id="overview" eyebrow="Tour Overview" title="About This Holiday">
            <div className={highlightRows.length > 0 ? "flex w-full flex-col gap-6" : "w-full"}>
            <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
              {pack.description || "Experience an unforgettable journey with thoughtfully curated accommodations, verified stays, dedicated tour guidance, and seamless transport."}
            </p>
            {highlightRows.length > 0 && (
              <div className="min-w-0">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Experience</p>
                    <h3 className="mt-1 text-lg font-bold text-navy">Tour Highlights</h3>
                  </div>
                  <span className="shrink-0 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-500">
                    {highlightRows.length} picks
                  </span>
                </div>
                <ul className="grid gap-2.5">
                  {highlightRows.map((highlight, index) => (
                    <li
                      key={`${highlight.title}-${index}`}
                      className="flex min-w-0 items-start gap-3"
                    >
                      {highlight.image && (
                        <button
                          type="button"
                          onClick={() => setHighlightPreview({ url: highlight.image, alt: highlight.title })}
                          className="h-12 w-14 shrink-0 overflow-hidden rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                          aria-label={`Preview image for ${highlight.title}`}
                        >
                          <img
                            src={highlight.image}
                            alt=""
                            className="h-full w-full object-cover transition-transform duration-200 hover:scale-110"
                            loading="lazy"
                          />
                        </button>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold leading-5 text-navy">{highlight.title}</p>
                        {highlight.description && (
                          <p className="mt-1 text-xs leading-4 text-slate-500">{highlight.description}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            </div>
          </SectionCard>

          {itinerary.length > 0 && (
            <SectionCard
              id="itinerary"
              eyebrow="Detailed Schedule"
              title="Day-by-Day Itinerary"
              action={
                <button type="button" onClick={toggleAllDays} className="text-sm font-bold text-primary hover:underline">
                  {allDaysOpen ? "Collapse all" : "Expand all"}
                </button>
              }
            >
              <div className="mb-5 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Jump to itinerary day">
                {itinerary.map((day, idx) => (
                  <button
                    key={day.id || idx}
                    type="button"
                    onClick={() => jumpToDay(idx)}
                    aria-label={`Jump to day ${day.day || idx + 1}: ${day.title || "itinerary details"}`}
                    className="shrink-0 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-primary hover:text-primary"
                  >
                    Day {day.day || idx + 1}
                  </button>
                ))}
              </div>

              <ol>
                {itinerary.map((day, idx) => {
                  const isOpen = isDayOpen(idx);
                  return (
                    <li key={day.id || idx} id={`itinerary-day-${idx + 1}`} className={`${SECTION_SCROLL_OFFSET} relative pb-3 pl-12 last:pb-0`}>
                      {idx < itinerary.length - 1 && <span className="absolute bottom-0 left-4 top-10 w-px bg-slate-200" aria-hidden="true" />}
                      <span className={`absolute left-0 top-2 grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${isOpen ? "bg-primary text-white" : "bg-primary/10 text-primary"}`}>
                        {day.day || idx + 1}
                      </span>
                      <div className="rounded-xl border border-slate-200">
                        <button
                          type="button"
                          onClick={() => toggleItineraryDay(idx)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-slate-50"
                        >
                          <span className="text-sm font-bold text-navy">{day.title || `Day ${day.day || idx + 1}`}</span>
                          <ChevronDown size={18} className={`shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                        </button>
                        {isOpen && (
                          <p className="whitespace-pre-line border-t border-slate-100 px-4 py-3 text-sm leading-7 text-slate-600">
                            {day.description || "Details for this day will be shared soon."}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </SectionCard>
          )}

          <SectionCard id="inclusions" eyebrow="Trip Essentials" title="Inclusions & Exclusions">
            <div className="grid gap-4 md:grid-cols-2">
              {inclusionLists.map(({ title, items, Icon, tone, icon, empty }) => (
                <div key={title} className={`rounded-xl border p-4 ${tone}`}>
                  <h3 className="mb-3 text-sm font-bold text-navy">{title}</h3>
                  {items?.length ? (
                    <ul className="space-y-2.5 text-sm leading-5 text-slate-700">
                      {items.map((item, index) => (
                        <li key={index} className="flex items-start gap-2.5">
                          <Icon size={16} className={`mt-0.5 shrink-0 ${icon}`} aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500">{empty}</p>
                  )}
                </div>
              ))}
            </div>
          </SectionCard>

          <div className={active.faqs?.length > 0 ? "grid items-start gap-6 lg:grid-cols-2" : ""}>
          <SectionCard id="rules" eyebrow="Before You Travel" title="Rules & Regulations">
            {rulesLoading ? (
              <div className="flex items-center gap-3 text-sm text-slate-500">
                <LoaderCircle size={18} className="animate-spin text-primary" />
                Loading {pack.type === "DOMESTIC" ? "domestic" : "international"} rules...
              </div>
            ) : rulesError ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-rose-600">{rulesError}</p>
                <button type="button" onClick={loadRulesRegulations} className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white">
                  Try again
                </button>
              </div>
            ) : rulesRegulations.length ? (
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {rulesRegulations.map((rule) => (
                  <details key={rule.id} className="group px-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3.5 text-sm font-bold text-navy">
                      {rule.rule_title}
                      <ChevronDown size={18} className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                    </summary>
                    {Array.isArray(rule.regulations) ? (
                      <ul className="list-disc space-y-1.5 pb-4 pl-5 text-sm leading-6 text-slate-600">
                        {rule.regulations.map((regulation, index) => (
                          <li key={`${rule.id}-regulation-${index}`}>{regulation}</li>
                        ))}
                      </ul>
                    ) : rule.regulations ? (
                      <p className="whitespace-pre-line pb-4 text-sm leading-6 text-slate-600">{rule.regulations}</p>
                    ) : null}
                  </details>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No additional rules or regulations are available for this package.</p>
            )}
          </SectionCard>

          {active.faqs?.length > 0 && (
            <SectionCard id="faqs" eyebrow="Helpful Answers" title="Frequently Asked Questions">
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {active.faqs.map((faq, index) => (
                  <details key={faq.id || index} className="group px-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3.5 text-sm font-semibold text-navy">
                      {faq.question}
                      <ChevronDown size={18} className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="whitespace-pre-line pb-4 text-sm leading-6 text-slate-600">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </SectionCard>
          )}
          </div>
      </div>

      {active.travel_memories?.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6" aria-labelledby="travel-memories-heading">
          <p className="eyebrow">Guest Stories</p>
          <h2 id="travel-memories-heading" className="section-title mb-5 text-xl sm:text-2xl">Travel Memories - Our Guests, Our Pride</h2>
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
            {active.travel_memories.map((memory, index) => (
              <figure key={memory.id || memory.url || index} className="w-[80%] shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:w-[46%] lg:w-[31%]">
                <img src={memory.url} alt={memory.alt || ""} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                {memory.caption && <figcaption className="px-4 py-3 text-sm font-medium text-slate-700">{memory.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Reviews Section */}
      <div id="reviews" className={SECTION_SCROLL_OFFSET}>
        <Reviews reviews={reviews} />
      </div>

      {(recommendationsLoading || recommendationsError || recommendedPackages.length > 0) && (
        <section className="border-y border-slate-200 bg-slate-50" aria-labelledby="recommended-packages-heading">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Picked for you</p>
                <h2 id="recommended-packages-heading" className="section-title text-2xl sm:text-3xl">Journeys you may love</h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-600">
                  Suggestions shaped by the destinations and tours you have explored.
                </p>
              </div>
            </div>

            {recommendationsError && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-white p-4" role="alert">
                <p className="text-sm text-rose-700">{recommendationsError}</p>
                <button
                  type="button"
                  onClick={() => setRecommendationsRetry((attempt) => attempt + 1)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-navy hover:bg-slate-50"
                >
                  Try again
                </button>
              </div>
            )}

            {recommendationsLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading recommended packages">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <div className="h-48 animate-pulse bg-slate-200 sm:h-52" />
                    <div className="space-y-3 p-4">
                      <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200" />
                      <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200" />
                      <div className="h-8 animate-pulse rounded bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recommendedPackages.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {recommendedPackages.map((recommendedPackage, index) => (
                  <PackageCard key={recommendedPackage.id} pack={recommendedPackage} index={index} />
                ))}
              </div>
            ) : null}
          </div>
        </section>
      )}

      {/* Submit Review Card */}
      <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="eyebrow flex items-center gap-1.5">
            <Star size={14} aria-hidden="true" />
            Feedback
          </p>
          <h2 className="section-title mb-2 text-xl sm:text-2xl">Share Your Travel Experience</h2>
          {isMember ? (
            eligibilityLoading ? (
              <p className="mt-2 text-xs text-slate-500">Checking review eligibility...</p>
            ) : eligibility?.has_reviewed && !editingReview ? (
              <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-emerald-800">✓ You reviewed this tour</span>
                  <span className="text-xs font-bold text-amber-500">{"★".repeat(eligibility.review?.rating || reviewForm.rating || 5)}</span>
                </div>
                {eligibility.review?.review ? (
                  <p className="text-xs text-slate-700 italic">“{eligibility.review.review}”</p>
                ) : null}
                <p className="mt-2 text-[11px] text-slate-500">Thank you for sharing your verified feedback!</p>
                {eligibility.review?.id && (
                  <button
                    type="button"
                    className="mt-3 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    onClick={() => setEditingReview(true)}
                  >
                    Edit review
                  </button>
                )}
              </div>
            ) : !eligibility?.can_review && !editingReview ? (
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-600">You need to complete this journey to write a verified review.</p>
                <p className="mt-1 text-[11px] text-slate-400">Reviews can be submitted once your tour package booking has been completed.</p>
              </div>
            ) : (
              <form className="mt-4 grid gap-3" onSubmit={handleSubmitReview}>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700" htmlFor="review-rating">
                    Your Rating
                  </label>
                  <CustomSelect
                    value={String(reviewForm.rating)}
                    options={[5, 4, 3, 2, 1].map((r) => ({ label: `★ ${r} Stars`, value: String(r) }))}
                    onChange={(val) => setReviewForm({ ...reviewForm, rating: Number(val) })}
                    placeholder="Select rating"
                    triggerClassName="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700" htmlFor="review-text">
                    Your Feedback
                  </label>
                  <textarea
                    id="review-text"
                    className="min-h-24 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs outline-none focus:border-primary focus:bg-white"
                    placeholder="What did you enjoy about this tour? How were the hotels and transport?"
                    value={reviewForm.review}
                    onChange={(e) => setReviewForm({ ...reviewForm, review: e.target.value })}
                  />
                </div>
                {reviewState.error && <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-600">{reviewState.error}</p>}
                {reviewState.message && <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">{reviewState.message}</p>}
                <button className="btn-primary rounded-xl text-xs font-bold" type="submit" disabled={reviewState.loading}>
                  {reviewState.loading ? (editingReview ? "Updating..." : "Submitting...") : editingReview ? "Update Review" : "Post Review"}
                </button>
              </form>
            )
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              <Link to="/login" className="text-primary font-bold hover:underline">Sign in</Link> to share your verified review.
            </p>
          )}
        </div>
      </section>

      {/* Sticky Bottom Booking Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 shadow-elevated backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Starting price</p>
            <p className="flex items-baseline gap-2 truncate">
              <span className="text-base font-extrabold text-navy sm:text-2xl">{activePriceLabel || "On request"}</span>
              {showActiveDiscount && <span className="hidden text-sm text-slate-400 line-through sm:inline">{activeListPriceLabel}</span>}
            </p>
          </div>
          {upcomingDepartures.length > 0 && (
            <button type="button" onClick={() => scrollToElement("pricing")} className="ml-auto hidden items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-navy hover:border-primary md:flex">
              <CalendarDays size={16} className="text-primary" aria-hidden="true" />
              {selectedDateText || "Choose a date"}
            </button>
          )}
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => handleShareEnquiry()} className="btn-whatsapp rounded-xl px-3.5 py-2 text-xs font-bold sm:px-5 sm:py-2.5 sm:text-sm">
              <MessageCircle size={15} />
              <span>Enquire</span>
            </button>
            <button type="button" id="bottom-customise-btn" onClick={handleCustomize} className="btn-accent rounded-xl px-4 py-2 text-xs font-bold sm:px-5 sm:py-2.5 sm:text-sm">
              Customise
            </button>
          </div>
        </div>
      </div>

      {highlightPreview && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={highlightPreview.alt || "Tour highlight image"}
          onClick={() => setHighlightPreview(null)}
        >
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
            onClick={() => setHighlightPreview(null)}
            aria-label="Close image preview"
          >
            <CloseIcon size={22} aria-hidden="true" />
          </button>
          <img
            src={highlightPreview.url}
            alt={highlightPreview.alt || "Tour highlight"}
            className="max-h-[85vh] max-w-[90vw] object-contain"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}

      {/* Departure Date Detail Modal */}
      <DepartureDateModal
        open={dateModalOpen}
        onClose={() => setDateModalOpen(false)}
        dateInfo={selectedDepartureDate}
        tourTitle={pack.title}
        onBookOrEnquire={(dateInfo) => {
          setSelectedDepartureDate(dateInfo);
          handleShareEnquiry(dateInfo);
        }}
      />
    </div>
  );
}