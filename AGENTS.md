
- Public checkout calls (create payment, check status, get delivery) are bound to a per-purchase buyer token stored in `sales.access_token`; why: buyers are anonymous, so the token proves a sale belongs to this browser.
- Payment webhooks fail closed when their signing secret is missing; why: unsigned callbacks could approve unpaid sales.
- Seller registration uses the standard Auth signUp endpoint, with profile status remaining pending and ProtectedRoute enforcing approval; why: registration must not depend on the legacy WhatsApp OTP service or grant dashboard access.
- Homepage typography and reference-inspired layout are scoped under `.kashpay-home`, with CDN-hosted font assets; why: visual updates must not restyle authenticated screens or checkout.
