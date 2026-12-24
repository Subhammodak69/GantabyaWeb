import seedConfig from "./seedConfig";
import useHomePageConfig from "./useHomePageConfig";

export default function useHeroImages() {
  const { config, loading } = useHomePageConfig();
  return {
    heroImages: config?.heroImages || seedConfig.heroImages,
    loading,
  };
}
