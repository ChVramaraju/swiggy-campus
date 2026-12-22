# Technology Stack

## Proposed baseline
| Layer | Technology | Status |
|---|---|---|
| Web app | Next.js App Router, React, TypeScript | Configured (`apps/web`) |
| Styling/UI | Tailwind CSS, Radix UI primitives, `lucide-react`, `sonner`, `next-themes`, `recharts` | Configured (`apps/web`) |
| Motion/state | Framer Motion, Zustand, TanStack Query, React Hook Form | Configured (`apps/web`) |
| Validation | Zod (frontend), Pydantic v2 (backend) | Frontend configured; backend proposed |
| API | Python 3.13, FastAPI | Proposed |
| ORM/migrations | SQLAlchemy 2, Alembic | Proposed |
| Database | PostgreSQL, pgvector where semantic retrieval is needed | Proposed |
| Cache/jobs | Redis, ARQ (or maintained alternative) | Proposed |
| Auth | Managed OIDC/JWT; Supabase Auth is an option | To decide |
| AI orchestration | Provider abstraction; LangGraph when justified | Proposed |
| LLM | Gemini or approved provider | Requires key/access |
| Embeddings/reranking | BGE family / sentence-transformers, benchmark first | Experimental |
| Speech | Sarvam Saaras/Bulbul, subject to access and evaluation | Optional |
| Testing | Vitest/Testing Library, Playwright; Pytest | Proposed |
| Quality | Ruff, mypy/pyright, ESLint, Prettier | Proposed |
| CI/CD | GitHub Actions | Proposed |
| Hosting | Vercel + managed API/worker host + managed PostgreSQL/Redis | To decide |
| Containers | Docker, Docker Compose | Proposed |

## Selection rule
These are the candidate technologies discussed for the project, not proof that accounts, paid plans, credentials, deployments or production integrations exist. Prefer the smallest reliable stack that can be delivered and demonstrated within the hackathon. Pin versions and record final decisions in pull requests.
