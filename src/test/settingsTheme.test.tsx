import { act, renderHook, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useTheme } from "@/hooks/use-theme";

describe("Settings appearance preference", () => {
  beforeEach(() => { localStorage.clear(); document.documentElement.classList.remove("dark"); });
  afterEach(cleanup);

  it("applies and remembers the selected dark appearance", () => {
    const { result, unmount } = renderHook(() => useTheme());
    act(() => result.current.setDark(true));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("dark");
    unmount();
    const restored = renderHook(() => useTheme());
    expect(restored.result.current.dark).toBe(true);
  });

  it("applies and remembers the selected light appearance", () => {
    localStorage.setItem("theme", "dark");
    const { result } = renderHook(() => useTheme());
    act(() => result.current.setDark(false));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("light");
  });
});