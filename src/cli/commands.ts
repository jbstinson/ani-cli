import { Command } from 'commander';
import { config } from '../storage/config';
import { history } from '../storage/history';
import { UI } from './ui';

export interface CLIOptions {
  dub?: boolean;
  quality?: string;
  episode?: string;
  continue?: boolean;
  player?: string;
  debug?: boolean;
}

export function createProgram(): Command {
  const program = new Command();

  program
    .name('ani-cli')
    .description('Stream anime from your terminal')
    .version('1.0.0')
    .option('-d, --dub', 'watch dubbed version')
    .option('-q, --quality <quality>', 'quality preference (best, worst, 1080p, 720p, 480p, 360p)')
    .option('-e, --episode <number|range>', 'episode number or range (e.g., 5 or 1-10)')
    .option('-c, --continue', 'continue watching from history')
    .option('-p, --player <name>', 'preferred player (mpv, vlc, auto)')
    .option('--debug', 'enable debug logging')
    .exitOverride()
    .configureOutput({
      writeErr: () => {},  // Suppress unknown command errors
    });

  program
    .command('history')
    .description('View watch history')
    .action(async () => {
      const historyEntries = await history.getHistory();

      if (historyEntries.length === 0) {
        UI.info('No watch history found');
        return;
      }

      console.log('\nWatch History:\n');
      historyEntries.forEach((entry, index) => {
        console.log(
          `${index + 1}. ${UI.bold(entry.title)} - Episode ${entry.lastEpisode}/${entry.totalEpisodes}`
        );
        console.log(`   ${UI.dim(`Last watched: ${new Date(entry.lastWatched).toLocaleString()}`)}\n`);
      });
    });

  program
    .command('config')
    .description('Manage configuration')
    .argument('<action>', 'action: get, set, or reset')
    .argument('[key]', 'configuration key')
    .argument('[value]', 'configuration value')
    .action((action: string, key?: string, value?: string) => {
      if (action === 'reset') {
        config.reset();
        UI.success('Configuration reset to defaults');
        return;
      }

      if (action === 'get') {
        if (key) {
          const configValue = config.get(key as any);
          console.log(`${key}: ${configValue}`);
        } else {
          console.log('\nCurrent Configuration:\n');
          const allConfig = config.getAll();
          Object.entries(allConfig).forEach(([k, v]) => {
            console.log(`  ${k}: ${v}`);
          });
          console.log();
        }
        return;
      }

      if (action === 'set') {
        if (!key || value === undefined) {
          UI.error('Usage: ani-cli config set <key> <value>');
          return;
        }

        config.set(key as any, value as any);
        UI.success(`Set ${key} = ${value}`);
        return;
      }

      UI.error(`Unknown action: ${action}. Valid actions: get, set, reset`);
    });

  program
    .command('clear-history')
    .description('Clear watch history')
    .action(async () => {
      await history.clear();
      UI.success('Watch history cleared');
    });

  return program;
}
