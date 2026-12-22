# API Contract — Initial Draft

Base path: `/api/v1`. FastAPI OpenAPI is the source of truth once the backend is running. This document is a coordination draft, not a claim that endpoints are implemented.

## Conventions
- JSON request/response bodies; ISO-8601 UTC timestamps.
- Authenticated endpoints use bearer JWT/OIDC tokens.
- Every campus-scoped resource is authorised against the caller's campus membership and role.
- Paginate list endpoints; return stable IDs.
- Use an `Idempotency-Key` header for checkout/order creation.
- Standard error shape: `{ "error": { "code": "...", "message": "...", "request_id": "..." } }`.

## Initial resources
| Method | Route | Purpose |
|---|---|---|
| GET | `/campuses/{campusId}` | Campus profile and operating mode |
| POST | `/campus-memberships/verify` | Verify student eligibility |
| GET | `/vendors` | Approved vendors for current campus |
| GET | `/vendors/{vendorId}/menu` | Menu and authoritative availability |
| GET | `/discovery/search` | Search/filter vendors and menu items |
| POST | `/carts` | Create or update cart |
| POST | `/orders/quote` | Recalculate price, fees and availability |
| POST | `/orders` | Place confirmed order (idempotent) |
| GET | `/orders/{orderId}` | Order status and timeline |
| POST | `/orders/{orderId}/pickup/verify` | Validate single-use pickup token |
| POST | `/group-orders` | Create group order |
| POST | `/group-orders/{id}/join` | Join group order |
| GET | `/queues/estimate` | Vendor queue/prep estimate |
| POST | `/matching/preferences` | Set opt-in food partner preferences |
| GET | `/matching/candidates` | Retrieve eligible candidates |
| POST | `/assistant/turns` | Grounded assistant turn |
| POST | `/assistant/actions/confirm` | Confirm a proposed action |
| GET | `/admin/analytics/summary` | Role-gated campus analytics |

## Order lifecycle
`draft → quoted → payment_pending → confirmed → accepted → preparing → ready_for_pickup → completed`
Terminal alternatives: `cancelled`, `rejected`, `payment_failed`, `refunded`. Allowed transitions must be enforced server-side and audited.

## Assistant tool boundary
The assistant may search menus, check availability, compare queue estimates and prepare a cart. It must not place orders, change addresses or initiate payments without an explicit user confirmation step. All tool outputs must be grounded in live authorised services or clearly marked demo fixtures.
