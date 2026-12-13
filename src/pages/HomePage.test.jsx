jest.mock("react-router-dom", () => ({
  Link: ({ children }) => children,
  useNavigate: () => jest.fn(),
  useSearchParams: () => [new URLSearchParams()],
}), { virtual: true });

import { getVisibleHomePageSections } from "./HomePage";
import seedConfig from "../homePage/seedConfig";

describe("getVisibleHomePageSections", () => {
  it("orders the bundled seed sections and preserves each registered type", () => {
    const sections = getVisibleHomePageSections(seedConfig);

    expect(sections.map((section) => section.type)).toEqual([
      "hero",
      "category_tabs",
      "featured_packages",
      "destination_grid",
      "cta",
      "package_grid",
      "package_grid",
      "testimonials",
      "feature_grid",
      "image_text",
    ]);
  });

  it("warns and skips unknown or structurally invalid sections", () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const [validSection] = seedConfig.sections;

    const sections = getVisibleHomePageSections({
      sections: [
        { ...validSection, order: 2 },
        { ...validSection, id: "unknown", order: 1, type: "unregistered" },
        { ...validSection, id: "invalid", order: 0, props: null },
      ],
    });

    expect(sections).toHaveLength(1);
    expect(sections[0].id).toBe(validSection.id);
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });
});
