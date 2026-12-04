import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

function createDeferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((resolvePromise) => {
    resolve = resolvePromise;
  });

  return { promise, resolve };
}

describe("ConfirmDialog", () => {
  it("shows pending feedback and closes after async confirmation succeeds", async () => {
    const user = userEvent.setup();
    const deferred = createDeferred();
    const onConfirm = vi.fn(() => deferred.promise);

    render(
      <ConfirmDialog
        confirmLabel="Archive"
        description="This can be restored later."
        onConfirm={onConfirm}
        pendingLabel="Archiving…"
        title="Archive item?"
        trigger={<Button>Open confirmation</Button>}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Open confirmation" }));
    await user.click(screen.getByRole("button", { name: "Archive" }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Archiving…" })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();

    deferred.resolve();

    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
  });

  it("keeps failures open, shows the error, and allows retry", async () => {
    const user = userEvent.setup();
    const onConfirm = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error("The service is unavailable."))
      .mockResolvedValueOnce();

    render(
      <ConfirmDialog
        confirmLabel="Delete"
        onConfirm={onConfirm}
        title="Delete item?"
        trigger={<Button>Open confirmation</Button>}
        variant="destructive"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Open confirmation" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("The service is unavailable.");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(onConfirm).toHaveBeenCalledTimes(2);
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
  });

  it("keeps the confirm action disabled while confirmDisabled is set", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const { rerender } = render(
      <ConfirmDialog
        confirmDisabled
        confirmLabel="Retire"
        onConfirm={onConfirm}
        open
        title="Retire?"
      />,
    );

    const confirm = screen.getByRole("button", { name: "Retire" });
    expect(confirm).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeEnabled();

    await user.click(confirm);
    expect(onConfirm).not.toHaveBeenCalled();

    rerender(<ConfirmDialog confirmLabel="Retire" onConfirm={onConfirm} open title="Retire?" />);
    await user.click(screen.getByRole("button", { name: "Retire" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("clears failures when a controlled dialog is closed externally", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn<() => Promise<void>>().mockRejectedValue(new Error("Try again."));
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <ConfirmDialog
        confirmLabel="Save"
        onConfirm={onConfirm}
        onOpenChange={onOpenChange}
        open
        title="Save changes?"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Try again.");

    rerender(
      <ConfirmDialog
        confirmLabel="Save"
        onConfirm={onConfirm}
        onOpenChange={onOpenChange}
        open={false}
        title="Save changes?"
      />,
    );
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });

    rerender(
      <ConfirmDialog
        confirmLabel="Save"
        onConfirm={onConfirm}
        onOpenChange={onOpenChange}
        open
        title="Save changes?"
      />,
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("supports an optional secondary action with pending state and disabled handling", async () => {
    const user = userEvent.setup();
    const deferred = createDeferred();
    const onConfirm = vi.fn();
    const onSecondary = vi.fn(() => deferred.promise);

    const { rerender } = render(
      <ConfirmDialog
        confirmLabel="Try first"
        defaultOpen
        onConfirm={onConfirm}
        secondaryAction={{
          disabled: true,
          label: "Publish anyway",
          onClick: onSecondary,
          pendingLabel: "Publishing…",
        }}
        title="Publish draft?"
      />,
    );

    expect(screen.getByRole("button", { name: "Publish anyway" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Publish anyway" }));
    expect(onSecondary).not.toHaveBeenCalled();

    rerender(
      <ConfirmDialog
        confirmLabel="Try first"
        defaultOpen
        onConfirm={onConfirm}
        secondaryAction={{
          label: "Publish anyway",
          onClick: onSecondary,
          pendingLabel: "Publishing…",
        }}
        title="Publish draft?"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Publish anyway" }));

    expect(onSecondary).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Publishing…" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByRole("button", { name: "Try first" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();

    deferred.resolve();

    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
  });
});
