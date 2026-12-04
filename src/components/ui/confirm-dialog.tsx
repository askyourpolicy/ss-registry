"use client";

import * as React from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type ConfirmDialogVariant = "default" | "destructive";

type ConfirmDialogSecondaryAction = {
  disabled?: boolean;
  label: React.ReactNode;
  onClick: () => Promise<void> | void;
  pendingLabel?: React.ReactNode;
  variant?: React.ComponentProps<typeof Button>["variant"];
};

type ConfirmDialogProps = {
  cancelLabel?: React.ReactNode;
  children?: React.ReactNode;
  confirmDisabled?: boolean;
  confirmLabel?: React.ReactNode;
  contentProps?: Omit<React.ComponentProps<typeof AlertDialogContent>, "children">;
  defaultOpen?: boolean;
  description?: React.ReactNode;
  errorMessage?: (error: unknown) => React.ReactNode;
  media?: React.ReactNode;
  onConfirm: () => Promise<void> | void;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  pendingLabel?: React.ReactNode;
  secondaryAction?: ConfirmDialogSecondaryAction;
  title: React.ReactNode;
  trigger?: React.ReactElement;
  variant?: ConfirmDialogVariant;
};

function getDefaultErrorMessage(error: unknown) {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (typeof error === "string" && error.trim()) {
    return error;
  }

  return "The action could not be completed. Try again.";
}

function ConfirmDialog({
  cancelLabel = "Cancel",
  children,
  confirmDisabled = false,
  confirmLabel = "Confirm",
  contentProps,
  defaultOpen = false,
  description,
  errorMessage = getDefaultErrorMessage,
  media,
  onConfirm,
  onOpenChange,
  open,
  pendingLabel = "Confirming…",
  secondaryAction,
  title,
  trigger,
  variant = "default",
}: ConfirmDialogProps) {
  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const [pendingAction, setPendingAction] = React.useState<"confirm" | "secondary" | null>(null);
  const [error, setError] = React.useState<React.ReactNode | null>(null);
  const pendingRef = React.useRef(false);
  const resolvedOpen = open ?? internalOpen;
  const pending = pendingAction !== null;
  const confirmPending = pendingAction === "confirm";
  const secondaryPending = pendingAction === "secondary";

  React.useEffect(() => {
    if (!resolvedOpen) {
      setError(null);
    }
  }, [resolvedOpen]);

  function updateOpen(nextOpen: boolean) {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }

    if (!nextOpen) {
      setError(null);
    }

    onOpenChange?.(nextOpen);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (pendingRef.current && !nextOpen) {
      return;
    }

    if (nextOpen) {
      setError(null);
    }

    updateOpen(nextOpen);
  }

  async function runAction(action: "confirm" | "secondary", handler: () => Promise<void> | void) {
    if (pendingRef.current) {
      return;
    }

    pendingRef.current = true;
    setError(null);
    setPendingAction(action);

    try {
      await handler();
      updateOpen(false);
    } catch (actionError) {
      setError(errorMessage(actionError));
    } finally {
      pendingRef.current = false;
      setPendingAction(null);
    }
  }

  function handleConfirm() {
    void runAction("confirm", onConfirm);
  }

  function handleSecondary() {
    if (!secondaryAction) {
      return;
    }

    void runAction("secondary", secondaryAction.onClick);
  }

  return (
    <AlertDialog open={resolvedOpen} onOpenChange={handleOpenChange}>
      {trigger ? <AlertDialogTrigger render={trigger} /> : null}
      <AlertDialogContent {...contentProps}>
        <AlertDialogHeader>
          {media != null ? <AlertDialogMedia>{media}</AlertDialogMedia> : null}
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description != null ? (
            <AlertDialogDescription>{description}</AlertDialogDescription>
          ) : null}
        </AlertDialogHeader>

        {children != null || error != null ? (
          <div
            data-slot="confirm-dialog-content"
            // Bleeds into the content's padding so a full-width field's focus ring is not clipped.
            className="row-start-2 -mx-4 -my-1 flex min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-1"
          >
            {children}
            {error != null ? (
              <div
                aria-live="assertive"
                data-slot="confirm-dialog-error"
                role="alert"
                className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm leading-snug text-destructive"
              >
                {error}
              </div>
            ) : null}
          </div>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>{cancelLabel}</AlertDialogCancel>
          {secondaryAction ? (
            <AlertDialogAction
              aria-busy={secondaryPending || undefined}
              disabled={pending || secondaryAction.disabled}
              onClick={handleSecondary}
              type="button"
              variant={secondaryAction.variant ?? "secondary"}
            >
              {secondaryPending ? (
                <>
                  <Spinner aria-hidden="true" />
                  {secondaryAction.pendingLabel ?? pendingLabel}
                </>
              ) : (
                secondaryAction.label
              )}
            </AlertDialogAction>
          ) : null}
          <AlertDialogAction
            aria-busy={confirmPending || undefined}
            disabled={pending || confirmDisabled}
            onClick={handleConfirm}
            type="button"
            variant={variant}
          >
            {confirmPending ? (
              <>
                <Spinner aria-hidden="true" />
                {pendingLabel}
              </>
            ) : (
              confirmLabel
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export {
  ConfirmDialog,
  getDefaultErrorMessage,
  type ConfirmDialogProps,
  type ConfirmDialogSecondaryAction,
  type ConfirmDialogVariant,
};
