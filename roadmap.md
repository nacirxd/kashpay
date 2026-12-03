# Selected security fixes

## Checkout appearance editor
- [x] Save per-product theme and banner, with live preview and safe image upload.
- [x] Add clearly labeled simulated pop-ups with editable message, timing, position and Mozambican/South African name libraries.
- [x] Seventeen focused tests pass. Authenticated banner upload, settings save/reload and anonymous checkout verified at 1280/393/320 px; temporary test product and image removed, no payment initiated.

## Professional Sales redesign
- [x] Refine the Sales layout, filters, exact status groups and paginated table while preserving sale details and print export.
- [x] Make CSV export match all filtered rows, include currencies and use shared safe cell serialization with delayed download URL cleanup.
- [x] Seventeen focused tests pass. Signed-in CSV downloads confirmed ten approved sales totaling 150.00 MZN and nine October sales; search, invalid dates, details, 1950/1280/768/393/320 px and dark mode checked. No checkout/payment changes; physical iOS sharing and more-than-1000-row account reads not exercised.

## Notification center
- [x] Replace the top-bar activation control with a notification bell for approved sales and administrator updates.
- [x] Move sales push activation into Settings and preserve app installation and foreground sale audio.
- [x] Add server-session-protected administrator publishing in admin Settings, authenticated announcement reads and per-user read state; seven focused tests pass.
- [x] Verify the signed-in inbox with ten real approved sales, persisted read action (restored previous timestamp), Settings at 1950/768/393/320 px and dark mode. Seller publishing, invalid admin sessions and foreign-user read-state writes rejected. No real broadcast sent; administrator publish/delete and physical-device push delivery remain unverified without an admin session/device.

## Settings redesign and theme controls
- [x] Move appearance selection from the top bar to Settings and refresh profile, appearance and security views without changing account operations.
- [x] Verify dark/light selection and reload persistence in the signed-in account, password validation without changing credentials, and desktop/tablet/mobile layouts at 1950, 768, 393 and 320 px; two theme tests pass, no runtime or build errors.

## Premium Relatórios redesign
- [x] Build real-data reporting metrics, prior-period comparisons and Maputo-timezone period/custom filters.
- [x] Refresh revenue/payment charts, methods, states, products, traffic sources and filtered transaction history.
- [x] Deliver branded CSV and downloadable PDF exports matching the selected period and currency; actual downloads confirmed, PDF pages visually checked and CSV revenue matches 150.00 MT in the tested account.
- [x] Verify signed-in reports at 1950, 1280, 768, 393 and 320 px, dark mode, custom dates and invalid dates; 32 tests passed, no download errors or payment/checkout/backend changes.
- [ ] Define net revenue deductions — awaiting user's costs/tax choice; show no value rather than inventing a calculation.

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