import { spawn } from 'child_process';
import { logger } from '../utils/logger';
import { Stream } from '../models/stream';

export interface PlayOptions {
  title: string;
  episode: number;
  stream: Stream;
}

export function playWithMPV(mpvPath: string, options: PlayOptions): void {
  const { title, episode, stream } = options;

  const mpvArgs = [
    stream.url,
    `--force-media-title="${title} - Episode ${episode}"`,
    '--ontop',                    // Keep window on top
    '--force-window=immediate',   // Show window immediately
  ];

  if (stream.referer) {
    mpvArgs.push(`--http-header-fields="Referer: ${stream.referer}"`);
  }

  if (stream.hasSubtitles() && stream.subtitles.length > 0) {
    mpvArgs.push(`--sub-file="${stream.subtitles[0].url}"`);
  }

  mpvArgs.push('--keep-open=yes');

  logger.debug(`Launching MPV with args: ${mpvArgs.join(' ')}`);

  const mpvProcess = spawn(mpvPath, mpvArgs, {
    detached: true,
    stdio: 'ignore',
    shell: true,
  });

  mpvProcess.unref();

  logger.info(`MPV launched successfully`);
}
