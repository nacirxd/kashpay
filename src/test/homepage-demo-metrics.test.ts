import { describe, expect, it } from "vitest";

import { demoMetrics } from "@/components/landing/DashboardPreview";
import { formatMZN } from "@/lib/currency";

describe("valores da demonstração do painel na homepage", () => {
  const currency = demoMetrics.filter((metric) => metric.kind === "currency");

  it("mostra os valores em meticais acima de 10 mil", () => {
    expect(currency.length).toBeGreaterThan(0);
    currency.forEach((metric) => {
      expect(metric.amount).toBeGreaterThan(10000);
    });
  });

  it("usa a mesma formatação de valores do painel", () => {
    expect(formatMZN(24800)).toBe("MT 24.800,00");
    expect(formatMZN(10240)).toBe("MT 10.240,00");
    currency.forEach((metric) => {
      expect(formatMZN(metric.amount)).toMatch(/^MT [\d.]+,\d{2}$/);
    });
  });

  it("mantém as três métricas do painel", () => {
    expect(demoMetrics.map((metric) => metric.label)).toEqual([
      "Receita total",
      "Vendas aprovadas",
      "Saldo disponível",
    ]);
  });
});
