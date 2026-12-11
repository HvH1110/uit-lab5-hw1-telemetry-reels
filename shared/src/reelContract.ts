import { z } from 'zod';

export type TelemetryZone = 'SEA' | 'KR' | 'EU' | 'NA';
export type TelemetryBadge = 'NOMINAL' | 'MARGINAL' | 'DESYNC';

const ZONE_BASELINES: Record<TelemetryZone, number> = {
  SEA: 14.0,
  KR: 14.5,
  EU: 14.1,
  NA: 14.3,
};

export function getTelemetryBadge(fps: number): TelemetryBadge {
  if (fps >= 59.4) return 'NOMINAL';
  if (fps >= 55) return 'MARGINAL';
  return 'DESYNC';
}

export function calcZoneDelta(verticalRecoilDeg: number, zone: TelemetryZone): number {
  const baseline = ZONE_BASELINES[zone];
  return Number((verticalRecoilDeg - baseline).toFixed(2));
}

export const EvidenceReelSchema = z.object({
  _id: z.string().min(1),
  title: z.string().trim().min(1),
  player: z.enum(['Himass', 'TanVuu']),
  stage: z.string().trim().min(1),
  banTimestamp: z.string().datetime(),
  videoUrl: z.string().url(),
  fps: z.number().positive(),
  verticalRecoilDeg: z.number(),
  syncOffsetMs: z.number(),
  zone: z.enum(['SEA', 'KR', 'EU', 'NA']),
  endorsements: z.number().int().min(0),
  createdAt: z.string().datetime(),
});

export type EvidenceReelDto = z.infer<typeof EvidenceReelSchema>;
