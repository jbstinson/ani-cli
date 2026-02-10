import chalk from 'chalk';
import Table from 'cli-table3';
import ora, { Ora } from 'ora';
import { Anime } from '../models/anime';

export class UI {
  static success(message: string): void {
    console.log(chalk.green('✓') + ' ' + message);
  }

  static error(message: string): void {
    console.log(chalk.red('✗') + ' ' + chalk.red(message));
  }

  static info(message: string): void {
    console.log(chalk.cyan('ℹ') + ' ' + chalk.cyan(message));
  }

  static warn(message: string): void {
    console.log(chalk.yellow('⚠') + ' ' + chalk.yellow(message));
  }

  static highlight(text: string): string {
    return chalk.yellow(text);
  }

  static bold(text: string): string {
    return chalk.bold(text);
  }

  static dim(text: string): string {
    return chalk.dim(text);
  }

  static spinner(message: string): Ora {
    return ora(message).start();
  }

  static renderAnimeList(animes: Anime[]): void {
    if (animes.length === 0) {
      this.warn('No results found');
      return;
    }

    const table = new Table({
      head: [
        chalk.cyan('No.'),
        chalk.cyan('Title'),
        chalk.cyan('Episodes (Sub)'),
        chalk.cyan('Episodes (Dub)'),
      ],
      colWidths: [6, 50, 18, 18],
      wordWrap: true,
    });

    animes.forEach((anime, index) => {
      table.push([
        (index + 1).toString(),
        anime.title,
        anime.totalEpisodes.toString(),
        anime.hasDub() ? anime.totalEpisodesDub.toString() : chalk.dim('N/A'),
      ]);
    });

    console.log('\n' + table.toString() + '\n');
  }

  static renderQualityList(qualities: string[]): void {
    console.log(chalk.cyan('\nAvailable qualities:'));
    qualities.forEach((quality, index) => {
      console.log(`  ${index + 1}. ${quality}`);
    });
    console.log();
  }

  static showBanner(): void {
    const banner = `
${chalk.magenta('╔═══════════════════════════════════════╗')}
${chalk.magenta('║')}     ${chalk.cyan.bold('ANI-CLI')} ${chalk.white('- Node.js Edition')}         ${chalk.magenta('║')}
${chalk.magenta('║')}   ${chalk.dim('Stream anime from your terminal')}     ${chalk.magenta('║')}
${chalk.magenta('╚═══════════════════════════════════════╝')}
    `;
    console.log(banner);
  }

  static showProgress(current: number, total: number, title: string): void {
    const percentage = Math.round((current / total) * 100);
    const bar = '█'.repeat(Math.floor(percentage / 5)) + '░'.repeat(20 - Math.floor(percentage / 5));
    process.stdout.write(`\r${chalk.cyan(title)} [${bar}] ${percentage}%`);
    if (current === total) {
      process.stdout.write('\n');
    }
  }

  static clearLine(): void {
    process.stdout.write('\r\x1b[K');
  }
}
