import { BaseProvider } from './base-provider';
import { Stream } from '../models/stream';
import { logger } from '../utils/logger';

export class YouTubeProvider extends BaseProvider {
  constructor() {
    super('youtube', 3);
  }

  async canHandle(embedUrl: string): Promise<boolean> {
    const decoded = this.decodeSourceUrl(embedUrl);
    return (
      decoded.includes('youtube.com') ||
      decoded.includes('youtu.be') ||
      decoded.includes('googlevideo.com')
    );
  }

  async extractStreams(embedUrl: string): Promise<Stream[]> {
    try {
      logger.debug(`YouTube provider extracting from: ${embedUrl}`);

      const decoded = this.decodeSourceUrl(embedUrl);

      const mp4Match = decoded.match(/https?:\/\/[^\s"']+\.mp4/);
      if (mp4Match) {
        return [new Stream('default', mp4Match[0])];
      }

      const videoMatch = decoded.match(/https?:\/\/[^\s"']+/);
      if (videoMatch) {
        return [new Stream('default', videoMatch[0])];
      }

      return [new Stream('default', decoded)];
    } catch (error) {
      logger.error(`YouTube provider failed: ${error}`);
      throw error;
    }
  }
}
