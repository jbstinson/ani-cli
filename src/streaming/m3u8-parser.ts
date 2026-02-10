import axios from 'axios';
import HLSParser from 'hls-parser';
import { Stream, Subtitle } from '../models/stream';
import { logger } from '../utils/logger';
import { parseQualityFromResolution } from './quality-selector';

export interface ParsedM3U8 {
  streams: Stream[];
  subtitles: Subtitle[];
}

export async function parseMasterPlaylist(
  m3u8Url: string,
  referer?: string
): Promise<ParsedM3U8> {
  try {
    logger.debug(`Parsing M3U8 playlist: ${m3u8Url}`);

    const response = await axios.get(m3u8Url, {
      headers: referer ? { 'Referer': referer } : {},
    });

    const playlist = HLSParser.parse(response.data);

    if (playlist.isMasterPlaylist) {
      const masterPlaylist = playlist as HLSParser.types.MasterPlaylist;
      const streams: Stream[] = [];

      for (const variant of masterPlaylist.variants) {
        const quality = variant.resolution
          ? parseQualityFromResolution(`${variant.resolution.width}x${variant.resolution.height}`)
          : `${Math.round(variant.bandwidth / 1000)}kbps`;

        const absoluteUrl = resolveUrl(m3u8Url, variant.uri);
        streams.push(new Stream(quality, absoluteUrl, referer));
      }

      const subtitles: Subtitle[] = [];
      if (masterPlaylist.variants[0]?.subtitles) {
        for (const sub of masterPlaylist.variants[0].subtitles) {
          if (sub.uri) {
            const absoluteUrl = resolveUrl(m3u8Url, sub.uri);
            subtitles.push({
              language: sub.language || 'unknown',
              url: absoluteUrl,
              format: 'vtt',
            });
          }
        }
      }

      return { streams, subtitles };
    } else {
      return {
        streams: [new Stream('default', m3u8Url, referer)],
        subtitles: [],
      };
    }
  } catch (error) {
    logger.error(`Failed to parse M3U8: ${error}`);
    return {
      streams: [new Stream('default', m3u8Url, referer)],
      subtitles: [],
    };
  }
}

function resolveUrl(baseUrl: string, relativeUrl: string): string {
  if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
    return relativeUrl;
  }

  try {
    const base = new URL(baseUrl);
    const resolved = new URL(relativeUrl, base);
    return resolved.toString();
  } catch {
    return relativeUrl;
  }
}

export function extractQualities(streams: Stream[]): string[] {
  return streams.map((s) => s.quality);
}
