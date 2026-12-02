# Selected security fixes

## Premium Finanças redesign
- [x] Add real-revenue Emerald, Platinum and Midnight progression with seven threshold/progress tests.
- [x] Refresh Finanças metrics, period filtering, charts, movements and goals; preserve all withdrawal forms and calculations.
- [x] Verify signed-in real-data experience at 1950, 1280, 768, 393 and 320 px, dark mode and reduced motion; 22 tests pass. Withdrawal dialog tested without submitting a real payout.
- [ ] Confirm the net-profit definition — awaiting the user's cost/tax choice; omit this metric meanwhile.

## Finance navigation icon
- [x] Use a wallet icon for Finanças in the seller menu and homepage preview; verified both icons and signed-in navigation to /financas.

## Homepage notifications section
- [x] Refine the phone mockup, notification hierarchy and editorial layout, only on the homepage.
- [x] Verify the section at 1280, 768, 393 and 320 px: images render, no horizontal overflow or runtime errors; notification and payment functionality unchanged.

## Homepage dashboard preview
- [x] Make the homepage dashboard preview static: no clicking, no internal scrolling, no hover effects — a fixed showcase of the overview screen.
- [x] Verify the static preview at desktop and mobile widths and confirm the real dashboard, checkout and payments are untouched.

## Premium public homepage
- [x] Rebuild the hero with three React/CSS cards and refine the full homepage composition, retaining existing navigation and illustrations.
- [x] Verify card proportions, motion/reduced motion, five viewport widths and homepage flows, with no application or backend changes.
- [x] Replace hero cards with realistic branded metal mockups and refine homepage consistency without changing application flows.
- [x] Verify the revised hero and homepage interactions on six desktop/tablet/mobile widths, including 2264 px.
- [x] Redesign only public homepage sections with a full-bleed visual opening, interactive platform illustration, payment notifications, methods, benefits and security.
- [x] Verify mobile, tablet and desktop layouts, navigation, FAQ and preserved application/payment source (320, 390, 768 and 1573 px; no page errors or horizontal overflow).

## Homepage and dashboard redesign
- [x] Refresh the homepage using supplied references, with product imagery, dashboard preview, steps, payment notifications, benefits and FAQ.
- [x] Refresh the authenticated dashboard and navigation, preserving real data, filters and mobile menu/profile access.
- [x] Verify desktop/mobile appearance and confirm checkout/payment source remains unchanged.
- [x] Confirm ZAR is reference-only; retain current payment information.

## Pending security approvals

- [x] Protect sale-status lookup with the per-purchase token and restrict bulk reconciliation to internal callers.
- [x] Verify the retired payment endpoint cannot send payment prompts.
- [ ] Prevent unsolicited Multicaixa prompts — awaiting approval to disable Express prompts while preserving reference payments.
- [ ] Revalidate file access after revocation — awaiting approval to replace long-lived download links with purchase-bound access.