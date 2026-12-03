import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

function Views({ onValueChange = vi.fn() }: { onValueChange?: (value: unknown[]) => void }) {
  return (
    <ToggleGroup
      aria-label="Edit mode"
      defaultValue={["formatted"]}
      onValueChange={onValueChange}
      size="sm"
      spacing={0}
      variant="segmented"
    >
      <ToggleGroupItem value="formatted">Formatted</ToggleGroupItem>
      <ToggleGroupItem value="plain">Plain text</ToggleGroupItem>
    </ToggleGroup>
  );
}

describe("ToggleGroup segmented", () => {
  it("draws the tabs track on the group and the pill on the pressed item", () => {
    render(<Views />);

    const group = screen.getByRole("group", { name: "Edit mode" });
    expect(group).toHaveAttribute("data-variant", "segmented");
    expect(group).toHaveClass("bg-muted", "p-[3px]", "gap-0");

    const formatted = screen.getByRole("button", { name: "Formatted" });
    expect(formatted).toHaveAttribute("data-variant", "segmented");
    expect(formatted).toHaveClass("aria-pressed:bg-background", "aria-pressed:shadow-sm");
    expect(formatted).not.toHaveClass("aria-pressed:bg-muted", "border-input");
    // Pills in a track, not the joined buttons of spacing 0.
    expect(formatted.className).not.toContain("rounded-none");
  });

  it("keeps the pressed state, roles and keyboard of a toggle group", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Views onValueChange={onValueChange} />);

    const formatted = screen.getByRole("button", { name: "Formatted" });
    const plain = screen.getByRole("button", { name: "Plain text" });
    expect(formatted).toHaveAttribute("aria-pressed", "true");
    expect(plain).toHaveAttribute("aria-pressed", "false");

    formatted.focus();
    await user.keyboard("{ArrowRight}");
    expect(plain).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(plain).toHaveAttribute("aria-pressed", "true");
    expect(formatted).toHaveAttribute("aria-pressed", "false");
    expect(onValueChange).toHaveBeenLastCalledWith(["plain"], expect.anything());
  });

  it("leaves the outline variant joined when spacing is 0", () => {
    render(
      <ToggleGroup aria-label="Zoom" spacing={0} variant="outline">
        <ToggleGroupItem value="100">100%</ToggleGroupItem>
      </ToggleGroup>,
    );

    expect(screen.getByRole("group", { name: "Zoom" })).not.toHaveClass("bg-muted");
    expect(screen.getByRole("button", { name: "100%" }).className).toContain("rounded-none");
  });
});
