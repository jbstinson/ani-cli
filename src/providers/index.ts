import { BaseProvider } from './base-provider';
import { HiAnimeProvider } from './hianime';
import { WixmpProvider } from './wixmp';
import { YouTubeProvider } from './youtube';
import { SharePointProvider } from './sharepoint';
import { Stream } from '../models/stream';
import { logger } from '../utils/logger';
import { UI } from '../cli/ui';

export class ProviderRegistry {
  private providers: BaseProvider[];

  constructor() {
    this.providers = [
      new HiAnimeProvider(),
      new WixmpProvider(),
      new YouTubeProvider(),
      new SharePointProvider(),
    ].sort((a, b) => a.priority - b.priority);
  }

  async getStreams(embedUrls: string[]): Promise<Stream[]> {
    for (const provider of this.providers) {
      for (const embedUrl of embedUrls) {
        try {
          const canHandle = await provider.canHandle(embedUrl);
          if (canHandle) {
            logger.debug(`Trying provider: ${provider.name}`);
            UI.info(`Trying ${provider.name} provider...`);

            const streams = await provider.extractStreams(embedUrl);

            if (streams.length > 0) {
              UI.success(`Successfully extracted streams from ${provider.name}`);
              return streams;
            }
          }
        } catch (error) {
          logger.debug(`Provider ${provider.name} failed: ${error}`);
          UI.warn(`${provider.name} provider failed, trying next...`);
          continue;
        }
      }
    }

    throw new Error('No working providers available for this episode');
  }

  getProviderNames(): string[] {
    return this.providers.map((p) => p.name);
  }
}

export const providerRegistry = new ProviderRegistry();
