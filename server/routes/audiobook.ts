import { MediaType } from '@server/constants/media';
import { getRepository } from '@server/datasource';
import Media from '@server/entity/Media';
import { mapMediaToAudiobookResult } from '@server/models/Audiobook';
import { Router } from 'express';

const audiobookRoutes = Router();

audiobookRoutes.get<{ asin: string }>('/:asin', async (req, res, next) => {
  try {
    const asin = req.params.asin.trim().toUpperCase();
    const media = await getRepository(Media).findOne({
      where: {
        mediaType: MediaType.AUDIOBOOK,
        audiobookAsin: asin,
      },
      relations: { requests: true },
    });

    if (!media) {
      return next({ status: 404, message: 'Audiobook not found.' });
    }

    return res.status(200).json(mapMediaToAudiobookResult(media));
  } catch (e) {
    return next({ status: 500, message: e.message });
  }
});

export default audiobookRoutes;
