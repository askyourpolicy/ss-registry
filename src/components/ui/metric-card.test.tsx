import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MetricCard } from "@/components/ui/metric-card";

describe("MetricCard", () => {
  it("is not a link without href or render", () => {
    render(<MetricCard label="Open cases" value={12} />);

    expect(screen.queryByRole("link")).toBeNull();
  });

  it("opens its href from one link named by the label and the number", () => {
    const { container } = render(
      <MetricCard
        description="Cases not finished yet"
        href="/cases"
        label="Open cases"
        value={12}
      />,
    );

    const link = screen.getByRole("link", { name: "Open cases 12" });
    expect(link.getAttribute("href")).toBe("/cases");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    // The link stretches over the card, so the card is its positioning parent.
    expect(container.querySelector('[data-component="metric-card"]')?.className).toContain(
      "relative",
    );
  });

  it("draws the link with the render element, for a router's link", () => {
    render(
      <MetricCard
        label="Past due"
        render={<a data-router="yes" href="/cases?flag=timed_out" />}
        value={3}
      />,
    );

    const link = screen.getByRole("link", { name: "Past due 3" });
    expect(link.dataset.router).toBe("yes");
    expect(link.getAttribute("href")).toBe("/cases?flag=timed_out");
  });

  it("shows no link while loading", () => {
    render(<MetricCard href="/cases" label="Open cases" loading value={12} />);

    expect(screen.queryByRole("link")).toBeNull();
  });
});
