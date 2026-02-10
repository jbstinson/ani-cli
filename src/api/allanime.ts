import { GraphQLClient } from 'graphql-request';
import { Anime, AnimeData } from '../models/anime';
import { SEARCH_QUERY, EPISODE_EMBED_QUERY, SHOW_INFO_QUERY } from './graphql-queries';
import { cache } from '../utils/cache';
import { logger } from '../utils/logger';

class AllAnimeClient {
  private client: GraphQLClient;

  constructor() {
    this.client = new GraphQLClient('https://api.allanime.day/api', {
      headers: {
        'Referer': 'https://allmanga.to',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Origin': 'https://allmanga.to',
      },
    });
  }

  async searchAnime(
    query: string,
    translationType: 'sub' | 'dub' = 'sub',
    page: number = 1,
    limit: number = 30
  ): Promise<Anime[]> {
    const cacheKey = `search:${query}:${translationType}:${page}:${limit}`;
    const cached = cache.get<Anime[]>(cacheKey);

    if (cached) {
      logger.debug(`Cache hit for search: ${query}`);
      return cached;
    }

    try {
      logger.debug(`Searching for: ${query}`);

      const variables = {
        search: {
          allowAdult: false,
          allowUnknown: false,
          query,
        },
        limit,
        page,
        translationType,
      };

      const data: any = await this.client.request(SEARCH_QUERY, variables);

      const animes = data.shows.edges.map((edge: AnimeData) => new Anime(edge));

      cache.set(cacheKey, animes, 300000);

      return animes;
    } catch (error) {
      logger.error(`Failed to search anime: ${error}`);
      throw new Error(`Failed to search anime: ${(error as Error).message}`);
    }
  }

  async getEpisodeEmbeds(
    showId: string,
    episodeNum: number,
    translationType: 'sub' | 'dub' = 'sub'
  ): Promise<string[]> {
    const cacheKey = `episode:${showId}:${episodeNum}:${translationType}`;
    const cached = cache.get<string[]>(cacheKey);

    if (cached) {
      logger.debug(`Cache hit for episode: ${showId} ep${episodeNum}`);
      return cached;
    }

    try {
      logger.debug(`Fetching episode embeds for show ${showId}, episode ${episodeNum}`);

      const variables = {
        showId,
        episodeString: episodeNum.toString(),
        translationType,
      };

      const data: any = await this.client.request(EPISODE_EMBED_QUERY, variables);

      if (!data.episode || !data.episode.sourceUrls) {
        throw new Error('No source URLs found for this episode');
      }

      const sourceUrlsData = data.episode.sourceUrls as any[];

      // Extract just the sourceUrl string from each object
      const sourceUrls = sourceUrlsData.map((item: any) => item.sourceUrl as string);

      logger.debug(`Source URLs received: ${sourceUrls.length} URLs`);
      logger.debug(`First URL: ${sourceUrls[0]?.substring(0, 100)}...`);

      cache.set(cacheKey, sourceUrls, 30000);

      return sourceUrls;
    } catch (error) {
      logger.error(`Failed to get episode embeds: ${error}`);
      throw new Error(`Failed to get episode embeds: ${(error as Error).message}`);
    }
  }

  async getShowInfo(showId: string): Promise<Anime> {
    const cacheKey = `show:${showId}`;
    const cached = cache.get<Anime>(cacheKey);

    if (cached) {
      logger.debug(`Cache hit for show: ${showId}`);
      return cached;
    }

    try {
      logger.debug(`Fetching show info for: ${showId}`);

      const variables = { showId };

      const data: any = await this.client.request(SHOW_INFO_QUERY, variables);

      const anime = new Anime(data.show);

      cache.set(cacheKey, anime, 600000);

      return anime;
    } catch (error) {
      logger.error(`Failed to get show info: ${error}`);
      throw new Error(`Failed to get show info: ${(error as Error).message}`);
    }
  }
}

export const allAnimeClient = new AllAnimeClient();
