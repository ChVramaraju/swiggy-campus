# API service
Owner: Ramaraju — `feature/backend-ramaraju`.

Stack: Python 3.13, FastAPI, Pydantic v2, SQLAlchemy 2, Alembic, PostgreSQL and Redis.

Modules: identity/membership, campus policy, vendors/menus/inventory, discovery, carts/quotes/orders, group ordering, queue/pickup, matching/polls/notifications, assistant/adapters and admin analytics/audit.

Backend is the transaction and policy authority. Validate campus scope and role on every protected operation; use idempotency keys for order creation.
