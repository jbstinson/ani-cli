import * as fs from 'fs';
import * as path from 'path';
import vlcCommand from 'vlc-command';
import { logger } from '../utils/logger';

export interface DetectedPlayer {
  name: 'mpv' | 'vlc';
  path: string;
}

export async function detectPlayers(): Promise<DetectedPlayer[]> {
  const detectedPlayers: DetectedPlayer[] = [];

  const mpvPath = await detectMPV();
  if (mpvPath) {
    detectedPlayers.push({ name: 'mpv', path: mpvPath });
  }

  const vlcPath = await detectVLC();
  if (vlcPath) {
    detectedPlayers.push({ name: 'vlc', path: vlcPath });
  }

  return detectedPlayers;
}

async function detectMPV(): Promise<string | null> {
  const mpvPaths = [
    path.join(process.env.PROGRAMFILES || 'C:\\Program Files', 'mpv', 'mpv.exe'),
    path.join(process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)', 'mpv', 'mpv.exe'),
    path.join(process.env.LOCALAPPDATA || '', 'mpv', 'mpv.exe'),
    'C:\\mpv\\mpv.exe',
    path.join(process.env.USERPROFILE || '', 'scoop', 'apps', 'mpv', 'current', 'mpv.exe'),
    path.join(process.env.PROGRAMDATA || '', 'chocolatey', 'bin', 'mpv.exe'),
  ];

  for (const mpvPath of mpvPaths) {
    if (fs.existsSync(mpvPath)) {
      logger.debug(`Found MPV at: ${mpvPath}`);
      return mpvPath;
    }
  }

  try {
    const { execSync } = require('child_process');
    const output = execSync('where mpv', { encoding: 'utf-8' });
    const foundPath = output.trim().split('\n')[0];
    if (foundPath && fs.existsSync(foundPath)) {
      logger.debug(`Found MPV via where command: ${foundPath}`);
      return foundPath;
    }
  } catch {
    // MPV not in PATH
  }

  return null;
}

async function detectVLC(): Promise<string | null> {
  try {
    const vlcPath = await vlcCommand();
    if (vlcPath && fs.existsSync(vlcPath)) {
      logger.debug(`Found VLC at: ${vlcPath}`);
      return vlcPath;
    }
  } catch {
    // VLC not found via vlc-command
  }

  const vlcPaths = [
    path.join(process.env.PROGRAMFILES || 'C:\\Program Files', 'VideoLAN', 'VLC', 'vlc.exe'),
    path.join(process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)', 'VideoLAN', 'VLC', 'vlc.exe'),
  ];

  for (const vlcPath of vlcPaths) {
    if (fs.existsSync(vlcPath)) {
      logger.debug(`Found VLC at: ${vlcPath}`);
      return vlcPath;
    }
  }

  return null;
}
