# Development guide

## Start here
1. Read the root README and [system architecture](ARCHITECTURE.md).
2. Read your workstream README and structure guide.
3. Confirm the current API and data contracts before building dependent modules.
4. Work only on your assigned feature branch.
5. Open a pull request into `develop`; keep `main` release-ready.

## Local dependencies
Install Git, Node.js LTS, Python 3.13 and Docker. Copy `.env.example` to `.env` and replace values only with local development credentials. Start PostgreSQL and Redis:

```bash
docker compose up -d postgres redis
docker compose ps
```

### Frontend (`apps/web`)

```bash
cd apps/web
cp .env.example .env.local
npm install
npm run dev
```

Run `npm run typecheck`, `npm run lint`, and `npm run build` inside `apps/web` before opening a pull request. Backend, database migrations, and AI/ML service run commands will be added as those workstreams commit their manifests.

## Engineering gates
- Format, lint, type-check and test changed code.
- Keep API contracts and migrations in sync.
- Use synthetic fixtures only.
- Verify campus isolation and role permissions.
- Confirm all demo integrations are explicitly labelled.
- Include screenshots or recordings for material UI changes.
