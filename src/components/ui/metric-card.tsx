import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { useId, type ComponentProps, type ReactNode } from "react";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type MetricCardTone = "default" | "positive" | "warning" | "destructive" | "info";

type MetricCardProps = Omit<ComponentProps<typeof Card>, "children"> & {
  delta?: ReactNode;
  description?: ReactNode;
  /** Makes the whole card a plain link. Pass `render` instead to use a router's link. */
  href?: string;
  icon?: ReactNode;
  label: ReactNode;
  loading?: boolean;
  /** Makes the whole card a link rendered by this element, for example `<Link to="/cases" />`. */
  render?: useRender.RenderProp;
  tone?: MetricCardTone;
  value: ReactNode;
  /**
   * "foot" puts the number at the foot of the card, so a row whose labels wrap to different
   * lengths shares one baseline. Leave it at "top" where only some cards of a row have a
   * description, or their numbers part.
   */
  valuePosition?: "top" | "foot";
};

/** A metric's number: the display face, for a number shown outside a MetricCard too. */
const metricValueClass = "font-heading text-2xl leading-none font-medium tabular-nums";

/** The number's link on a linked card: it stretches over the whole card, so all of it is the link. */
const stretchedLink = "outline-none after:absolute after:inset-0 after:rounded-xl";

/**
 * A linked card responds as a linked catalog card does: it lifts and its ring takes the brand
 * colour. The card draws its link's focus ring, which its own overflow would clip on the link.
 */
const linkedCard =
  "relative transition-all hover:-translate-y-0.5 hover:ring-primary/40 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50";

const toneClasses: Record<
  MetricCardTone,
  {
    /** The status dot before the label; the number itself stays in the text colour. */
    dot: string | null;
    delta: string;
    icon: string;
  }
> = {
  default: {
    dot: null,
    delta: "bg-muted text-muted-foreground",
    icon: "bg-muted text-muted-foreground",
  },
  positive: {
    dot: "bg-status-success",
    delta: "bg-status-success-muted text-status-success-muted-foreground",
    icon: "bg-status-success-muted text-status-success-muted-foreground",
  },
  warning: {
    dot: "bg-status-warning",
    delta: "bg-status-warning-muted text-status-warning-muted-foreground",
    icon: "bg-status-warning-muted text-status-warning-muted-foreground",
  },
  destructive: {
    dot: "bg-status-error",
    delta: "bg-destructive/10 text-destructive",
    icon: "bg-destructive/10 text-destructive",
  },
  info: {
    dot: "bg-status-info",
    delta: "bg-status-info-muted text-status-info-muted-foreground",
    icon: "bg-status-info-muted text-status-info-muted-foreground",
  },
};

function MetricCard({
  className,
  delta,
  description,
  href,
  icon,
  label,
  loading = false,
  render,
  tone = "default",
  value,
  valuePosition = "top",
  ...props
}: MetricCardProps) {
  const styles = toneClasses[tone];
  const foot = valuePosition === "foot";
  const linked = Boolean(href || render);
  const labelId = useId();
  const linkId = useId();
  // The link holds only the number, so it can stretch over the card without taking the label's
  // and description's text into its name; it is named by the label and the number instead.
  const valueLink = useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        "aria-labelledby": `${labelId} ${linkId}`,
        className: stretchedLink,
        href,
        id: linkId,
      },
      { children: value },
    ),
    render,
  });

  return (
    <Card
      aria-busy={loading || undefined}
      className={cn(linked && linkedCard, className)}
      data-component="metric-card"
      data-tone={tone}
      {...props}
    >
      <CardHeader className={cn("gap-2", foot && "flex flex-1 flex-col items-stretch")}>
        <div className="flex min-w-0 items-start justify-between gap-3">
          <CardDescription className="min-w-0 text-balance" id={labelId}>
            {/* A status is a dot and its words: a tone marks the label, never colours the number. */}
            {styles.dot ? (
              <span
                aria-hidden="true"
                className={cn(
                  "mr-1.5 -mt-px inline-block size-2 rounded-full align-middle",
                  styles.dot,
                )}
              />
            ) : null}
            {label}
          </CardDescription>
          {icon != null ? (
            <span
              aria-hidden="true"
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4",
                styles.icon,
              )}
            >
              {icon}
            </span>
          ) : null}
        </div>
        {/* The header is a grid, so a row that only appears once the data lands takes the whole page
            below it down with it. Both slots stay mounted while loading and their skeletons are
            measured in line heights, which is the one unit that tracks whatever type the slot holds. */}
        <CardTitle className={cn(metricValueClass, foot && "mt-auto")}>
          {loading ? (
            <Skeleton aria-hidden="true" className="h-[1lh] w-28 max-w-full" />
          ) : linked ? (
            valueLink
          ) : (
            value
          )}
        </CardTitle>
        {delta != null || description != null ? (
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs leading-snug">
            {delta != null ? (
              <span className={cn("rounded-full px-2 py-0.5 font-medium", styles.delta)}>
                {delta}
              </span>
            ) : null}
            {description != null ? (
              <span className="min-w-0 text-muted-foreground">
                {loading ? (
                  <Skeleton aria-hidden="true" className="h-[1lh] w-24 max-w-full" />
                ) : (
                  description
                )}
              </span>
            ) : null}
          </div>
        ) : null}
      </CardHeader>
    </Card>
  );
}

export { MetricCard, metricValueClass, type MetricCardProps, type MetricCardTone };
