import { BaseProvider } from './base-provider';
import { Stream } from '../models/stream';
import { parseMasterPlaylist } from '../streaming/m3u8-parser';
import { logger } from '../utils/logger';

export class HiAnimeProvider extends BaseProvider {
  constructor() {
    super('hianime', 1);
  }

  async canHandle(embedUrl: string): Promise<boolean> {
    const decoded = this.decodeSourceUrl(embedUrl);
    // Handle HLS streams and common streaming sites
    return decoded.includes('hianime') ||
           decoded.includes('.m3u8') ||
           decoded.includes('vidstreaming') ||
           decoded.includes('streamlare') ||
           decoded.includes('mp4upload') ||
           decoded.includes('ok.ru');
  }

  async extractStreams(embedUrl: string): Promise<Stream[]> {
    try {
      logger.debug(`HiAnime provider extracting from: ${embedUrl}`);

      const decoded = this.decodeSourceUrl(embedUrl);

      logger.debug(`HiAnime decoded URL: ${decoded.substring(0, 150)}`);

      // For direct streaming URLs, return as-is
      if (decoded.startsWith('http://') || decoded.startsWith('https://')) {
        return [new Stream('default', decoded, 'https://allmanga.to')];
      }

      if (decoded.includes('.m3u8')) {
        const parsed = await parseMasterPlaylist(decoded, 'https://allmanga.to');
        return parsed.streams;
      }

      const match = decoded.match(/https?:\/\/[^\s"']+\.m3u8/);
      if (match) {
        const m3u8Url = match[0];
        const parsed = await parseMasterPlaylist(m3u8Url, 'https://allmanga.to');
        return parsed.streams;
      }

      return [new Stream('default', decoded, 'https://allmanga.to')];
    } catch (error) {
      logger.error(`HiAnime provider failed: ${error}`);
      throw error;
    }
  }
}
