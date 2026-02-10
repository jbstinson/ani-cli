import chalk from 'chalk';

export class Logger {
  private debugMode: boolean;

  constructor(debugMode: boolean = false) {
    this.debugMode = debugMode;
  }

  setDebugMode(enabled: boolean): void {
    this.debugMode = enabled;
  }

  debug(message: string, ...args: any[]): void {
    if (this.debugMode) {
      console.log(chalk.gray(`[DEBUG] ${message}`), ...args);
    }
  }

  info(message: string, ...args: any[]): void {
    console.log(chalk.cyan(`[INFO] ${message}`), ...args);
  }

  success(message: string, ...args: any[]): void {
    console.log(chalk.green(`✓ ${message}`), ...args);
  }

  warn(message: string, ...args: any[]): void {
    console.warn(chalk.yellow(`[WARN] ${message}`), ...args);
  }

  error(message: string, ...args: any[]): void {
    console.error(chalk.red(`✗ ${message}`), ...args);
  }
}

export const logger = new Logger();
