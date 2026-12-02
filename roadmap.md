# Selected security fixes

## Homepage and dashboard redesign
- [ ] Refresh the homepage using supplied references, with product imagery, dashboard preview, steps, payment notifications, benefits and FAQ.
- [ ] Refresh the authenticated dashboard and navigation, preserving real data, filters and mobile menu/profile access.
- [ ] Verify desktop/mobile appearance and confirm checkout/payment source remains unchanged.
- [x] Confirm ZAR is reference-only; retain current payment information.

## Pending security approvals

- [x] Protect sale-status lookup with the per-purchase token and restrict bulk reconciliation to internal callers.
- [x] Verify the retired payment endpoint cannot send payment prompts.
- [ ] Prevent unsolicited Multicaixa prompts — awaiting approval to disable Express prompts while preserving reference payments.
- [ ] Revalidate file access after revocation — awaiting approval to replace long-lived download links with purchase-bound access.