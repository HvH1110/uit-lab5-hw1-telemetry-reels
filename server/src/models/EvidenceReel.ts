import { Schema, model, type InferSchemaType } from 'mongoose';

const evidenceReelSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    player: { type: String, required: true, enum: ['Himass', 'TanVuu'] },
    stage: { type: String, required: true, trim: true },
    banTimestamp: { type: String, required: true },
    videoUrl: { type: String, required: true },
    fps: { type: Number, required: true, default: 60 },
    verticalRecoilDeg: { type: Number, required: true },
    syncOffsetMs: { type: Number, required: true, default: 0 },
    zone: { type: String, required: true, enum: ['SEA', 'KR', 'EU', 'NA'], default: 'SEA' },
    endorsements: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });

export type EvidenceReelDoc = InferSchemaType<typeof evidenceReelSchema>;
export const EvidenceReelModel = model('EvidenceReel', evidenceReelSchema);
