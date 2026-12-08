"use client";

import { CaretDownIcon, CaretUpDownIcon, CaretUpIcon } from "@phosphor-icons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("bg-muted/30 [&_tr]:border-b [&_tr]:border-border-subtle", className)}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t border-border-subtle bg-muted/50 font-medium [&>tr]:last:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        // A header row is not a row you can act on, so it gets no hover.
        "border-b border-border-subtle transition-colors hover:bg-muted/30 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted [thead_&]:hover:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-10 px-2 text-left align-middle text-xs font-medium whitespace-nowrap text-muted-foreground [&:has([role=checkbox])]:pr-0",
        className,
      )}
      {...props}
    />
  );
}

type TableSortDirection = "asc" | "desc";

type TableSortHeadProps = Omit<React.ComponentProps<"th">, "children" | "aria-sort"> & {
  /** The column's order now, or null when the table is sorted by another column. */
  direction: TableSortDirection | null;
  /** Called on a click or on Enter or Space; the caller picks the next order. */
  onSort: () => void;
  /** Right for a column of numbers: the caret sits before the label, so the label lines up with
   *  the numbers under it. */
  align?: "left" | "right";
  children: React.ReactNode;
};

const ARIA_SORT = { asc: "ascending", desc: "descending" } as const;

/**
 * A heading that sorts its column: the label is a button, and the heading says its order to a
 * screen reader with `aria-sort`. The caret shows the order, or both ways faintly when the column
 * is not the one the table is sorted by.
 */
function TableSortHead({
  direction,
  onSort,
  align = "left",
  className,
  children,
  ...props
}: TableSortHeadProps) {
  const Caret =
    direction === "asc" ? CaretUpIcon : direction === "desc" ? CaretDownIcon : CaretUpDownIcon;
  return (
    <TableHead
      aria-sort={direction ? ARIA_SORT[direction] : "none"}
      className={cn(align === "right" && "text-right", className)}
      {...props}
    >
      <Button
        className={cn(
          "h-7 gap-1 px-2 text-xs font-medium text-muted-foreground hover:text-foreground data-[sorted=true]:text-foreground",
          align === "right" ? "-mr-2 flex-row-reverse" : "-ml-2",
        )}
        data-sorted={direction !== null}
        onClick={onSort}
        size="sm"
        type="button"
        variant="ghost"
      >
        {children}
        <Caret aria-hidden="true" className={cn(direction === null && "opacity-50")} />
      </Button>
    </TableHead>
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn("p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0", className)}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableSortHead,
  TableRow,
  TableCell,
  TableCaption,
  type TableSortDirection,
};
