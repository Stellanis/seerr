import { MediaType } from '@server/constants/media';
import { getRepository } from '@server/datasource';
import Media from '@server/entity/Media';
import { mapMediaToAudiobookResult } from '@server/models/Audiobook';
import { Router } from 'express';

const audiobookRoutes = Router();

audiobookRoutes.get<{ asin: string }>('/:asin', async (req, res, next) => {
  try {
    const identifier = req.params.asin.trim();
    const asin = identifier.toUpperCase();
    const mediaRepository = getRepository(Media);
    let media = await mediaRepository.findOne({
      where: {
        mediaType: MediaType.AUDIOBOOK,
        audiobookAsin: asin,
      },
      relations: { requests: true },
    });

    // Older audiobook requests may not have an ASIN persisted. Their cards link
    // to the generated media ID, so accept that format as a fallback.
    if (!media && /^\d+$/.test(identifier)) {
      media = await mediaRepository.findOne({
        where: {
          mediaType: MediaType.AUDIOBOOK,
          tmdbId: Number(identifier),
        },
        relations: { requests: true },
      });
    }

    if (!media) {
      return next({ status: 404, message: 'Audiobook not found.' });
    }

    return res.status(200).json(mapMediaToAudiobookResult(media));
  } catch (e) {
    return next({ status: 500, message: e.message });
  }
});

export default audiobookRoutes;
