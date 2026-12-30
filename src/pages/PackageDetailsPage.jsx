import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useTravel } from "../contexts/TravelContext";
import usePackages from "../hooks/usePackages";
import Seo from "../components/Seo";
import { addToWishlist, checkReviewEligibility, fetchReviews, fetchRulesRegulations, fetchVariant, removeFromWishlist, submitReview, trackVisitorEvent, updateReview } from "../api";
import {
  Heart, LoaderCircle, MapPin, Clock, Check, X as CloseIcon,
  Video, Image as ImageIcon, MessageCircle, Share2, ChevronDown, ChevronUp
} from "lucide-react";
import PackageGallery from "../components/PackageGallery";
import Reviews from "../components/Reviews";
import CustomSelect from "../components/CustomSelect";
import DepartureDateModal from "../components/DepartureDateModal";

function formatPrice(value, currency = "INR") {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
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
    if (persons >= 1) {
      unique.set(persons, {
        persons,
        occupancy_type: String(row?.occupancy_type || "Twin sharing").trim() || "Twin sharing",
        selling_price: Number.isFinite(sellingPrice) ? sellingPrice : 0,
        list_price: Number.isFinite(listPrice) ? listPrice : 0,
      });
    }
  });
  return [...unique.values()].sort((left, right) => left.persons - right.persons);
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

export default function PackageDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { goHome, isMember, selectedPackage } = useTravel();
  const { pack, loading, error } = usePackages(id, selectedPackage || {});
  const [selected, setSelected] = useState(0);
  const [variant, setVariant] = useState(null);
  const [showBannerVideo, setShowBannerVideo] = useState(false);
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
  const [selectedDepartureDate, setSelectedDepartureDate] = useState(null);
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [shareNotice, setShareNotice] = useState("");
  const trackedPackageId = pack?.id || id;
  const trackedPackageSlug = pack?.slug || id;
  const hasLoadedPackage = Boolean(pack);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  useEffect(() => {
    if (hasLoadedPackage) {
      trackVisitorEvent("tour_package_view", window.location.pathname, {
        package_id: trackedPackageId,
        slug: trackedPackageSlug,
      });
    }
  }, [hasLoadedPackage, trackedPackageId, trackedPackageSlug]);

  useEffect(() => {
    if (pack) {
      setVariant(pack.seasons?.[0] || null);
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

  const toggleItineraryDay = (idx) => {
    setOpenItineraryDays((prev) => {
      const isOpen = prev[idx] ?? true;
      return { ...prev, [idx]: !isOpen };
    });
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

      {/* Info Strip */}
      <section className="border-b border-slate-200 bg-white py-4 shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Route Highlights</p>
              <p className="mt-0.5 text-xs font-semibold text-navy line-clamp-1">{route || "Customized Route"}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Duration</p>
              <p className="mt-0.5 text-xs font-semibold text-navy">{active.duration || "Multi-Day Journey"}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Availability</p>
              <p className="mt-0.5 text-xs font-semibold text-success">{active.availability || "Available for Booking"}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Season / Category</p>
              <p className="mt-0.5 text-xs font-semibold text-navy">{active.season_name || pack.type || "All Seasons"}</p>
            </div>
          </div>
        </div>
      </section>

      {personPricing.length > 0 && (
        <section className="border-b border-slate-200 bg-slate-50/70">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Flexible Package Pricing</p>
                <h2 className="section-title text-xl sm:text-2xl">Price by number of people</h2>
              </div>
              <p className="text-xs text-slate-500">Select the option that matches your travelers</p>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {personPricing.map((row) => {
                const sellingLabel = formatPrice(row.selling_price, active.currency || pack.currency);
                const listLabel = formatPrice(row.list_price, active.currency || pack.currency);
                return (
                  <div key={row.persons} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-navy">
                          {row.persons} {row.persons === 1 ? "person" : "people"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">{row.occupancy_type}</p>
                      </div>
                      {row.persons === 1 && (
                        <span className="rounded-full bg-primary/10 px-2 py-1 text-[10px] font-bold uppercase text-primary">
                          Solo
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap items-baseline gap-2">
                      <span className="text-xl font-extrabold text-navy">
                        {sellingLabel || "Price on request"}
                      </span>
                      {listLabel && Number(row.list_price) > Number(row.selling_price) && (
                        <span className="text-sm text-slate-400 line-through">{listLabel}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {upcomingDepartures.length > 0 && (
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
            <div>
              <p className="eyebrow">Available Dates</p>
              <h2 className="section-title text-xl sm:text-2xl">Upcoming Departures</h2>
              <p className="mt-1 text-xs text-slate-500">Tap a departure date to view seat availability</p>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingDepartures.map((departure, index) => {
                const availableSeats = departure.available_seats;
                const isSoldOut = availableSeats !== undefined && availableSeats !== null && Number(availableSeats) <= 0;
                const isFewSeats = availableSeats !== undefined && availableSeats !== null && Number(availableSeats) > 0 && Number(availableSeats) <= 5;
                const dateText = departure.departure_date || departure.date || departure;
                return (
                  <button
                    key={departure.id || index}
                    type="button"
                    onClick={() => {
                      setSelectedDepartureDate(departure);
                      setDateModalOpen(true);
                    }}
                    className="flex items-center justify-between gap-3 rounded-xl border border-primary-100 bg-primary-50/40 p-4 text-left shadow-sm transition hover:border-primary hover:bg-white"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">📅</span>
                      <div>
                        <p className="text-xs font-bold text-navy">{formatDepartureDate(dateText)}</p>
                        {departure.return_date && (
                          <p className="mt-0.5 text-[10px] font-medium text-slate-400">Return: {departure.return_date}</p>
                        )}
                      </div>
                    </div>
                    {availableSeats !== undefined && availableSeats !== null ? (
                      <span className={`rounded-full px-2 py-1 text-[10px] font-extrabold ${
                        isSoldOut
                          ? "bg-rose-100 text-rose-600"
                          : isFewSeats
                            ? "bg-amber-100 text-amber-700"
                            : "bg-emerald-100 text-emerald-700"
                      }`}>
                        {isSoldOut ? "Sold Out" : `${availableSeats}${departure.total_seats ? ` / ${departure.total_seats}` : ""} seats`}
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-primary">View Seats →</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Variants Selector */}
      {pack.seasons?.length > 1 && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <p className="eyebrow">Select Itinerary Variant</p>
          <h2 className="section-title text-xl sm:text-2xl mb-4">Available Tour Options</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pack.seasons.map((option, index) => (
              <button
                key={option.id || option.slug}
                className={`card p-5 text-left transition-all ${
                  index === selected
                    ? "border-primary ring-2 ring-primary/20 bg-primary-50/30"
                    : "border-slate-200 hover:border-primary-200"
                }`}
                onClick={() => chooseVariant(index)}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                    Option {index + 1}
                  </span>
                  {index === selected && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
                      Selected
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-display text-base font-bold text-navy">{option.season_name || option.name}</h3>
                <div className="mt-3 border-t border-slate-100 pt-2 text-xs text-slate-500">
                  <span>{option.duration || ""}</span>
                </div>
                <div className="mt-3 flex flex-wrap items-baseline gap-x-2">
                  <span className="text-sm font-bold text-navy">
                    {formatPrice(option.selling_price ?? option.starting_price ?? option.price, option.currency || "INR") || "Price on request"}
                  </span>
                  {Number(option.list_price) > Number(option.selling_price ?? option.starting_price ?? option.price) && (
                    <span className="text-xs text-slate-400 line-through">
                      {formatPrice(option.list_price, option.currency || "INR")}
                    </span>
                  )}
                  <span className="text-[10px] text-slate-400">traveler pricing</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Overview & Highlights */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="card p-6 sm:p-8">
            <p className="eyebrow">Tour Overview</p>
            <h2 className="section-title text-xl sm:text-2xl mb-3">About This Holiday</h2>
            <p className="text-sm leading-relaxed text-slate-600">
              {pack.description || "Experience an unforgettable journey with thoughtfully curated accommodations, verified stays, dedicated tour guidance, and seamless transport."}
            </p>

            {/* Highlights */}
            {active.highlights && active.highlights.length > 0 && (
              <div className="mt-6 pt-6 border-t border-slate-100">
                <h3 className="text-sm font-bold text-navy uppercase tracking-wider mb-3">Tour Highlights</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {active.highlights.map((h, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                      <span className="mt-0.5 grid h-4 w-4 flex-shrink-0 place-items-center rounded-full bg-primary-100 text-primary">
                        ✓
                      </span>
                      <span>{typeof h === "string" ? h : h.text || h.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Booking Action Card */}
          <div className="card p-6 sm:p-8 bg-gradient-to-br from-navy to-navy-light text-white h-fit">
            <span className="rounded bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Instant Enquiry
            </span>
            <h3 className="mt-2 font-display text-xl font-bold text-white">Book Your Trip Today</h3>
            <p className="mt-1 text-xs text-white/70">
              Have questions? Talk to our holiday experts on WhatsApp or submit a quick enquiry form.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                onClick={handleShareEnquiry}
                className="btn-whatsapp w-full justify-center rounded-xl py-3 text-sm font-bold"
              >
                <MessageCircle size={16} />
                <span>Share Enquiry</span>
              </button>
              <button
                onClick={handleCustomize}
                className="btn-accent w-full justify-center rounded-xl py-3 text-sm font-bold"
              >
                Customise
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <PackageGallery pack={{ ...pack, gallery: active.gallery || pack.gallery || [] }} />

      {/* Day by Day Itinerary */}
      {active.itinerary && active.itinerary.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <p className="eyebrow">Detailed Schedule</p>
          <h2 className="section-title text-xl sm:text-2xl mb-6">Day-by-Day Itinerary</h2>

          <nav aria-label="Jump to itinerary day" className="mb-5 flex gap-2 overflow-x-auto pb-2">
            {active.itinerary.map((day, idx) => (
              <a
                key={day.id || idx}
                href={`#itinerary-day-${idx + 1}`}
                aria-label={`Jump to day ${day.day || idx + 1}: ${day.title || "itinerary details"}`}
                className="shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-primary hover:text-primary"
              >
                Day {day.day || idx + 1}
              </a>
            ))}
          </nav>

          <div className="space-y-3">
            {active.itinerary.map((day, idx) => {
              const isOpen = openItineraryDays[idx] ?? true;
              return (
                <div key={day.id || idx} id={`itinerary-day-${idx + 1}`} className="card scroll-mt-24">
                  <button
                    onClick={() => toggleItineraryDay(idx)}
                    className="flex w-full items-center justify-between gap-4 p-4 text-left font-bold text-navy transition hover:bg-slate-50 sm:p-5"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-xs font-bold text-white flex-shrink-0">
                        D{day.day || idx + 1}
                      </span>
                      <span className="text-sm font-bold text-navy">{day.title || `Day ${day.day || idx + 1}`}</span>
                    </div>
                    {isOpen ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                  </button>
                  {isOpen && (
                    <div className="ml-11 border-t border-slate-100 px-4 pb-5 pt-3 text-sm leading-7 text-slate-600 sm:px-5">
                      {day.description || "Details for this day will be shared soon."}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Inclusions & Exclusions */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Inclusions */}
          <div className="card p-6 border-l-4 border-l-success">
            <h3 className="font-display text-base font-bold text-navy mb-4 flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-green-100 text-success text-xs font-bold">✓</span>
              What's Included
            </h3>
            {active.inclusions?.length ? (
              <ul className="space-y-2 text-xs text-slate-600">
                {active.inclusions.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check size={14} className="text-success mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">No inclusion details found yet.</p>
            )}
          </div>

          {/* Exclusions */}
          <div className="card p-6 border-l-4 border-l-rose-400">
            <h3 className="font-display text-base font-bold text-navy mb-4 flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-rose-100 text-rose-500 text-xs font-bold">✕</span>
              What's Not Included
            </h3>
            {active.exclusions?.length ? (
              <ul className="space-y-2 text-xs text-slate-600">
                {active.exclusions.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CloseIcon size={14} className="text-rose-400 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">No exclusion details found yet.</p>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <p className="eyebrow">Before You Travel</p>
        <h2 className="section-title mb-5 text-xl sm:text-2xl">Rules &amp; Regulations</h2>
        {rulesLoading ? (
          <div className="card flex items-center gap-3 p-5 text-sm text-slate-500">
            <LoaderCircle size={18} className="animate-spin text-primary" />
            Loading {pack.type === "DOMESTIC" ? "domestic" : "international"} rules...
          </div>
        ) : rulesError ? (
          <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
            <p className="text-sm text-rose-600">{rulesError}</p>
            <button type="button" onClick={loadRulesRegulations} className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-white">
              Try again
            </button>
          </div>
        ) : rulesRegulations.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {rulesRegulations.map((rule) => (
              <article key={rule.id} className="card p-5">
                <h3 className="font-display text-sm font-bold text-navy">{rule.rule_title}</h3>
                {Array.isArray(rule.regulations) ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-600">
                    {rule.regulations.map((regulation, index) => (
                      <li key={`${rule.id}-regulation-${index}`}>{regulation}</li>
                    ))}
                  </ul>
                ) : rule.regulations ? (
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{rule.regulations}</p>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <div className="card p-5 text-sm text-slate-500">
            No additional rules or regulations are available for this package.
          </div>
        )}
      </section>

      {active.travel_memories?.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6" aria-labelledby="travel-memories-heading">
          <p className="eyebrow">Guest Stories</p>
          <h2 id="travel-memories-heading" className="section-title mb-5 text-xl sm:text-2xl">Travel Memories - Our Guests, Our Pride</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {active.travel_memories.map((memory, index) => (
              <figure key={memory.id || memory.url || index} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <img
                  src={memory.url}
                  alt={memory.alt || ""}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
                {memory.caption && <figcaption className="px-4 py-3 text-sm font-medium text-slate-700">{memory.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {active.faqs?.length > 0 && (
        <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6" aria-labelledby="package-faq-heading">
          <p className="eyebrow">Helpful Answers</p>
          <h2 id="package-faq-heading" className="section-title mb-5 text-xl sm:text-2xl">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {active.faqs.map((faq, index) => (
              <details key={faq.id || index} className="rounded-xl border border-slate-200 bg-white p-4">
                <summary className="cursor-pointer text-sm font-semibold text-navy">{faq.question}</summary>
                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Reviews Section */}
      <Reviews reviews={reviews} />

      {/* Submit Review Card */}
      <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="card p-6 sm:p-8">
          <p className="eyebrow">Feedback</p>
          <h2 className="section-title text-xl sm:text-2xl mb-2">Share Your Travel Experience</h2>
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
      <div className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-between gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-elevated backdrop-blur-md sm:px-6 lg:px-12">
        <div className="flex items-center gap-2 ml-auto">
          <a
            href="#share-enquiry"
            onClick={(event) => {
              event.preventDefault();
              handleShareEnquiry();
            }}
            className="btn-whatsapp rounded-xl text-xs font-bold px-3.5 py-2"
          >
            <MessageCircle size={15} />
            <span>Share Enquiry</span>
          </a>
          <button
            id="bottom-customise-btn"
            onClick={handleCustomize}
            className="btn-accent rounded-xl text-xs font-bold px-4 py-2"
          >
            Customise
          </button>
        </div>
      </div>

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
