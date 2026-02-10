import { Stream } from '../models/stream';

export function selectQuality(streams: Stream[], preference: string): Stream | undefined {
  if (streams.length === 0) {
    return undefined;
  }

  const pref = preference.toLowerCase().trim();

  if (pref === 'best') {
    return streams[0];
  }

  if (pref === 'worst') {
    return streams[streams.length - 1];
  }

  const match = streams.find((s) =>
    s.quality.toLowerCase().includes(pref)
  );

  return match || streams[0];
}

export function sortStreamsByQuality(streams: Stream[]): Stream[] {
  const qualityOrder: { [key: string]: number } = {
    '2160p': 5,
    '1080p': 4,
    '720p': 3,
    '480p': 2,
    '360p': 1,
    '240p': 0,
  };

  return streams.sort((a, b) => {
    const aQuality = qualityOrder[a.quality] !== undefined ? qualityOrder[a.quality] : -1;
    const bQuality = qualityOrder[b.quality] !== undefined ? qualityOrder[b.quality] : -1;
    return bQuality - aQuality;
  });
}

export function parseQualityFromResolution(resolution: string): string {
  const match = resolution.match(/(\d+)p/);
  if (match) {
    return match[0];
  }

  const heightMatch = resolution.match(/x(\d+)/);
  if (heightMatch) {
    return `${heightMatch[1]}p`;
  }

  return resolution;
}
