import { fireEvent, render, screen } from "@testing-library/react";
import PackageGallery from "./PackageGallery";

describe("PackageGallery", () => {
  it("shows six thumbnails and opens the remaining images from the overflow tile", () => {
    const gallery = Array.from({ length: 25 }, (_, index) => `/gallery-${index + 1}.jpg`);
    render(<PackageGallery pack={{ title: "Thailand tour", gallery }} />);

    expect(screen.getAllByRole("button", { name: /^View/ })).toHaveLength(6);
    fireEvent.click(screen.getByRole("button", { name: "View 20 more gallery images" }));

    expect(screen.getAllByText("6 / 25")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Close gallery" }));
  });
});
