export interface EpisodeRange {
  start: number;
  end: number;
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function validateEpisodeRange(
  range: string,
  maxEpisode: number
): EpisodeRange {
  const trimmed = range.trim();

  if (trimmed.includes('-')) {
    const parts = trimmed.split('-');
    if (parts.length !== 2) {
      throw new ValidationError(
        `Invalid episode range format: "${range}". Expected format: "start-end" (e.g., "1-10")`
      );
    }

    const start = parseInt(parts[0].trim(), 10);
    const end = parseInt(parts[1].trim(), 10);

    if (isNaN(start) || isNaN(end)) {
      throw new ValidationError(
        `Invalid episode numbers in range: "${range}". Both start and end must be numbers.`
      );
    }

    if (start < 1) {
      throw new ValidationError(
        `Start episode must be at least 1, got ${start}`
      );
    }

    if (end > maxEpisode) {
      throw new ValidationError(
        `End episode ${end} exceeds maximum episode count ${maxEpisode}`
      );
    }

    if (start > end) {
      throw new ValidationError(
        `Start episode ${start} cannot be greater than end episode ${end}`
      );
    }

    return { start, end };
  } else {
    const episodeNum = parseInt(trimmed, 10);

    if (isNaN(episodeNum)) {
      throw new ValidationError(
        `Invalid episode number: "${range}". Must be a number or range (e.g., "5" or "1-10")`
      );
    }

    if (episodeNum < 1) {
      throw new ValidationError(
        `Episode number must be at least 1, got ${episodeNum}`
      );
    }

    if (episodeNum > maxEpisode) {
      throw new ValidationError(
        `Episode ${episodeNum} exceeds maximum episode count ${maxEpisode}`
      );
    }

    return { start: episodeNum, end: episodeNum };
  }
}

export function validateQuality(quality: string): string {
  const validQualities = [
    'best',
    'worst',
    '1080p',
    '720p',
    '480p',
    '360p',
    '240p',
  ];

  const normalized = quality.toLowerCase().trim();

  if (validQualities.includes(normalized)) {
    return normalized;
  }

  if (/^\d+p?$/.test(normalized)) {
    return normalized.endsWith('p') ? normalized : `${normalized}p`;
  }

  throw new ValidationError(
    `Invalid quality: "${quality}". Valid options: ${validQualities.join(', ')}`
  );
}

export function sanitizeSearchQuery(query: string): string {
  return query.trim().replace(/[^\w\s-]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function validatePlayerName(playerName: string): string {
  const validPlayers = ['mpv', 'vlc', 'auto'];
  const normalized = playerName.toLowerCase().trim();

  if (!validPlayers.includes(normalized)) {
    throw new ValidationError(
      `Invalid player: "${playerName}". Valid options: ${validPlayers.join(', ')}`
    );
  }

  return normalized;
}
