# Lab 5 Homework 1 — Rules & Interface Contract

## 1. Shared Contract (`shared/src/reelContract.ts`)
- `TelemetryBadge = 'NOMINAL' | 'MARGINAL' | 'DESYNC'`
- `getTelemetryBadge(fps: number): TelemetryBadge` (`>= 59.4` -> `'NOMINAL'`, `>= 55` -> `'MARGINAL'`, else `'DESYNC'`)
- `calcZoneDelta(verticalRecoilDeg: number, zone: 'SEA' | 'KR' | 'EU' | 'NA'): number` (pure deterministic variance against zone baseline)
- `EvidenceReelDto`: `_id`, `title`, `player` (`'Himass' | 'TanVuu'`), `stage`, `banTimestamp`, `videoUrl`, `fps`, `verticalRecoilDeg`, `syncOffsetMs`, `zone`, `endorsements`, `createdAt`

## 2. HTTP API (`server/src/app.ts`)
| Method & Path | Behavior | Status |
|---|---|---|
| `GET /api/v2/reels` | Lists reels sorted `{ createdAt: -1, endorsements: -1 }` via `.lean()` | `200 EvidenceReelDto[]` |
| `PATCH /api/v2/reels/:id/endorse` | Idempotent atomic `$inc` using `AppealSignature` (`{ reelId, voterHash }` unique) | `200 EvidenceReelDto` · `409 { error: 'Duplicate endorsement' }` on `E11000` · `404` if missing |
| `POST /api/v2/reels/:id/signatures` | Same idempotent atomic `$inc` lifecycle (Slide 30 route contract) | `201 EvidenceReelDto` · `409` on `E11000` · `404` if missing |
