import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PageHeader } from "@/components/ui/page-header";

const ALL_HIDDEN = ":not(:has(>:not([hidden])))";

describe("PageHeader", () => {
  it("hides its actions box when all the actions in it are hidden, so no gap is left", () => {
    const { rerender } = render(
      <PageHeader
        actions={
          <div hidden>
            <span />
          </div>
        }
        title="Claims guide"
      />,
    );

    const box = document.querySelector<HTMLElement>('[data-slot="page-header-actions"]')!;
    expect(box).toHaveClass(`[&${ALL_HIDDEN}]:hidden`);
    expect(box.matches(ALL_HIDDEN)).toBe(true);

    rerender(
      <PageHeader
        actions={
          <div>
            <button type="button">Edit</button>
          </div>
        }
        title="Claims guide"
      />,
    );
    expect(box.matches(ALL_HIDDEN)).toBe(false);
  });
});
