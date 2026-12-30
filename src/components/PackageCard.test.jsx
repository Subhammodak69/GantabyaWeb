import React from "react";
import { render, screen } from "@testing-library/react";
import PackageCard from "./PackageCard";

jest.mock("react-router-dom", () => {
  const React = jest.requireActual("react");
  return {
    Link: ({ to, ...props }) => React.createElement("a", { href: to, ...props }),
    useNavigate: () => jest.fn(),
  };
});

jest.mock("../contexts/TravelContext", () => ({
  useTravel: () => ({ selectPackage: jest.fn(), isMember: false }),
}));

describe("PackageCard", () => {
  it("provides a crawlable link to the canonical tour detail route", () => {
    render(
      <PackageCard
        pack={{ id: "package-id", slug: "kashmir-tour-package", title: "Kashmir Tour Package" }}
      />
    );

    expect(screen.getByRole("link", { name: "Kashmir Tour Package" }).getAttribute("href"))
      .toBe("/kashmir-tour-package/");
  });
});
