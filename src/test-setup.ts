import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// The authenticator code input needs these, and jsdom has neither.
globalThis.ResizeObserver ??= class {
  disconnect() {}
  observe() {}
  unobserve() {}
};
document.elementFromPoint ??= () => null;

afterEach(() => cleanup());
