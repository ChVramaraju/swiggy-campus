# Data Model — Initial Domain Map

This is a conceptual starting point for the DB workstream. Nikhil should turn it into an ERD, SQLAlchemy models, PostgreSQL migrations and tests. Do not treat this list as a final schema.

## Core entities
- `users`: identity subject, profile and account status
- `campuses`: name, timezone, operating mode and policy configuration
- `campus_memberships`: user, campus, role, verification status and expiry
- `pickup_zones`: campus-scoped collection locations and instructions
- `vendors`: campus approval, vendor type, operating status and capabilities
- `menu_categories`, `menu_items`, `menu_item_options`
- `inventory_snapshots`: item availability and freshness timestamp
- `carts`, `cart_items`
- `orders`, `order_items`, `order_events`
- `payments`, `refunds` (store provider references, never raw card data)
- `group_orders`, `group_order_members`, `payment_allocations`
- `queue_snapshots`, `prep_time_estimates`
- `pickup_tokens`: hashed token, expiry, single-use state
- `matching_preferences`, `matching_sessions`, `blocks`, `reports`
- `food_polls`, `poll_options`, `poll_votes`
- `assistant_sessions`, `assistant_messages`, `tool_invocations`
- `audit_events`, `notification_jobs`

## Required data principles
- Use UUID primary keys; timestamps in UTC.
- Add `campus_id` to campus-owned records and enforce tenant boundaries.
- Index common filters: campus, vendor, status, created_at and searchable menu fields.
- Use soft deletion only where audit/legal requirements call for it; define retention policies.
- Store secrets and payment credentials only with authorised providers.
- Pickup tokens must be single-use, expiring and stored hashed.
- RLS policies must be tested; RLS is defence-in-depth, not a substitute for API authorisation.
- Define retention and consent for matching, assistant transcripts and analytics.
