import { render, screen } from "@testing-library/react";
import useHeroImages from "./useHeroImages";
import seedConfig from "./seedConfig";

jest.mock("./useHomePageConfig", () => ({
  __esModule: true,
  default: jest.fn(),
}));

import useHomePageConfig from "./useHomePageConfig";

function HeroImagesProbe() {
  const { heroImages, heroImageAlts } = useHeroImages();
  return <output>{heroImages.contact}|{heroImageAlts.contact}</output>;
}

describe("useHeroImages", () => {
  it("falls back to the bundled contact image when the published value is empty", () => {
    useHomePageConfig.mockReturnValue({
      config: {
        heroImages: {
          contact: "",
          contactAlt: "Reception at the mountain lodge",
        },
      },
      loading: false,
    });

    render(<HeroImagesProbe />);

    expect(screen.getByText(`${seedConfig.heroImages.contact}|Reception at the mountain lodge`)).toBeTruthy();
  });
});
