import TheMovieDb from '@server/api/themoviedb';
import ListenarrAPI from '@server/api/listenarr';
import type { TmdbSearchMultiResponse } from '@server/api/themoviedb/interfaces';
import { MediaType } from '@server/constants/media';
import Media from '@server/entity/Media';
import { getRepository } from '@server/datasource';
import { findSearchProvider } from '@server/lib/search';
import { getSettings } from '@server/lib/settings';
import logger from '@server/logger';
import { mapListenarrResult } from '@server/models/Audiobook';
import { mapSearchResults } from '@server/models/Search';
import { Router } from 'express';

const searchRoutes = Router();

searchRoutes.get('/audiobook', async (req, res, next) => {
  try {
    const query = (req.query.query as string | undefined)?.trim();
    if (!query || query === 'undefined') {
      return res.status(200).json({
        page: 1,
        totalPages: 1,
        totalResults: 0,
        results: [],
      });
    }
    const settings = getSettings();
    const listenarrSettings =
      settings.listenarr.find((server) => server.isDefault) ??
      settings.listenarr[0];

    if (!listenarrSettings) {
      return next({ status: 500, message: 'No Listenarr server configured.' });
    }

    const listenarr = new ListenarrAPI({
      apiKey: listenarrSettings.apiKey,
      url: ListenarrAPI.buildUrl(listenarrSettings),
    });

    const results = await listenarr.searchMetadata(query);
    const asins = results
      .map((result) => result.asin?.trim().toUpperCase())
      .filter((asin): asin is string => !!asin);
    const media =
      asins.length > 0
        ? await getRepository(Media)
            .createQueryBuilder('media')
            .where('media.mediaType = :mediaType', {
              mediaType: MediaType.AUDIOBOOK,
            })
            .andWhere('media.audiobookAsin in (:...asins)', { asins })
            .getMany()
        : [];
    const mappedResults = results
      .map((result) =>
        mapListenarrResult(
          result,
          media.find(
            (item) =>
              item.audiobookAsin === result.asin?.trim().toUpperCase()
          )
        )
      )
      .filter((result) => !!result);

    return res.status(200).json({
      page: 1,
      totalPages: 1,
      totalResults: mappedResults.length,
      results: mappedResults,
    });
  } catch (e) {
    logger.debug('Something went wrong retrieving audiobook search results', {
      label: 'API',
      errorMessage: e.message,
      query: req.query.query,
    });
    return next({
      status: 500,
      message: 'Unable to retrieve audiobook search results.',
    });
  }
});

searchRoutes.get('/', async (req, res, next) => {
  const queryString = req.query.query as string;
  const searchProvider = findSearchProvider(queryString.toLowerCase());
  let results: TmdbSearchMultiResponse;

  try {
    if (searchProvider) {
      const [id] = queryString
        .toLowerCase()
        .match(searchProvider.pattern) as RegExpMatchArray;
      results = await searchProvider.search({
        id,
        language: (req.query.language as string) ?? req.locale,
        query: queryString,
      });
    } else {
      const tmdb = new TheMovieDb();

      results = await tmdb.searchMulti({
        query: queryString,
        page: Number(req.query.page),
        language: (req.query.language as string) ?? req.locale,
      });
    }

    const media = await Media.getRelatedMedia(
      req.user,
      results.results.map((result) => ({
        tmdbId: result.id,
        mediaType: result.media_type,
      }))
    );

    return res.status(200).json({
      page: results.page,
      totalPages: results.total_pages,
      totalResults: results.total_results,
      results: mapSearchResults(results.results, media),
    });
  } catch (e) {
    logger.debug('Something went wrong retrieving search results', {
      label: 'API',
      errorMessage: e.message,
      query: req.query.query,
    });
    return next({
      status: 500,
      message: 'Unable to retrieve search results.',
    });
  }
});

searchRoutes.get('/keyword', async (req, res, next) => {
  const tmdb = new TheMovieDb();

  try {
    const results = await tmdb.searchKeyword({
      query: req.query.query as string,
      page: Number(req.query.page),
    });

    return res.status(200).json(results);
  } catch (e) {
    logger.debug('Something went wrong retrieving keyword search results', {
      label: 'API',
      errorMessage: e.message,
      query: req.query.query,
    });
    return next({
      status: 500,
      message: 'Unable to retrieve keyword search results.',
    });
  }
});

searchRoutes.get('/company', async (req, res, next) => {
  const tmdb = new TheMovieDb();

  try {
    const results = await tmdb.searchCompany({
      query: req.query.query as string,
      page: Number(req.query.page),
    });

    return res.status(200).json(results);
  } catch (e) {
    logger.debug('Something went wrong retrieving company search results', {
      label: 'API',
      errorMessage: e.message,
      query: req.query.query,
    });
    return next({
      status: 500,
      message: 'Unable to retrieve company search results.',
    });
  }
});

export default searchRoutes;
