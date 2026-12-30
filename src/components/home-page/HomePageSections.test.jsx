import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CategoryTabsSection, CtaSection, HeroSection, ImageTextSection } from "./HomePageSections";

jest.mock("react-router-dom", () => ({
  Link: ({ children, to, ...props }) => <a href={to} {...props}>{children}</a>,
  useNavigate: () => jest.fn(),
}), { virtual: true });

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
          imageAlt: "A traveler looking toward the mountains",
          imageOpacity: 68,
          overlayOpacity: 45,
          searchEnabled: false,
          popularDestinationsEnabled: false,
          alignment: "center",
          overlay: "dark",
        }}
      />,
    );

    const image = screen.getByAltText("A traveler looking toward the mountains");
    expect(image.getAttribute("src")).toBe("https://cdn.example.com/admin-hero.jpg");
    expect(image.style.opacity).toBe("0.68");
    expect(container.querySelector(".bg-gradient-to-r").style.opacity).toBe("0.45");
  });
});

describe("sketch-inspired home page sections", () => {
  it("renders the popular category schedule pills", () => {
    const { container } = render(
      <CategoryTabsSection
        props={{
          title: "Popular Categories",
          items: [
            { title: "Summer Schedule 27", icon: "Compass", link: "/tours" },
            { title: "Winter Schedule 27", icon: "MapPin", link: "/tours" },
            { title: "Pujo Schedule 27", icon: "Globe", link: "/tours" },
          ],
        }}
      />,
    );

    expect(screen.getByRole("heading", { name: "Popular Categories" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Summer Schedule 27" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Winter Schedule 27" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Pujo Schedule 27" })).toBeTruthy();
    expect(container.querySelector("[data-reveal]")).toBeTruthy();
    expect(container.querySelectorAll(".home-page-category-pill")).toHaveLength(3);
  });

  it("renders the social bar actions", () => {
    const { container } = render(
      <CtaSection
        props={{
          title: "Follow Gantabyaa",
          body: "",
          style: "light",
          actions: [
            { label: "WhatsApp", url: "https://wa.me/919932204885", style: "whatsapp" },
            { label: "Facebook", url: "https://facebook.com/gantabyaa", style: "primary" },
            { label: "Instagram", url: "https://instagram.com/gantabyaa", style: "outline" },
          ],
        }}
      />,
    );

    expect(screen.getByRole("heading", { name: "Follow Gantabyaa" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "WhatsApp" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Facebook" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Instagram" })).toBeTruthy();
    expect(container.querySelector(".home-page-social-links")).toBeTruthy();
  });
});

describe("ImageTextSection", () => {
  it("falls back to the image when the configured video cannot be played", async () => {
    const { container } = render(
      <ImageTextSection
        props={{
          eyebrow: "About",
          title: "Travel with us",
          highlight: "",
          body: "",
          image: "https://cdn.example.com/fallback.jpg",
          imageAlt: "Travel fallback",
          video: "https://cdn.example.com/unsupported-source",
          videoAlt: "A short travel video",
          imageLabel: "",
          badges: [],
          actions: [],
        }}
      />,
    );

    const video = container.querySelector("video");
    expect(video).toBeTruthy();
    expect(video.getAttribute("aria-label")).toBe("A short travel video");
    fireEvent.error(video);
    await waitFor(() => expect(container.querySelector("video")).toBeNull());
    expect(screen.getByAltText("Travel fallback").getAttribute("src"))
      .toBe("https://cdn.example.com/fallback.jpg");
  });
});
