import { Schema, model, Types } from 'mongoose';

const appealSignatureSchema = new Schema(
  {
    reelId: { type: Types.ObjectId, ref: 'EvidenceReel', required: true },
    voterHash: { type: String, required: true },
  },
  { timestamps: true }
);

appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const AppealSignatureModel = model('AppealSignature', appealSignatureSchema);
