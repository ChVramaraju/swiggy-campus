# Database workstream
Owner: Nikhil — `feature/database-nikhil`.

PostgreSQL is the transactional source of truth. Add pgvector only when retrieval requirements justify it. Own ERD, schema, Alembic migrations, indexes, synthetic seed fixtures and row-level security tests.

Use UUIDs, UTC timestamps, campus scoping, hashed single-use pickup tokens and documented consent/retention rules. Never use real student data in development fixtures.
