import { isChunkLoadError } from "./RouteErrorBoundary";

describe("RouteErrorBoundary", () => {
  it("recognizes webpack chunk loading failures", () => {
    expect(isChunkLoadError(new Error("Loading chunk src_pages_ToursExplorePage_jsx failed"))).toBe(true);
    expect(isChunkLoadError({ name: "ChunkLoadError", message: "Unable to load chunk" })).toBe(true);
  });

  it("does not classify application errors as chunk failures", () => {
    expect(isChunkLoadError(new Error("Network request failed"))).toBe(false);
  });
});
