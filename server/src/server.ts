import mongoose from 'mongoose';
import { createApp } from './app.ts';
import { SEED_REELS } from './data/seedReels.ts';
import { AppealSignatureModel } from './models/AppealSignature.ts';
import { EvidenceReelModel } from './models/EvidenceReel.ts';

const port = Number(process.env.PORT ?? 3005);
const clientOrigin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';
const mongoUri = process.env.MONGODB_URI?.trim();

if (!mongoUri) {
  throw new Error('MONGODB_URI is required to start the Telemetry Reels server');
}

await mongoose.connect(mongoUri);
await EvidenceReelModel.init();
await AppealSignatureModel.init();

if ((await EvidenceReelModel.countDocuments()) === 0) {
  await EvidenceReelModel.insertMany(SEED_REELS);
}

const app = createApp({ clientOrigin });
app.listen(port, () => {
  console.log(`Telemetry Reels Express 5 API listening on http://127.0.0.1:${port}`);
});
