import { BaseProvider } from './base-provider';
import { Stream } from '../models/stream';
import { logger } from '../utils/logger';

export class SharePointProvider extends BaseProvider {
  constructor() {
    super('sharepoint', 4);
  }

  async canHandle(embedUrl: string): Promise<boolean> {
    const decoded = this.decodeSourceUrl(embedUrl);
    return decoded.includes('sharepoint.com') || decoded.includes('1drv.ms');
  }

  async extractStreams(embedUrl: string): Promise<Stream[]> {
    try {
      logger.debug(`SharePoint provider extracting from: ${embedUrl}`);

      const decoded = this.decodeSourceUrl(embedUrl);

      const mp4Match = decoded.match(/https?:\/\/[^\s"']+\.mp4/);
      if (mp4Match) {
        return [new Stream('default', mp4Match[0])];
      }

      return [new Stream('default', decoded)];
    } catch (error) {
      logger.error(`SharePoint provider failed: ${error}`);
      throw error;
    }
  }
}
