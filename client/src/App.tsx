import { useEffect, useState } from 'react';
import type { EvidenceReelDto } from '@lab5-hw1/shared';
import { ReelsFeed } from './components/ReelsFeed';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3005';

const FALLBACK_REELS: EvidenceReelDto[] = [
  {
    _id: 'demo-himass-01',
    title: 'Himass 60fps Handcam POV — PGS Finals Game 3',
    player: 'Himass',
    stage: 'PGS Finals',
    banTimestamp: '2026-09-23T14:00:00.000Z',
    videoUrl: 'https://cdn.example.com/reels/himass-pgs-g3.mp4',
    fps: 60.0,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
    zone: 'SEA',
    endorsements: 124,
    createdAt: '2026-09-24T08:00:00.000Z',
  },
  {
    _id: 'demo-tanvuu-02',
    title: 'TanVuu Handcam Telemetry — Qualifier Round 7',
    player: 'TanVuu',
    stage: 'Qualifier',
    banTimestamp: '2026-09-23T14:00:00.000Z',
    videoUrl: 'https://cdn.example.com/reels/tanvuu-q-r7.mp4',
    fps: 59.6,
    verticalRecoilDeg: 14.4,
    syncOffsetMs: 1,
    zone: 'KR',
    endorsements: 98,
    createdAt: '2026-09-24T07:00:00.000Z',
  },
];

export default function App() {
  const [reels, setReels] = useState<EvidenceReelDto[]>(FALLBACK_REELS);
  const [endorsedIds, setEndorsedIds] = useState<Set<string>>(() => new Set());
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/api/v2/reels`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<EvidenceReelDto[]>) : null))
      .then((items) => {
        if (!controller.signal.aborted && items && items.length > 0) {
          setReels(items);
        }
      })
      .catch(() => {
        // Offline demo fallback remains active
      });
    return () => controller.abort();
  }, []);

  const handleEndorse = async (reelId: string) => {
    setStatusMsg(null);
    if (endorsedIds.has(reelId)) {
      setStatusMsg('Already endorsed this reel (idempotency guard).');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/v2/reels/${reelId}/endorse`, {
        method: 'PATCH',
        headers: { 'x-voter-uid': 'browser-demo-voter' },
      });

      if (res.status === 409) {
        setEndorsedIds((prev) => new Set(prev).add(reelId));
        setStatusMsg('Duplicate endorsement rejected (HTTP 409 Conflict).');
        return;
      }

      if (res.ok) {
        const updated = (await res.json()) as EvidenceReelDto;
        setReels((prev) => prev.map((r) => (r._id === reelId ? updated : r)));
        setEndorsedIds((prev) => new Set(prev).add(reelId));
        return;
      }
    } catch {
      // Offline demo increment when API is not running
      setReels((prev) =>
        prev.map((r) =>
          r._id === reelId ? { ...r, endorsements: r.endorsements + 1 } : r
        )
      );
      setEndorsedIds((prev) => new Set(prev).add(reelId));
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>#JusticeForHimassTanVuu — 60fps Telemetry Reels</h1>
        {statusMsg && (
          <p className="status-banner" role="status" aria-live="polite">
            {statusMsg}
          </p>
        )}
      </header>
      <main>
        <ReelsFeed
          reels={reels}
          endorsedIds={endorsedIds}
          onEndorse={handleEndorse}
        />
      </main>
    </div>
  );
}
