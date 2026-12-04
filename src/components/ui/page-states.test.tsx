import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  BlockLoading,
  DEFAULT_LOADING_DELAY_MS,
  InlineLoading,
  LoadingMessage,
  PageLoading,
} from "@/components/ui/page-states";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

describe("loading primitives", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("delays showing PageLoading skeletons until the reveal threshold elapses", () => {
    vi.useFakeTimers();
    render(<PageLoading label="Loading workflows" rows={3} />);

    const region = screen.getByRole("status", { name: "Loading workflows" });
    expect(region).toHaveAttribute("aria-busy", "true");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveAttribute("data-visible", "false");
    expect(region.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(0);

    act(() => {
      vi.advanceTimersByTime(DEFAULT_LOADING_DELAY_MS - 1);
    });
    expect(region).toHaveAttribute("data-visible", "false");
    expect(region.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(0);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(region).toHaveAttribute("data-visible", "true");
    expect(region).toHaveTextContent("Loading workflows");
    // 2 header skeletons + 3 rows * 3 shaped skeletons per row = 11
    expect(region.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(11);
  });

  it("delays BlockLoading and renders structured rows rather than a single block", () => {
    vi.useFakeTimers();
    render(<BlockLoading label="Loading stages" rows={4} />);

    const region = screen.getByRole("status", { name: "Loading stages" });
    expect(region).toHaveAttribute("aria-busy", "true");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(0);

    act(() => {
      vi.advanceTimersByTime(DEFAULT_LOADING_DELAY_MS);
    });
    expect(region).toHaveAttribute("data-visible", "true");
    expect(region).toHaveTextContent("Loading stages");
    expect(region.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(4);
  });

  it("delays LoadingMessage and announces a centred quiet spinner with text", () => {
    vi.useFakeTimers();
    render(<LoadingMessage label="Loading workflow…" />);

    const region = screen.getByRole("status", { name: "Loading workflow…" });
    expect(region).toHaveAttribute("aria-busy", "true");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region.querySelector('[data-slot="spinner"]')).toBeNull();

    act(() => {
      vi.advanceTimersByTime(DEFAULT_LOADING_DELAY_MS);
    });
    expect(region).toHaveAttribute("data-visible", "true");
    expect(region.querySelector('[data-slot="spinner"]')).toHaveAttribute("aria-hidden", "true");
    expect(region).toHaveTextContent("Loading workflow…");
  });

  it("renders InlineLoading immediately with aria-busy, polite live region, and kept label", () => {
    render(<InlineLoading label="Saving…" />);

    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent("Saving…");
    expect(status.querySelector('[data-slot="spinner"]')).toHaveAttribute("aria-hidden", "true");
  });

  it("respects prefers-reduced-motion on Skeleton and Spinner", () => {
    const { container } = render(
      <div>
        <Skeleton className="h-4 w-24" />
        <Spinner />
      </div>,
    );

    const skeleton = container.querySelector('[data-slot="skeleton"]');
    const spinner = container.querySelector('[data-slot="spinner"]');
    expect(skeleton?.className).toContain("motion-reduce:animate-none");
    expect(spinner?.getAttribute("class")).toContain("motion-reduce:animate-none");
  });
});
