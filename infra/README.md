# Infrastructure

Local dependencies: PostgreSQL and Redis via Docker Compose. Proposed deployment: Next.js hosting, container host for FastAPI/workers, managed PostgreSQL and Redis. Final providers are TBD pending credentials, pricing, security and data-residency review.

GitHub Actions starts with repository hygiene; add build, lint, type-check and test jobs as each service becomes runnable. Store secrets only in approved secret managers.
