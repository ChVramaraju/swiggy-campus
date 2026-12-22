# Observability plan

Use structured logs with request/correlation IDs. Capture API latency, error rates, queue/job outcomes, order lifecycle transitions and adapter failures. Avoid logging raw personal data, access tokens, payment data or full student conversations by default.

Proposed stack: standard Python structured logging and OpenTelemetry instrumentation first; external metrics/tracing provider can be selected later. Define retention and access controls before enabling production telemetry.
