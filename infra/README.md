# Infrastructure

Local dependencies: PostgreSQL and Redis via Docker Compose (`docker-compose.yml` at repository root).

## Structure

- `docker/`: service Dockerfiles and container configurations
- `deployment/`: hosting manifests, health checks, and rollback procedures
- `monitoring/`: dashboards, alert rules, and OpenTelemetry collector configs

Proposed deployment: Next.js hosting, container host for FastAPI/workers, managed PostgreSQL and Redis. Final providers are TBD pending credentials, pricing, security, and data-residency review.

GitHub Actions starts with repository hygiene; add build, lint, type-check, and test jobs as each service becomes runnable. Store secrets only in approved secret managers.
