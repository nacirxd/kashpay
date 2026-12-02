import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const readProjectFile = (path: string) =>
  readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");

describe("integração antiga de pagamento", () => {
  it("não pode contactar fornecedores nem iniciar cobranças", () => {
    const source = readProjectFile("../../supabase/functions/process-payment/index.ts");

    expect(source).toContain("status: 410");
    expect(source).not.toMatch(/e2payments|E2PAY|fetch\s*\(/i);
  });

  it("não é chamada pelo checkout atual", () => {
    const source = readProjectFile("../pages/Checkout.tsx");

    expect(source).not.toContain('"process-payment"');
  });
});
