import '@testing-library/jest-dom';

// jsdom doesn't ship ResizeObserver, but Radix UI primitives (Switch, Select,
// Tooltip etc.) construct one on mount via @radix-ui/react-use-size. Without
// this polyfill any test that renders a Radix control fails with
// "ResizeObserver is not defined". The no-op shape is enough — tests don't
// assert on resize behaviour, they just need the constructor to exist.
if (typeof globalThis.ResizeObserver === 'undefined') {
  class NoopResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = NoopResizeObserver as unknown as typeof ResizeObserver;
}
