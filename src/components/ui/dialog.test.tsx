import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

function renderDialog(placement?: "center" | "top") {
  render(
    <Dialog open>
      <DialogContent placement={placement}>
        <DialogTitle>Publish</DialogTitle>
      </DialogContent>
    </Dialog>,
  );
  return screen.getByRole("dialog");
}

describe("DialogContent placement", () => {
  it("centres the dialog by default", () => {
    const dialog = renderDialog();

    expect(dialog).toHaveAttribute("data-placement", "center");
    expect(dialog).toHaveClass("top-1/2", "-translate-y-1/2", "max-h-[calc(100svh-2rem)]");
  });

  it("pins the top edge with placement top, so the dialog grows downward", () => {
    const dialog = renderDialog("top");

    expect(dialog).toHaveAttribute("data-placement", "top");
    expect(dialog).toHaveClass("top-[10svh]", "max-h-[calc(90svh-1rem)]");
    expect(dialog).not.toHaveClass("top-1/2");
    expect(dialog).not.toHaveClass("-translate-y-1/2");
  });
});
