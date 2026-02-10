import { Stream } from '../models/stream';

export abstract class BaseProvider {
  public readonly name: string;
  public readonly priority: number;

  constructor(name: string, priority: number) {
    this.name = name;
    this.priority = priority;
  }

  abstract canHandle(embedUrl: string): Promise<boolean>;

  abstract extractStreams(embedUrl: string): Promise<Stream[]>;

  protected decodeSourceUrl(encodedUrl: string): string {
    // If it's already a valid HTTP/HTTPS URL, return as-is
    if (encodedUrl.startsWith('http://') || encodedUrl.startsWith('https://')) {
      return encodedUrl;
    }

    // If it starts with '--', it's AllAnime's custom encoding
    if (encodedUrl.startsWith('--')) {
      try {
        // Remove the '--' prefix and decode the hex-encoded string
        const hex = encodedUrl.substring(2);
        let decoded = '';
        for (let i = 0; i < hex.length; i += 2) {
          const byte = parseInt(hex.substr(i, 2), 16);
          decoded += String.fromCharCode(byte);
        }
        return decoded;
      } catch (error) {
        return encodedUrl;
      }
    }

    // Otherwise try base64 decoding
    try {
      const decoded = Buffer.from(encodedUrl, 'base64').toString('utf-8');
      return decoded;
    } catch (error) {
      return encodedUrl;
    }
  }
}
