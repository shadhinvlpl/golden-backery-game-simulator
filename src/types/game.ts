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
  { key: 'flour', label: 'Flour', unit: 'kg', packQty: 6, packCost: 60, color: '#e8d8bd' },
  { key: 'sugar', label: 'Sugar', unit: 'kg', packQty: 6, packCost: 55, color: '#f3efe9' },
  { key: 'butter', label: 'Butter', unit: 'blk', packQty: 5, packCost: 75, color: '#f2cb57' },
  { key: 'eggs', label: 'Eggs', unit: 'tray', packQty: 6, packCost: 50, color: '#dfb48a' },
  { key: 'cream', label: 'Cream', unit: 'btl', packQty: 5, packCost: 70, color: '#fff3dc' },
];

export const COLD_DRINK_RESTOCK = {
  packQty: 12,
  packCost: 90,
  maxStock: 24,
  sellPrice: 40,
} as const;

// ── BAKERY MENU CATALOG ──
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
  { id: 'masala_bun', label: 'Masala Bun', shortLabel: 'Masala', category: 'savory', price: 80, color: '#b86824' },
  { id: 'garlic_bread', label: 'Garlic Bread', shortLabel: 'Garlic', category: 'savory', price: 95, color: '#c48332' },
  { id: 'donut', label: 'Glazed Donut', shortLabel: 'Donut', category: 'savory', price: 75, color: '#f29cb0' },
  // Cakes & Pastries
  { id: 'fruit_tart', label: 'Fruit Tart', shortLabel: 'Tart', category: 'cake', price: 165, color: '#e6b14e' },
  { id: 'choc_truffle', label: 'Chocolate Truffle', shortLabel: 'Truffle', category: 'cake', price: 220, color: '#4f2c1d' },
  { id: 'red_velvet', label: 'Red Velvet', shortLabel: 'Velvet', category: 'cake', price: 240, color: '#9e2632' },
  { id: 'lace_boxed_cake', label: 'Lace Cake Box', shortLabel: 'Lace Box', category: 'cake', price: 280, color: '#f8ece0' },
  // Drinks
  { id: 'water', label: 'Packaged Water', shortLabel: 'Water', category: 'drink', price: 20, color: '#a8e4fa' },
  { id: 'soda', label: 'Sparkling Soda', shortLabel: 'Soda', category: 'drink', price: 35, color: '#4bc6e8' },
  { id: 'rose_milk', label: 'Rose Milk', shortLabel: 'Rose Milk', category: 'drink', price: 45, color: '#e888a4' },
  { id: 'cold_coffee', label: 'Cold Coffee', shortLabel: 'Coffee', category: 'drink', price: 55, color: '#6b4226' },
];

export type StaffRoleId =
  | 'baker_bread'
  | 'baker_cake'
  | 'baker_hatch'
  | 'counter'
  | 'cashier'
  | 'traveler'
  | 'busser';

// ── SPEED UPGRADES ──
export type SpeedUpgradeKind = 'move' | 'bake' | 'serve';

export const SPEED_UPGRADE_COSTS: Record<SpeedUpgradeKind, readonly number[]> = {
  move: [250, 500, 900],
  bake: [300, 600, 1100],
  serve: [280, 550, 1000],
};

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
  { id: 'casual', label: 'Casual Shirt', desc: 'Rolled-sleeve chambray shirt' },
  { id: 'chef_coat', label: 'Chef Coat', desc: 'Double-breasted white coat' },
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

// ── STAFF UNIFORM UNLOCKS ──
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
  cost: number;
  perk: string;
  palette: StaffUniformPalette;
}

export const STAFF_UNIFORMS: StaffUniformDef[] = [
  {
    id: 'classic_white',
    label: 'Classic White',
    desc: 'Crisp traditional baker whites',
    cost: 0,
    perk: 'Standard crew uniform',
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
    perk: '+₹10 guest tip per sale',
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
    cost: 900,
    perk: '+12% crew work speed',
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
    cost: 1600,
    perk: '+₹15 tip & +12% crew speed',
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
  const m = date.getMonth() + 1;
  const d = date.getDate();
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

// ── UPGRADES & ECONOMY ──
export interface Upgrades {
  moveSpeedLevel: number; // 0..3
  bakeSpeedLevel: number; // 0..3
  serveSpeedLevel: number; // 0..3
  extraCakeTable: boolean;
  bannerLevel: number; // 0..3
  extraDineTables: number; // 0..2
}

export interface RevenueSplit {
  traveler: number;
  parcel: number;
  dineIn: number;
  cakeDisplay: number;
  coldDrinks: number;
}

export interface SavedProgress {
  cash: number;
  reputation: number;
  servedOrders: number;
  upgrades: Upgrades;
  ingredients: Ingredients;
  coldDrinks: number;
  muted: boolean;
  soundVolume: number;
  voiceAnnouncements: boolean;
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
  | 'dine_6'
  | 'soundbox_switch';

export interface FloatingPopup {
  id: number;
  text: string;
  x: number;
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
  playerShare: number;
  playerRevenue60s: number;
  rivalRevenue60s: number;
  leadStatus: 'winning' | 'close' | 'trailing';
  activeEvent: ActiveEventHud | null;
}

export interface HudSnapshot {
  phase: GamePhase;
  cash: number;
  reputation: number;
  muted: boolean;
  soundVolume: number;
  voiceAnnouncements: boolean;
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

export const MALAYALAM_CUSTOMER_LINES = {
  cake: ['ചേട്ടാ, ഒരു കേക്ക്...', 'ഫ്രഷ് കേക്ക് ഉണ്ടോ?'],
  parcel: ['ചേട്ടാ, ഒരു പാർസൽ വേഗം...'],
  snacks: ['ചൂട് ചായയും പഫ്സും...'],
  impatient: ['കുറച്ച് വേഗം ആകുമോ?'],
  happy: ['സൂപ്പർ ആയിട്ടുണ്ട്, താങ്ക്സ്!'],
} as const;

export const DEFAULT_INGREDIENTS: Ingredients = {
  flour: 8,
  sugar: 6,
  butter: 5,
  eggs: 4,
  cream: 4,
};

export const DEFAULT_UPGRADES: Upgrades = {
  moveSpeedLevel: 0,
  bakeSpeedLevel: 0,
  serveSpeedLevel: 0,
  extraCakeTable: false,
  bannerLevel: 0,
  extraDineTables: 0,
};

export const DEFAULT_COMPETITION: CompetitionHud = {
  rivalName: 'Royal Oven',
  playerShare: 52,
  playerRevenue60s: 0,
  rivalRevenue60s: 0,
  leadStatus: 'close',
  activeEvent: null,
};

export const DEFAULT_SAVED_PROGRESS: SavedProgress = {
  cash: 350,
  reputation: 4.2,
  servedOrders: 0,
  upgrades: { ...DEFAULT_UPGRADES },
  ingredients: { ...DEFAULT_INGREDIENTS },
  coldDrinks: 8,
  muted: false,
  soundVolume: 0.75,
  voiceAnnouncements: true,
  autoInteract: false,
  staffAutoWork: true,
  graphicsQuality: 'medium',
  managerAppearance: { ...DEFAULT_MANAGER_APPEARANCE },
  staffUniform: DEFAULT_STAFF_UNIFORM,
  unlockedStaffUniforms: [DEFAULT_STAFF_UNIFORM],
  festivalOverride: 'auto',
};

export const UPGRADE_COSTS = {
  extraCakeTable: 450,
  banner: [350, 700, 1200],
  dineTable: [300, 650],
} as const;

export const RECIPES = {
  breadDough: { flour: 2, sugar: 1, butter: 1 } as Partial<Ingredients>,
  cakeSponge: { flour: 2, eggs: 2, sugar: 1, butter: 1 } as Partial<Ingredients>,
  frostCake: { cream: 1, sugar: 1 } as Partial<Ingredients>,
  decorateCake: { cream: 1 } as Partial<Ingredients>,
};

export const PRICES = {
  travelerBread: 65,
  travelerCombo: 120,
  parcelBag: 95,
  parcelBox: 240,
  cakeDisplay: 220,
  dineInBread: 85,
  dineInCake: 165,
  coldDrink: 40,
};
