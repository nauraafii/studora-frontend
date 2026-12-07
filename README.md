# Studora

Studora is a study workspace web application for university students. This repository contains the Next.js frontend prototype and minimal HTTP scaffolding. All user-facing copy and URL route slugs are currently in Indonesian, while code identifiers and documentation follow English conventions.

## Interface Preview

![Studora dashboard in light theme with sample learning data](docs/screenshots/dashboard.png)

<sub>Dashboard preview using the built-in sample learning pack. Study records in this prototype remain local to the browser.</sub>

<details>
<summary>View dark theme, global AI assistant, mobile workflow, and all 12 screens</summary>

### Empty workspace state

![Studora dashboard before adding learning materials](docs/screenshots/dashboard-empty.png)

### Global AI assistant

![Studora global AI assistant over the dashboard](docs/screenshots/assistant-ai.png)

### Mobile study workflow

<img src="docs/screenshots/material-picker-mobile.png" alt="Selecting study materials on mobile" width="300"> <img src="docs/screenshots/assistant-mobile.png" alt="Study assistant on mobile" width="300">

### Dashboard (dark theme)

![Studora dashboard in dark theme](docs/screenshots/dashboard-dark.png)

<table>
  <tr>
    <td width="50%"><strong>Material library</strong><br><img src="docs/screenshots/material-library.png" alt="Studora material library" width="100%"></td>
    <td width="50%"><strong>AI study workspace</strong><br><img src="docs/screenshots/workspace-ai.png" alt="Studora AI study workspace" width="100%"></td>
  </tr>
  <tr>
    <td width="50%"><strong>Study planner</strong><br><img src="docs/screenshots/learning-plan.png" alt="Studora study planner" width="100%"></td>
    <td width="50%"><strong>Tasks and deadlines</strong><br><img src="docs/screenshots/task-deadline.png" alt="Studora tasks and deadlines" width="100%"></td>
  </tr>
  <tr>
    <td width="50%"><strong>Quizzes and exercises</strong><br><img src="docs/screenshots/quiz-exercise.png" alt="Studora quizzes and exercises" width="100%"></td>
    <td width="50%"><strong>Notes and summaries</strong><br><img src="docs/screenshots/notes-summaries.png" alt="Studora notes and summaries" width="100%"></td>
  </tr>
  <tr>
    <td width="50%"><strong>AI agents</strong><br><img src="docs/screenshots/agent-ai.png" alt="Studora AI agents" width="100%"></td>
    <td width="50%"><strong>Study history</strong><br><img src="docs/screenshots/history-sessions.png" alt="Studora study history" width="100%"></td>
  </tr>
  <tr>
    <td width="50%"><strong>Notifications</strong><br><img src="docs/screenshots/notifications.png" alt="Studora notifications" width="100%"></td>
    <td width="50%"><strong>Settings</strong><br><img src="docs/screenshots/settings.png" alt="Studora settings" width="100%"></td>
  </tr>
  <tr>
    <td width="50%"><strong>Help and support</strong><br><img src="docs/screenshots/help.png" alt="Studora help and support" width="100%"></td>
    <td width="50%"><strong>Account access</strong><br><img src="docs/screenshots/login-page.png" alt="Studora account access page" width="100%"></td>
  </tr>
</table>

</details>

## Current Scope and Persistence Boundary

### Implemented in the browser

- **Local file storage**: Import `PDF`, `DOCX`, `PPTX`, and `TXT` files up to 50 MB into IndexedDB (`studora-local-files`).
- **Local study state**: Create notes, complete built-in sample quizzes, schedule study sessions, track task deadlines, and review study metrics. Application metadata and preferences persist in `localStorage` under `studora-app-state` (schema version 6).
- **Opt-in sample dataset**: Load or clear the built-in sample learning pack from the Materials page (`/pustaka-materi`) without affecting user-created records.

### Not connected yet

- Cross-device synchronization, authentication/SSO, cloud object storage, calendar sync, and live support.
- External AI inference or document parsing. Starting a study session stores a simulated conversation locally; `POST /api/chat` returns a static simulation string, and `GET /api/health` checks Next.js process liveness only.

See [docs/backend-progress.md](docs/backend-progress.md) for API scaffolding status and [docs/architecture.md](docs/architecture.md) for frontend structure.

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript 5.9
- **Styling & UI**: Tailwind CSS v4, Radix UI primitives, Lucide icons, Framer Motion
- **State & Charts**: Zustand (`persist` middleware), Recharts
- **Testing**: Playwright, `@axe-core/playwright`

## Project Structure

```text
.
├── .github/workflows/   # CI pipeline (typecheck, build, Playwright E2E)
├── docs/                # Architecture notes, backend status, and UI screenshots
├── e2e/                 # Playwright end-to-end and accessibility suites
├── public/              # Local fonts and static images
└── src/
    ├── app/             # App Router pages ((auth), (dashboard)) and API routes
    ├── components/      # Screen views and reusable UI modules
    ├── lib/             # Zustand store, IndexedDB wrapper, sample data, helpers
    └── server/          # Shared HTTP response envelope helpers
```

## Local Development

**Prerequisites**: Node.js `>= 20.9.0` and `npm`.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Serve the production build |
| `npm run typecheck` | Run `tsc --noEmit` across the codebase |
| `npm run test:e2e` | Run Playwright E2E and accessibility tests |
| `npm run test:e2e:report` | Open the generated Playwright HTML report |

## Verification and CI

Install Chromium once before running Playwright locally:

```bash
npx playwright install chromium
npm run typecheck
npm run build
npm run test:e2e
```

GitHub Actions (`.github/workflows/frontend-ci.yml`) runs `npm run typecheck`, `npm run build`, and `npm run test:e2e` on pushes to `main` and on pull requests.

## Documentation

- [Frontend Architecture](docs/architecture.md)
- [Backend Foundation Progress](docs/backend-progress.md)
