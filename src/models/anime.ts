export interface AvailableEpisodes {
  sub: number;
  dub: number;
  raw?: number;
}

export interface AnimeData {
  _id: string;
  name: string;
  availableEpisodes?: AvailableEpisodes;
}

export class Anime {
  public readonly id: string;
  public readonly title: string;
  public readonly totalEpisodes: number;
  public readonly totalEpisodesDub: number;

  constructor(data: AnimeData) {
    this.id = data._id;
    this.title = data.name;
    this.totalEpisodes = data.availableEpisodes?.sub || 0;
    this.totalEpisodesDub = data.availableEpisodes?.dub || 0;
  }

  getEpisodeCount(translationType: 'sub' | 'dub'): number {
    return translationType === 'dub' ? this.totalEpisodesDub : this.totalEpisodes;
  }

  hasDub(): boolean {
    return this.totalEpisodesDub > 0;
  }

  toString(): string {
    const dubInfo = this.hasDub() ? ` (Dub: ${this.totalEpisodesDub} eps)` : '';
    return `${this.title} - ${this.totalEpisodes} episodes${dubInfo}`;
  }
}
