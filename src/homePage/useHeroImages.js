import seedConfig from "./seedConfig";
import useHomePageConfig from "./useHomePageConfig";

export default function useHeroImages() {
  const { config, loading } = useHomePageConfig();
  const configuredImages = config?.heroImages || {};
  const heroImages = Object.fromEntries(
    Object.entries(seedConfig.heroImages).map(([key, fallback]) => [
      key,
      configuredImages[key] || fallback,
    ]),
  );
  const heroImageAlts = Object.fromEntries(
    Object.keys(seedConfig.heroImages).map((key) => [
      key,
      configuredImages[`${key}Alt`] || "",
    ]),
  );
  return {
    heroImages,
    heroImageAlts,
    loading,
  };
}
