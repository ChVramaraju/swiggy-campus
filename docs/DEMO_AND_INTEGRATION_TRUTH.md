# Demo and integration truth

The prototype may use local fixtures and simulated adapters to demonstrate the intended architecture. Simulation is acceptable for a hackathon prototype only when clearly disclosed.

## Required labels
- `DEMO DATA`: seeded example content.
- `SIMULATED TOOL CALL`: local mock invocation.
- `LIVE / CONNECTED`: only after a real authorised provider connection has been configured and successfully verified.

## MCP and external services
Represent integrations behind server-side adapters. Document tool name, purpose, input/output schema, authentication boundary, timeout/retry policy and provenance. Never expose MCP tokens or provider credentials in the browser. Never state that Swiggy systems are connected unless authorised endpoint access has been provided and tested.

## Transaction safety
Assistant may search, compare and prepare a cart. Order creation and payment require an explicit user confirmation. Server validates campus rules, current stock, final pricing and idempotency before committing.
