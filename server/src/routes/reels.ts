import { createHash } from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { Types } from 'mongoose';
import { AppealSignatureModel } from '../models/AppealSignature.ts';
import { EvidenceReelModel } from '../models/EvidenceReel.ts';

function computeVoterHash(req: Request): string {
  const ip = req.ip ?? '127.0.0.1';
  const uid = req.header('x-voter-uid')?.trim() || 'anonymous';
  return createHash('sha256').update(`${ip}:${uid}`).digest('hex');
}

function isMongoDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 11000
  );
}

async function handleIdempotentEndorse(
  req: Request,
  res: Response,
  successStatus: 200 | 201
): Promise<void> {
  const rawId = req.params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  if (!id || !Types.ObjectId.isValid(id)) {
    res.status(404).json({ error: 'Reel not found' });
    return;
  }

  const existing = await EvidenceReelModel.exists({ _id: id });
  if (!existing) {
    res.status(404).json({ error: 'Reel not found' });
    return;
  }

  const voterHash = computeVoterHash(req);
  try {
    await AppealSignatureModel.create({ reelId: id, voterHash });
  } catch (err) {
    if (isMongoDuplicateKeyError(err)) {
      res.status(409).json({ error: 'Duplicate endorsement: already signed for this reel' });
      return;
    }
    throw err;
  }

  const updated = await EvidenceReelModel.findByIdAndUpdate(
    id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    res.status(404).json({ error: 'Reel not found' });
    return;
  }

  res.status(successStatus).json({
    ...updated,
    _id: String(updated._id),
    createdAt:
      updated.createdAt instanceof Date
        ? updated.createdAt.toISOString()
        : new Date().toISOString(),
  });
}

export function createReelsRouter() {
  const router = Router();

  router.get('/', async (_req: Request, res: Response) => {
    const reels = await EvidenceReelModel.find()
      .sort({ createdAt: -1, endorsements: -1 })
      .lean();
    res.json(
      reels.map((r) => ({
        ...r,
        _id: String(r._id),
        createdAt:
          r.createdAt instanceof Date
            ? r.createdAt.toISOString()
            : new Date().toISOString(),
      }))
    );
  });

  // Slide 19 contract: PATCH /api/v2/reels/:id/endorse
  router.patch('/:id/endorse', async (req: Request, res: Response) => {
    await handleIdempotentEndorse(req, res, 200);
  });

  // Slide 30 contract: POST /api/v2/reels/:id/signatures
  router.post('/:id/signatures', async (req: Request, res: Response) => {
    await handleIdempotentEndorse(req, res, 201);
  });

  return router;
}
