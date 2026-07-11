import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';

import { MediaStatus, MediaType } from '@server/constants/media';
import { getRepository } from '@server/datasource';
import Media from '@server/entity/Media';
import { setupTestDb } from '@server/test/db';
import type { Express } from 'express';
import express from 'express';
import request from 'supertest';
import audiobookRoutes from './audiobook';

let app: Express;

before(() => {
  app = express();
  app.use('/audiobook', audiobookRoutes);
  app.use(
    (
      err: { status?: number; message?: string },
      _req: express.Request,
      res: express.Response,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      _next: express.NextFunction
    ) => res.status(err.status ?? 500).json({ message: err.message })
  );
});

setupTestDb();

describe('GET /audiobook/:asin', () => {
  it('returns an audiobook requested before its ASIN was persisted when using its media ID', async () => {
    const media = await getRepository(Media).save(
      new Media({
        tmdbId: 123456789,
        mediaType: MediaType.AUDIOBOOK,
        status: MediaStatus.PENDING,
        status4k: MediaStatus.UNKNOWN,
        audiobookTitle: 'Legacy Audiobook',
      })
    );

    const res = await request(app).get(`/audiobook/${media.tmdbId}`);

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.title, 'Legacy Audiobook');
  });
});
