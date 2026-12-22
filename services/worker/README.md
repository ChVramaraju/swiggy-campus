# Background worker

Own asynchronous tasks that should not run inside request/response handlers: notification delivery, queue snapshot refresh, scheduled order reminders, expiry cleanup, analytics aggregation and approved webhook processing. Use Redis-backed jobs with retries, idempotency, dead-letter visibility and structured logs. Never put payment or order-authorisation logic exclusively in a worker.
