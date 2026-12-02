import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");
const source = read("../../supabase/functions/zenofy-check-status/index.ts");

describe("sale status authorization contracts", () => {
  it("rejects public requests without a purchase token before loading sales", () => {
    const guard = "if (!trusted && (!saleId || !buyerToken)) return json({ error: 'Não autorizado' }, 401)";
    expect(source).toContain(guard);
    expect(source.indexOf(guard)).toBeLessThan(source.indexOf("let sales:"));
  });
  it("scopes the privileged sale lookup to the buyer token", () => {
    expect(source).toContain("if (!trusted) query = query.eq('access_token', buyerToken)");
    expect(source.indexOf("query.eq('access_token', buyerToken)")).toBeLessThan(source.indexOf("await query.maybeSingle()"));
  });
  it("requires internal authorization for bulk reconciliation and forced approval", () => {
    expect(source).toContain("else if (reconcile && trusted)");
    expect(source).toContain("const forceApprove = trusted &&");
    expect(source).toContain("Boolean(srk) && req.headers.get('x-internal-key') === srk");
  });
  it("sends a buyer token in every checkout status request", () => {
    const checkout = read("../pages/Checkout.tsx");
    const requests = [...checkout.matchAll(/invoke\("zenofy-check-status",\s*\{\s*body:\s*\{([^}]+)\}/g)];
    expect(requests).toHaveLength(3);
    for (const request of requests) expect(request[1]).toContain("buyer_token: buyerTokenRef.current");
  });
});