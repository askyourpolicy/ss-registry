"use client";

import * as React from "react";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { tabsListVariants } from "@/components/ui/tabs";
import { Toggle, toggleVariants } from "@/components/ui/toggle";

const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number;
    orientation?: "horizontal" | "vertical";
  }
>({
  size: "default",
  variant: "default",
  spacing: 0,
  orientation: "horizontal",
});

// Inside the track: 3px of grey around each item, as in a TabsList (h-8 at the default size,
// h-7 in a toolbar).
const toggleGroupItemVariants = cva("min-w-0 shrink-0 focus:z-10 focus-visible:z-10", {
  variants: {
    size: {
      default: "h-6.5 px-2",
      sm: "h-5.5 rounded-[min(var(--radius-md),8px)] px-2",
      lg: "h-7.5 px-2.5",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

// The group is the track of a TabsList, and its pressed item the chosen tab.
function ToggleGroup({
  className,
  variant,
  size,
  spacing = 0,
  orientation = "horizontal",
  children,
  ...props
}: ToggleGroupPrimitive.Props &
  VariantProps<typeof toggleVariants> & {
    spacing?: number;
    orientation?: "horizontal" | "vertical";
  }) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      style={{ "--gap": spacing } as React.CSSProperties}
      className={cn(
        tabsListVariants(),
        "group/toggle-group flex w-fit flex-row gap-[--spacing(var(--gap))] group-data-horizontal/tabs:h-auto data-vertical:flex-col data-vertical:items-stretch",
        className,
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size, spacing, orientation }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  );
}

function ToggleGroupItem({
  className,
  children,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext);
  const itemVariant = context.variant || variant;
  const itemSize = context.size || size;

  return (
    <Toggle
      data-slot="toggle-group-item"
      data-variant={itemVariant}
      data-size={itemSize}
      data-spacing={context.spacing}
      variant={itemVariant}
      size={itemSize}
      className={(state) =>
        cn(
          toggleGroupItemVariants({ size: itemSize }),
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      {children}
    </Toggle>
  );
}

export { ToggleGroup, ToggleGroupItem };
