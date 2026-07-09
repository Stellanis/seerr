import AudiobookshelfAPI from '@server/api/audiobookshelf';
import { MediaRequestStatus, MediaStatus, MediaType } from '@server/constants/media';
import { getRepository } from '@server/datasource';
import Media from '@server/entity/Media';
import { getSettings } from '@server/lib/settings';
import logger from '@server/logger';

const normalize = (value?: string | null): string =>
  (value ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '');

class AudiobookAvailabilitySync {
  public running = false;

  public async run(): Promise<void> {
    const settings = getSettings();

    if (
      this.running ||
      !settings.audiobookshelf.syncEnabled ||
      !settings.audiobookshelf.hostname ||
      !settings.audiobookshelf.apiKey
    ) {
      return;
    }

    this.running = true;

    try {
      const mediaRepository = getRepository(Media);
      const mediaItems = await mediaRepository
        .createQueryBuilder('media')
        .leftJoinAndSelect('media.requests', 'request')
        .where('media.mediaType = :mediaType', {
          mediaType: MediaType.AUDIOBOOK,
        })
        .andWhere('media.status IN (:...statuses)', {
          statuses: [MediaStatus.PENDING, MediaStatus.PROCESSING],
        })
        .andWhere('request.status IN (:...requestStatuses)', {
          requestStatuses: [
            MediaRequestStatus.APPROVED,
            MediaRequestStatus.FAILED,
          ],
        })
        .getMany();

      if (mediaItems.length === 0) {
        return;
      }

      const audiobookshelf = new AudiobookshelfAPI({
        apiKey: settings.audiobookshelf.apiKey,
        url: AudiobookshelfAPI.buildUrl(settings.audiobookshelf),
      });

      for (const media of mediaItems) {
        const query = media.audiobookAsin ?? media.audiobookTitle;
        if (!query) {
          continue;
        }

        const results = await audiobookshelf.search(query);
        const targetIsbns = new Set(
          media.audiobookIsbns?.split(',').map(normalize).filter(Boolean) ?? []
        );
        const targetTitle = normalize(media.audiobookTitle);
        const targetAuthors =
          media.audiobookAuthors?.split('|').map(normalize).filter(Boolean) ??
          [];

        const matched = results.some((item) => {
          const metadata = item.media?.metadata;
          const authors = [
            ...(metadata?.authors?.map((author) =>
              typeof author === 'string' ? author : author.name
            ) ?? []),
            metadata?.authorName,
          ]
            .map(normalize)
            .filter(Boolean);

          if (
            media.audiobookAsin &&
            normalize(metadata?.asin) === normalize(media.audiobookAsin)
          ) {
            return true;
          }

          if (
            metadata?.isbn &&
            targetIsbns.size > 0 &&
            targetIsbns.has(normalize(metadata.isbn))
          ) {
            return true;
          }

          return (
            targetTitle.length > 0 &&
            normalize(metadata?.title) === targetTitle &&
            targetAuthors.some((author) => authors.includes(author))
          );
        });

        if (matched) {
          media.status = MediaStatus.AVAILABLE;
          media.mediaAddedAt = new Date();
          await mediaRepository.save(media);
        }
      }
    } catch (e) {
      logger.error('Audiobook availability sync failed', {
        label: 'Audiobookshelf',
        errorMessage: e instanceof Error ? e.message : String(e),
      });
    } finally {
      this.running = false;
    }
  }
}

const audiobookAvailabilitySync = new AudiobookAvailabilitySync();

export default audiobookAvailabilitySync;
