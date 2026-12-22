# Background Worker

Own asynchronous tasks that should not run inside request/response handlers: notification delivery, queue snapshot refresh, scheduled order reminders, expiry cleanup, analytics aggregation, and approved webhook processing.

## Structure

- `jobs/`: job definitions, retry policies, and queue bindings
- `tasks/`: scheduled and periodic task implementations
- `tests/`: unit and integration tests for background jobs

Use Redis-backed jobs with retries, idempotency, dead-letter visibility, and structured logs. Never put payment or order-authorisation logic exclusively in a worker.
