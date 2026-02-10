import { BaseProvider } from './base-provider';
import { Stream } from '../models/stream';
import { parseMasterPlaylist } from '../streaming/m3u8-parser';
import { logger } from '../utils/logger';

export class WixmpProvider extends BaseProvider {
  constructor() {
    super('wixmp', 2);
  }

  async canHandle(embedUrl: string): Promise<boolean> {
    const decoded = this.decodeSourceUrl(embedUrl);
    return decoded.includes('wixmp') || decoded.includes('video.wixstatic.com');
  }

  async extractStreams(embedUrl: string): Promise<Stream[]> {
    try {
      logger.debug(`Wixmp provider extracting from: ${embedUrl}`);

      const decoded = this.decodeSourceUrl(embedUrl);

      const m3u8Match = decoded.match(/https?:\/\/[^\s"']+\.m3u8/);
      if (m3u8Match) {
        const m3u8Url = m3u8Match[0];
        const parsed = await parseMasterPlaylist(m3u8Url);
        return parsed.streams;
      }

      const mp4Match = decoded.match(/https?:\/\/[^\s"']+\.mp4/);
      if (mp4Match) {
        return [new Stream('default', mp4Match[0])];
      }

      return [new Stream('default', decoded)];
    } catch (error) {
      logger.error(`Wixmp provider failed: ${error}`);
      throw error;
    }
  }
}
