import {
  DEFAULT_INGREDIENTS,
  DEFAULT_SAVED_PROGRESS,
  DEFAULT_UPGRADES,
  SavedProgress,
} from '../types/game';

const STORAGE_KEY = 'golden_bakery_save_v1';

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function loadProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_SAVED_PROGRESS,
        upgrades: { ...DEFAULT_UPGRADES },
        ingredients: { ...DEFAULT_INGREDIENTS },
      };
    }
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const upgrades = parsed.upgrades ?? DEFAULT_UPGRADES;
    const ing = parsed.ingredients ?? DEFAULT_INGREDIENTS;

    return {
      day: Math.round(clampNumber(parsed.day, 1, 9999, 1)),
      cash: Math.round(clampNumber(parsed.cash, 0, 9999999, DEFAULT_SAVED_PROGRESS.cash)),
      reputation: Math.round(clampNumber(parsed.reputation, 1, 5, 4.0) * 10) / 10,
      highScore: Math.round(clampNumber(parsed.highScore, 0, 9999999, 0)),
      muted: Boolean(parsed.muted),
      upgrades: {
        ovenLevel: Math.round(clampNumber(upgrades.ovenLevel, 0, 3, 0)),
        extraCakeTable: Boolean(upgrades.extraCakeTable),
        bannerLevel: Math.round(clampNumber(upgrades.bannerLevel, 0, 3, 0)),
        extraDineTables: Math.round(clampNumber(upgrades.extraDineTables, 0, 2, 0)),
      },
      ingredients: {
        flour: Math.round(clampNumber(ing.flour, 0, 999, DEFAULT_INGREDIENTS.flour)),
        sugar: Math.round(clampNumber(ing.sugar, 0, 999, DEFAULT_INGREDIENTS.sugar)),
        butter: Math.round(clampNumber(ing.butter, 0, 999, DEFAULT_INGREDIENTS.butter)),
        eggs: Math.round(clampNumber(ing.eggs, 0, 999, DEFAULT_INGREDIENTS.eggs)),
        cream: Math.round(clampNumber(ing.cream, 0, 999, DEFAULT_INGREDIENTS.cream)),
      },
    };
  } catch {
    return {
      ...DEFAULT_SAVED_PROGRESS,
      upgrades: { ...DEFAULT_UPGRADES },
      ingredients: { ...DEFAULT_INGREDIENTS },
    };
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function hasSavedProgress(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function resetProgress(): SavedProgress {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return {
    ...DEFAULT_SAVED_PROGRESS,
    upgrades: { ...DEFAULT_UPGRADES },
    ingredients: { ...DEFAULT_INGREDIENTS },
  };
}
