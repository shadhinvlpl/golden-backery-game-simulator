export type GamePhase = 'title' | 'playing' | 'paused' | 'summary';

export type CameraPreset = 'full' | 'kitchen' | 'front' | 'roadside';

export type IngredientKey = 'flour' | 'sugar' | 'butter' | 'eggs' | 'cream';

export interface Ingredients {
  flour: number;
  sugar: number;
  butter: number;
  eggs: number;
  cream: number;
}

export interface IngredientDef {
  key: IngredientKey;
  label: string;
  unit: string;
  packQty: number;
  packCost: number;
  color: string;
}

export const INGREDIENT_CATALOG: IngredientDef[] = [
  { key: 'flour', label: 'Flour', unit: 'kg', packQty: 6, packCost: 110, color: '#e8d8bd' },
  { key: 'sugar', label: 'Sugar', unit: 'kg', packQty: 6, packCost: 100, color: '#f3efe9' },
  { key: 'butter', label: 'Butter', unit: 'blk', packQty: 5, packCost: 140, color: '#f2cb57' },
  { key: 'eggs', label: 'Eggs', unit: 'tray', packQty: 6, packCost: 90, color: '#dfb48a' },
  { key: 'cream', label: 'Cream', unit: 'btl', packQty: 5, packCost: 130, color: '#fff3dc' },
];

export interface Upgrades {
  ovenLevel: number; // 0..3 -> faster baking/mixing/proofing
  extraCakeTable: boolean; // unlocks 2nd cake prep workbench
  bannerLevel: number; // 0..3 -> bigger roadside flex hoarding, more travelers
  extraDineTables: number; // 0..2 -> adds 3rd & 4th dine-in tables
}

export interface RevenueSplit {
  traveler: number;
  parcel: number;
  dineIn: number;
  cakeDisplay: number;
}

export interface DaySummaryData {
  day: number;
  revenue: RevenueSplit;
  totalRevenue: number;
  ingredientSpend: number;
  netProfit: number;
  missedOrders: number;
  servedOrders: number;
  isNewHighScore: boolean;
  highScore: number;
}

export interface SavedProgress {
  day: number;
  cash: number;
  reputation: number;
  highScore: number;
  upgrades: Upgrades;
  ingredients: Ingredients;
  muted: boolean;
}

export type StationId =
  | 'mixer'
  | 'proofer'
  | 'oven_bread'
  | 'oven_cake'
  | 'cake_table_1'
  | 'cake_table_2'
  | 'pass_hatch'
  | 'display_counter'
  | 'parcel_counter'
  | 'cash_counter'
  | 'traveler_window'
  | 'dine_1'
  | 'dine_2'
  | 'dine_3'
  | 'dine_4';

export interface FloatingPopup {
  id: number;
  text: string;
  x: number; // screen px
  y: number;
  tone: 'gold' | 'green' | 'amber' | 'red' | 'cream';
}

export interface HoverHint {
  label: string;
  action: string;
  detail: string;
  x: number;
  y: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  day: number;
  cash: number;
  reputation: number;
  timeRemaining: number; // seconds
  dayDuration: number;
  muted: boolean;
  cameraPreset: CameraPreset;
  ingredients: Ingredients;
  upgrades: Upgrades;
  highScore: number;
  stock: {
    rawDough: number;
    proofedDough: number;
    shelfBread: number;
    shelfCakes: number;
    breadReady: number;
    packedParcels: number;
    displayCakes: number;
  };
  queues: {
    travelers: number;
    cash: number;
    parcel: number;
    dineToClear: number;
  };
  revenue: RevenueSplit;
  servedOrders: number;
  missedOrders: number;
  summary: DaySummaryData | null;
  popups: FloatingPopup[];
  hoverHint: HoverHint | null;
}

export const DAY_DURATION_SECONDS = 120;

export const DEFAULT_INGREDIENTS: Ingredients = {
  flour: 16,
  sugar: 14,
  butter: 10,
  eggs: 14,
  cream: 10,
};

export const DEFAULT_UPGRADES: Upgrades = {
  ovenLevel: 0,
  extraCakeTable: false,
  bannerLevel: 0,
  extraDineTables: 0,
};

export const DEFAULT_SAVED_PROGRESS: SavedProgress = {
  day: 1,
  cash: 850,
  reputation: 4.0,
  highScore: 0,
  upgrades: { ...DEFAULT_UPGRADES },
  ingredients: { ...DEFAULT_INGREDIENTS },
  muted: false,
};

export const UPGRADE_COSTS = {
  oven: [450, 850, 1400],
  extraCakeTable: 600,
  banner: [500, 950, 1500],
  dineTable: [400, 750],
} as const;

export const RECIPES = {
  breadDough: { flour: 2, sugar: 1, butter: 1 } as Partial<Ingredients>,
  cakeSponge: { flour: 2, eggs: 2, sugar: 1, butter: 1 } as Partial<Ingredients>,
  frostCake: { cream: 1, sugar: 1 } as Partial<Ingredients>,
  decorateCake: { cream: 1 } as Partial<Ingredients>,
};

export const PRICES = {
  travelerBread: 75,
  travelerCombo: 125,
  parcelBag: 110,
  parcelBox: 290,
  cakeDisplay: 265,
  dineInBread: 135,
  dineInCake: 215,
};
