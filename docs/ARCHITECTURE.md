# Swiggy Campus — System Architecture

## Product boundary
Swiggy Campus is a campus-aware food commerce and operations layer. It connects students, approved campus canteens/vendors, college administrators and permitted delivery/pickup workflows. It does not replace campus food operators.

## Campus operating modes
- **Closed:** only college-approved internal vendors are discoverable/orderable.
- **Restricted:** approved external vendors may serve designated gates or pickup zones.
- **Open:** permitted external delivery workflows are enabled.
The college policy configuration is authoritative. The backend must enforce it; hiding a UI card is not access control.

## High-level architecture
```mermaid
flowchart TD
  S[Student Web / Mobile UI] --> API[FastAPI API Gateway]
  V[Vendor Portal] --> API
  A[College Admin Portal] --> API
  API --> AUTH[Identity & Campus Policy]
  API --> CORE[Campus Commerce Services]
  CORE --> PG[(PostgreSQL + pgvector)]
  CORE --> REDIS[(Redis Cache / Queue)]
  CORE --> AI[AI Orchestrator]
  AI --> RAG[Retrieval / Ranking]
  AI --> MODEL[LLM + Speech + ML Services]
  CORE --> ADAPTER[Swiggy / Payment / Maps Adapters]
  CORE --> OBS[Logs / Metrics / Audit]
```

## Frontend
- Next.js App Router, React, TypeScript
- Tailwind CSS, accessible component primitives, lucide-react
- Framer Motion for restrained transitions
- Zustand for client-side demo/cart state; server state should use a query/cache layer when APIs are introduced
- Zod for runtime validation of client forms and API payloads
- Responsive student, vendor and college-admin experiences

## Backend
- Python 3.13, FastAPI, Pydantic v2
- SQLAlchemy 2 + Alembic for persistence and migrations
- PostgreSQL as source of truth; pgvector for embeddings when needed
- Redis for cache, rate limits and background work; ARQ or a similarly maintained worker
- JWT/OIDC authentication; role-based and campus-scoped authorization
- OpenAPI contract generated from FastAPI

## AI / ML
- LangGraph for explicit multi-step assistant workflows where justified
- Gemini or an approved model provider behind a provider abstraction
- Retrieval augmented generation grounded in approved menus, stock, campus policy and vendor data
- BGE embeddings/reranking as an evaluated option, not a hard dependency
- Sarvam Saaras/Bulbul for speech where credentials, language coverage and licensing permit
- Model training, evaluation and inference isolated behind versioned interfaces

## Integrations
All external systems must be accessed through server-side adapters. Use official, authorised Swiggy APIs/MCP tools, payment provider APIs and maps/location APIs only when credentials and permission are supplied. Never scrape private systems or embed secrets in frontend code. If unavailable, use clearly labelled mock adapters in demo mode; never represent a mock as a live connection.

## Core service modules
1. Identity and campus membership verification
2. Campus configuration and policy enforcement
3. Vendor onboarding, menus, availability and inventory
4. Search, discovery and recommendation
5. Cart, pricing, checkout and order lifecycle
6. Group ordering and individual payment allocation
7. Food-partner matching (mutual opt-in, block/report/expiry)
8. Queue and preparation-time estimation
9. QR pickup and order verification
10. Campus Food Pulse polls and demand signals
11. Notifications and scheduled ordering
12. AI assistant orchestration and speech
13. Admin analytics, audit and observability

## Trust, safety and reliability
- Enforce tenant/campus isolation on every server-side query.
- Treat menu stock, price, ETA and order state as server-authoritative.
- Require explicit confirmation before placing an order or charging payment.
- Use idempotency keys for checkout and order creation.
- Do not expose student phone numbers or precise location to other students by default.
- Provide consent, block, report and moderation controls for matching.
- Log privileged actions and important state transitions.
- Validate and rate-limit all public endpoints; protect secrets and personal data.
- Provide accessible keyboard navigation, labels, focus states and reduced-motion support.

## Deployment target (initial)
- Frontend: Vercel or equivalent
- API and worker: Railway/Render or equivalent container host
- Database/auth: Supabase-hosted PostgreSQL or managed PostgreSQL
- Redis: managed Redis
- CI: GitHub Actions
These are proposed targets, not deployed services. Select final providers after checking hackathon constraints, pricing, data residency and available credentials.

## Integration principles
- OpenAPI is the API contract.
- Database migrations are owned by the DB workstream and reviewed before merge.
- Backend owns business rules and validation.
- AI/ML returns recommendations or structured assistance; backend authorises all actions.
- Frontend never calls private provider credentials directly.
- Feature branches merge to `develop` through reviewed pull requests; release-ready `develop` merges to `main`.
