# Team Workflow

## Branch ownership
| Branch | Owner | Scope |
|---|---|---|
| `feature/frontend-sanjit` | Sanjit | Next.js UI, accessibility, client state, API client integration |
| `feature/backend-ramaraju` | Ramaraju | FastAPI services, auth/policy enforcement, business logic, integrations |
| `feature/database-nikhil` | Nikhil | ERD, SQL schema, migrations, indexes, RLS/tenant isolation |
| `feature/aiml-sanjay` | Sanjay | Dataset pipeline, model experiments, evaluation, inference interface |

## Rules
1. Keep `main` releasable; do not work directly on it.
2. Each owner commits only within their workstream unless agreed.
3. Open feature pull requests into `develop`; use descriptive titles and link issues. Promote tested `develop` to `main` through a release pull request.
4. Require at least one teammate review before merging.
5. Never commit secrets, API keys, credentials, private student data or real payment data.
6. Add tests for business rules and regression fixes.
7. Keep API and database contract changes documented and coordinated.
8. Prefer small commits and small pull requests; resolve conflicts with the owning workstream.
9. Do not force-push shared branches unless the team explicitly coordinates it.
10. Demo-only integrations must be labelled DEMO/SIMULATED.

## Suggested integration order
1. Agree on entities and API contract.
2. DB workstream creates reviewed migrations.
3. Backend implements contract against the schema.
4. AI/ML implements versioned inference endpoints/adapters.
5. Frontend integrates against OpenAPI and mock fixtures until API is ready.
6. Run end-to-end checks and merge through pull requests.

## Commit convention
Use Conventional Commits, e.g. `feat(frontend): add campus discovery`, `fix(api): enforce campus vendor policy`, `docs(architecture): define integration boundaries`.

## Definition of done
A change is done when it builds, relevant tests pass, has no committed secrets, includes useful error/loading/empty states where applicable, and has updated docs/contracts if behaviour changed.
