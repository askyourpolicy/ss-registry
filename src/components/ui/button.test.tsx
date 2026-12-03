import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Button } from "@/components/ui/button";

const VARIANTS = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const;

describe("Button", () => {
  it("greys a disabled button out with the muted colours, not by fading its own", () => {
    render(
      <>
        {VARIANTS.map((variant) => (
          <Button disabled key={variant} variant={variant}>
            {variant}
          </Button>
        ))}
      </>,
    );

    for (const variant of VARIANTS) {
      const button = screen.getByRole("button", { name: variant });
      expect(button).toBeDisabled();
      expect(button).toHaveClass("disabled:text-muted-foreground/70");
      expect(button).not.toHaveClass("disabled:opacity-50");
    }
    // A filled button loses its fill: grey with a hairline, as a disabled outline button is.
    for (const variant of ["default", "outline", "secondary", "destructive"] as const) {
      expect(screen.getByRole("button", { name: variant })).toHaveClass("disabled:bg-muted");
    }
    expect(screen.getByRole("button", { name: "default" })).toHaveClass("disabled:border-border");
  });
});
