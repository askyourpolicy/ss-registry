import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  Table,
  TableHeader,
  TableRow,
  TableSortHead,
  type TableSortDirection,
} from "@/components/ui/table";

function renderHead(direction: TableSortDirection | null, onSort = vi.fn(), align?: "right") {
  render(
    <Table>
      <TableHeader>
        <TableRow>
          <TableSortHead align={align} direction={direction} onSort={onSort}>
            Updated
          </TableSortHead>
        </TableRow>
      </TableHeader>
    </Table>,
  );
  return onSort;
}

describe("TableSortHead", () => {
  it.each([
    ["asc", "ascending"],
    ["desc", "descending"],
    [null, "none"],
  ] as const)("says the order %s as aria-sort %s", (direction, aria) => {
    renderHead(direction);

    expect(screen.getByRole("columnheader", { name: "Updated" })).toHaveAttribute(
      "aria-sort",
      aria,
    );
  });

  it("asks to sort on a click", () => {
    const onSort = renderHead(null);

    fireEvent.click(screen.getByRole("button", { name: "Updated" }));

    expect(onSort).toHaveBeenCalledOnce();
  });

  it("asks to sort from the keyboard", async () => {
    const user = userEvent.setup();
    const onSort = renderHead("desc");

    await user.tab();
    expect(screen.getByRole("button", { name: "Updated" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");

    expect(onSort).toHaveBeenCalledTimes(2);
  });

  it("right-aligns a column of numbers", () => {
    renderHead(null, vi.fn(), "right");

    expect(screen.getByRole("columnheader", { name: "Updated" })).toHaveClass("text-right");
  });
});
