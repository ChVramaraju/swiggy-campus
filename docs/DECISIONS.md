# Architecture decision log

Record material technical decisions here using the template below. Keep decisions concise and revisit them when constraints change.

## ADR-000 — Proposed modular monolith for the pilot
- **Status:** Proposed
- **Context:** Hackathon timeline favours clear module boundaries without distributed-systems overhead.
- **Decision:** Start with one FastAPI application organised by domain, one PostgreSQL database and Redis for cache/jobs. Split services only when scaling or ownership requires it.
- **Consequences:** Easier local development and end-to-end testing; modules must preserve clean boundaries.

## ADR template
- **Status:** Proposed / Accepted / Superseded
- **Context:** What problem or constraint exists?
- **Decision:** What will we do?
- **Alternatives:** What else was considered?
- **Consequences:** Trade-offs, risks and follow-up work.
