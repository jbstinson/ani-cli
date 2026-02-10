import * as path from 'path';
import * as os from 'os';
import { FileManager } from './file-manager';
import { config } from './config';

export interface HistoryEntry {
  showId: string;
  title: string;
  lastEpisode: number;
  totalEpisodes: number;
  lastWatched: string;
}

class HistoryManager {
  private historyPath: string;
  private history: HistoryEntry[];

  constructor() {
    const appData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    const historyDir = path.join(appData, 'ani-cli-node');
    this.historyPath = path.join(historyDir, 'history.json');
    this.history = [];
  }

  async load(): Promise<void> {
    const data = await FileManager.readJSON<HistoryEntry[]>(this.historyPath);
    this.history = data || [];
  }

  async save(): Promise<void> {
    const maxEntries = config.get('maxHistoryEntries');
    if (this.history.length > maxEntries) {
      this.history = this.history.slice(0, maxEntries);
    }
    await FileManager.writeJSON(this.historyPath, this.history);
  }

  async addOrUpdate(
    showId: string,
    title: string,
    episodeNum: number,
    totalEpisodes: number
  ): Promise<void> {
    if (!config.get('historyEnabled')) {
      return;
    }

    await this.load();

    const existingIndex = this.history.findIndex((entry) => entry.showId === showId);

    const entry: HistoryEntry = {
      showId,
      title,
      lastEpisode: episodeNum,
      totalEpisodes,
      lastWatched: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      this.history.splice(existingIndex, 1);
    }

    this.history.unshift(entry);

    await this.save();
  }

  async getHistory(): Promise<HistoryEntry[]> {
    await this.load();
    return this.history.sort(
      (a, b) => new Date(b.lastWatched).getTime() - new Date(a.lastWatched).getTime()
    );
  }

  async getResumeEpisode(showId: string): Promise<number | null> {
    await this.load();
    const entry = this.history.find((e) => e.showId === showId);
    if (!entry) {
      return null;
    }
    return entry.lastEpisode < entry.totalEpisodes ? entry.lastEpisode + 1 : entry.lastEpisode;
  }

  async clear(): Promise<void> {
    this.history = [];
    await this.save();
  }

  async remove(showId: string): Promise<void> {
    await this.load();
    this.history = this.history.filter((entry) => entry.showId !== showId);
    await this.save();
  }
}

export const history = new HistoryManager();
