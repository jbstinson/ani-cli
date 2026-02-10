import { Stream } from './stream';

export class Episode {
  public readonly showId: string;
  public readonly episodeNum: number;
  public readonly translationType: 'sub' | 'dub';
  public streams: Stream[];

  constructor(showId: string, episodeNum: number, translationType: 'sub' | 'dub') {
    this.showId = showId;
    this.episodeNum = episodeNum;
    this.translationType = translationType;
    this.streams = [];
  }

  addStream(quality: string, url: string, referer?: string, subtitles: any[] = []): void {
    this.streams.push(new Stream(quality, url, referer, subtitles));
  }

  addStreamObject(stream: Stream): void {
    this.streams.push(stream);
  }

  hasStreams(): boolean {
    return this.streams.length > 0;
  }

  getStreamByQuality(preference: string): Stream | undefined {
    if (this.streams.length === 0) {
      return undefined;
    }

    if (preference === 'best') {
      return this.streams[0];
    }

    if (preference === 'worst') {
      return this.streams[this.streams.length - 1];
    }

    const match = this.streams.find((s) =>
      s.quality.toLowerCase().includes(preference.toLowerCase())
    );

    return match || this.streams[0];
  }

  toString(): string {
    return `Episode ${this.episodeNum} (${this.translationType}) - ${this.streams.length} streams`;
  }
}
