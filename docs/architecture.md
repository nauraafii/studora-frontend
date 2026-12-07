# Frontend Architecture

This document describes the structure, client-side persistence model, and test coverage of the Studora frontend prototype.

## Routing and Pages

The application uses the Next.js App Router with two route groups under `src/app/`:

- `(dashboard)` wraps all workspace routes with the main application shell and navigation.
- `(auth)` serves standalone account access views without the workspace shell.

URL slugs and UI copy are in Indonesian, while module names, types, and documentation use English.

| Route | Screen Component Purpose |
| --- | --- |
| `/` | Main study dashboard and progress overview |
| `/pustaka-materi` | Material library, file import, and sample pack toggle |
| `/workspace-ai` | AI study session workspace (simulated output) |
| `/perencana-belajar` | Study session planner |
| `/tugas-tenggat` | Tasks and deadline tracker |
| `/kuis-latihan` | Built-in sample quizzes and exercise runner |
| `/catatan-ringkasan` | Notes and study summaries |
| `/agent-ai` | AI agent catalog view |
| `/riwayat` | Local study session history |
| `/notifikasi` | In-app notifications |
| `/pengaturan` | Workspace, privacy, and notification preferences |
| `/bantuan` | Help and support information |
| `/login` | Account access placeholder |

## Component Organization

UI code under `src/components/` is grouped by responsibility:

- `screens/` — top-level page components rendered by App Router pages.
- `dashboard/` — dashboard cards, deadline items, activity log, and weekly progress chart (`MetricCard`, `StudyPlanCard`, `WeeklyProgressChart`, `DeadlineItem`, `AIActivityLog`).
- `workspace/` — study session controls (`MaterialPicker`, `WorkflowSettings`, `AgentSelectorToggle`).
- `assistant/` — global modal assistant (`AssistantPanel`).
- `layout/` — persistent navigation and shell wrappers (`AppShell`, `Sidebar`, `TopNav`, `UserProfile`, `AnimatedContent`).
- `shared/` — reusable UI patterns (`PageHeading`, `FilterTabs`, `SearchInput`, `StatusBadge`, `EmptyState`).
- `ui/` — base primitives built over Radix UI and Tailwind CSS (`button`, `card`, `dialog`, `dropdown-menu`, `input`, `progress`, `switch`, `tabs`, `badge`).

## Client-Side State and Storage

Because no backend database is connected yet, all workspace state and uploaded files stay in the browser:

- **Application state (`src/lib/store.ts`)**: A Zustand store using `persist` middleware backed by `localStorage` under the key `studora-app-state` (schema `version: 6`). Hydration is deferred (`skipHydration: true`), incremental migrations upgrade persisted state across versions 1 through 6, and storage read failures dispatch a `"studora-storage-error"` `window` event so the UI can report errors instead of displaying a false empty state.
- **Binary file storage (`src/lib/local-files.ts`)**: An IndexedDB wrapper using database `studora-local-files` and object store `materials` with `saveLocalFile`, `getLocalFile`, `deleteLocalFile`, and `clearLocalFiles`.
- **Sample dataset (`src/lib/mock-data.ts`)**: Authored sample items (`agents`, `materials`, `notes`, `quizzes`, `studySessions`, `tasks`). Sample records are tagged with `origin: "sample"` so users can load or remove the sample pack cleanly without deleting locally created items.

## API Route Boundaries

Two minimal Route Handlers live under `src/app/api/`:

- `GET /api/health` (`src/app/api/health/route.ts`) returns a process liveness payload.
- `POST /api/chat` (`src/app/api/chat/route.ts`) returns a simulated `text/plain` response for prototype chat flows.
- `src/server/http/api-response.ts` defines the `ApiSuccess<T>` and `ApiFailure` JSON response envelopes.

See [backend-progress.md](backend-progress.md) for current backend boundaries and the planned integration sequence.

## Automated Testing

Playwright suites in `e2e/` run against the Next.js server (`playwright.config.ts`) and cover:

- `responsive-and-accessibility.spec.ts` — viewport reflow across mobile, tablet, and desktop in light/dark themes, plus `axe-core` accessibility checks.
- `accent-palette.spec.ts` — contrast checks for the yellow accent tokens across themes.
- `assistant-modal.spec.ts` — modal focus trapping, focus restoration, scroll locking, and mobile viewport bounds.
- `navigation-active-state.spec.ts` — active link styling across direct and grouped routes.
- `storage-hydration.spec.ts` — hydration loading state and storage-error handling.
- `visual-harmony.spec.ts` — dashboard layout compactness, planner scroll cues, and reduced-motion hydration safety.
