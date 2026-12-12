import "@testing-library/jest-dom/vitest";

const nodeFilter = {
  FILTER_ACCEPT: 1,
  FILTER_REJECT: 2,
  FILTER_SKIP: 3,
  SHOW_ALL: 0xffffffff,
  SHOW_ELEMENT: 0x1,
  SHOW_TEXT: 0x4,
};

Object.defineProperty(globalThis, "NodeFilter", { configurable: true, value: nodeFilter });
Object.defineProperty(window, "NodeFilter", { configurable: true, value: nodeFilter });
