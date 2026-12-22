# Contributing

## Branch policy
Work only on your assigned feature branch. Open pull requests into `develop`; do not commit directly to `main`. Review and test integration on `develop` before promoting it to `main`.

## Owners
- `feature/frontend-sanjit`: Sanjit — Next.js UI, accessibility, client state, API client.
- `feature/backend-ramaraju`: Ramaraju — FastAPI, business rules, auth/policy and adapters.
- `feature/database-nikhil`: Nikhil — ERD, schema, migrations, indexes and RLS.
- `feature/aiml-sanjay`: Sanjay — datasets, experiments, evaluation and inference interface.

## Before PR
Sync with develop, run relevant format/type/test/build checks, update contracts, include UI screenshots where useful, and verify no secrets or personal data are committed.

## Commit convention
Use Conventional Commits: `feat(web): ...`, `fix(api): ...`, `feat(db): ...`, `feat(ml): ...`, `docs: ...`.

Definition of done: builds, relevant tests pass, docs/contracts are current, loading/error/empty states are handled, and security boundaries are respected.
