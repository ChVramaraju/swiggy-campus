# Swiggy Campus

> An AI-powered, campus-aware food commerce and operations ecosystem for students, approved campus vendors, colleges and permitted pickup/delivery workflows.

## Vision
Reduce campus food friction through trusted discovery, budget-aware recommendations, group ordering, queue intelligence and coordinated pickup. Swiggy Campus complements existing canteens and vendors.

## Experience pillars
- Campus-aware discovery with approved vendors, menus, availability, budget and policy.
- Grounded conversational/voice food assistant.
- Mutual opt-in food partner matching.
- Shared group carts with individual payment allocation.
- Queue/preparation-time estimates and coordinated QR pickup.
- Campus Food Pulse, vendor operations and college administration portals.

## Campus modes
| Mode | Fulfilment |
|---|---|
| Closed | Approved internal vendors only |
| Restricted | Approved external vendors to designated gates/pickup zones |
| Open | Permitted external delivery workflows |

The server enforces campus policy; hiding a UI element is never authorisation.

## Repository map
```text
apps/web/              Next.js student, vendor and admin experiences
services/api/          FastAPI application and domain services
services/worker/       Background jobs
packages/contracts/    Shared schemas, generated types and fixtures
packages/ui/           Shared design system (when justified)
database/migrations/   Alembic migrations (DB workstream)
database/seeds/        Synthetic development data only
ml/                    Experiments, evaluation and inference interfaces
infra/                 Docker and deployment configuration
docs/                  Architecture and workstream contracts
```

## Technology direction
- Web: Next.js App Router, React, TypeScript, Tailwind, accessible UI primitives, lucide-react, Framer Motion, Zustand, Zod.
- API: Python 3.13, FastAPI, Pydantic v2, SQLAlchemy 2, Alembic.
- Data: PostgreSQL, pgvector when justified, Redis, ARQ or maintained equivalent.
- AI/ML: provider-agnostic LLM adapter, LangGraph when useful, PyTorch/scikit-learn/Transformers for evaluated experiments; optional Sarvam speech.
- Quality: Vitest, Testing Library, Playwright, Pytest, Ruff, mypy/pyright, ESLint, Prettier.
- Delivery: Docker, GitHub Actions, managed hosting selected after access, cost and data-residency review.

See [Architecture](docs/ARCHITECTURE.md), [Tech Stack](docs/TECH_STACK.md), [API Contract](docs/API_CONTRACT.md), [Data Model](docs/DATA_MODEL.md), [AI/ML Plan](docs/AI_ML_PLAN.md), [Team Workflow](docs/TEAM_WORKFLOW.md).

## Local foundation
Copy `.env.example` to `.env`, then start local dependencies with `docker compose up -d postgres redis`. Follow app-specific READMEs as services are implemented. Never commit real secrets, private student records or payment data.

## Workstream ownership
| Branch | Owner | Scope |
|---|---|---|
| `feature/frontend-sanjit` | Sanjit | Web UI and API client |
| `feature/backend-ramaraju` | Ramaraju | FastAPI, business rules and integrations |
| `feature/database-nikhil` | Nikhil | ERD, schema, migrations, indexes and RLS |
| `feature/aiml-sanjay` | Sanjay | Data pipeline, experiments, evaluation and inference |
| `develop` | All | Integration and end-to-end validation |

## Engineering rules
- Feature branches PR into `develop`; release-ready `develop` PRs into `main`.
- OpenAPI is the API contract; review migrations before dependent backend work.
- Backend owns price, stock, order state, campus policy and authorisation.
- AI recommends; deterministic services validate and execute.
- Use idempotency for checkout and single-use expiring pickup tokens.
- Mock integrations must say **DEMO / SIMULATED**. Never claim live Swiggy access without authorised credentials and verification.

## Status
Architecture and workstream contracts are documented; proposed technologies are not claims of deployed infrastructure or live provider access.
