import AudiobookshelfAPI from '@server/api/audiobookshelf';
import type { AudiobookshelfSettings } from '@server/lib/settings';
import { getSettings } from '@server/lib/settings';
import logger from '@server/logger';
import { Router } from 'express';

const audiobookshelfRoutes = Router();

audiobookshelfRoutes.get('/', (_req, res) => {
  res.status(200).json(getSettings().audiobookshelf);
});

audiobookshelfRoutes.post('/', async (req, res) => {
  const settings = getSettings();
  settings.audiobookshelf = req.body as AudiobookshelfSettings;
  await settings.save();

  return res.status(200).json(settings.audiobookshelf);
});

audiobookshelfRoutes.post('/test', async (req, res, next) => {
  try {
    const audiobookshelf = new AudiobookshelfAPI({
      apiKey: req.body.apiKey,
      url: AudiobookshelfAPI.buildUrl(req.body),
    });

    return res.status(200).json({
      libraries: await audiobookshelf.getLibraries(),
    });
  } catch (e) {
    logger.error('Failed to test Audiobookshelf', {
      label: 'Audiobookshelf',
      message: e.message,
    });

    next({ status: 500, message: 'Failed to connect to Audiobookshelf' });
  }
});

export default audiobookshelfRoutes;
