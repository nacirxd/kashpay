export const FINANCE_LEVELS = [
  { edition: "Emerald", name: "Starter", minimum: 0, goal: 100_000 },
  { edition: "Platinum", name: "Silver", minimum: 100_000, goal: 500_000 },
  { edition: "Midnight", name: "Elite", minimum: 500_000, goal: 1_000_000 },
] as const;

// This is a presentation projection; it never affects released balances or withdrawals.
export function financeProgress(revenue: number) {
  const amount = Number.isFinite(revenue) ? Math.max(0, revenue) : 0;
  const index = amount >= 500_000 ? 2 : amount >= 100_000 ? 1 : 0;
  const level = FINANCE_LEVELS[index];
  return {
    ...level, index, revenue: amount,
    percentage: Math.min(100, amount / level.goal * 100),
    remaining: Math.max(0, level.goal - amount),
    next: FINANCE_LEVELS[index + 1]?.edition ?? null,
    complete: amount >= 1_000_000,
  };
}