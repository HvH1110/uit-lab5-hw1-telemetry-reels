import { describe, expect, it } from 'vitest';
import {
  calcZoneDelta,
  EvidenceReelSchema,
  getTelemetryBadge,
} from '../reelContract';

describe('Lab 5 HW1 — Shared Recoil Telemetry Contract', () => {
  it('classifies NOMINAL (>=59.4), MARGINAL (55..59.39), and DESYNC (<55) fps badges', () => {
    expect(getTelemetryBadge(60.0)).toBe('NOMINAL');
    expect(getTelemetryBadge(59.4)).toBe('NOMINAL');
    expect(getTelemetryBadge(59.3)).toBe('MARGINAL');
    expect(getTelemetryBadge(55.0)).toBe('MARGINAL');
    expect(getTelemetryBadge(54.9)).toBe('DESYNC');
  });

  it('computes deterministic zone recoil variance', () => {
    expect(calcZoneDelta(14.2, 'SEA')).toBeCloseTo(0.2, 2);
    expect(calcZoneDelta(14.2, 'KR')).toBeCloseTo(-0.3, 2);
  });

  it('validates EvidenceReelSchema with strict numeric endorsements >= 0', () => {
    const valid = EvidenceReelSchema.safeParse({
      _id: 'reel-himass-01',
      title: 'Himass Round 7 Handcam 60fps POV',
      player: 'Himass',
      stage: 'PGS Finals',
      banTimestamp: '2026-09-23T14:00:00.000Z',
      videoUrl: 'https://cdn.example.com/reels/himass-r7.mp4',
      fps: 60.0,
      verticalRecoilDeg: 14.2,
      syncOffsetMs: 0,
      zone: 'SEA',
      endorsements: 42,
      createdAt: '2026-09-24T08:00:00.000Z',
    });
    expect(valid.success).toBe(true);

    const bad = EvidenceReelSchema.safeParse({
      _id: 'reel-bad',
      title: 'Invalid negative counter',
      player: 'TanVuu',
      stage: 'PGS Finals',
      banTimestamp: '2026-09-23T14:00:00.000Z',
      videoUrl: 'https://cdn.example.com/reels/bad.mp4',
      fps: 60,
      verticalRecoilDeg: 14.2,
      syncOffsetMs: 0,
      zone: 'SEA',
      endorsements: -5,
      createdAt: '2026-09-24T08:00:00.000Z',
    });
    expect(bad.success).toBe(false);
  });
});
