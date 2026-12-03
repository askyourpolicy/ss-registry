import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Toggle, toggleVariants } from "@/components/ui/toggle";

function Views({ onValueChange = vi.fn() }: { onValueChange?: (value: unknown[]) => void }) {
  return (
    <ToggleGroup
      aria-label="Edit mode"
      defaultValue={["formatted"]}
      onValueChange={onValueChange}
      size="sm"
    >
      <ToggleGroupItem value="formatted">Formatted</ToggleGroupItem>
      <ToggleGroupItem value="plain">Plain text</ToggleGroupItem>
    </ToggleGroup>
  );
}

describe("ToggleGroup", () => {
  it("draws the tabs track on the group and the chosen tab on the pressed item", () => {
    render(<Views />);

    const group = screen.getByRole("group", { name: "Edit mode" });
    expect(group).toHaveClass("bg-muted", "p-[3px]", "rounded-lg");
    // Inside a horizontal Tabs panel the track keeps its own size, not the tab bar's h-8.
    expect(group).toHaveClass("group-data-horizontal/tabs:h-auto");
    expect(group).not.toHaveClass("group-data-horizontal/tabs:h-8");

    const formatted = screen.getByRole("button", { name: "Formatted" });
    expect(formatted).toHaveClass("bg-background", "text-foreground", "shadow-sm", "h-5.5");
    const plain = screen.getByRole("button", { name: "Plain text" });
    expect(plain).toHaveClass("text-foreground/60");
    expect(plain).not.toHaveClass("bg-background", "shadow-sm");
    for (const item of [formatted, plain]) {
      expect(item.className).not.toContain("primary");
      expect(item).not.toHaveClass("border-input");
      expect(item).not.toHaveClass("rounded-none");
    }
  });

  it("moves the pill when another item is pressed, and keeps roles and keyboard", async () => {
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
    expect(plain).toHaveClass("bg-background", "shadow-sm");
    expect(formatted).not.toHaveClass("bg-background");
    expect(onValueChange).toHaveBeenLastCalledWith(["plain"], expect.anything());
  });

  it("has no outline variant", () => {
    render(
      // @ts-expect-error The outline variant is gone: every view switch looks like the tabs.
      <ToggleGroup aria-label="Zoom" variant="outline">
        {/* @ts-expect-error The same for an item. */}
        <ToggleGroupItem value="100" variant="outline">
          100%
        </ToggleGroupItem>
      </ToggleGroup>,
    );

    // @ts-expect-error The same for a Toggle.
    expect(toggleVariants({ variant: "outline" })).not.toContain("border-input");
    expect(screen.getByRole("button", { name: "100%" }).className).not.toContain("border-input");
  });
});

describe("Toggle", () => {
  it("shows the chosen tab when pressed, not a blue outline", async () => {
    const user = userEvent.setup();
    render(<Toggle aria-label="Raw JSON">Raw</Toggle>);

    const toggle = screen.getByRole("button", { name: "Raw JSON" });
    expect(toggle).not.toHaveClass("bg-background");
    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(toggle).toHaveClass("bg-background", "text-foreground", "shadow-sm");
    expect(toggle.className).not.toContain("primary");
  });
});
