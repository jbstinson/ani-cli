import { spawn } from 'child_process';
import { logger } from '../utils/logger';
import { Stream } from '../models/stream';

export interface PlayOptions {
  title: string;
  episode: number;
  stream: Stream;
}

export function playWithVLC(vlcPath: string, options: PlayOptions): void {
  const { title, episode, stream } = options;

  const vlcArgs = [
    stream.url,
    `--meta-title="${title} - Episode ${episode}"`,
    '--video-on-top',  // Keep window on top
  ];

  if (stream.referer) {
    vlcArgs.push(`--http-referrer="${stream.referer}"`);
  }

  if (stream.hasSubtitles() && stream.subtitles.length > 0) {
    vlcArgs.push(`--sub-file="${stream.subtitles[0].url}"`);
  }

  logger.debug(`Launching VLC with args: ${vlcArgs.join(' ')}`);

  const vlcProcess = spawn(vlcPath, vlcArgs, {
    detached: true,
    stdio: 'ignore',
    shell: true,
  });

  vlcProcess.unref();

  logger.info(`VLC launched successfully`);
}
