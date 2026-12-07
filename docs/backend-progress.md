# Backend Foundation Progress

This repository is currently a frontend-only prototype with minimal HTTP scaffolding. It does not include a database, authentication provider, object storage, background worker, or live AI provider.

## Implemented HTTP Scaffolding

- **`GET /api/health`** (`src/app/api/health/route.ts`): Process liveness endpoint (`dynamic = "force-dynamic"`). Returns `{ "data": { "status": "ok", "service": "studora-api", "timestamp": "<ISO-8601>" } }` with `Cache-Control: no-store`. It checks only that the Next.js process responds and does not verify downstream services.
- **Shared JSON response envelope** (`src/server/http/api-response.ts`): `apiSuccess` wraps payloads in `{ "data": T }` and `apiFailure` wraps errors in `{ "error": { "code", "message" } }`. Both helpers set `Cache-Control: no-store` by default.
- **`POST /api/chat`** (`src/app/api/chat/route.ts`): Unauthenticated `text/plain` simulation endpoint used by the prototype workspace UI. It echoes a static simulated agent response and does not invoke any external AI model.

## Deliberately Unwired Systems and Guardrails

The codebase deliberately omits persistence and external integrations until backend ownership rules are settled:

- No database, ORM, SSO tenant, object storage, queue/worker, or AI provider is configured.
- Domain endpoints must not return invented persisted records before storage schemas and ownership checks exist.
- Account, AI, and support screens must continue to report unavailable backend services accurately until live endpoints are wired.

## Client-Side Prototype Boundary

For new browsers, the application starts empty:

- Users can import `PDF`, `DOCX`, `PPTX`, and `TXT` files up to 50 MB into IndexedDB (`studora-local-files`) or opt into the built-in sample learning pack.
- Notes, sample quiz attempts, study sessions, tasks, and preferences are stored locally in `localStorage` (`studora-app-state`, schema version 6).
- No uploaded file or study record is sent to or synchronized with a backend server.

## Backend Integration Roadmap

1. Define campus identity/SSO mapping and user ownership rules.
2. Select and pin database/ORM versions; add schema definitions, migrations, and deterministic seed data.
3. Implement authenticated profile and materials endpoints with ownership checks.
4. Add private file upload storage and processing status tracking.
5. Add durable workflow runs and worker state transitions, then connect the Workspace UI.

Before connecting a real AI provider or user materials, protect `POST /api/chat` with authentication and request limits, and replace its simulation response with the agreed workflow contract.
