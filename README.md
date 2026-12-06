# BDCHub Frontend

The official web interface for the **BDC Platform - AI-Powered Microservices LMS**. This application provides a minimalist, high-performance user experience built with Next.js, specifically designed for the Big Data Club ecosystem.

## Overview

This repository houses the frontend layer that interacts with multiple microservices, including Auth, LMS, and AI-driven agents. It follows a "Basic is the Best" design philosophy, focusing on formal aesthetics and functional clarity.

### Core Modules
* **Learning Management System (LMS):** Comprehensive tools for course navigation, interactive quizzes, and flashcard-based learning.
* **Authoring context:** Studio and course question generation select whole courses, chapters or lessons (text, documents, video and images). The shared curriculum picker sends IDs; LMS authorizes and resolves canonical material. Knowledge nodes and chunks are internal AI details. Deploy the LMS authoring-context endpoint and AI curriculum generation support before this UI.
* **AI Mentor & Assistant:** Integrated intelligent agents providing personalized study plans and real-time concept explanations.
* **Retrieval references:** The source list distinguishes retrieved excerpts from explicitly cited sources. Clicking a title previews the stored excerpt; authenticated LMS lookups resolve course, chapter and lesson on demand without exposing file URLs. The lesson opens in a separate tab to preserve chat, with PDF page navigation when a valid page number exists. Old sources without a lesson ID offer excerpt-only previews; stored excerpts may be shortened or older than the current document. No additional indexing or database migration is required.
* **Own-model MCP authoring:** `/mcp/studio`, `/mcp/flashcards` and `/mcp/authoring` offer small tool catalogs for external agents. Course drafts use the shared deterministic Studio renderer; personal cards use the existing library and neural speech gateway.
* **Studio project recovery:** Studio lists the signed-in owner’s recent projects for the current course. Reopening from the course menu resumes an active job; a `?project=` link opens that project first. Status polling retries connection failures; accepted jobs run in the AI worker independently of the tab. Project discovery and status reads never enqueue work. Deploy the AI `GET /studio/projects?course_id=...` endpoint alongside this UI.
* **Temporary video delivery:** MP4/audio/video ZIP expire ten minutes after ready. HTML/storyboard remain private source artifacts. Users download MP4 or explicitly upload to the admin-managed shared YouTube channel; a processed unlisted/public link is attached to a course draft. Personal-channel uploads are performed after downloading. Admin must reconnect the shared channel after the V022 rollout; tokens now persist encrypted in the AI database.
* **Admin Dashboard:** Centralized management for user roles, system permissions, and LLM provider configurations.
* **Community Chat:** Theme-aware channels and direct messages with mobile navigation, per-account browser preferences, bounded message history and reconnect recovery. Administrators manage access at `/settings/chat-roles`.
* **Events & Hackathon:** Dedicated landing pages and registration systems for club activities like Hackathon 2025.

## Tech Stack

AI Cowork shares the workspace on widths of at least 1024px, with a 320–600px
resizable panel and at least 640px reserved for the workspace. Narrower layouts
switch between content and chat while keeping both mounted. Resize uses pointer
capture and a CSS variable per animation frame; preferences save on release.
Navigation/course headers respond to their containers. The regression suite
includes a browser fixture covering resize, focus, drafts, iframe/scroll state,
compact mode and blocked storage without production APIs.
The compact curriculum list uses a Radix dialog portal with its own bounded
scroll area, so it stays above navigation and the final lesson remains reachable.
Chat mode buttons keep short labels; explanations remain in tooltips/details.

* **Framework:** Next.js (App Router)
* **Language:** TypeScript
* **Styling:** Tailwind CSS
* **Authentication:** NextAuth.js with Google OAuth2 support/authOptions.ts]
* **LMS files:** `/files/...` rewrites to the `/api/files/...` BFF, which resolves the NextAuth session and forwards the user's access token. Production ingress must send `/files` to frontend without stripping the prefix. LMS enforces file permissions; responses remain private/no-store and preserve PDF/video byte ranges.
* **State Management:** React Context & Hooks

## Getting Started

### Prerequisites
* Node.js 18.x or higher
* npm or yarn

### Local Development
1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/Big-Data-Club/BDCHub---Frontend.git](https://github.com/Big-Data-Club/BDCHub---Frontend.git)
    cd BDCHub---Frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Configure Environment Variables:**
    Create a `.env.local` file in the root directory and update the backend service URLs:
    ```bash
    cp .env.example .env.local
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

## Containerization

CI ownership: pull requests and `dev` pushes run frontend checks here. On `main`,
`Publish Docker Image` runs the Docker/Next.js production build once and publishes
`bdc-frontend:<commit SHA>` with a shared layer cache. It does not deploy K3s.
CoreApplication pins that SHA as its frontend submodule and reuses the published
image in its single production rollout; it does not rebuild frontend. Publish
this repository's commit before pushing the corresponding parent pointer.

You can run the frontend standalone using Docker for consistency across environments.

```bash
docker-compose -f docker-compose.frontend.yml up -d

```

The application will be accessible at `http://localhost:3000`.

## Environment Variables

The following variables are required for full system functionality:

* `BACKEND_URL`: Primary Auth and Management service endpoint.
* `LMS_API_URL`: Go-based LMS backend endpoint.
* `AI_SERVICE_URL`: FastAPI-based AI service endpoint.
* `NEXTAUTH_SECRET`: Secret key for session encryption.
* `NEXT_PUBLIC_GOOGLE_CLIENT_ID`: Google OAuth client ID.

## Development Standards

### Organization UI

Active organizations have a home at `/<slug>` and reuse services at
`/<slug>/lms`, `/<slug>/chat`, `/<slug>/labs` and `/<slug>/knowledge-farm`.
Branding comes from the organization record; protected tenant UI requires
membership and retains existing service authorization. See
[tenant routing](src/features/tenant-landing/README.md) for navigation helpers,
new service registration, logo compatibility and checks.

* **Linting:** All code must pass ESLint checks before submission.
* **Git Workflow:** Follow the `feature/` and `fix/` naming conventions for branches.
* **UI/UX:** Adhere to the club's "Minimal & Formal" design rhythm.

### Frontend regression checks

`npm run test:foundations` exercises HTTP failure semantics, auth/cache invalidation,
upload contracts, request ordering, section loading and profile lifecycle using
synthetic dependencies. No backend or browser is needed.

`npm run test:regression` also runs the existing domain suites. It requires Python 3
for Lab examples and a Playwright Chromium installation for XML import. Set
`PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use an existing Chromium binary when needed.
Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` before integration.

With a local production server running, `node tests/frontend-refactor/smoke.cjs`
checks authenticated question-bank search, Lab forms/runtime saves and hydration.
Set `FRONTEND_SMOKE_URL` (default `http://127.0.0.1:3219`) and
`FRONTEND_SMOKE_SECRET` to that server's dedicated local `NEXTAUTH_SECRET`.
It intercepts browser APIs with synthetic fixtures and blocks external requests.
The DutyLog interaction/responsive check is `node tests/dutylog-project/smoke.mjs`.

Content reads deduplicate in-flight requests only; they do not retain resolved
content indefinitely. Upload callers share `services/lms/fileService.ts`. Session
metadata is enriched only for the current identity; persisted browser profiles
cannot establish authentication. These boundaries must be preserved during further
performance work.

---

© 2026 Big Data Club - HCMUT. All rights reserved.

### Nông trại kiến thức

`/knowledge-farm` is an authenticated educational farm game, reached from the
main navigation. Set server-side `FARM_SERVICE_URL` (default
`http://farm-service:8087`). The BFF forwards the session access token, enforces
same-origin POST requests and exposes only farm routes. Configure NEXTAUTH_URL
with the public origin, including the local development port.

Six starter plants/animals include real-world learning cards with sources.
Each harvest requires a quiz or typed recall flashcard. Farm-awarded points
are asynchronous; `/api/farm/score` reads the canonical Auth total using only
the session user ID, and the UI refreshes it every 15 seconds. There are
no real-farm bookings, IoT, commerce or per-action AI generation. Quiz questions
come from enrolled LMS courses, and flashcards from the learner's LMS library.
Original sprite source
is recorded in `public/knowledge-farm/ATTRIBUTION.md`.

### Teacher quiz management

Teacher quiz management displays full questions, answer choices, accepted answers
and explanations. Edits preserve question order and restore the saved required
flag. Deploy LMS support for optional `answer_options` / `correct_answers` in
`PUT /questions/:questionId` before this UI; existing choice IDs are preserved.
Regression checks: `node tests/quiz-management.test.cjs`.

### AI Studio and neural flashcard speech

Studio creates HTML/SVG slides exported to PDF, Markdown lessons/reports, and
narrated MP4 videos with native 16:9/9:16 layouts. The teacher reviews the narrative,
scene plan and final artifacts before publishing. Project URLs preserve the ID to
resume polling after navigation. PDF/HTML/storyboard/QA/source files are downloadable
as a bundle; Studio no longer exports PPTX. Existing MCP tools are unchanged.

Flashcard review defaults to neural speech configured by the admin's
`text_to_speech` gateway binding; browser speech is an explicit alternative. The BFF
injects session identity, rejects cross-origin speech POSTs and proxies owner-scoped
job/audio reads. It sends card IDs and front/back selection, never trusted client text.
Deploy AI migrations V020/V021 and the updated AI HTTP/worker image before this UI.
The worker image supplies Chromium/FFmpeg; actual TTS needs an operator-added key
and, for ElevenLabs, a valid voice ID.

### Quiz results and AI insights

From teacher quiz management, open **Thống kê kết quả**. The results dashboard uses
existing LMS light/dark tokens, score and question charts, answer selection counts,
learner summaries, individual attempt answers, browser visibility aggregates and
CSV export of the current filtered page. Fully graded submitted attempts contribute to score averages;
repeat attempts count separately. Browser visibility remains advisory.

**AI phân tích kết quả** starts a worker job and resumes status polling after page
navigation within the session. Admins assign a model to `quiz_insights`; bootstrap
registers and warms this task. Deploy AI migration V024 plus AI HTTP/worker, then LMS
results/insights endpoints before this frontend. Lists use independent server pagination (50 rows) and debounced search; the
whole-quiz summary stays independent of the selected page. Report pages cache for
15 seconds; AI jobs are reused for five minutes across clients, and status polling
backs off to ten seconds. Charts and answer details load separately.
Analysis uses anonymized aggregate
statistics and provides teaching suggestions rather than individual misconduct claims.
