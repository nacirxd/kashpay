import { describe, expect, it } from "vitest";
import { financeProgress } from "@/lib/financeProgress";

describe("Finanças real-revenue card levels", () => {
  it("uses Emerald Starter from 1 MT until the 100,000 MT threshold", () => {
    expect(financeProgress(1).edition).toBe("Emerald");
    expect(financeProgress(99_999).name).toBe("Starter");
    expect(financeProgress(99_999.99).edition).toBe("Emerald");
  });
  it("unlocks Platinum Silver at 100,000 MT and retains it below 500,000 MT", () => {
    expect(financeProgress(100_000).edition).toBe("Platinum");
    expect(financeProgress(499_999).name).toBe("Silver");
    expect(financeProgress(499_999.99).edition).toBe("Platinum");
  });
  it("unlocks Midnight Elite at 500,000 MT up to the million goal", () => {
    expect(financeProgress(500_000).edition).toBe("Midnight");
    expect(financeProgress(1_000_000).name).toBe("Elite");
    expect(financeProgress(1_000_000).complete).toBe(true);
  });
  it("shows 50,000 MT as 50 percent toward Emerald's 100,000 MT goal", () => {
    expect(financeProgress(50_000)).toMatchObject({ goal: 100_000, percentage: 50, remaining: 50_000, next: "Platinum" });
  });
  it("shows 250,000 MT as 50 percent toward Platinum's 500,000 MT goal", () => {
    expect(financeProgress(250_000)).toMatchObject({ goal: 500_000, percentage: 50, remaining: 250_000, next: "Midnight" });
  });
  it("shows 750,000 MT as 75 percent toward Midnight's 1,000,000 MT goal", () => {
    expect(financeProgress(750_000)).toMatchObject({ goal: 1_000_000, percentage: 75, remaining: 250_000, next: null });
  });
  it("starts at zero without claiming an unlocked milestone and caps the maximum goal", () => {
    expect(financeProgress(0)).toMatchObject({ percentage: 0, remaining: 100_000, complete: false });
    expect(financeProgress(1_200_000)).toMatchObject({ edition: "Midnight", percentage: 100, remaining: 0, complete: true });
  });
});