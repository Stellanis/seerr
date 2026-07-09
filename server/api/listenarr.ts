import ExternalAPI from '@server/api/externalapi';
import type { ListenarrSettings } from '@server/lib/settings';
import { getSettings } from '@server/lib/settings';
import cacheManager from '@server/lib/cache';

export interface ListenarrQualityProfile {
  id: number;
  name: string;
  isDefault?: boolean;
}

export interface ListenarrRootFolder {
  id: number;
  name: string;
  path: string;
  isDefault?: boolean;
}

export interface ListenarrMetadataSearchResult {
  asin?: string | null;
  title?: string | null;
  subtitle?: string | null;
  authors?: string[] | { name?: string | null }[] | null;
  narrators?: string[] | { name?: string | null }[] | null;
  imageUrl?: string | null;
  runtime?: number | null;
  runtimeMinutes?: number | null;
  lengthMinutes?: number | null;
  language?: string | null;
  publisher?: string | null;
  releaseDate?: string | null;
  publishedDate?: string | null;
  publishYear?: string | null;
  isbn?: string | string[] | null;
  series?: string | null;
  seriesNumber?: string | null;
  description?: string | null;
  genres?: string[] | null;
  metadataSource?: string | null;
  productUrl?: string | null;
}

export interface ListenarrAudiobook extends ListenarrMetadataSearchResult {
  id: number;
}

export interface ListenarrSearchAndDownloadResult {
  success: boolean;
  message?: string | null;
  downloadId?: string | null;
  indexerUsed?: string | null;
  downloadClientUsed?: string | null;
}

export interface ListenarrDownload {
  id?: number;
  audiobookId?: number | null;
  downloadId?: string | null;
  title?: string | null;
  status?: string | null;
  size?: number | null;
  sizeLeft?: number | null;
  timeLeft?: string | null;
  estimatedCompletionTime?: string | null;
}

export interface ListenarrQueueSnapshot {
  items?: ListenarrDownload[] | null;
}

class ListenarrAPI extends ExternalAPI {
  static buildUrl(settings: ListenarrSettings, path = '/api/v1'): string {
    const baseUrl = settings.baseUrl ?? '';
    return `${settings.useSsl ? 'https' : 'http'}://${settings.hostname}:${
      settings.port
    }${baseUrl}${path}`;
  }

  constructor({ url, apiKey }: { url: string; apiKey: string }) {
    super(
      url,
      {},
      {
        nodeCache: cacheManager.getCache('listenarr').data,
        timeout: getSettings().network.apiRequestTimeout,
        headers: {
          'X-Api-Key': apiKey,
          Authorization: `ApiKey ${apiKey}`,
        },
      }
    );
  }

  public async getSystemStatus(): Promise<Record<string, unknown>> {
    return this.get<Record<string, unknown>>('/system/status', undefined, 0);
  }

  public async getProfiles(): Promise<ListenarrQualityProfile[]> {
    return this.get<ListenarrQualityProfile[]>('/qualityprofile');
  }

  public async getRootFolders(): Promise<ListenarrRootFolder[]> {
    return this.get<ListenarrRootFolder[]>('/rootfolders');
  }

  public async searchMetadata(
    query: string
  ): Promise<ListenarrMetadataSearchResult[]> {
    return this.get<ListenarrMetadataSearchResult[]>('/search/intelligent', {
      params: { query },
    });
  }

  public async addToLibrary(options: {
    metadata: ListenarrMetadataSearchResult;
    monitored: boolean;
    qualityProfileId?: number | null;
    rootFolderPath?: string | null;
    searchOnAdd?: boolean;
  }): Promise<ListenarrAudiobook> {
    return this.post<ListenarrAudiobook>(
      '/library/add',
      {
        metadata: options.metadata,
        monitored: options.monitored,
        qualityProfileId: options.qualityProfileId,
        autoSearch: options.searchOnAdd,
        destinationPath: options.rootFolderPath,
      },
      undefined,
      0
    );
  }

  public async getByAsin(asin: string): Promise<ListenarrAudiobook> {
    return this.get<ListenarrAudiobook>(
      `/library/by-asin/${encodeURIComponent(asin)}`,
      undefined,
      0
    );
  }

  public async searchAndDownload(
    audiobookId: number
  ): Promise<ListenarrSearchAndDownloadResult> {
    return this.post<ListenarrSearchAndDownloadResult>(
      '/download/search-and-download',
      { audiobookId },
      undefined,
      0
    );
  }

  public async getActiveDownloads(): Promise<ListenarrDownload[]> {
    return this.get<ListenarrDownload[]>('/downloads/active', undefined, 0);
  }

  public async getQueue(): Promise<ListenarrDownload[]> {
    const snapshot = await this.get<ListenarrQueueSnapshot>(
      '/download/queue',
      undefined,
      0
    );
    return snapshot.items ?? [];
  }
}

export default ListenarrAPI;
