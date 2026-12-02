
- Public checkout calls (create payment, check status, get delivery) are bound to a per-purchase buyer token stored in `sales.access_token`; why: buyers are anonymous, so the token proves a sale belongs to this browser.
- Payment webhooks fail closed when their signing secret is missing; why: unsigned callbacks could approve unpaid sales.
- Seller registration uses the standard Auth signUp endpoint, with profile status remaining pending and ProtectedRoute enforcing approval; why: registration must not depend on the legacy WhatsApp OTP service or grant dashboard access.
- Scope homepage and dashboard redesign tokens under `.fintech-theme`; why: shared CSS must not restyle checkout or payment fields.
- Keep public-homepage composition styles scoped to `.fintech-public` in its landing stylesheet; why: homepage-only redesigns must not change dashboard presentation or application flows.
- Render the homepage dashboard preview in a fixed desktop canvas scaled with ResizeObserver, with an internally scrollable content pane; why: retain the landscape screen and expanded sidebar at every viewport without altering the real dashboard.
- Implement homepage card variants through a shared code-rendered face and isolated card stylesheet, with pointer updates batched per animation frame; why: consistent materials and lightweight interaction should not trigger React renders or alter application pages.
- Dashboard balance is a read-only projection of the existing Finances release and withdrawal rules; why: the overview must not introduce a different withdrawable balance.
