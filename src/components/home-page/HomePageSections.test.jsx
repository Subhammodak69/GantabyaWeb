import { render, screen } from "@testing-library/react";
import { HeroSection } from "./HomePageSections";

jest.mock("react-router-dom", () => ({
  useNavigate: () => jest.fn(),
}));

jest.mock("../../api", () => ({
  fetchDestinations: () => new Promise(() => {}),
}));

describe("HeroSection", () => {
  it("uses the admin-configured image and opacity", () => {
    const { container } = render(
      <HeroSection
        props={{
          eyebrow: "Trusted journeys",
          heading: "Explore Your Next Destination",
          highlight: "Next Destination",
          subtitle: "",
          image: "https://cdn.example.com/admin-hero.jpg",
          imageOpacity: 68,
          overlayOpacity: 45,
          searchEnabled: false,
          popularDestinationsEnabled: false,
          alignment: "center",
          overlay: "dark",
        }}
      />,
    );

    const image = screen.getByAltText("Himalayan mountain landscape");
    expect(image.getAttribute("src")).toBe("https://cdn.example.com/admin-hero.jpg");
    expect(image.style.opacity).toBe("0.68");
    expect(container.querySelector(".bg-gradient-to-r").style.opacity).toBe("0.45");
  });
});
