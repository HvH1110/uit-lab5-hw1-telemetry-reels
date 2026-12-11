import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { AppealSignatureModel } from '../models/AppealSignature';
import { EvidenceReelModel } from '../models/EvidenceReel';
import { SEED_REELS } from '../data/seedReels';

describe('Lab 5 HW1 — Mongoose 8 Idempotent Atomic $inc & E11000 409 Guard', () => {
  let mongod: MongoMemoryServer;
  let reelId = '';

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    await EvidenceReelModel.init();
    await AppealSignatureModel.init();
    const docs = await EvidenceReelModel.insertMany(SEED_REELS);
    reelId = String(docs[0]?._id ?? '');
  }, 60_000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod?.stop();
  });

  it('lists seeded Sept 23, 2026 reels and enforces compound unique index on AppealSignature', async () => {
    const app = createApp({ clientOrigin: 'http://localhost:5173' });
    const res = await request(app).get('/api/v2/reels');

    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(2);
    expect(res.body[0].banTimestamp).toContain('2026-09-23');

    const sigIndexes = await AppealSignatureModel.collection.indexes();
    const hasUniquePair = sigIndexes.some(
      (idx) => idx.unique === true && idx.key?.reelId === 1 && idx.key?.voterHash === 1
    );
    expect(hasUniquePair).toBe(true);

    const reelIndexes = await EvidenceReelModel.collection.indexes();
    const hasCompoundSort = reelIndexes.some(
      (idx) => idx.key?.createdAt === -1 && idx.key?.endorsements === -1
    );
    expect(hasCompoundSort).toBe(true);
  });

  it('guarantees exact-once endorsement across 10 concurrent duplicate requests (HTTP 409 on E11000)', async () => {
    const app = createApp({ clientOrigin: 'http://localhost:5173' });
    const before = await EvidenceReelModel.findById(reelId).lean();
    const startCount = before?.endorsements ?? 0;

    const burst = await Promise.all(
      Array.from({ length: 10 }, () =>
        request(app)
          .patch(`/api/v2/reels/${reelId}/endorse`)
          .set('x-voter-uid', 'same-voter-concurrent')
          .send({})
      )
    );

    const okCount = burst.filter((r) => r.status === 200).length;
    const conflictCount = burst.filter((r) => r.status === 409).length;

    expect(okCount).toBe(1);
    expect(conflictCount).toBe(9);

    const after = await EvidenceReelModel.findById(reelId).lean();
    expect(after?.endorsements).toBe(startCount + 1);
  });

  it('atomically increments endorsements by exact +10 across 10 distinct concurrent voters on POST /signatures', async () => {
    const app = createApp({ clientOrigin: 'http://localhost:5173' });
    const before = await EvidenceReelModel.findById(reelId).lean();
    const startCount = before?.endorsements ?? 0;

    const burst = await Promise.all(
      Array.from({ length: 10 }, (_, idx) =>
        request(app)
          .post(`/api/v2/reels/${reelId}/signatures`)
          .set('x-voter-uid', `distinct-voter-${idx}`)
          .send({})
      )
    );

    expect(burst.every((r) => r.status === 201)).toBe(true);
    const after = await EvidenceReelModel.findById(reelId).lean();
    expect(after?.endorsements).toBe(startCount + 10);
  });
});
