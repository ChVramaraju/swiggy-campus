# Web application structure

The web app is the presentation layer for student, vendor and college-admin journeys. Keep pages thin: route composition belongs in `app/`, reusable experience components in `components/`, domain logic in `features/`, and API access in `lib/api/`.

```text
apps/web/
├── public/                  # Static images, icons and brand assets
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── (student)/        # Student-facing routes and layouts
│   │   ├── (vendor)/         # Vendor portal
│   │   ├── (admin)/          # College admin portal
│   │   ├── api/              # Thin Next route handlers only if needed
│   │   ├── globals.css
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/               # Primitive design-system components
│   │   ├── layout/            # Header, navigation, shell
│   │   └── feedback/          # Empty, error, loading, toast states
│   ├── features/
│   │   ├── campus/            # Verification, campus context, policies
│   │   ├── discovery/         # Search, filters, menus, recommendations
│   │   ├── assistant/         # Chat, voice orb, tool activity
│   │   ├── matching/          # Consent-based food partner matching
│   │   ├── group-order/       # Shared cart and participants
│   │   ├── checkout/          # Quote and confirmation
│   │   ├── tracking/          # Order timeline and pickup QR
│   │   ├── vendor/            # Kitchen and queue console
│   │   └── admin/             # Policy and campus analytics
│   ├── lib/
│   │   ├── api/               # Typed API client and endpoint modules
│   │   ├── auth/              # Session and role helpers
│   │   ├── config/            # Runtime-safe public configuration
│   │   ├── demo/              # Explicit demo fixtures and scenarios
│   │   ├── telemetry/         # Client telemetry adapter
│   │   └── utils/
│   ├── hooks/
│   ├── stores/                # Zustand stores; UI state only
│   ├── types/
│   └── test/
├── e2e/                       # Playwright journeys
├── .env.example
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Frontend boundaries
- Do not put secrets, payment credentials or private MCP tokens in browser code.
- The backend is authoritative for campus eligibility, stock, prices, fees, queue estimates and order status.
- Keep demo fixtures under `lib/demo` and visibly label simulated responses.
- Use Zod at untrusted boundaries and generated API types where possible.
- Keep components accessible, responsive and compatible with reduced-motion preferences.
