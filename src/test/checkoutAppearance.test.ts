import { describe, expect, it } from "vitest";
import { checkoutNames, checkoutProvinces, provinceFor, normalizeAppearance, defaultAppearance, namesFor, activityMessage } from "@/lib/checkoutAppearance";
describe("checkout presentation settings", () => {
  it("cycles through Mozambican provinces without using the country as the location", () => {
    const locations = Array.from({ length: 10 }, (_, i) => provinceFor("mz", i));
    expect(locations).toEqual(["Cabo Delgado", "Gaza", "Inhambane", "Manica", "Maputo", "Nampula", "Niassa", "Sofala", "Tete", "Zambézia"]);
    expect(provinceFor("mz", 10)).toBe("Cabo Delgado");
  });
  it("uses only South African provinces when that country is selected", () => {
    expect(Array.from({ length: 9 }, (_, i) => provinceFor("za", i))).toEqual(["Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo", "Mpumalanga", "North West", "Northern Cape", "Western Cape"]);
    expect(provinceFor("za", 9)).toBe(checkoutProvinces.za[0]);
  });
  it("includes over 50 distinct Mozambican female names", () => expect(new Set(checkoutNames.mz.female).size).toBeGreaterThan(50));
  it("includes over 50 distinct Mozambican male names", () => expect(new Set(checkoutNames.mz.male).size).toBeGreaterThan(50));
  it("selects South African names independently", () => expect(namesFor({ ...defaultAppearance, country: "za", gender: "female" })).toEqual(checkoutNames.za.female));
  it("supports a custom action instead of purchased", () => expect(activityMessage("{nome} acessou {produto}", "Ana", "Curso")).toBe("Ana acessou Curso"));
  it("keeps configurable timing in seconds", () => expect(normalizeAppearance({ delay: 12, interval: 25, duration: 7 })).toMatchObject({ delay: 12, interval: 25, duration: 7 }));
  it("preserves existing checkout appearance by default", () => expect(normalizeAppearance(null)).toEqual(defaultAppearance));
  it("bounds malformed timing and message settings", () => expect(normalizeAppearance({ delay: -9, duration: 100, limit: Infinity, message: "a".repeat(500) })).toMatchObject({ delay: 1, duration: 30, limit: 5, message: "a".repeat(160) }));
  it("rejects external or unsafe banners", () => expect(normalizeAppearance({ banner: "javascript:alert(1)" }).banner).toBe(""));
  it("round-trips an uploaded banner and selected theme", () => {
    const banner = "9b4bc65c-b8da-4b8e-880d-3a2003693d1d/checkout-example.webp";
    expect(normalizeAppearance({ banner, theme: "ruby", popupEnabled: true })).toMatchObject({ banner, theme: "ruby", popupEnabled: true });
  });
});