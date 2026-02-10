import inquirer from 'inquirer';
import { Anime } from '../models/anime';

export async function searchAnimePrompt(): Promise<string> {
  const answer = await inquirer.prompt([
    {
      type: 'input',
      name: 'query',
      message: 'Search for anime:',
      validate: (input: string) => {
        if (input.trim().length === 0) {
          return 'Please enter a search query';
        }
        return true;
      },
    },
  ]);

  return answer.query;
}

export async function selectAnimePrompt(animes: Anime[]): Promise<Anime> {
  const choices = animes.map((anime) => {
    const dubInfo = anime.hasDub() ? ` [Dub: ${anime.totalEpisodesDub}]` : '';
    return {
      name: `${anime.title} - ${anime.totalEpisodes} eps${dubInfo}`,
      value: anime,
      short: anime.title,
    };
  });

  const answer = await inquirer.prompt([
    {
      type: 'list',
      name: 'anime',
      message: 'Select an anime:',
      choices,
      pageSize: 15,
    },
  ]);

  return answer.anime;
}

export async function selectEpisodePrompt(maxEpisode: number): Promise<string> {
  const answer = await inquirer.prompt([
    {
      type: 'input',
      name: 'episode',
      message: `Enter episode number or range (1-${maxEpisode}):`,
      default: '1',
      validate: (input: string) => {
        const trimmed = input.trim();

        if (trimmed.includes('-')) {
          const parts = trimmed.split('-');
          if (parts.length !== 2) {
            return 'Invalid range format. Use: start-end (e.g., 1-10)';
          }
          const start = parseInt(parts[0].trim(), 10);
          const end = parseInt(parts[1].trim(), 10);

          if (isNaN(start) || isNaN(end)) {
            return 'Both start and end must be numbers';
          }
          if (start < 1 || start > maxEpisode) {
            return `Start episode must be between 1 and ${maxEpisode}`;
          }
          if (end < 1 || end > maxEpisode) {
            return `End episode must be between 1 and ${maxEpisode}`;
          }
          if (start > end) {
            return 'Start episode cannot be greater than end episode';
          }
          return true;
        } else {
          const episodeNum = parseInt(trimmed, 10);
          if (isNaN(episodeNum)) {
            return 'Please enter a valid episode number';
          }
          if (episodeNum < 1 || episodeNum > maxEpisode) {
            return `Episode must be between 1 and ${maxEpisode}`;
          }
          return true;
        }
      },
    },
  ]);

  return answer.episode;
}

export async function selectQualityPrompt(qualities: string[]): Promise<string> {
  if (qualities.length === 1) {
    return qualities[0];
  }

  const answer = await inquirer.prompt([
    {
      type: 'list',
      name: 'quality',
      message: 'Select quality:',
      choices: qualities,
      default: qualities[0],
    },
  ]);

  return answer.quality;
}

export async function confirmPrompt(message: string): Promise<boolean> {
  const answer = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirmed',
      message,
      default: true,
    },
  ]);

  return answer.confirmed;
}

export async function selectFromHistoryPrompt(
  history: Array<{ showId: string; title: string; lastEpisode: number; totalEpisodes: number }>
): Promise<{ showId: string; title: string; lastEpisode: number; totalEpisodes: number }> {
  const choices = history.map((entry) => ({
    name: `${entry.title} - Continue from episode ${entry.lastEpisode + 1}/${entry.totalEpisodes}`,
    value: entry,
    short: entry.title,
  }));

  const answer = await inquirer.prompt([
    {
      type: 'list',
      name: 'entry',
      message: 'Select anime to resume:',
      choices,
      pageSize: 15,
    },
  ]);

  return answer.entry;
}
