export const BEST_SCORE_STORAGE_KEY = "vrsnake.bestScore";

export interface BestScoreStoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface BestScoreStore {
  load(): number;
  save(score: number): void;
}

export function createBestScoreStore(
  storage: BestScoreStoragePort,
): BestScoreStore {
  const load = () => {
    const stored = storage.getItem(BEST_SCORE_STORAGE_KEY);
    if (stored === null) {
      return 0;
    }

    const score = Number(stored);
    if (!Number.isSafeInteger(score) || score < 0) {
      throw new Error("Stored best score must be a non-negative integer.");
    }
    return score;
  };

  return {
    load,
    save(score) {
      if (!Number.isSafeInteger(score) || score < 0) {
        throw new RangeError("Best score must be a non-negative integer.");
      }
      if (score > load()) {
        storage.setItem(BEST_SCORE_STORAGE_KEY, String(score));
      }
    },
  };
}
