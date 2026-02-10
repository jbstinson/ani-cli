import { createProgram, CLIOptions } from './cli/commands';
import { UI } from './cli/ui';
import { logger } from './utils/logger';
import { config } from './storage/config';
import { history } from './storage/history';
import { allAnimeClient } from './api/allanime';
import { providerRegistry } from './providers';
import { selectQuality, sortStreamsByQuality } from './streaming/quality-selector';
import { playerManager } from './player';
import { validateEpisodeRange, ValidationError } from './utils/validators';
import {
  searchAnimePrompt,
  selectAnimePrompt,
  selectEpisodePrompt,
  selectFromHistoryPrompt,
} from './cli/prompts';
import { Anime } from './models/anime';

// Suppress non-critical errors from vlc-command library
process.on('uncaughtException', (error) => {
  if (error.message && error.message.includes('cb is not a function')) {
    // Ignore vlc-command callback errors - they happen after everything is done
    return;
  }
  // Re-throw other errors
  throw error;
});

async function main() {
  try {
    UI.showBanner();

    const program = createProgram();

    const knownCommands = ['history', 'config', 'clear-history'];
    const firstArg = process.argv[2];

    if (firstArg && knownCommands.includes(firstArg)) {
      await program.parseAsync(process.argv);
      return;
    }

    try {
      await program.parseAsync(process.argv);
    } catch (err) {
      // Ignore unknown command errors - we'll treat them as search queries
    }

    const options = program.opts<CLIOptions>();

    // Filter out options and their values from args
    const argsToFilter = [];
    for (let i = 2; i < process.argv.length; i++) {
      const arg = process.argv[i];
      if (arg.startsWith('-')) {
        // Skip this arg and potentially the next one if it's a value
        if (i + 1 < process.argv.length && !process.argv[i + 1].startsWith('-')) {
          i++; // Skip the value too
        }
      } else {
        argsToFilter.push(arg);
      }
    }
    const args = argsToFilter;

    if (options.debug) {
      config.set('debug', true);
      logger.setDebugMode(true);
      logger.debug(`Args: ${JSON.stringify(args)}`);
      logger.debug(`Options: ${JSON.stringify(options)}`);
    }

    if (options.player) {
      config.set('preferredPlayer', options.player as any);
    }

    if (options.continue) {
      await handleContinueWatching(options);
      return;
    }

    const searchQuery = args.length > 0 ? args.join(' ') : await searchAnimePrompt();

    await handleSearch(searchQuery, options);
  } catch (error) {
    if (error instanceof ValidationError) {
      UI.error(error.message);
    } else {
      UI.error(`An error occurred: ${(error as Error).message}`);
      logger.debug(`Stack trace: ${(error as Error).stack}`);
    }
    process.exit(1);
  }
}

async function handleSearch(query: string, options: CLIOptions) {
  const translationType = options.dub ? 'dub' : config.get('translationType');

  const spinner = UI.spinner('Searching for anime...');
  const animes = await allAnimeClient.searchAnime(query, translationType);
  spinner.stop();

  if (animes.length === 0) {
    UI.warn('No results found');
    return;
  }

  UI.renderAnimeList(animes);

  const selectedAnime = await selectAnimePrompt(animes);

  await handleAnimeSelection(selectedAnime, options, translationType);
}

async function handleAnimeSelection(
  anime: Anime,
  options: CLIOptions,
  translationType: 'sub' | 'dub'
) {
  const maxEpisodes = anime.getEpisodeCount(translationType);

  if (maxEpisodes === 0) {
    UI.error(`No ${translationType} episodes available for this anime`);
    return;
  }

  const episodeInput = options.episode || (await selectEpisodePrompt(maxEpisodes));

  const range = validateEpisodeRange(episodeInput, maxEpisodes);

  for (let episodeNum = range.start; episodeNum <= range.end; episodeNum++) {
    if (range.start !== range.end) {
      UI.info(`\nPlaying episode ${episodeNum}/${range.end}...\n`);
    }

    await playEpisode(anime, episodeNum, translationType, options);

    await history.addOrUpdate(anime.id, anime.title, episodeNum, maxEpisodes);

    // For single episodes, exit after launching player
    if (range.start === range.end) {
      process.exit(0);
    }
  }

  UI.success('All episodes launched!');
}

async function playEpisode(
  anime: Anime,
  episodeNum: number,
  translationType: 'sub' | 'dub',
  options: CLIOptions
) {
  const spinner = UI.spinner(`Fetching episode ${episodeNum}...`);

  try {
    const embedUrls = await allAnimeClient.getEpisodeEmbeds(anime.id, episodeNum, translationType);
    spinner.text = 'Extracting stream URLs...';

    const streams = await providerRegistry.getStreams(embedUrls);
    spinner.stop();

    if (streams.length === 0) {
      throw new Error('No streams available for this episode');
    }

    const sortedStreams = sortStreamsByQuality(streams);

    const qualityPreference = options.quality || config.get('defaultQuality');
    const selectedStream = selectQuality(sortedStreams, qualityPreference);

    if (!selectedStream) {
      throw new Error('Failed to select stream quality');
    }

    UI.info(`Selected quality: ${selectedStream.quality}`);
    UI.info(`Stream URL: ${UI.dim(selectedStream.url.substring(0, 60) + '...')}`);

    await playerManager.play({
      title: anime.title,
      episode: episodeNum,
      stream: selectedStream,
    });
  } catch (error) {
    spinner.stop();
    throw error;
  }
}

async function handleContinueWatching(options: CLIOptions) {
  const historyEntries = await history.getHistory();

  if (historyEntries.length === 0) {
    UI.info('No watch history found. Search for an anime to get started!');
    return;
  }

  const selectedEntry = await selectFromHistoryPrompt(historyEntries);

  const nextEpisode =
    selectedEntry.lastEpisode < selectedEntry.totalEpisodes
      ? selectedEntry.lastEpisode + 1
      : selectedEntry.lastEpisode;

  UI.info(`Resuming ${selectedEntry.title} from episode ${nextEpisode}`);

  const anime = await allAnimeClient.getShowInfo(selectedEntry.showId);
  const translationType = options.dub ? 'dub' : config.get('translationType');

  options.episode = nextEpisode.toString();

  await handleAnimeSelection(anime, options, translationType);
}

main();
