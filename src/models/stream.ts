export interface Subtitle {
  language: string;
  url: string;
  format?: 'vtt' | 'srt';
}

export class Stream {
  public readonly quality: string;
  public readonly url: string;
  public readonly referer?: string;
  public readonly subtitles: Subtitle[];

  constructor(
    quality: string,
    url: string,
    referer?: string,
    subtitles: Subtitle[] = []
  ) {
    this.quality = quality;
    this.url = url;
    this.referer = referer;
    this.subtitles = subtitles;
  }

  hasSubtitles(): boolean {
    return this.subtitles.length > 0;
  }

  getQualityLabel(): string {
    return this.quality || 'default';
  }

  toString(): string {
    return `${this.getQualityLabel()} - ${this.url}`;
  }
}
