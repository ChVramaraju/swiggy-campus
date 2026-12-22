# API service structure

```text
services/api/
├── app/
│   ├── main.py
│   ├── api/v1/
│   │   ├── router.py
│   │   └── endpoints/
│   ├── core/                 # Settings, logging, security, errors
│   ├── domain/               # Domain entities and business rules
│   ├── models/               # Persistence models (SQLAlchemy)
│   ├── schemas/              # Pydantic request/response models
│   ├── services/             # Use cases and orchestration
│   ├── repositories/         # Persistence interfaces/implementations
│   ├── integrations/
│   │   ├── swiggy/            # Authorised Swiggy adapter only
│   │   ├── payments/
│   │   ├── maps/
│   │   ├── llm/
│   │   └── speech/
│   ├── workers/              # Job definitions and scheduling
│   └── observability/
├── alembic/                  # Migration environment/config
├── tests/
│   ├── unit/
│   ├── integration/
│   └── contract/
├── pyproject.toml
└── README.md
```

## Service rules
- Keep HTTP handlers thin and delegate to services/use cases.
- Validate role, campus membership and campus operating mode server-side.
- Recalculate price/availability on the server before order confirmation.
- Require idempotency for order creation and explicit confirmation for payment.
- External integrations are adapters. Mock adapters must be visibly labelled DEMO/SIMULATED.
- Generate OpenAPI from FastAPI and use it as the shared API contract.
