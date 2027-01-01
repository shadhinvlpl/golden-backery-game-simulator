import React, { useState } from 'react';
import {
  Flame,
  Footprints,
  Megaphone,
  Sparkles,
  Users,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  COLD_DRINK_RESTOCK,
  FESTIVAL_LABELS,
  FESTIVAL_OVERRIDE_OPTIONS,
  FestivalOverride,
  FestivalThemeId,
  GraphicsQuality,
  INGREDIENT_CATALOG,
  IngredientKey,
  Ingredients,
  SPEED_UPGRADE_COSTS,
  SpeedUpgradeKind,
  UPGRADE_COSTS,
  Upgrades,
} from '../types/game';

interface RestockDrawerProps {
  open: boolean;
  cash: number;
  ingredients: Ingredients;
  coldDrinks: number;
  upgrades: Upgrades;
  muted: boolean;
  soundVolume: number;
  voiceAnnouncements: boolean;
  staffAutoWork: boolean;
  graphicsQuality: GraphicsQuality;
  festivalOverride: FestivalOverride;
  activeFestivalTheme: FestivalThemeId;
  onBuy: (key: IngredientKey) => void;
  onBuyColdDrinks: () => void;
  onBuyUpgrade: (kind: 'extraCakeTable' | 'banner' | 'dineTable') => void;
  onBuySpeedUpgrade: (kind: SpeedUpgradeKind) => void;
  onToggleMute: () => void;
  onToggleVoiceAnnouncements: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleStaffAutoWork: () => void;
  onQualityChange: (q: GraphicsQuality) => void;
  onFestivalOverrideChange: (override: FestivalOverride) => void;
  onClose: () => void;
}

const QUALITY_OPTS: Array<{ id: GraphicsQuality; label: string }> = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Med' },
  { id: 'high', label: 'High' },
];

export const RestockDrawer: React.FC<RestockDrawerProps> = ({
  open,
  cash,
  ingredients,
  coldDrinks,
  upgrades,
  muted,
  soundVolume,
  voiceAnnouncements,
  staffAutoWork,
  graphicsQuality,
  festivalOverride,
  activeFestivalTheme,
  onBuy,
  onBuyColdDrinks,
  onBuyUpgrade,
  onBuySpeedUpgrade,
  onToggleMute,
  onToggleVoiceAnnouncements,
  onVolumeChange,
  onToggleStaffAutoWork,
  onQualityChange,
  onFestivalOverrideChange,
  onClose,
}) => {
  const [tab, setTab] = useState<'supplies' | 'upgrades'>('supplies');

  if (!open) return null;

  const unlockedTablesCount = 4 + upgrades.extraDineTables;
  const canBuyDrinks =
    cash >= COLD_DRINK_RESTOCK.packCost && coldDrinks < COLD_DRINK_RESTOCK.maxStock;
  const drinksLow = coldDrinks <= 5;

  const bannerMaxed = upgrades.bannerLevel >= 3;
  const bannerCost = bannerMaxed ? 0 : UPGRADE_COSTS.banner[upgrades.bannerLevel];

  const tablesMaxed = upgrades.extraDineTables >= 2;
  const tableCost = tablesMaxed ? 0 : UPGRADE_COSTS.dineTable[upgrades.extraDineTables];

  const speedRows: Array<{
    kind: SpeedUpgradeKind;
    title: string;
    subtitle: string;
    level: number;
    icon: React.ReactNode;
  }> = [
    {
      kind: 'move',
      title: 'Walk Speed',
      subtitle: '+10% manager movement per level',
      level: upgrades.moveSpeedLevel,
      icon: <Footprints className="h-4 w-4 shrink-0 text-[#3b6c8d]" />,
    },
    {
      kind: 'bake',
      title: 'Bake Speed',
      subtitle: '+18% mixing, proofing & baking',
      level: upgrades.bakeSpeedLevel,
      icon: <Flame className="h-4 w-4 shrink-0 text-[#c96026]" />,
    },
    {
      kind: 'serve',
      title: 'Service Speed',
      subtitle: '+15% frosting, packing & crew work',
      level: upgrades.serveSpeedLevel,
      icon: <Zap className="h-4 w-4 shrink-0 text-[#c98a2c]" />,
    },
  ];

  return (
    <aside
      className="modal-enter pointer-events-auto fixed z-30 flex max-h-[78vh] w-[min(350px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-xl border border-[#c8963e] bg-[#faf4ea] text-[#261812] shadow-2xl"
      style={{
        top: 'calc(max(0.75rem, env(safe-area-inset-top)) + 3.25rem)',
        right: 'max(0.75rem, env(safe-area-inset-right))',
      }}
      aria-label="Shop and Upgrades Drawer"
    >
      <div className="flex items-center justify-between border-b border-[#dfd0b8] px-4 py-3">
        <div>
          <h2 className="font-display text-base font-bold leading-tight text-[#3b1c14]">
            Shop & Upgrades
          </h2>
          <p className="font-mono-num text-xs font-semibold text-[#7a5436]">
            Cash ₹{cash.toLocaleString('en-IN')}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close drawer"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#5c3d2a] active:bg-[#e5d4bb]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* 2-tab mobile switcher */}
      <div className="grid grid-cols-2 gap-1 border-b border-[#e6dac6] bg-[#f1e6d5] p-1.5">
        {(
          [
            { id: 'supplies', label: 'Supplies' },
            { id: 'upgrades', label: 'Upgrades' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition-colors ${
              tab === t.id
                ? 'bg-[#c97f26] text-[#fffaf0]'
                : 'text-[#5b3d2b] active:bg-[#e5d4bb]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2">
        {tab === 'supplies' && (
          <div className="divide-y divide-[#e6dac6]">
            {INGREDIENT_CATALOG.map((item) => {
              const qty = ingredients[item.key];
              const low = qty <= 3;
              const canBuy = cash >= item.packCost;
              return (
                <div key={item.key} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-4 w-4 shrink-0 rounded-sm border border-[#bfa888]"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-sm font-semibold text-[#2d1a11]">{item.label}</div>
                      <div
                        className={`font-mono-num text-xs ${
                          low ? 'font-semibold text-[#a83226]' : 'text-[#73543d]'
                        }`}
                      >
                        {qty} {item.unit}
                        {low ? ' · Low' : ''}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => onBuy(item.key)}
                    className={`min-h-[36px] cursor-pointer rounded-lg px-3.5 py-1.5 font-mono-num text-xs font-bold transition-colors ${
                      canBuy
                        ? 'bg-[#c97f26] text-[#fffaf0] active:bg-[#a6671a]'
                        : 'cursor-not-allowed bg-[#dfd5c5] text-[#968371]'
                    }`}
                  >
                    +{item.packQty} · ₹{item.packCost}
                  </button>
                </div>
              );
            })}

            <div className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-4 w-4 shrink-0 rounded-sm border border-[#4ea6cc]"
                  style={{ backgroundColor: '#7ee2ff' }}
                  aria-hidden="true"
                />
                <div>
                  <div className="text-sm font-semibold text-[#153e52]">Cold Drinks</div>
                  <div
                    className={`font-mono-num text-xs ${
                      drinksLow ? 'font-semibold text-[#a83226]' : 'text-[#39677d]'
                    }`}
                  >
                    {coldDrinks}/{COLD_DRINK_RESTOCK.maxStock}
                    {drinksLow ? ' · Low' : ''}
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={!canBuyDrinks}
                onClick={onBuyColdDrinks}
                className={`min-h-[36px] cursor-pointer rounded-lg px-3.5 py-1.5 font-mono-num text-xs font-bold transition-colors ${
                  canBuyDrinks
                    ? 'bg-[#1c7ba3] text-[#f2fcff] active:bg-[#145875]'
                    : 'cursor-not-allowed bg-[#dfd5c5] text-[#968371]'
                }`}
              >
                {coldDrinks >= COLD_DRINK_RESTOCK.maxStock
                  ? 'Full'
                  : `+${COLD_DRINK_RESTOCK.packQty} · ₹${COLD_DRINK_RESTOCK.packCost}`}
              </button>
            </div>
          </div>
        )}

        {tab === 'upgrades' && (
          <div className="space-y-4 py-1">
            <div className="divide-y divide-[#e6dac6]">
              <div className="flex items-center justify-between gap-2 py-2.5">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#c98a2c]" />
                  <div>
                    <div className="text-sm font-semibold text-[#2d1a11]">2nd Cake Station</div>
                    <div className="text-[11px] text-[#73543d]">Frost two cakes at once</div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={upgrades.extraCakeTable || cash < UPGRADE_COSTS.extraCakeTable}
                  onClick={() => onBuyUpgrade('extraCakeTable')}
                  className={`min-h-[36px] shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-mono-num text-xs font-bold ${
                    upgrades.extraCakeTable
                      ? 'bg-[#e6decb] text-[#7d6c58]'
                      : cash >= UPGRADE_COSTS.extraCakeTable
                        ? 'bg-[#c97f26] text-[#fffaf0] active:bg-[#a6671a]'
                        : 'cursor-not-allowed bg-[#dfd5c5] text-[#968371]'
                  }`}
                >
                  {upgrades.extraCakeTable ? 'Owned' : `₹${UPGRADE_COSTS.extraCakeTable}`}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 py-2.5">
                <div className="flex items-center gap-2.5">
                  <UtensilsCrossed className="h-4 w-4 shrink-0 text-[#3b6c8d]" />
                  <div>
                    <div className="text-sm font-semibold text-[#2d1a11]">
                      Extra Tables{' '}
                      <span className="font-mono-num text-xs text-[#73543d]">
                        {unlockedTablesCount}/6
                      </span>
                    </div>
                    <div className="text-[11px] text-[#73543d]">Seat more dine-in guests</div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={tablesMaxed || cash < tableCost}
                  onClick={() => onBuyUpgrade('dineTable')}
                  className={`min-h-[36px] shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-mono-num text-xs font-bold ${
                    tablesMaxed
                      ? 'bg-[#e6decb] text-[#7d6c58]'
                      : cash >= tableCost
                        ? 'bg-[#c97f26] text-[#fffaf0] active:bg-[#a6671a]'
                        : 'cursor-not-allowed bg-[#dfd5c5] text-[#968371]'
                  }`}
                >
                  {tablesMaxed ? 'Max' : `₹${tableCost}`}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 py-2.5">
                <div className="flex items-center gap-2.5">
                  <Megaphone className="h-4 w-4 shrink-0 text-[#9f3f2d]" />
                  <div>
                    <div className="text-sm font-semibold text-[#2d1a11]">
                      Roadside Banner{' '}
                      <span className="font-mono-num text-xs text-[#73543d]">
                        Lv {upgrades.bannerLevel}/3
                      </span>
                    </div>
                    <div className="text-[11px] text-[#73543d]">More highway travelers & tips</div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={bannerMaxed || cash < bannerCost}
                  onClick={() => onBuyUpgrade('banner')}
                  className={`min-h-[36px] shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-mono-num text-xs font-bold ${
                    bannerMaxed
                      ? 'bg-[#e6decb] text-[#7d6c58]'
                      : cash >= bannerCost
                        ? 'bg-[#c97f26] text-[#fffaf0] active:bg-[#a6671a]'
                        : 'cursor-not-allowed bg-[#dfd5c5] text-[#968371]'
                  }`}
                >
                  {bannerMaxed ? 'Max' : `₹${bannerCost}`}
                </button>
              </div>
            </div>

            {/* 3 Speed Upgrades */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#7a5436]">
                Speed Upgrades
              </div>
              <div className="divide-y divide-[#e6dac6] rounded-lg border border-[#e6dac6] bg-[#fffaf2] px-3">
                {speedRows.map((row) => {
                  const costs = SPEED_UPGRADE_COSTS[row.kind];
                  const maxed = row.level >= costs.length;
                  const cost = maxed ? 0 : costs[row.level];
                  const canBuy = !maxed && cash >= cost;
                  return (
                    <div key={row.kind} className="flex items-center justify-between gap-2 py-2.5">
                      <div className="flex items-center gap-2">
                        {row.icon}
                        <div>
                          <div className="text-xs font-bold text-[#2d1a11]">
                            {row.title}{' '}
                            <span className="font-mono-num text-[#73543d]">
                              Lv {row.level}/{costs.length}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#73543d]">{row.subtitle}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={maxed || !canBuy}
                        onClick={() => onBuySpeedUpgrade(row.kind)}
                        className={`min-h-[34px] shrink-0 cursor-pointer rounded-lg px-2.5 py-1 font-mono-num text-xs font-bold ${
                          maxed
                            ? 'bg-[#e6decb] text-[#7d6c58]'
                            : canBuy
                              ? 'bg-[#c97f26] text-[#fffaf0] active:bg-[#a6671a]'
                              : 'cursor-not-allowed bg-[#dfd5c5] text-[#968371]'
                        }`}
                      >
                        {maxed ? 'Max' : `₹${cost.toLocaleString('en-IN')}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Compact footer for festival theme, staff auto-work, sound & graphics quality */}
      <div className="space-y-2 border-t border-[#e6dac6] bg-[#f1e6d5] px-3 py-2.5">
        <label className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#5c3d2a]">
          <span>Festival Theme</span>
          <select
            value={festivalOverride}
            onChange={(e) => onFestivalOverrideChange(e.target.value as FestivalOverride)}
            aria-label="Festival Theme Override"
            className="min-h-[30px] cursor-pointer rounded-md border border-[#d6c2a5] bg-[#faf4ea] px-2 text-[11px] font-bold text-[#3b1c14] focus:border-[#c97f26] focus:outline-none"
          >
            {FESTIVAL_OVERRIDE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.id === 'auto'
                  ? `Auto (${FESTIVAL_LABELS[activeFestivalTheme]})`
                  : opt.label}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2 text-[11px] font-bold text-[#5c3d2a]">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#d6c2a5] bg-[#faf4ea] px-2 py-1 text-[11px] font-bold text-[#3b2419]"
          >
            {muted || soundVolume <= 0.01 ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
            <span>{muted ? 'Muted' : 'Audio'}</span>
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={muted ? 0 : Math.round(soundVolume * 100)}
            onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
            aria-label="Audio Volume"
            className="h-1.5 w-full cursor-pointer accent-[#c97f26]"
          />
          <span className="w-8 text-right font-mono-num text-[10px] font-bold text-[#6e4f39]">
            {muted ? 0 : Math.round(soundVolume * 100)}%
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleStaffAutoWork}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                staffAutoWork
                  ? 'border-[#3a7d4c] bg-[#3a7d4c] text-[#f4fcf6]'
                  : 'border-[#d6c2a5] bg-[#faf4ea] text-[#5e4736]'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Staff: {staffAutoWork ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleVoiceAnnouncements}
              aria-label="Toggle local voice clips"
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                voiceAnnouncements
                  ? 'border-[#c97f26] bg-[#c97f26] text-[#fffaf0]'
                  : 'border-[#d6c2a5] bg-[#faf4ea] text-[#5e4736]'
              }`}
            >
              <Megaphone className="h-3.5 w-3.5" />
              <span>Voice: {voiceAnnouncements ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div
            className="inline-flex items-center gap-0.5 rounded-lg border border-[#d6c2a5] bg-[#faf4ea] p-0.5"
            role="group"
            aria-label="Graphics Quality"
          >
            {QUALITY_OPTS.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => onQualityChange(q.id)}
                className={`cursor-pointer rounded px-2 py-1 text-[11px] font-bold transition-colors ${
                  graphicsQuality === q.id
                    ? 'bg-[#c97f26] text-[#fffaf0]'
                    : 'text-[#6e4f39]'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
};
