# Lab 5 Homework 1 — AI Failure Audit

## Part A — Legacy Lab 5 & Slide-Code Review (Slides 10–12, 19, 24–25, 30)

### HW1-A1 — Read-modify-write race condition & `likes: String` schema bug (Legacy Slides 11–12)
- **Prompt / Context:** Implementing endorsement counter in Express + Mongoose.
- **Faulty Output:** `likes: String` in schema + `const reel = await Reel.findById(id); reel.endorsements++; await reel.save();`
- **Root Cause:** Storing counters as strings breaks numeric sorting/math; read-modify-write loses updates under concurrent bursts and permits duplicate endorsements from the same voter.
- **Verified Fix:** Typed `endorsements: { type: Number, default: 0, min: 0 }`, created `AppealSignature` with compound unique index `{ reelId: 1, voterHash: 1 }`, and executed atomic `EvidenceReel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`, returning HTTP `409` on MongoDB `E11000`.

### HW1-A2 — Unhandled `video.play()` rejection & leaked `IntersectionObserver`
- **Prompt / Context:** Auto-playing 60fps handcam reels when scrolling into viewport.
- **Faulty Output:** `if (entry.isIntersecting) videoRef.current.play();` without `.catch()` or `observer.disconnect()`.
- **Root Cause:** Browsers reject unmuted `video.play()` promises (`NotAllowedError`), causing unhandled promise rejections; omitting `observer.disconnect()` leaks observers on route changes.
- **Verified Fix:** Guarded `videoRef.current?.play().catch(() => setMuted(true))`, paused offscreen, and returned `() => observer.disconnect()` in cleanup.

### HW1-A3 — Dead `react-ticker` & missing `prefers-reduced-motion` safeguard
- **Prompt / Context:** Implementing the telemetry ticker strip on reels.
- **Faulty Output:** Installing deprecated `react-ticker` (incompatible with React 19).
- **Root Cause:** `react-ticker` is unmaintained and triggers peer-dep/runtime failures in React 19.
- **Verified Fix:** Pure CSS `@keyframes marquee` using GPU-composited `translate3d` plus `@media (prefers-reduced-motion: reduce)` disabling motion.

## Part B — Implementation & Verification Failures

### HW1-B1 — Strict ESLint `@typescript-eslint/no-non-null-assertion` in test fixture indexing
- **Prompt / Context:** Running `npm run lint` under `tseslint.configs.strict` with `noUncheckedIndexedAccess: true`.
- **Faulty Output:** `TelemetryReels.test.tsx:111` used `SAMPLE_REELS[0]!` non-null assertion.
- **Root Cause:** Under `noUncheckedIndexedAccess`, array indexing returns `T | undefined`, and strict ESLint forbids `!` non-null assertions.
- **Verified Fix:** Guarded with explicit runtime check (`const firstReel = SAMPLE_REELS[0]; if (!firstReel) throw new Error(...);`). `npm run lint` passed with 0 errors.
