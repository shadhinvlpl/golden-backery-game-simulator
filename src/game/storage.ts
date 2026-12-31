import {
  APRON_SWATCHES,
  BakeryStage,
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
  const validHeadwear: ManagerHeadwear[] = ['flat_cap', 'chef_toque', 'visor', 'none'];
  const validHair: ManagerHairStyle[] = ['short', 'parted', 'bun'];
  return {
    outfit: validOutfits.includes(obj.outfit as ManagerOutfit)
      ? (obj.outfit as ManagerOutfit)
      : DEFAULT_MANAGER_APPEARANCE.outfit,
    headwear: validHeadwear.includes(obj.headwear as ManagerHeadwear)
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

function parseBakeryStage(val: unknown, servedOrders: number): BakeryStage {
  const n = Number(val);
  if (n >= 1 && n <= 5 && Number.isFinite(n)) {
    return Math.round(n) as BakeryStage;
  }
  // Legacy saves without bakeryStage: preserve veteran shops at Stage 5, otherwise start humble at Stage 1
  if (servedOrders >= 20) return 5;
  return 1;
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
        staffUniform: DEFAULT_STAFF_UNIFORM,
        unlockedStaffUniforms: [DEFAULT_STAFF_UNIFORM],
        festivalOverride: 'auto',
      };
    }
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const upgrades = parsed.upgrades ?? DEFAULT_UPGRADES;
    const ing = parsed.ingredients ?? DEFAULT_INGREDIENTS;
    const uniforms = parseStaffUniforms(parsed.staffUniform, parsed.unlockedStaffUniforms);
    const servedOrders = Math.round(clampNumber(parsed.servedOrders, 0, 999999, 0));

    return {
      bakeryStage: parseBakeryStage(parsed.bakeryStage, servedOrders),
      cash: Math.round(clampNumber(parsed.cash, 0, 9999999, DEFAULT_SAVED_PROGRESS.cash)),
      reputation: Math.round(clampNumber(parsed.reputation, 1, 5, 3.0) * 10) / 10,
      servedOrders,
      coldDrinks: Math.round(clampNumber(parsed.coldDrinks, 0, 99, DEFAULT_SAVED_PROGRESS.coldDrinks)),
      muted: Boolean(parsed.muted),
      autoInteract: Boolean(parsed.autoInteract),
      staffAutoWork: parsed.staffAutoWork === undefined ? true : Boolean(parsed.staffAutoWork),
      graphicsQuality: parseQuality(parsed.graphicsQuality),
      managerAppearance: parseAppearance(parsed.managerAppearance),
      staffUniform: uniforms.staffUniform,
      unlockedStaffUniforms: uniforms.unlockedStaffUniforms,
      festivalOverride: parseFestivalOverride(parsed.festivalOverride),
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
      managerAppearance: { ...DEFAULT_MANAGER_APPEARANCE },
      staffUniform: DEFAULT_STAFF_UNIFORM,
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
