import { detectPlayers, DetectedPlayer } from './player-detector';
import { playWithMPV } from './mpv-player';
import { playWithVLC } from './vlc-player';
import { Stream } from '../models/stream';
import { config } from '../storage/config';
import { logger } from '../utils/logger';
import { UI } from '../cli/ui';

export interface PlayOptions {
  title: string;
  episode: number;
  stream: Stream;
}

class PlayerManager {
  private detectedPlayers: DetectedPlayer[] | null = null;

  async detectAvailablePlayers(): Promise<DetectedPlayer[]> {
    if (this.detectedPlayers === null) {
      this.detectedPlayers = await detectPlayers();
    }
    return this.detectedPlayers;
  }

  async play(options: PlayOptions): Promise<void> {
    const preferredPlayer = config.get('preferredPlayer');
    const customPlayerPath = config.get('playerPath');

    if (customPlayerPath) {
      logger.info(`Using custom player path: ${customPlayerPath}`);
      if (customPlayerPath.toLowerCase().includes('mpv')) {
        playWithMPV(customPlayerPath, options);
        return;
      } else if (customPlayerPath.toLowerCase().includes('vlc')) {
        playWithVLC(customPlayerPath, options);
        return;
      }
    }

    const availablePlayers = await this.detectAvailablePlayers();

    if (availablePlayers.length === 0) {
      throw new Error(
        'No media player detected. Please install MPV or VLC.\n' +
          'MPV: https://mpv.io/installation/\n' +
          'VLC: https://www.videolan.org/vlc/'
      );
    }

    let selectedPlayer: DetectedPlayer | undefined;

    if (preferredPlayer === 'auto') {
      selectedPlayer = availablePlayers[0];
      UI.info(`Auto-selected ${selectedPlayer.name} player`);
    } else {
      selectedPlayer = availablePlayers.find((p) => p.name === preferredPlayer);

      if (!selectedPlayer) {
        UI.warn(`Preferred player ${preferredPlayer} not found, using ${availablePlayers[0].name}`);
        selectedPlayer = availablePlayers[0];
      }
    }

    UI.info(`Launching ${selectedPlayer.name}...`);

    if (selectedPlayer.name === 'mpv') {
      playWithMPV(selectedPlayer.path, options);
    } else if (selectedPlayer.name === 'vlc') {
      playWithVLC(selectedPlayer.path, options);
    }
  }
}

export const playerManager = new PlayerManager();
