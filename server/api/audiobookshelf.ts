import ExternalAPI from '@server/api/externalapi';
import cacheManager from '@server/lib/cache';
import type { AudiobookshelfSettings } from '@server/lib/settings';
import { getSettings } from '@server/lib/settings';

export interface AudiobookshelfLibrary {
  id: string;
  name: string;
  mediaType?: string;
}

export interface AudiobookshelfLibraryItem {
  id: string;
  media?: {
    metadata?: {
      title?: string | null;
      subtitle?: string | null;
      authors?: { name?: string | null }[] | string[] | null;
      authorName?: string | null;
      isbn?: string | null;
      asin?: string | null;
    };
  };
}

interface AudiobookshelfSearchResponse {
  book?: AudiobookshelfLibraryItem[];
  books?: AudiobookshelfLibraryItem[];
  libraryItems?: AudiobookshelfLibraryItem[];
}

class AudiobookshelfAPI extends ExternalAPI {
  static buildUrl(settings: AudiobookshelfSettings): string {
    return `${settings.useSsl ? 'https' : 'http'}://${settings.hostname}:${
      settings.port
    }${settings.baseUrl ?? ''}`;
  }

  constructor({ url, apiKey }: { url: string; apiKey: string }) {
    super(
      url,
      {},
      {
        nodeCache: cacheManager.getCache('audiobookshelf').data,
        timeout: getSettings().network.apiRequestTimeout,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'X-API-Key': apiKey,
        },
      }
    );
  }

  public async getLibraries(): Promise<AudiobookshelfLibrary[]> {
    const response = await this.get<{ libraries?: AudiobookshelfLibrary[] }>(
      '/api/libraries'
    );
    return response.libraries ?? [];
  }

  public async search(query: string): Promise<AudiobookshelfLibraryItem[]> {
    const response = await this.get<AudiobookshelfSearchResponse>(
      '/api/search',
      {
        params: { q: query },
      },
      0
    );
    return [
      ...(response.book ?? []),
      ...(response.books ?? []),
      ...(response.libraryItems ?? []),
    ];
  }
}

export default AudiobookshelfAPI;
