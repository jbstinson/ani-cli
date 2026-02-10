import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

const readFile = promisify(fs.readFile);
const writeFile = promisify(fs.writeFile);
const mkdir = promisify(fs.mkdir);
const access = promisify(fs.access);

export class FileManager {
  static async ensureDirectory(dirPath: string): Promise<void> {
    try {
      await access(dirPath);
    } catch {
      await mkdir(dirPath, { recursive: true });
    }
  }

  static async readJSON<T>(filePath: string): Promise<T | null> {
    try {
      const content = await readFile(filePath, 'utf8');
      return JSON.parse(content) as T;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return null;
      }
      throw error;
    }
  }

  static async writeJSON<T>(filePath: string, data: T): Promise<void> {
    await this.ensureDirectory(path.dirname(filePath));
    const content = JSON.stringify(data, null, 2);
    const tempPath = `${filePath}.tmp`;
    await writeFile(tempPath, content, 'utf8');
    fs.renameSync(tempPath, filePath);
  }

  static async fileExists(filePath: string): Promise<boolean> {
    try {
      await access(filePath);
      return true;
    } catch {
      return false;
    }
  }
}
