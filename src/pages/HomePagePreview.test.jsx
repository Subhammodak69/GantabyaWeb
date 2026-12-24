jest.mock("react-router-dom", () => ({
  useSearchParams: () => [new URLSearchParams("preview=signed-preview")],
}), { virtual: true });

jest.mock("../homePage/useHomePageConfig", () => ({
  __esModule: true,
  default: () => ({
    config: { theme: {}, seo: {}, sections: [] },
    isPreview: true,
  }),
}));

jest.mock("../hooks/useScrollReveal", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../components/Seo", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../components/home-page/HomePageSections", () => {
  const React = require("react");
  return {
    HOME_PAGE_SECTION_REGISTRY: {
      hero: ({ props }) => React.createElement("h1", null, props.heading),
    },
  };
});

import { act, render, screen, waitFor } from "@testing-library/react";
import HomePage from "./HomePage";

describe("HomePage live preview", () => {
  it("renders live draft config and focuses the changed section", async () => {
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
    render(<HomePage />);

    const config = {
      theme: {},
      seo: {},
      sections: [{
        id: "hero-live",
        type: "hero",
        enabled: true,
        order: 0,
        schedule: null,
        devices: { desktop: true, mobile: true },
        props: { heading: "Live preview heading" },
      }],
    };

    act(() => {
      window.dispatchEvent(new MessageEvent("message", {
        data: {
          type: "GANTABYAA_HOME_PREVIEW_UPDATE",
          config,
          focusSectionId: "hero-live",
        },
        source: window.parent,
      }));
    });

    expect(await screen.findByText("Live preview heading")).toBeTruthy();
    await waitFor(() => {
      expect(window.HTMLElement.prototype.scrollIntoView).toHaveBeenCalledWith({
        behavior: "smooth",
        block: "center",
      });
    });
  });
});
