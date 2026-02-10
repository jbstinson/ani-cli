import Conf from 'conf';

export interface ConfigSchema {
  defaultQuality: 'best' | 'worst' | '1080p' | '720p' | '480p' | '360p';
  preferredPlayer: 'mpv' | 'vlc' | 'auto';
  playerPath?: string;
  translationType: 'sub' | 'dub';
  historyEnabled: boolean;
  maxHistoryEntries: number;
  cacheTimeout: number;
  retryAttempts: number;
  providerPriority: string[];
  debug: boolean;
}

const defaultConfig: ConfigSchema = {
  defaultQuality: 'best',
  preferredPlayer: 'auto',
  translationType: 'sub',
  historyEnabled: true,
  maxHistoryEntries: 100,
  cacheTimeout: 300000,
  retryAttempts: 3,
  providerPriority: ['hianime', 'wixmp', 'youtube', 'sharepoint'],
  debug: false,
};

class ConfigManager {
  private config: Conf<ConfigSchema>;

  constructor() {
    this.config = new Conf<ConfigSchema>({
      projectName: 'ani-cli-node',
      defaults: defaultConfig,
    });
  }

  get<K extends keyof ConfigSchema>(key: K): ConfigSchema[K] {
    return this.config.get(key);
  }

  set<K extends keyof ConfigSchema>(key: K, value: ConfigSchema[K]): void {
    this.config.set(key, value);
  }

  getAll(): ConfigSchema {
    return this.config.store;
  }

  reset(): void {
    this.config.clear();
  }

  getPath(): string {
    return this.config.path;
  }
}

export const config = new ConfigManager();
