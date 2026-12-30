import { render, screen, waitFor } from "@testing-library/react";
import DestinationDetailsPage from "./DestinationDetailsPage";
import { fetchAllDestinations, fetchPackages } from "../api";

jest.mock("react-router-dom", () => {
  const React = require("react");
  return {
    Link: ({ children, ...props }) => React.createElement("a", props, children),
    useParams: () => ({ slug: "kashmir & ladakh" }),
  };
});

jest.mock("../api", () => ({
  fetchAllDestinations: jest.fn(),
  fetchPackages: jest.fn(),
}));

describe("DestinationDetailsPage SEO", () => {
  it("publishes destination and breadcrumb structured data with the encoded canonical path", async () => {
    fetchAllDestinations.mockResolvedValue([
      {
        id: "kashmir",
        slug: "kashmir & ladakh",
        name: "Kashmir",
        country: "India",
        description: "Explore Kashmir with Gantabyaa.",
      },
    ]);
    fetchPackages.mockResolvedValue({ items: [] });

    render(<DestinationDetailsPage />);

    expect(await screen.findByText("Packages in Kashmir")).toBeTruthy();
    await waitFor(() => {
      const schema = document.head.querySelector('script[data-seo-schema="true"]');
      expect(schema).not.toBeNull();

      const graph = JSON.parse(schema.textContent)["@graph"];
      expect(graph.find((item) => item["@type"] === "TouristDestination")).toMatchObject({
        name: "Kashmir",
        url: "https://gantabyaa.com/destinations/kashmir%20%26%20ladakh/",
      });
      expect(graph.find((item) => item["@type"] === "BreadcrumbList").itemListElement).toHaveLength(3);
    });
  });
});
