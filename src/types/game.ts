export type GamePhase = 'title' | 'playing';

export type GraphicsQuality = 'low' | 'medium' | 'high';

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

export const COLD_DRINK_RESTOCK = {
  packQty: 12,
  packCost: 180,
  maxStock: 24,
  sellPrice: 45,
} as const;

// ── EXPANDED BAKERY MENU CATALOG ──
export type MenuCategory = 'savory' | 'cake' | 'drink';

export interface BakeryMenuItem {
  id: string;
  label: string;
  shortLabel: string;
  category: MenuCategory;
  price: number;
  color: string;
}

export const BAKERY_MENU: BakeryMenuItem[] = [
  // Bread & Savories
  { id: 'samosa_puff', label: 'Samosa Puff', shortLabel: 'Puff', category: 'savory', price: 65, color: '#d48d3a' },
  { id: 'garlic_bread', label: 'Garlic Bread', shortLabel: 'Garlic', category: 'savory', price: 95, color: '#c48332' },
  { id: 'donut', label: 'Glazed Donut', shortLabel: 'Donut', category: 'savory', price: 75, color: '#f29cb0' },
  { id: 'masala_bun', label: 'Masala Bun', shortLabel: 'Masala', category: 'savory', price: 80, color: '#b86824' },
  // Cakes & Pastries
  { id: 'choc_truffle', label: 'Chocolate Truffle', shortLabel: 'Truffle', category: 'cake', price: 280, color: '#4f2c1d' },
  { id: 'red_velvet', label: 'Red Velvet', shortLabel: 'Velvet', category: 'cake', price: 295, color: '#9e2632' },
  { id: 'fruit_tart', label: 'Fruit Tart', shortLabel: 'Tart', category: 'cake', price: 185, color: '#e6b14e' },
  { id: 'lace_boxed_cake', label: 'Lace Cake Box', shortLabel: 'Lace Box', category: 'cake', price: 320, color: '#f8ece0' },
  // Drinks
  { id: 'cold_coffee', label: 'Cold Coffee', shortLabel: 'Coffee', category: 'drink', price: 65, color: '#6b4226' },
  { id: 'rose_milk', label: 'Rose Milk', shortLabel: 'Rose Milk', category: 'drink', price: 55, color: '#e888a4' },
  { id: 'soda', label: 'Sparkling Soda', shortLabel: 'Soda', category: 'drink', price: 45, color: '#4bc6e8' },
  { id: 'water', label: 'Packaged Water', shortLabel: 'Water', category: 'drink', price: 25, color: '#a8e4fa' },
];

// ── MANAGER WARDROBE / CUSTOMIZATION ──
export type ManagerOutfit = 'suit' | 'chef_coat' | 'casual' | 'festive_kurta';
export type ManagerHeadwear = 'flat_cap' | 'chef_toque' | 'visor' | 'none';
export type ManagerHairStyle = 'short' | 'parted' | 'bun';

export interface ManagerAppearance {
  outfit: ManagerOutfit;
  headwear: ManagerHeadwear;
  hairStyle: ManagerHairStyle;
  hairColor: string;
  glasses: boolean;
  apronColor: string;
  skinTone: string;
  shoeColor: string;
}

export const DEFAULT_MANAGER_APPEARANCE: ManagerAppearance = {
  outfit: 'suit',
  headwear: 'flat_cap',
  hairStyle: 'short',
  hairColor: '#241914',
  glasses: false,
  apronColor: '#d48d28',
  skinTone: '#dfa97e',
  shoeColor: '#452616',
};

export const OUTFIT_PRESETS: Array<{ id: ManagerOutfit; label: string; desc: string }> = [
  { id: 'suit', label: 'Manager Suit', desc: 'Espresso vest & brass tie' },
  { id: 'chef_coat', label: 'Chef Coat', desc: 'Double-breasted white coat' },
  { id: 'casual', label: 'Casual Shirt', desc: 'Rolled-sleeve chambray shirt' },
  { id: 'festive_kurta', label: 'Festive Kurta', desc: 'Saffron kurta & gold trim' },
];

export const HEADWEAR_OPTIONS: Array<{ id: ManagerHeadwear; label: string }> = [
  { id: 'flat_cap', label: 'Flat Cap' },
  { id: 'chef_toque', label: 'Chef Toque' },
  { id: 'visor', label: 'Visor' },
  { id: 'none', label: 'No Hat' },
];

export const HAIR_STYLE_OPTIONS: Array<{ id: ManagerHairStyle; label: string }> = [
  { id: 'short', label: 'Short' },
  { id: 'parted', label: 'Parted' },
  { id: 'bun', label: 'Bun' },
];

export const APRON_SWATCHES = ['#d48d28', '#9f3f2d', '#1c7ba3', '#3a7d4c', '#5e4378', '#2a2d34'];
export const SKIN_SWATCHES = ['#f0c9a5', '#dfa97e', '#c99063', '#ad7246', '#8a5531'];
export const HAIR_SWATCHES = ['#241914', '#4d3221', '#7d4f28', '#1b1d24', '#6b645c'];
export const SHOE_SWATCHES = ['#452616', '#1e2026', '#7a3f28', '#3c4a5c'];

// ── STAFF UNIFORM UNLOCKS (SHARED MATERIAL SWAP) ──
export type StaffUniformId = 'classic_white' | 'golden_apron' | 'royal_blue' | 'festive_gold';

export interface StaffUniformPalette {
  coat: string;
  apron: string;
  scarf: string;
  pants: string;
  cap: string;
}

export interface StaffUniformDef {
  id: StaffUniformId;
  label: string;
  desc: string;
  cost: number; // ₹ cost to unlock early (0 = free default)
  minRep: number; // alternative reputation unlock threshold
  palette: StaffUniformPalette;
}

export const STAFF_UNIFORMS: StaffUniformDef[] = [
  {
    id: 'classic_white',
    label: 'Classic White',
    desc: 'Crisp traditional baker whites',
    cost: 0,
    minRep: 1.0,
    palette: {
      coat: '#f7f5f0',
      apron: '#e5e0d5',
      scarf: '#c97f26',
      pants: '#2f333a',
      cap: '#f7f5f0',
    },
  },
  {
    id: 'golden_apron',
    label: 'Golden Apron',
    desc: 'Signature Golden Bakery warmth',
    cost: 450,
    minRep: 4.3,
    palette: {
      coat: '#fff8ec',
      apron: '#d48d28',
      scarf: '#9f3f2d',
      pants: '#3a2b22',
      cap: '#d48d28',
    },
  },
  {
    id: 'royal_blue',
    label: 'Royal Blue',
    desc: 'Sharp navy & gold café trim',
    cost: 850,
    minRep: 4.6,
    palette: {
      coat: '#ebf2fa',
      apron: '#1c4f82',
      scarf: '#f2c14e',
      pants: '#1f2733',
      cap: '#1c4f82',
    },
  },
  {
    id: 'festive_gold',
    label: 'Festive Gold',
    desc: 'Celebration cream, gold & crimson',
    cost: 1350,
    minRep: 4.8,
    palette: {
      coat: '#fff3d4',
      apron: '#b87214',
      scarf: '#9e2632',
      pants: '#3b2217',
      cap: '#e0a52d',
    },
  },
];

export const DEFAULT_STAFF_UNIFORM: StaffUniformId = 'classic_white';

// ── REAL-TIME SEASONAL FESTIVAL DECORATIONS ──
export type FestivalThemeId =
  | 'regular'
  | 'new_year'
  | 'christmas'
  | 'onam'
  | 'eid'
  | 'vishu'
  | 'diwali';

export type FestivalOverride = 'auto' | FestivalThemeId;

export const FESTIVAL_LABELS: Record<FestivalThemeId, string> = {
  regular: 'Regular',
  new_year: 'New Year',
  christmas: 'Christmas',
  onam: 'Onam',
  eid: 'Eid / Perunnal',
  vishu: 'Vishu',
  diwali: 'Diwali',
};

export const FESTIVAL_OVERRIDE_OPTIONS: Array<{ id: FestivalOverride; label: string }> = [
  { id: 'auto', label: 'Auto (Calendar)' },
  { id: 'new_year', label: 'New Year' },
  { id: 'christmas', label: 'Christmas' },
  { id: 'onam', label: 'Onam' },
  { id: 'eid', label: 'Eid / Perunnal' },
  { id: 'vishu', label: 'Vishu' },
  { id: 'diwali', label: 'Diwali' },
  { id: 'regular', label: 'Regular' },
];

export function detectFestivalTheme(date: Date = new Date()): FestivalThemeId {
  const m = date.getMonth() + 1; // 1..12
  const d = date.getDate(); // 1..31
  if ((m === 12 && d >= 28) || (m === 1 && d <= 5)) return 'new_year';
  if (m === 12 && d >= 10 && d <= 27) return 'christmas';
  if (m === 4 && d >= 10 && d <= 18) return 'vishu';
  if ((m === 8 && d >= 15) || (m === 9 && d <= 20)) return 'onam';
  if ((m === 10 && d >= 15) || (m === 11 && d <= 18)) return 'diwali';
  if ((m === 3 && d >= 20) || (m === 4 && d <= 9) || (m === 6 && d >= 1 && d <= 15)) return 'eid';
  return 'regular';
}

export function resolveFestivalTheme(override: FestivalOverride, date: Date = new Date()): FestivalThemeId {
  return override === 'auto' ? detectFestivalTheme(date) : override;
}

// ── STAGED BAKERY EVOLUTION (STAGE 1 -> STAGE 5) ──
export type BakeryStage = 1 | 2 | 3 | 4 | 5;

export interface StageDef {
  stage: BakeryStage;
  name: string;
  shortLabel: string;
  unlockSummary: string;
  cost: number; // ₹ cost to expand INTO this stage
  minOrders: number; // served orders milestone
  minRep: number; // reputation milestone
}

export const STAGE_DEFS: StageDef[] = [
  {
    stage: 1,
    name: 'Local Bakery',
    shortLabel: 'Local Shop',
    unlockSummary: '1 basic oven, 2 tables & plain signboard',
    cost: 0,
    minOrders: 0,
    minRep: 1.0,
  },
  {
    stage: 2,
    name: 'Closed Kitchen & Crew',
    shortLabel: 'Closed Kitchen',
    unlockSummary: 'Dividing wall, mixer, proofer, bread master & cashier',
    cost: 350,
    minOrders: 4,
    minRep: 3.1,
  },
  {
    stage: 3,
    name: 'Cake & Drinks Wing',
    shortLabel: 'Cake & Fridge',
    unlockSummary: 'Glass cake display, cold-drinks fridge, cake oven & pastry crew',
    cost: 650,
    minOrders: 10,
    minRep: 3.5,
  },
  {
    stage: 4,
    name: 'Traveler & Dining Hall',
    shortLabel: 'Traveler Bay',
    unlockSummary: 'Parcel counter, traveler window, extra tables & full 7-staff crew',
    cost: 1050,
    minOrders: 18,
    minRep: 3.9,
  },
  {
    stage: 5,
    name: 'Golden Bakery Empire',
    shortLabel: 'Golden Empire',
    unlockSummary: 'Illuminated rooftop flex, highway hoarding & festival lights',
    cost: 1650,
    minOrders: 28,
    minRep: 4.3,
  },
];

export function getNextStageDef(currentStage: BakeryStage): StageDef | null {
  return STAGE_DEFS.find((s) => s.stage === currentStage + 1) ?? null;
}

export function getStageDef(stage: BakeryStage): StageDef {
  return STAGE_DEFS.find((s) => s.stage === stage) ?? STAGE_DEFS[0];
}



// ── UPGRADES & ECONOMY ──
export interface Upgrades {
  ovenLevel: number; // 0..3 -> faster baking/mixing/proofing
  extraCakeTable: boolean; // unlocks 2nd cake prep workbench
  bannerLevel: number; // 0..3 -> bigger roadside flex hoarding, more travelers
  extraDineTables: number; // 0..2 -> adds 5th & 6th dine-in tables
}

export interface RevenueSplit {
  traveler: number;
  parcel: number;
  dineIn: number;
  cakeDisplay: number;
  coldDrinks: number;
}

export interface SavedProgress {
  bakeryStage: BakeryStage;
  cash: number;
  reputation: number;
  servedOrders: number;
  upgrades: Upgrades;
  ingredients: Ingredients;
  coldDrinks: number;
  muted: boolean;
  autoInteract: boolean;
  staffAutoWork: boolean;
  graphicsQuality: GraphicsQuality;
  managerAppearance: ManagerAppearance;
  staffUniform: StaffUniformId;
  unlockedStaffUniforms: StaffUniformId[];
  festivalOverride: FestivalOverride;
}

export type StationId =
  | 'mixer'
  | 'sheeter'
  | 'proofer'
  | 'oven_bread'
  | 'oven_cake'
  | 'cake_table_1'
  | 'cake_table_2'
  | 'pass_hatch'
  | 'display_counter'
  | 'visi_cooler'
  | 'parcel_counter'
  | 'cash_counter'
  | 'traveler_window'
  | 'dine_1'
  | 'dine_2'
  | 'dine_3'
  | 'dine_4'
  | 'dine_5'
  | 'dine_6';

export interface FloatingPopup {
  id: number;
  text: string;
  x: number; // screen px
  y: number;
  tone: 'gold' | 'green' | 'amber' | 'red' | 'cream' | 'cyan';
}

export interface InteractPrompt {
  stationId: StationId;
  label: string;
  action: string;
  detail: string;
  canAct: boolean;
}

export interface BakerBadge {
  name: string;
  role: string;
  x: number;
  y: number;
}

export type ActiveEventKind = 'rival_discount' | 'festival_surge' | 'bulk_parcel';

export interface ActiveEventHud {
  kind: ActiveEventKind;
  label: string;
  timeLeft: number;
  progress?: number;
  target?: number;
  bonus: number;
  counterPromoCost?: number;
  counterPromoActive?: boolean;
  playerPromoSales?: number;
  rivalPromoSales?: number;
}

export type FestivalCakeStage = 'frost' | 'sprinkle' | 'pack';

export interface FestivalOrderHud {
  id: number;
  occasion: string;
  stage: FestivalCakeStage;
  timeLeft: number;
  maxTime: number;
  payout: number;
  repBonus: number;
}

export interface CompetitionHud {
  rivalName: string;
  playerShare: number; // 0..100 rolling share
  playerRevenue60s: number;
  rivalRevenue60s: number;
  leadStatus: 'winning' | 'close' | 'trailing';
  activeEvent: ActiveEventHud | null;
}

export interface HudSnapshot {
  phase: GamePhase;
  bakeryStage: BakeryStage;
  cash: number;
  reputation: number;
  muted: boolean;
  autoInteract: boolean;
  staffAutoWork: boolean;
  graphicsQuality: GraphicsQuality;
  managerAppearance: ManagerAppearance;
  staffUniform: StaffUniformId;
  unlockedStaffUniforms: StaffUniformId[];
  festivalOverride: FestivalOverride;
  activeFestivalTheme: FestivalThemeId;
  ingredients: Ingredients;
  coldDrinks: number;
  upgrades: Upgrades;
  stock: {
    rawDough: number;
    proofedDough: number;
    shelfBread: number;
    shelfCakes: number;
    breadReady: number;
    packedParcels: number;
    displayCakes: number;
    coldDrinks: number;
  };
  servedOrders: number;
  competition: CompetitionHud;
  festivalOrder: FestivalOrderHud | null;
  popups: FloatingPopup[];
  interactPrompt: InteractPrompt | null;
  bakerBadge: BakerBadge | null;
}

export const DEFAULT_INGREDIENTS: Ingredients = {
  flour: 8,
  sugar: 6,
  butter: 4,
  eggs: 4,
  cream: 3,
};

export const DEFAULT_UPGRADES: Upgrades = {
  ovenLevel: 0,
  extraCakeTable: false,
  bannerLevel: 0,
  extraDineTables: 0,
};

export const DEFAULT_COMPETITION: CompetitionHud = {
  rivalName: 'Royal Oven',
  playerShare: 46,
  playerRevenue60s: 0,
  rivalRevenue60s: 0,
  leadStatus: 'close',
  activeEvent: null,
};

export const DEFAULT_SAVED_PROGRESS: SavedProgress = {
  bakeryStage: 1,
  cash: 280,
  reputation: 3.0,
  servedOrders: 0,
  upgrades: { ...DEFAULT_UPGRADES },
  ingredients: { ...DEFAULT_INGREDIENTS },
  coldDrinks: 0,
  muted: false,
  autoInteract: false,
  staffAutoWork: true,
  graphicsQuality: 'medium',
  managerAppearance: { ...DEFAULT_MANAGER_APPEARANCE },
  staffUniform: DEFAULT_STAFF_UNIFORM,
  unlockedStaffUniforms: [DEFAULT_STAFF_UNIFORM],
  festivalOverride: 'auto',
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
  travelerBread: 80,
  travelerCombo: 145,
  parcelBag: 115,
  parcelBox: 320,
  cakeDisplay: 280,
  dineInBread: 140,
  dineInCake: 235,
  coldDrink: 50,
};
