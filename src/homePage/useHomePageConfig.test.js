import { render, screen } from "@testing-library/react";
import useHomePageConfig, { clearHomePageConfigCache } from "./useHomePageConfig";
import seedConfig from "./seedConfig";

function ConfigProbe({ previewToken }) {
  const { config, loading, isPreview } = useHomePageConfig(previewToken);
  return (
    <output>
      {loading ? "loading" : config.seo.title}
      {isPreview ? " preview" : ""}
    </output>
  );
}

describe("useHomePageConfig", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    clearHomePageConfigCache();
    jest.restoreAllMocks();
  });

  it("uses the bundled seed when the published request fails", async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error("network unavailable"));
    jest.spyOn(console, "warn").mockImplementation(() => {});

    render(<ConfigProbe />);

    expect(await screen.findByText(seedConfig.seo.title)).toBeTruthy();
  });

  it("uses a valid published configuration returned by the API", async () => {
    const publishedConfig = {
      ...seedConfig,
      seo: { ...seedConfig.seo, title: "Published homepage title" },
    };
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: publishedConfig }),
    });

    render(<ConfigProbe />);

    expect(await screen.findByText("Published homepage title")).toBeTruthy();
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/v1\/public\/home-page$/),
      expect.objectContaining({ cache: "no-cache" }),
    );
  });

  it("fetches published configuration again when the page is mounted again", async () => {
    const firstConfig = {
      ...seedConfig,
      seo: { ...seedConfig.seo, title: "First published title" },
    };
    const secondConfig = {
      ...seedConfig,
      seo: { ...seedConfig.seo, title: "Updated published title" },
    };
    global.fetch = jest.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: firstConfig }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: secondConfig }),
      });

    const firstPage = render(<ConfigProbe />);
    expect(await screen.findByText("First published title")).toBeTruthy();
    firstPage.unmount();

    render(<ConfigProbe />);

    expect(await screen.findByText("Updated published title")).toBeTruthy();
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it("requests a draft preview without browser caching", async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error("expired preview"));
    jest.spyOn(console, "warn").mockImplementation(() => {});

    render(<ConfigProbe previewToken="short token" />);

    expect(await screen.findByText(`${seedConfig.seo.title} preview`)).toBeTruthy();
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("?preview=short%20token"),
      expect.objectContaining({ cache: "no-store" }),
    );
  });
});
