import cors from 'cors';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { createReelsRouter } from './routes/reels.ts';

export function createApp(opts: { clientOrigin: string }) {
  const app = express();
  app.use(cors({ origin: opts.clientOrigin }));
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/v2/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/v2/reels', createReelsRouter());

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    void _next;
    if (err instanceof Error) {
      res.status(500).json({ error: 'Internal server error' });
      return;
    }
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
