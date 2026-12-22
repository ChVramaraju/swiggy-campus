# Quality gates

## Frontend
- Production build succeeds.
- ESLint and TypeScript checks pass.
- Critical student journey passes Playwright.
- Keyboard navigation, visible focus, semantic labels and reduced-motion support are checked.
- No secrets or unlabelled mock/live claims.

## Backend
- Ruff and type checks pass.
- Pytest unit and integration tests pass.
- Auth, campus tenancy, campus mode and role boundaries are tested.
- Order quote/create idempotency and state transitions are tested.

## Database
- Migrations apply from an empty database and upgrade an existing schema.
- Constraints, indexes and foreign keys are reviewed.
- RLS and cross-campus isolation tests pass.
- Seed data is synthetic.

## AI/ML
- Dataset provenance and licences are recorded.
- Baselines and evaluation metrics are published.
- Prompt injection, stale data, privacy and unsupported-claim tests are included.
- Latency and cost are measured before integration.
