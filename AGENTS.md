# AGENTS.md — Lab 5 Homework 1 (`uit-lab5-hw1-telemetry-reels`)

## Approved Stack
- Frontend: React 19 (`createRoot`), TypeScript strict mode, Zod v4, pure CSS scroll-snap (`100dvh`), `IntersectionObserver` (`threshold: 0.75`), CSS `@keyframes marquee` with `prefers-reduced-motion`
- Backend: Express 5 (native async error handling), Mongoose 8 (`EvidenceReel` + `AppealSignature` compound unique index `{ reelId, voterHash }`), atomic `$inc`, SHA-256 voter fingerprint

## Mandatory Verification Pipeline
1. `npm run typecheck` — 0 errors
2. `npm run lint` — 0 errors
3. `npm test` — all unit + real MongoDB 8.2 concurrency/E11000 tests pass
4. `npm run audit:deprecations` — 0 banned API violations
5. `npm run build` — clean production bundle

## Strictly Forbidden Patterns
- DO NOT install or import `react-ticker`, `@material-ui/*`, `styled-components`, or `phosphor-react`
- DO NOT use read-modify-write (`findById` -> `endorsements++` -> `save()`) — always use atomic `$inc`
- DO NOT use Mongoose 5 callbacks or deprecated `useNewUrlParser`/`useUnifiedTopology` flags
- DO NOT store filtered clips in secondary `useEffect` hooks — derive via `useMemo` during render
