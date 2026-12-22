# Web Application Structure

The web app is the presentation layer for student, vendor, and college-admin journeys. Keep pages thin: route composition belongs in `src/app/`, reusable primitives and shells in `src/components/`, domain modules in `src/features/`, and typed API/config/demo helpers in `src/lib/`.

```text
apps/web/
├── public/                   # Static images, icons, and fonts
│   ├── images/
│   ├── icons/
│   └── fonts/
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── (student)/        # Student routes (campus, assistant, discover, matching, group-order, checkout, tracking)
│   │   ├── (vendor)/         # Vendor portal (/vendor)
│   │   ├── (admin)/          # College admin portal (/admin)
│   │   ├── integrations/     # Integration provenance & trace console
│   │   ├── api/              # Thin Next route handlers only if needed
│   │   ├── layout.tsx        # Root layout, fonts, theme & query providers
│   │   ├── page.tsx          # Branded foundation home page
│   │   ├── loading.tsx       # Root loading boundary
│   │   ├── error.tsx         # Root error boundary
│   │   ├── not-found.tsx     # Root 404 page
│   │   └── globals.css       # Design tokens & Tailwind CSS theme
│   ├── components/
│   │   ├── ui/               # Accessible primitive design-system components
│   │   ├── layout/           # Header, navigation, shell, skip-link
│   │   └── feedback/         # Empty, error, loading, and toast wrappers
│   ├── features/
│   │   ├── campus/           # Verification, campus context, operating policies
│   │   ├── discovery/        # Search, filters, menus, recommendations
│   │   ├── assistant/        # Chat, voice orb, tool activity
│   │   ├── matching/         # Consent-based food partner matching
│   │   ├── group-order/      # Shared cart and participants
│   │   ├── checkout/         # Server quote and explicit confirmation
│   │   ├── tracking/         # Order timeline and pickup QR
│   │   ├── vendor/           # Kitchen and queue console
│   │   └── admin/            # Policy and campus analytics
│   ├── lib/
│   │   ├── api/              # Typed API client and endpoint modules
│   │   ├── auth/             # Session and role helpers
│   │   ├── config/           # Runtime-safe public configuration (site.ts)
│   │   ├── demo/             # Explicit demo fixtures and provenance helpers
│   │   ├── telemetry/        # Client telemetry adapter
│   │   └── utils/            # Shared utilities (cn.ts)
│   ├── hooks/                # Reusable React hooks
│   ├── stores/               # Zustand stores (client UI state only)
│   ├── types/                # Shared frontend TypeScript types
│   └── test/                 # Vitest setup and test utilities
├── e2e/                      # Playwright end-to-end tests
├── .env.example              # Public environment template
├── eslint.config.mjs         # ESLint flat config
├── next.config.ts            # Next.js configuration
├── package.json              # Frontend dependencies and scripts
├── postcss.config.mjs        # PostCSS / Tailwind CSS plugin
├── prettier.config.mjs       # Prettier + Tailwind formatting config
├── tsconfig.json             # TypeScript strict configuration
├── README.md
└── STRUCTURE.md
```

## Frontend Boundaries

- Do not put secrets, payment credentials, or private MCP tokens in browser code.
- The backend is authoritative for campus eligibility, stock, prices, fees, queue estimates, and order status.
- Keep demo fixtures under `src/lib/demo/` and visibly label simulated responses.
- Use Zod at untrusted boundaries and generated API types from `packages/contracts` where possible.
- Keep components accessible, responsive, keyboard-operable, and compatible with reduced-motion preferences.
