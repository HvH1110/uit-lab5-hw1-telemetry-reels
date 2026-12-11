# Lab 5 Homework 1 — Task Decomposition (`#JusticeForHimassTanVuu` Telemetry Reels Platform)

**Source:** `Lab 5/Lab 5 Web.pdf`, Slides 10–12, 19, 23–25, 30

## 1. Task Analysis
| Requirement | Source | Implementation | Verified By |
|---|---|---|---|
| `100dvh` vertical scroll-snap + `object-fit: cover` | Slides 10, 19, 24 | `.reels-feed` (`height: 100dvh; scroll-snap-type: y mandatory; overflow-y: scroll;`), `.reel-video` (`object-fit: cover; width: 100%; height: 100%`) | CSS contract test + Chrome Playwright audit |
| `IntersectionObserver({ threshold: 0.75 })` auto-play/pause + teardown | Slides 10, 19, 24 | `ReelCard.tsx` guards `video.play().catch(() => setMuted(true))`, pauses offscreen, calls `observer.disconnect()` on unmount | Component test with mock `IntersectionObserver` |
| Pure CSS `@keyframes marquee` + `prefers-reduced-motion` | Slides 10, 19, 24 | GPU `translate3d` marquee + `@media (prefers-reduced-motion: reduce)` disabling animation | CSS contract test |
| `RecoilTelemetryHud` derived variance & badges | Slides 19, 30 | `useMemo(() => calcZoneDelta(verticalRecoilDeg, zone))`, badges `NOMINAL (>=59.4)`, `MARGINAL (55..59.39)`, `DESYNC (<55)` | Pure unit + component tests |
| Zero-effect derived filtering + `AbortController` | Slides 8, 19 | Filter by player (`All`/`Himass`/`TanVuu`) & stage in `useMemo`; fetch with `AbortController` cleanup | Hook & component tests |
| Mongoose 8 `EvidenceReel` + `AppealSignature` unique index + atomic `$inc` | Slides 11, 19, 25, 30 | `AppealSignature` unique `{ reelId: 1, voterHash: 1 }`; `PATCH /api/v2/reels/:id/endorse` & `POST /api/v2/reels/:id/signatures` -> insert signature -> atomic `$inc` -> `409` on `E11000` | Real MongoDB 8.2 concurrent race test (`Promise.all` 10x duplicate + 10x distinct) |
| WCAG 2.2 AA (`<button>`, `aria-pressed`, stable `_id` keys) | Slides 19, 24 | Semantic buttons (`>= 44x44px`), `aria-pressed`, `aria-label` | Component & Chrome Playwright audit |

## 2. Phases & Atomic Commits
- P0 (`docs(hw-1)`): `AGENTS.md`, `TASK_DECOMPOSITION.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`
- P1 (`init(hw-1)`): Workspaces (`shared`, `server`, `client`), TS strict, ESLint, CI, deprecation audit
- P2 (`test(hw-1)`): Failing contract tests + `verification/p2-red-tests.log`
- P3a (`feat(hw-1)`): Shared Zod telemetry contract & zone delta math
- P3b (`feat(hw-1)`): Express 5 + Mongoose 8 models, atomic `$inc` & `E11000` 409 idempotent routes
- P3c (`feat(hw-1)`): `RecoilTelemetryHud`, `ReelCard` (`IntersectionObserver`), zero-effect filtered `ReelsFeed`, `App`, `main.tsx`
- P4 (`style(hw-1)`): `100dvh` scroll-snap, `translate3d` marquee, `prefers-reduced-motion`, WCAG 44px controls
- P5 (`docs(hw-1)`): `verification/` logs (`typecheck`, `lint`, `test`, `audit:deprecations`, `build`, Chrome Playwright) + Part B audit
