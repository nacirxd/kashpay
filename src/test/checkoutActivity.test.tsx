import { act, render, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import CheckoutActivity from "@/components/checkout/CheckoutActivity";
import { defaultAppearance } from "@/lib/checkoutAppearance";
afterEach(() => { cleanup(); vi.useRealTimers(); });
describe("simulated checkout activity timing", () => {
  it("shows after the chosen delay, hides after duration and repeats after the pause", () => {
    vi.useFakeTimers();
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
    const { container } = render(<CheckoutActivity settings={{ ...defaultAppearance, popupEnabled: true, delay: 3, duration: 2, interval: 4, limit: 2 }} product="Curso" paused={false} />);
    act(() => vi.advanceTimersByTime(2999)); expect(container.querySelector('aside')).toBeNull();
    act(() => vi.advanceTimersByTime(1)); expect(container.querySelector('aside')).not.toBeNull();
    act(() => vi.advanceTimersByTime(2000)); expect(container.querySelector('aside')).toBeNull();
    act(() => vi.advanceTimersByTime(4000)); expect(container.querySelector('aside')).not.toBeNull();
    act(() => vi.advanceTimersByTime(2000)); expect(container.querySelector('aside')).toBeNull();
    act(() => vi.advanceTimersByTime(10000)); expect(container.querySelector('aside')).toBeNull();
  });
  it("does not show during payment", () => {
    vi.useFakeTimers();
    const { container } = render(<CheckoutActivity settings={{ ...defaultAppearance, popupEnabled: true, delay: 1 }} product="Curso" paused />);
    act(() => vi.advanceTimersByTime(30000)); expect(container.querySelector('aside')).toBeNull();
  });
});