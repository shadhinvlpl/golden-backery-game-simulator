import {
  APRON_SWATCHES,
  DEFAULT_INGREDIENTS,
  DEFAULT_MANAGER_APPEARANCE,
  DEFAULT_SAVED_PROGRESS,
  DEFAULT_STAFF_UNIFORM,
  DEFAULT_UPGRADES,
  FestivalOverride,
  GraphicsQuality,
  HAIR_SWATCHES,
  ManagerAppearance,
  ManagerHairStyle,
  ManagerHeadwear,
  ManagerOutfit,
  SavedProgress,
  SHOE_SWATCHES,
  SKIN_SWATCHES,
  STAFF_UNIFORMS,
  StaffUniformId,
} from '../types/game';

const STORAGE_KEY = 'golden_bakery_save_v1';

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function parseQuality(val: unknown): GraphicsQuality {
  if (val === 'low' || val === 'medium' || val === 'high') return val;
  return DEFAULT_SAVED_PROGRESS.graphicsQuality;
}

function parseHex(val: unknown, allowed: string[], fallback: string): string {
  if (typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val)) {
    return val;
  }
  return allowed.includes(fallback) ? fallback : allowed[0];
}

function parseAppearance(raw: unknown): ManagerAppearance {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_MANAGER_APPEARANCE };
  const obj = raw as Partial<ManagerAppearance>;
  const validOutfits: ManagerOutfit[] = ['suit', 'chef_coat', 'casual', 'festive_kurta'];
  const validHats: ManagerHeadwear[] = ['flat_cap', 'chef_toque', 'visor', 'none'];
  const validHair: ManagerHairStyle[] = ['short', 'parted', 'bun'];
  return {
    outfit: validOutfits.includes(obj.outfit as ManagerOutfit)
      ? (obj.outfit as ManagerOutfit)
      : DEFAULT_MANAGER_APPEARANCE.outfit,
    headwear: validHats.includes(obj.headwear as ManagerHeadwear)
      ? (obj.headwear as ManagerHeadwear)
      : DEFAULT_MANAGER_APPEARANCE.headwear,
    hairStyle: validHair.includes(obj.hairStyle as ManagerHairStyle)
      ? (obj.hairStyle as ManagerHairStyle)
      : DEFAULT_MANAGER_APPEARANCE.hairStyle,
    hairColor: parseHex(obj.hairColor, HAIR_SWATCHES, DEFAULT_MANAGER_APPEARANCE.hairColor),
    glasses: Boolean(obj.glasses),
    apronColor: parseHex(obj.apronColor, APRON_SWATCHES, DEFAULT_MANAGER_APPEARANCE.apronColor),
    skinTone: parseHex(obj.skinTone, SKIN_SWATCHES, DEFAULT_MANAGER_APPEARANCE.skinTone),
    shoeColor: parseHex(obj.shoeColor, SHOE_SWATCHES, DEFAULT_MANAGER_APPEARANCE.shoeColor),
  };
}

function parseStaffUniforms(rawUniform: unknown, rawUnlocked: unknown): {
  staffUniform: StaffUniformId;
  unlockedStaffUniforms: StaffUniformId[];
} {
  const validIds = STAFF_UNIFORMS.map((u) => u.id);
  const unlockedSet = new Set<StaffUniformId>([DEFAULT_STAFF_UNIFORM]);
  if (Array.isArray(rawUnlocked)) {
    for (const item of rawUnlocked) {
      if (validIds.includes(item as StaffUniformId)) {
        unlockedSet.add(item as StaffUniformId);
      }
    }
  }
  const candidate = rawUniform as StaffUniformId;
  const staffUniform =
    validIds.includes(candidate) && unlockedSet.has(candidate)
      ? candidate
      : DEFAULT_STAFF_UNIFORM;
  return {
    staffUniform,
    unlockedStaffUniforms: Array.from(unlockedSet),
  };
}

function parseFestivalOverride(val: unknown): FestivalOverride {
  const valid: FestivalOverride[] = [
    'auto',
    'new_year',
    'christmas',
    'onam',
    'eid',
    'vishu',
    'diwali',
    'regular',
  ];
  return valid.includes(val as FestivalOverride) ? (val as FestivalOverride) : 'auto';
}

export function loadProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_SAVED_PROGRESS,
        upgrades: { ...DEFAULT_UPGRADES },
        ingredients: { ...DEFAULT_INGREDIENTS },
        managerAppearance: { ...DEFAULT_MANAGER_APPEARANCE },
        unlockedStaffUniforms: [DEFAULT_STAFF_UNIFORM],
        festivalOverride: 'auto',
      };
    }
    const parsed = JSON.parse(raw) as Partial<SavedProgress> & {
      ownedPlots?: number;
      hiredStaff?: unknown;
      unlockedItems?: unknown;
      bakeryStage?: number;
      upgrades?: Partial<SavedProgress['upgrades']> & { ovenLevel?: number };
    };
    const upgrades = parsed.upgrades ?? DEFAULT_UPGRADES;
    const ing = parsed.ingredients ?? DEFAULT_INGREDIENTS;
    const uniforms = parseStaffUniforms(parsed.staffUniform, parsed.unlockedStaffUniforms);
    const servedOrders = Math.round(clampNumber(parsed.servedOrders, 0, 999999, 0));

    // Safely migrate legacy grind/extra-plot saves cleanly back to the single-bakery footprint
    const hadGrindState =
      parsed.ownedPlots !== undefined ||
      parsed.hiredStaff !== undefined ||
      parsed.unlockedItems !== undefined ||
      parsed.bakeryStage !== undefined;

    let cash = Math.round(clampNumber(parsed.cash, 0, 99999999, DEFAULT_SAVED_PROGRESS.cash));
    if (hadGrindState && cash < DEFAULT_SAVED_PROGRESS.cash) {
      cash = DEFAULT_SAVED_PROGRESS.cash;
    }

    const rawUpgrades = upgrades as unknown as Record<string, unknown>;
    const legacyOven = typeof rawUpgrades.ovenLevel === 'number' ? rawUpgrades.ovenLevel : 0;

    const migrated: SavedProgress = {
      cash,
      reputation: Math.round(clampNumber(parsed.reputation, 1, 5, DEFAULT_SAVED_PROGRESS.reputation) * 10) / 10,
      servedOrders,
      coldDrinks: Math.round(clampNumber(parsed.coldDrinks, 0, 99, DEFAULT_SAVED_PROGRESS.coldDrinks)),
      muted: Boolean(parsed.muted),
      soundVolume: Math.round(clampNumber(parsed.soundVolume, 0, 1, DEFAULT_SAVED_PROGRESS.soundVolume) * 100) / 100,
      voiceAnnouncements: parsed.voiceAnnouncements === undefined ? true : Boolean(parsed.voiceAnnouncements),
      autoInteract: Boolean(parsed.autoInteract),
      staffAutoWork: parsed.staffAutoWork === undefined ? true : Boolean(parsed.staffAutoWork),
      graphicsQuality: parseQuality(parsed.graphicsQuality),
      managerAppearance: parseAppearance(parsed.managerAppearance),
      staffUniform: uniforms.staffUniform,
      unlockedStaffUniforms: uniforms.unlockedStaffUniforms,
      festivalOverride: parseFestivalOverride(parsed.festivalOverride),
      upgrades: {
        moveSpeedLevel: Math.round(clampNumber(upgrades.moveSpeedLevel, 0, 3, 0)),
        bakeSpeedLevel: Math.round(clampNumber(upgrades.bakeSpeedLevel, 0, 3, clampNumber(legacyOven, 0, 3, 0))),
        serveSpeedLevel: Math.round(clampNumber(upgrades.serveSpeedLevel, 0, 3, 0)),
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

    // Strip obsolete extra-plot/grind keys immediately in localStorage on migration
    if (hadGrindState) {
      saveProgress(migrated);
    }
    return migrated;
  } catch {
    return {
      ...DEFAULT_SAVED_PROGRESS,
      upgrades: { ...DEFAULT_UPGRADES },
      ingredients: { ...DEFAULT_INGREDIENTS },
      managerAppearance: { ...DEFAULT_MANAGER_APPEARANCE },
      unlockedStaffUniforms: [DEFAULT_STAFF_UNIFORM],
      festivalOverride: 'auto',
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
