# Security and privacy baseline

- Authenticate users through an approved OIDC/JWT provider.
- Authorise every campus-owned resource by membership, role and campus policy.
- Enforce tenant isolation in application queries; test PostgreSQL RLS as defence in depth.
- Keep all provider credentials server-side and out of Git.
- Store payment-provider references only; never store raw card details.
- Use short-lived, hashed, single-use pickup tokens.
- Require mutual consent for student matching; support block, report, expiry and deletion.
- Minimise student location and profile data; never reveal phone numbers by default.
- Define retention and deletion rules for assistant transcripts, matching preferences and analytics.
- Rate-limit public endpoints and validate all external payloads.
- Audit privileged admin actions and sensitive state transitions.
