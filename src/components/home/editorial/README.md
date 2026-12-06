# BDC homepage

Only `/` uses this composition. Shared navigation, event pages, project detail
pages and tenant websites retain their own layouts. `clubData.json` remains the
source for activities, projects and publications.

Visual direction: the [NVIDIA homepage](https://www.nvidia.com/en-us/)
for clear hierarchy, image-led introductions and practical section labels.
The implementation uses BDC's own blue/white identity, original component/CSS
layouts and real club photographs. No NVIDIA assets or source are copied.
Neutral Arial/Helvetica typography is scoped to the homepage and its header;
Vietnamese headings use complete phrases, without editorial serif italics or
oversized split slogans. Dark mode uses navy surfaces, soft white text and
lighter blue links. The dataset, project statuses, publication metadata, anchor
IDs and destination links are preserved.

The five research areas and four club values live in `content.ts`. The direct
affiliation is HPC Lab (`https://hpcc.hcmut.edu.vn/`), with HCMUT retained as its
parent in homepage structured data.

Content components render on the server. The shared `AmbientEffects` accepts server-rendered
children and only enhances their DOM. The pointer glow coalesces events into one
pending animation frame, with no idle loop or React state updates. Eighteen CSS
stars animate only while the hero is visible and the document is active.
IntersectionObserver reveals each below-fold element once. Without JavaScript
or IntersectionObserver content remains visible. Reduced motion disables effects;
coarse pointers do not register pointer handlers. Effects, listeners and pending
frames are cleaned up on unmount or preference changes.

Pointer movement stamps stationary light marks into a pool of 12 elements.
Each mark fades naturally over 700 ms, including after pointer leave.
Sampling is bounded by distance (22 px), time (48 ms) and one pending animation
frame. Web Animations only animate opacity and scale; no idle frame loop runs.
Active animations are cancelled on unmount, reduced motion or hidden tabs.

The hero introduces the club alongside the existing Gen 5 group photo, loaded
with priority and explicit dimensions. All nine activities use the existing dataset,
with local WebP photos for every event. The original Google image sources were
retained as the input when optimizing the other five event photos; no replacement
imagery was invented. Images below the fold load lazily.

The project catalogue starts with BDC Hub, DutyLog, Video DeepSearch, Virtual Lab
and agent-assisted operations. The remaining research directions are grouped in
native details/summary sections: HPC/Quantum, data platforms, environment,
mobility, agriculture and AI systems. All descriptions come from the team's topic
sheet; existing foundations and future directions are distinguished in the copy.
Only BDC Hub and DutyLog have confirmed showcase/repository links; other entries
render as text without placeholder URLs. `clubData.json` owns the order and groups.
The DutyLog and BDC Hub showcases retain their own interactive previews.

Activities follow the team's newest-to-oldest timeline in the JSON array.
Big Data Day 2023/2026 and Kick-off Gen 4/5 have separate records and photos;
adding a new edition must retain earlier editions. Year End Party is labelled
2024 and the birthday event is the club's first anniversary. No exact dates
are inferred for events without a supplied date.

The homepage header shares its white/navy base surface. Five research areas
appear in a band below the hero, including Artificial Intelligence written in full.
Shared navigation retains its existing styling on other routes.

Checks:

```sh
pnpm exec eslint src/components/home/editorial 'src/app/(landing)/page.tsx'
pnpm exec tsc --noEmit
# Against a local Next dev or production server:
LANDING_SMOKE_URL=http://127.0.0.1:3219 node tests/home-landing/smoke.mjs
```

Screenshots default to `/tmp/bdc-home-landing`; override with `LANDING_SCREENSHOTS`.
`PLAYWRIGHT_CHROMIUM_EXECUTABLE` can select an existing browser installation.
These checks do not measure production bundle size, field Core Web Vitals or
performance on a physical low-end device.
