import { WarningCircleIcon } from "@phosphor-icons/react";
import { type ComponentProps, type ReactNode, useEffect, useState } from "react";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

/** Default reveal delay (ms) so fast loads do not flash a skeleton or spinner. */
const DEFAULT_LOADING_DELAY_MS = 150;

const ROW_PRIMARY_WIDTHS = ["w-2/5", "w-1/2", "w-1/3", "w-3/5", "w-2/5"] as const;
const ROW_SECONDARY_WIDTHS = ["w-3/5", "w-2/5", "w-1/2", "w-1/3", "w-1/2"] as const;

/**
 * Delays showing a loading indicator by `delayMs` (default 150 ms) so fast loads do not flash.
 * Pass `0` to show immediately.
 */
function useDelayedVisible(delayMs = DEFAULT_LOADING_DELAY_MS): boolean {
  const [visible, setVisible] = useState(delayMs <= 0);

  useEffect(() => {
    if (delayMs <= 0) {
      setVisible(true);
      return;
    }
    setVisible(false);
    const timer = window.setTimeout(() => {
      setVisible(true);
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [delayMs]);

  return visible;
}

type PageLoadingProps = ComponentProps<"div"> & {
  /** Reveal delay in milliseconds before rendering the skeleton (default 150 ms). */
  delayMs?: number;
  label?: string;
  /** Number of placeholder rows below the page header (default 4). */
  rows?: number;
};

/**
 * Page loading primitive — use for full-page loading when a page-specific skeleton is not needed,
 * or as a route Suspense fallback. Renders a page header skeleton and shaped content rows (never
 * one full-area block) after a short delay so fast loads do not flash.
 */
function PageLoading({
  className,
  delayMs = DEFAULT_LOADING_DELAY_MS,
  label = "Loading page",
  rows = 4,
  ...props
}: PageLoadingProps) {
  const visible = useDelayedVisible(delayMs);

  return (
    <div
      aria-busy="true"
      aria-label={label}
      aria-live="polite"
      className={cn("flex min-h-80 flex-col gap-6", className)}
      data-slot="page-loading"
      data-visible={visible ? "true" : "false"}
      role="status"
      {...props}
    >
      {visible ? (
        <>
          <span className="sr-only">{label}</span>
          <div aria-hidden="true" className="flex flex-col gap-2">
            <Skeleton className="h-7 w-56 max-w-full" />
            <Skeleton className="h-4 w-full max-w-md" />
          </div>
          <div
            aria-hidden="true"
            className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-card px-4 py-1"
          >
            {Array.from({ length: rows }, (_, index) => (
              <div className="flex items-center justify-between gap-4 py-3.5" key={index}>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Skeleton
                    className={cn(
                      "h-4 max-w-full",
                      ROW_PRIMARY_WIDTHS[index % ROW_PRIMARY_WIDTHS.length],
                    )}
                  />
                  <Skeleton
                    className={cn(
                      "h-3 max-w-full",
                      ROW_SECONDARY_WIDTHS[index % ROW_SECONDARY_WIDTHS.length],
                    )}
                  />
                </div>
                <Skeleton className="h-5 w-16 shrink-0 rounded-full" />
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

type BlockLoadingProps = ComponentProps<"div"> & {
  /** Reveal delay in milliseconds before rendering the skeleton (default 150 ms). */
  delayMs?: number;
  label?: string;
  /** Number of shaped placeholder rows to render (default 4). */
  rows?: number;
};

/**
 * Panel or section loading primitive — use when the layout of a section is known (rows, fields,
 * or items) and you do not need a bespoke skeleton. Renders shaped placeholder rows (never one
 * full-area block) after a short delay so fast loads do not flash.
 */
function BlockLoading({
  className,
  delayMs = DEFAULT_LOADING_DELAY_MS,
  label = "Loading",
  rows = 4,
  ...props
}: BlockLoadingProps) {
  const visible = useDelayedVisible(delayMs);
  const minHeight = rows <= 2 ? "min-h-24" : rows === 3 ? "min-h-32" : "min-h-36";

  return (
    <div
      aria-busy="true"
      aria-label={label}
      aria-live="polite"
      className={cn(minHeight, "w-full", className)}
      data-slot="block-loading"
      data-visible={visible ? "true" : "false"}
      role="status"
      {...props}
    >
      {visible ? (
        <>
          <span className="sr-only">{label}</span>
          <div aria-hidden="true" className="divide-y divide-border-subtle">
            {Array.from({ length: rows }, (_, index) => (
              <div
                className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1"
                key={index}
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <Skeleton
                    className={cn(
                      "h-4 max-w-full",
                      ROW_PRIMARY_WIDTHS[index % ROW_PRIMARY_WIDTHS.length],
                    )}
                  />
                  <Skeleton
                    className={cn(
                      "h-3 max-w-full",
                      ROW_SECONDARY_WIDTHS[index % ROW_SECONDARY_WIDTHS.length],
                    )}
                  />
                </div>
                <Skeleton className="h-5 w-14 shrink-0 rounded-full" />
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

type LoadingMessageProps = ComponentProps<"div"> & {
  /** Reveal delay in milliseconds before showing the spinner and label (default 150 ms). */
  delayMs?: number;
  /** Short sentence describing what is loading (e.g. "Loading workflow…"). */
  label?: string;
};

/**
 * Centred status primitive — use when the final layout is unknown or the wait is long (for
 * example loading a graph, running a check, or fetching a dynamic preview). Shows a quiet spinner
 * with one short line of text after a short delay; never fills the area with a grey block.
 */
function LoadingMessage({
  className,
  delayMs = DEFAULT_LOADING_DELAY_MS,
  label = "Loading…",
  ...props
}: LoadingMessageProps) {
  const visible = useDelayedVisible(delayMs);

  return (
    <div
      aria-busy="true"
      aria-label={label}
      aria-live="polite"
      className={cn(
        "flex min-h-32 w-full items-center justify-center gap-2 text-sm text-muted-foreground",
        className,
      )}
      data-slot="loading-message"
      data-visible={visible ? "true" : "false"}
      role="status"
      {...props}
    >
      {visible ? (
        <>
          <Spinner aria-hidden="true" className="size-4 shrink-0" />
          <span>{label}</span>
        </>
      ) : null}
    </div>
  );
}

type InlineLoadingProps = ComponentProps<"span"> & {
  /** Short action or field status label kept visible beside the spinner (e.g. "Saving…"). */
  label: string;
};

/**
 * Inline wait primitive — use for small in-place waits inside a button, table row, or field
 * check. Keeps the label visible beside a compact spinner immediately so the layout does not jump.
 */
function InlineLoading({ className, label, ...props }: InlineLoadingProps) {
  return (
    <span
      aria-busy="true"
      aria-live="polite"
      className={cn("inline-flex items-center gap-1.5", className)}
      data-slot="inline-loading"
      role="status"
      {...props}
    >
      <Spinner aria-hidden="true" className="size-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

type PageErrorProps = Omit<ComponentProps<typeof Alert>, "children" | "title" | "variant"> & {
  action?: ReactNode;
  error?: unknown;
  message?: ReactNode;
  title?: ReactNode;
};

function PageError({
  action,
  className,
  error,
  message,
  title = "Something went wrong",
  ...props
}: PageErrorProps) {
  return (
    <Alert {...props} className={className} data-slot="page-error" variant="destructive">
      <WarningCircleIcon aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message ?? getErrorMessage(error)}</AlertDescription>
      {action != null ? <AlertAction>{action}</AlertAction> : null}
    </Alert>
  );
}

type PageEmptyProps = Omit<ComponentProps<typeof Empty>, "children" | "title"> & {
  actions?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  title: ReactNode;
};

/**
 * A page or a tab with nothing to show, in a dashed box. A title on its own is the message, so
 * it reads as every empty message does: regular and muted, as SectionEmpty's. With a description
 * or an action under it, the title is their heading.
 */
function PageEmpty({ actions, className, description, icon, title, ...props }: PageEmptyProps) {
  const alone = description == null && actions == null;
  return (
    <Empty
      className={cn("min-h-64 border border-border-subtle", className)}
      data-slot="page-empty"
      {...props}
    >
      <EmptyHeader>
        {icon != null ? <EmptyMedia variant="icon">{icon}</EmptyMedia> : null}
        {alone ? <EmptyDescription>{title}</EmptyDescription> : <EmptyTitle>{title}</EmptyTitle>}
        {description != null ? <EmptyDescription>{description}</EmptyDescription> : null}
      </EmptyHeader>
      {actions != null ? <EmptyContent>{actions}</EmptyContent> : null}
    </Empty>
  );
}

function getErrorMessage(error: unknown, fallback = "An unexpected error occurred.") {
  if (error instanceof Error && error.message.trim()) return error.message;
  if (typeof error === "string" && error.trim()) return error;
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string" &&
    error.message.trim()
  ) {
    return error.message;
  }
  return fallback;
}

export {
  BlockLoading,
  DEFAULT_LOADING_DELAY_MS,
  InlineLoading,
  LoadingMessage,
  PageEmpty,
  PageError,
  PageLoading,
  getErrorMessage,
  useDelayedVisible,
  type BlockLoadingProps,
  type InlineLoadingProps,
  type LoadingMessageProps,
  type PageEmptyProps,
  type PageErrorProps,
  type PageLoadingProps,
};
