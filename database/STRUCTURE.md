# Database structure

```text
database/
├── migrations/               # Alembic migration history
├── seeds/
│   ├── development/           # Synthetic campus/vendor/menu fixtures
│   └── README.md
├── schemas/
│   ├── ERD.md
│   ├── constraints.md
│   └── indexes.md
├── policies/
│   └── row-level-security.md
├── tests/
│   ├── migration/
│   └── isolation/
└── README.md
```

## Ownership and standards
Nikhil owns schema design, migrations, indexes, seed data and RLS verification. PostgreSQL is the source of truth. Use UUID primary keys, UTC timestamps, campus scoping, explicit foreign keys and reversible migrations where practical. Never commit production dumps or real student/payment data.
