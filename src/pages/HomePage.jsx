import { createElement } from "react";
import { useSearchParams } from "react-router-dom";
import Seo from "../components/Seo";
import { HOME_PAGE_SECTION_REGISTRY } from "../components/home-page/HomePageSections";
import useScrollReveal from "../hooks/useScrollReveal";
import seedConfig from "../homePage/seedConfig";
import getHomePageThemeStyle from "../homePage/theme";
import useHomePageConfig from "../homePage/useHomePageConfig";

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasValidProps(type, props) {
  const isListOfRecords = (value) => Array.isArray(value) && value.every(isRecord);
  switch (type) {
    case "hero":
      return typeof props.heading === "string";
    case "category_tabs":
      return isListOfRecords(props.items) && props.items.length > 0;
    case "featured_packages":
    case "destination_grid":
    case "package_grid":
      return typeof props.title === "string"
        && Number.isInteger(props.itemCount)
        && props.itemCount >= 1
        && props.itemCount <= 12;
    case "cta":
      return typeof props.title === "string" && isListOfRecords(props.actions);
    case "testimonials":
    case "feature_grid":
      return typeof props.title === "string" && isListOfRecords(props.items);
    case "image_text":
      return typeof props.title === "string"
        && Array.isArray(props.badges)
        && isListOfRecords(props.actions);
    case "rich_text":
      return typeof props.html === "string" && ["left", "center"].includes(props.alignment);
    default:
      return false;
  }
}

function isWithinSchedule(schedule, now) {
  if (schedule === null || schedule === undefined) return true;
  if (!isRecord(schedule)) return false;
  if (
    (schedule.start !== null && schedule.start !== undefined && typeof schedule.start !== "string")
    || (schedule.end !== null && schedule.end !== undefined && typeof schedule.end !== "string")
  ) {
    return false;
  }
  const start = typeof schedule.start === "string" ? Date.parse(schedule.start) : null;
  const end = typeof schedule.end === "string" ? Date.parse(schedule.end) : null;
  if ((start !== null && !Number.isFinite(start)) || (end !== null && !Number.isFinite(end))) {
    return false;
  }
  return (start === null || now >= start) && (end === null || now < end);
}

export function getVisibleHomePageSections(config, now = Date.now()) {
  if (!Array.isArray(config?.sections)) return [];
  return config.sections
    .filter((section) => {
      if (!isRecord(section) || typeof section.type !== "string") {
        console.warn("Skipping an invalid home page section.", section);
        return false;
      }
      if (section.enabled === false) return false;

      const Component = HOME_PAGE_SECTION_REGISTRY[section.type];
      if (!Component) {
        console.warn(`Skipping unknown home page section type: ${section.type}`);
        return false;
      }
      if (
        typeof section.id !== "string"
        || !Number.isInteger(section.order)
        || !isRecord(section.props)
        || !hasValidProps(section.type, section.props)
        || typeof section.enabled !== "boolean"
        || !isRecord(section.devices)
        || !isWithinSchedule(section.schedule, now)
      ) {
        console.warn(`Skipping invalid home page section: ${section.id || section.type}`);
        return false;
      }
      return true;
    })
    .sort((left, right) => left.order - right.order);
}

function FirstLoadSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6" aria-label="Loading home page" role="status">
      <div className="h-[420px] animate-pulse rounded-2xl bg-slate-200" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="h-56 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const previewToken = searchParams.get("preview") || "";
  const { config, loading, isPreview } = useHomePageConfig(previewToken);
  const pageConfig = config || seedConfig;
  const revealRef = useScrollReveal(pageConfig);
  const theme = pageConfig.theme || seedConfig.theme;
  const seo = pageConfig.seo || seedConfig.seo;
  const sections = getVisibleHomePageSections(pageConfig);

  return (
    <div
      ref={revealRef}
      className="bg-slate-50"
      data-home-page
      data-mode={theme.defaultMode === "dark" ? "dark" : "light"}
      data-button-style={["rounded", "pill", "square"].includes(theme.buttonStyle) ? theme.buttonStyle : "rounded"}
      style={getHomePageThemeStyle(theme)}
    >
      <Seo
        title={seo.title}
        description={seo.description}
        path="/"
        image={seo.ogImage}
        favicon={theme.favicon}
        robots={isPreview ? "noindex,nofollow" : "index,follow"}
      />
      {isPreview && (
        <div className="sticky top-0 z-[60] bg-accent px-4 py-2 text-center text-sm font-bold text-white" role="status">
          Draft preview — not visible to the public
        </div>
      )}
      {loading && !config ? (
        <FirstLoadSkeleton />
      ) : (
        sections.map((section) => {
          const Component = HOME_PAGE_SECTION_REGISTRY[section.type];
          const deviceClass = section.devices?.desktop === false
            ? (section.devices?.mobile === false ? "hidden" : "md:hidden")
            : section.devices?.mobile === false
              ? "hidden md:block"
              : "";
          return (
            <div key={section.id} className={deviceClass}>
              {createElement(Component, { props: section.props })}
            </div>
          );
        })
      )}
    </div>
  );
}
