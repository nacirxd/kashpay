import { describe, it, expect } from "vitest";
import { normalizeAppearance, appearanceStyle } from "@/lib/checkoutAppearance";

describe("cor livre do checkout", () => {
  it("aceita qualquer cor hexadecimal válida", () => {
    expect(normalizeAppearance({ theme: "custom", color: "#FF8800" })).toMatchObject({ theme: "custom", color: "#ff8800" });
  });
  it("recusa código de cor inválido", () => {
    expect(normalizeAppearance({ theme: "custom", color: "red;}" }).color).toBe("#16a34a");
  });
  it("aplica a cor escolhida como cor principal", () => {
    expect(appearanceStyle(normalizeAppearance({ theme: "custom", color: "#ff0000" }))["--primary"]).toBe("0 100% 50%");
    expect(appearanceStyle(normalizeAppearance({ theme: "ruby" }))).toEqual({});
  });
});
