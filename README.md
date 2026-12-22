<div align="center">

# SWIGGY CAMPUS

### Campus food, intelligently connected.

**An AI-powered campus food commerce and operations ecosystem.**

[Architecture](docs/ARCHITECTURE.md) · [Frontend Blueprint](docs/FRONTEND_PRODUCT_SPEC.md) · [Development Guide](docs/DEVELOPMENT_GUIDE.md) · [Contributing](CONTRIBUTING.md)

</div>

---

## 01 · Product vision

Swiggy Campus brings students, approved campus food vendors, colleges and permitted fulfilment partners into one campus-aware experience. It reduces food discovery friction, helps students coordinate orders and gives campus vendors better operational visibility.

It is designed to complement existing campus food operators — not replace them.

### Experience pillars

| Experience | What it enables |
|---|---|
| Campus-aware discovery | Approved menus, budget filters, dietary preferences and fulfilment rules |
| AI Food Assistant | Conversational discovery grounded in current authorised data |
| Food Partner Matching | Mutual opt-in matching for students who want to order together |
| Smart Group Ordering | Shared carts, participant-level items and transparent allocations |
| Queue Intelligence | Preparation estimates, vendor queue context and pickup coordination |
| Campus Food Pulse | Opt-in polls and aggregate demand signals |
| Vendor Operations | Menu availability, order queue and operational insights |
| College Administration | Vendor approval, campus policy and aggregate analytics |

## 02 · Campus operating modes

| Mode | Product behaviour |
|---|---|
| **Closed campus** | Only college-approved internal vendors are discoverable and orderable. |
| **Restricted campus** | Approved external vendors may fulfil to designated gates or pickup zones. |
| **Open campus** | Permitted external delivery workflows may be enabled. |

> **Policy principle:** the backend is authoritative. Hiding an option in the frontend is not access control.

## 03 · System at a glance

```mermaid
flowchart TB
    STUDENT[Student Experience]
    VENDOR[Vendor Portal]
    ADMIN[College Admin Portal]
    WEB[Next.js Web Application]
    API[FastAPI Modular API]
    AUTH[Identity & Campus Policy]
    COMMERCE[Campus Commerce Domains]
    AI[AI Orchestration & Inference]
    DB[(PostgreSQL / pgvector)]
    CACHE[(Redis / Background Jobs)]
    ADAPTERS[Authorised Integration Adapters]
    OBS[Audit / Logs / Metrics]

    STUDENT --> WEB
    VENDOR --> WEB
    ADMIN --> WEB
    WEB --> API
    API --> AUTH
    API --> COMMERCE
    COMMERCE --> DB
    COMMERCE --> CACHE
    COMMERCE --> AI
    AI --> DB
    COMMERCE --> ADAPTERS
    API --> OBS
```

Read the [full architecture](docs/ARCHITECTURE.md) and [API contract](docs/API_CONTRACT.md).

## 04 · Repository map

```text
swiggy-campus/
├── .github/
│   └── workflows/             # CI automation
├── apps/
│   └── web/                   # Next.js experience
│       ├── README.md
│       └── STRUCTURE.md       # Detailed frontend folder blueprint
├── services/
│   ├── api/                   # FastAPI modular backend
│   │   ├── README.md
│   │   └── STRUCTURE.md
│   └── worker/                # Async jobs and scheduled tasks
├── packages/
│   ├── contracts/             # Shared API contracts and generated types
│   └── ui/                    # Reusable design system
├── database/                  # PostgreSQL schema and migrations
│   ├── README.md
│   └── STRUCTURE.md
├── ml/                        # AI/ML experiments and inference
│   ├── README.md
│   └── STRUCTURE.md
├── infra/                     # Docker, deployment, and monitoring assets
├── docs/                      # Product, architecture and engineering docs
├── scripts/                   # Developer and automation scripts
├── tests/                     # Cross-service integration/system tests
├── .env.example
├── docker-compose.yml
├── CONTRIBUTING.md
└── README.md
```

The folder blueprint documents the intended destination. Application source files will be added incrementally by each workstream; the presence of a documented folder does not imply that its service is already implemented.

## 05 · Technology direction

| Layer | Proposed stack |
|---|---|
| Web | Next.js App Router, React, TypeScript |
| UI | Tailwind CSS, accessible primitives, lucide-react |
| Interaction | Framer Motion, Zustand, Zod |
| API | Python 3.13, FastAPI, Pydantic v2 |
| Persistence | PostgreSQL, SQLAlchemy 2, Alembic |
| Vector retrieval | pgvector, only where justified |
| Cache / jobs | Redis, ARQ or maintained alternative |
| AI orchestration | Provider abstraction; LangGraph where useful |
| ML experimentation | PyTorch, scikit-learn, Hugging Face |
| Speech | Sarvam adapter, subject to access and evaluation |
| Testing | Pytest, Vitest, Testing Library, Playwright |
| Quality | Ruff, mypy/pyright, ESLint, Prettier |
| Delivery | Docker, GitHub Actions, managed hosting TBD |

These are proposed choices, not claims that paid services, credentials, deployments or external integrations are already active. See [Technology Decisions](docs/TECH_STACK.md) and [Decision Log](docs/DECISIONS.md).

## 06 · Team ownership

| Workstream | Branch | Owner |
|---|---|---|
| Frontend | `feature/frontend-sanjit` | Sanjit |
| Backend | `feature/backend-ramaraju` | Ramaraju |
| Database | `feature/database-nikhil` | Nikhil |
| AI / ML | `feature/aiml-sanjay` | Sanjay |
| Integration | `develop` | Entire team |
| Stable release | `main` | Reviewed release |

### Pull request flow

```text
feature/frontend-sanjit ─┐
feature/backend-ramaraju ├──> develop ───> main
feature/database-nikhil ┤
feature/aiml-sanjay ─────┘
```

Feature work merges into `develop` through reviewed pull requests. Only tested, release-ready work is promoted from `develop` to `main`.

## 07 · Developer quick start

### Prerequisites

- Git
- Node.js LTS
- Python 3.13
- Docker Desktop

### Local infrastructure

```bash
git clone https://github.com/ChVramaraju/swiggy-campus.git
cd swiggy-campus
cp .env.example .env
docker compose up -d postgres redis
docker compose ps
```

### Frontend web application (`apps/web`)

```bash
cd apps/web
cp .env.example .env.local
npm install
npm run dev
```

See [apps/web/README.md](apps/web/README.md) for lint, typecheck, test, and build commands. Backend, database migrations, and AI/ML service commands will be documented as those workstreams commit their manifests.

### Environment safety

Never commit `.env`, provider keys, MCP tokens, payment credentials, production data or private student records. Use approved secret stores for deployed environments.

## 08 · Engineering principles

1. **Backend-authoritative:** prices, stock, campus policy, order status and permissions are validated server-side.
2. **AI is assistive:** model output is structured, grounded and validated; deterministic services authorise actions.
3. **Transaction safety:** explicit confirmation, idempotency keys and audited order transitions.
4. **Privacy by design:** campus isolation, data minimisation, consent, retention and access controls.
5. **Honest integrations:** mock providers are labelled `DEMO / SIMULATED`; live status requires authorised credentials and a verified connection.
6. **Accessible by default:** responsive layouts, keyboard access, semantic labels, focus visibility and reduced-motion support.
7. **Incremental delivery:** modular boundaries first; avoid premature microservices and unnecessary dependencies.

## 09 · Project documentation

| Document | Why it exists |
|---|---|
| [System Architecture](docs/ARCHITECTURE.md) | System boundaries, data flow and trust model |
| [Frontend Product Spec](docs/FRONTEND_PRODUCT_SPEC.md) | Hackathon demo journey and UI requirements |
| [Development Guide](docs/DEVELOPMENT_GUIDE.md) | Local setup and developer workflow |
| [Tech Stack](docs/TECH_STACK.md) | Technology choices and maturity |
| [API Contract](docs/API_CONTRACT.md) | Shared endpoint and transaction conventions |
| [Data Model](docs/DATA_MODEL.md) | Domain entities and data principles |
| [AI / ML Plan](docs/AI_ML_PLAN.md) | Model workstream and evaluation |
| [Security & Privacy](docs/SECURITY_AND_PRIVACY.md) | Security and data protection baseline |
| [Demo Truth](docs/DEMO_AND_INTEGRATION_TRUTH.md) | Demo/live provenance requirements |
| [Quality Gates](docs/QUALITY_GATES.md) | Definition of done by workstream |
| [Decision Log](docs/DECISIONS.md) | Architecture decision records |
| [Release Checklist](docs/RELEASE_CHECKLIST.md) | Release readiness |

## 10 · Current implementation status

**Foundation:** repository structure blueprint, ownership model, architecture and product specifications, local PostgreSQL/Redis configuration and initial CI hygiene workflow.

**Next milestone:** build the frontend demo first, using stable fixtures and typed API boundaries, while backend/database/AI workstreams implement their contracts in parallel.

---

<div align="center">

**Built for the campus. Designed to scale responsibly.**

*Hackathon prototype — not an official Swiggy production service.*

</div>
