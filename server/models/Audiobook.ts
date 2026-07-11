import type { ListenarrMetadataSearchResult } from '@server/api/listenarr';
import { audiobookAsinToMediaId } from '@server/entity/MediaRequest';
import type Media from '@server/entity/Media';

const namesFrom = (
  value?: string | string[] | { name?: string | null }[] | null
): string[] => {
  if (!value) {
    return [];
  }

  if (typeof value === 'string') {
    return [value];
  }

  return value
    .map((item) => (typeof item === 'string' ? item : item.name))
    .filter((item): item is string => !!item);
};

const isbnFrom = (value?: string | string[] | null): string[] => {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
};

export interface AudiobookResult {
  id: number;
  mediaType: 'audiobook';
  asin: string;
  isbn: string[];
  title: string;
  subtitle?: string | null;
  authors: string[];
  narrators: string[];
  series?: string | null;
  seriesNumber?: string | null;
  publishYear?: string | null;
  publishedDate?: string | null;
  runtime?: number | null;
  description?: string | null;
  imageUrl?: string | null;
  source?: string | null;
  mediaInfo?: Media;
}

export const mapListenarrResult = (
  result: ListenarrMetadataSearchResult,
  media?: Media
): AudiobookResult | undefined => {
  const asin = result.asin?.trim().toUpperCase();

  if (!asin || !result.title) {
    return undefined;
  }

  return {
    id: audiobookAsinToMediaId(asin),
    mediaType: 'audiobook',
    asin,
    isbn: isbnFrom(result.isbn),
    title: result.title,
    subtitle: result.subtitle,
    authors: namesFrom(result.authors ?? result.author),
    narrators: namesFrom(result.narrators ?? result.narrator),
    series: result.series,
    seriesNumber: result.seriesNumber,
    publishYear: result.publishYear,
    publishedDate: result.publishedDate ?? result.releaseDate,
    runtime: result.runtime ?? result.runtimeMinutes ?? result.lengthMinutes,
    description: result.description,
    imageUrl: result.imageUrl,
    source: result.metadataSource,
    mediaInfo: media,
  };
};

export const mapMediaToAudiobookResult = (media: Media): AudiobookResult => ({
  id: media.tmdbId,
  mediaType: 'audiobook',
  asin: media.audiobookAsin ?? '',
  isbn: media.audiobookIsbns?.split(',').filter(Boolean) ?? [],
  title: media.audiobookTitle ?? 'Audiobook',
  subtitle: media.audiobookSubtitle,
  authors: media.audiobookAuthors?.split('|').filter(Boolean) ?? [],
  narrators: media.audiobookNarrators?.split('|').filter(Boolean) ?? [],
  series: media.audiobookSeries,
  seriesNumber: media.audiobookSeriesNumber,
  publishYear: media.audiobookPublishYear,
  publishedDate: media.audiobookPublishedDate,
  runtime: media.audiobookRuntime,
  description: media.audiobookDescription,
  imageUrl: media.audiobookImageUrl,
  source: media.audiobookSource,
  mediaInfo: media,
});
