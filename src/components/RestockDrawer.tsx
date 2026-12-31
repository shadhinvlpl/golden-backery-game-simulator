import React, { useState } from 'react';
import { Flame, Megaphone, Sparkles, TrendingUp, Users, UtensilsCrossed, Volume2, VolumeX, X } from 'lucide-react';
import {
  BakeryStage,
  COLD_DRINK_RESTOCK,
  FESTIVAL_LABELS,
  FESTIVAL_OVERRIDE_OPTIONS,
  FestivalOverride,
  FestivalThemeId,
  getNextStageDef,
  getStageDef,
  GraphicsQuality,
  INGREDIENT_CATALOG,
  IngredientKey,
  Ingredients,
  UPGRADE_COSTS,
  Upgrades,
} from '../types/game';

interface RestockDrawerProps {
  open: boolean;
  bakeryStage: BakeryStage;
  cash: number;
  reputation: number;
  servedOrders: number;
  ingredients: Ingredients;
  coldDrinks: number;
  upgrades: Upgrades;
  muted: boolean;
  staffAutoWork: boolean;
  graphicsQuality: GraphicsQuality;
  festivalOverride: FestivalOverride;
  activeFestivalTheme: FestivalThemeId;
  onBuy: (key: IngredientKey) => void;
  onBuyColdDrinks: () => void;
  onBuyUpgrade: (kind: 'oven' | 'extraCakeTable' | 'banner' | 'dineTable') => void;
  onExpandStage: () => void;
  onToggleMute: () => void;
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
  bakeryStage,
  cash,
  reputation,
  servedOrders,
  ingredients,
  coldDrinks,
  upgrades,
  muted,
  staffAutoWork,
  graphicsQuality,
  festivalOverride,
  activeFestivalTheme,
  onBuy,
  onBuyColdDrinks,
  onBuyUpgrade,
  onExpandStage,
  onToggleMute,
  onToggleStaffAutoWork,
  onQualityChange,
  onFestivalOverrideChange,
  onClose,
}) => {
  const [tab, setTab] = useState<'supplies' | 'upgrades'>('supplies');

  if (!open) return null;

  const currentStageDef = getStageDef(bakeryStage);
  const nextStageDef = getNextStageDef(bakeryStage);
  const canExpand = Boolean(
    nextStageDef &&
      cash >= nextStageDef.cost &&
      servedOrders >= nextStageDef.minOrders &&
      reputation >= nextStageDef.minRep,
  );
  const unlockedTablesCount = bakeryStage < 4 ? 2 : 4 + upgrades.extraDineTables;

  const canBuyDrinks =
    bakeryStage >= 3 && cash >= COLD_DRINK_RESTOCK.packCost && coldDrinks < COLD_DRINK_RESTOCK.maxStock;
  const drinksLow = bakeryStage >= 3 && coldDrinks <= 5;

  const ovenMaxed = upgrades.ovenLevel >= 3;
  const ovenCost = ovenMaxed ? 0 : UPGRADE_COSTS.oven[upgrades.ovenLevel];

  const bannerMaxed = upgrades.bannerLevel >= 3;
  const bannerCost = bannerMaxed ? 0 : UPGRADE_COSTS.banner[upgrades.bannerLevel];

  const tablesMaxed = upgrades.extraDineTables >= 2;
  const tableCost = tablesMaxed ? 0 : UPGRADE_COSTS.dineTable[upgrades.extraDineTables];

  return (
    <aside
      className="modal-enter pointer-events-auto fixed z-30 flex max-h-[76vh] w-[min(340px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-xl border border-[#c8963e] bg-[#faf4ea] text-[#261812] shadow-2xl"
      style={{
        top: 'calc(max(0.75rem, env(safe-area-inset-top)) + 3.25rem)',
        right: 'max(0.75rem, env(safe-area-inset-right))',
      }}
      aria-label="Restock and Upgrades Drawer"
    >
      <div className="flex items-center justify-between border-b border-[#dfd0b8] px-4 py-3">
        <div>
          <h2 className="font-display text-base font-bold leading-tight text-[#3b1c14]">
            Restock & Upgrades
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

      {/* Compact tabbed switcher */}
      <div className="grid grid-cols-2 gap-1.5 border-b border-[#e6dac6] bg-[#f1e6d5] p-2">
        <button
          type="button"
          onClick={() => setTab('supplies')}
          className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition-colors ${
            tab === 'supplies'
              ? 'bg-[#c97f26] text-[#fffaf0]'
              : 'text-[#5b3d2b] active:bg-[#e5d4bb]'
          }`}
        >
          Supplies
        </button>
        <button
          type="button"
          onClick={() => setTab('upgrades')}
          className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition-colors ${
            tab === 'upgrades'
              ? 'bg-[#c97f26] text-[#fffaf0]'
              : 'text-[#5b3d2b] active:bg-[#e5d4bb]'
          }`}
        >
          Upgrades
        </button>
      </div>

      <div className="overflow-y-auto px-4 py-2">
        {tab === 'supplies' ? (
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
                {bakeryStage < 3
                  ? 'Stage 3'
                  : coldDrinks >= COLD_DRINK_RESTOCK.maxStock
                    ? 'Full'
                    : `+${COLD_DRINK_RESTOCK.packQty} · ₹${COLD_DRINK_RESTOCK.packCost}`}
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#e6dac6]">
            {/* Next Expansion Stage Card */}
            <div className="pb-3 pt-1">
              {nextStageDef ? (
                <div className="rounded-lg border border-[#d4a34a] bg-[#f3e7d1] p-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-xs font-bold text-[#3b1c14]">
                        <TrendingUp className="h-3.5 w-3.5 shrink-0 text-[#c97f26]" />
                        <span className="truncate">
                          Stage {nextStageDef.stage}: {nextStageDef.name}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#6e4f39]">
                        {nextStageDef.unlockSummary}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono-num text-[10px] font-bold">
                        <span className={cash >= nextStageDef.cost ? 'text-[#2e7041]' : 'text-[#9f3f2d]'}>
                          ₹{Math.min(cash, nextStageDef.cost)}/{nextStageDef.cost}
                        </span>
                        <span className={servedOrders >= nextStageDef.minOrders ? 'text-[#2e7041]' : 'text-[#9f3f2d]'}>
                          {servedOrders}/{nextStageDef.minOrders} orders
                        </span>
                        <span className={reputation >= nextStageDef.minRep ? 'text-[#2e7041]' : 'text-[#9f3f2d]'}>
                          {reputation.toFixed(1)}/{nextStageDef.minRep.toFixed(1)}★
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canExpand}
                      onClick={onExpandStage}
                      className={`min-h-[36px] shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-mono-num text-xs font-bold ${
                        canExpand
                          ? 'bg-[#c97f26] text-[#fffaf0] active:bg-[#a6671a]'
                          : 'cursor-not-allowed bg-[#dfd5c5] text-[#968371]'
                      }`}
                    >
                      Expand
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 rounded-lg border border-[#d4a34a] bg-[#f3e7d1] px-2.5 py-2 text-xs font-bold text-[#3b1c14]">
                  <TrendingUp className="h-3.5 w-3.5 shrink-0 text-[#c97f26]" />
                  <span>Stage 5/5 · {currentStageDef.name} Complete!</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 py-3">
              <div className="flex items-center gap-2.5">
                <Flame className="h-4 w-4 shrink-0 text-[#c96026]" />
                <div>
                  <div className="text-sm font-semibold text-[#2d1a11]">
                    Oven Speed <span className="font-mono-num text-xs text-[#73543d]">Lv {upgrades.ovenLevel}/3</span>
                  </div>
                  <div className="text-[11px] text-[#73543d]">Faster mixing & baking</div>
                </div>
              </div>
              <button
                type="button"
                disabled={ovenMaxed || cash < ovenCost}
                onClick={() => onBuyUpgrade('oven')}
                className={`min-h-[36px] shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-mono-num text-xs font-bold ${
                  ovenMaxed
                    ? 'bg-[#e6decb] text-[#7d6c58]'
                    : cash >= ovenCost
                      ? 'bg-[#c97f26] text-[#fffaf0] active:bg-[#a6671a]'
                      : 'cursor-not-allowed bg-[#dfd5c5] text-[#968371]'
                }`}
              >
                {ovenMaxed ? 'Max' : `₹${ovenCost}`}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 py-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 shrink-0 text-[#c98a2c]" />
                <div>
                  <div className="text-sm font-semibold text-[#2d1a11]">2nd Cake Station</div>
                  <div className="text-[11px] text-[#73543d]">
                    {bakeryStage < 3 ? 'Unlocks at Stage 3' : 'Frost two cakes at once'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={bakeryStage < 3 || upgrades.extraCakeTable || cash < UPGRADE_COSTS.extraCakeTable}
                onClick={() => onBuyUpgrade('extraCakeTable')}
                className={`min-h-[36px] shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-mono-num text-xs font-bold ${
                  upgrades.extraCakeTable
                    ? 'bg-[#e6decb] text-[#7d6c58]'
                    : bakeryStage >= 3 && cash >= UPGRADE_COSTS.extraCakeTable
                      ? 'bg-[#c97f26] text-[#fffaf0] active:bg-[#a6671a]'
                      : 'cursor-not-allowed bg-[#dfd5c5] text-[#968371]'
                }`}
              >
                {bakeryStage < 3
                  ? 'Stage 3'
                  : upgrades.extraCakeTable
                    ? 'Owned'
                    : `₹${UPGRADE_COSTS.extraCakeTable}`}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 py-3">
              <div className="flex items-center gap-2.5">
                <Megaphone className="h-4 w-4 shrink-0 text-[#9f3f2d]" />
                <div>
                  <div className="text-sm font-semibold text-[#2d1a11]">
                    Roadside Banner <span className="font-mono-num text-xs text-[#73543d]">Lv {upgrades.bannerLevel}/3</span>
                  </div>
                  <div className="text-[11px] text-[#73543d]">
                    {bakeryStage < 5 ? 'Unlocks at Stage 5' : 'More highway travelers & tips'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={bakeryStage < 5 || bannerMaxed || cash < bannerCost}
                onClick={() => onBuyUpgrade('banner')}
                className={`min-h-[36px] shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-mono-num text-xs font-bold ${
                  bannerMaxed
                    ? 'bg-[#e6decb] text-[#7d6c58]'
                    : bakeryStage >= 5 && cash >= bannerCost
                      ? 'bg-[#c97f26] text-[#fffaf0] active:bg-[#a6671a]'
                      : 'cursor-not-allowed bg-[#dfd5c5] text-[#968371]'
                }`}
              >
                {bakeryStage < 5 ? 'Stage 5' : bannerMaxed ? 'Max' : `₹${bannerCost}`}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 py-3">
              <div className="flex items-center gap-2.5">
                <UtensilsCrossed className="h-4 w-4 shrink-0 text-[#3b6c8d]" />
                <div>
                  <div className="text-sm font-semibold text-[#2d1a11]">
                    Extra Tables <span className="font-mono-num text-xs text-[#73543d]">{unlockedTablesCount}/6</span>
                  </div>
                  <div className="text-[11px] text-[#73543d]">
                    {bakeryStage < 4 ? 'Unlocks at Stage 4' : 'Seat more dine-in guests'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={bakeryStage < 4 || tablesMaxed || cash < tableCost}
                onClick={() => onBuyUpgrade('dineTable')}
                className={`min-h-[36px] shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-mono-num text-xs font-bold ${
                  tablesMaxed
                    ? 'bg-[#e6decb] text-[#7d6c58]'
                    : bakeryStage >= 4 && cash >= tableCost
                      ? 'bg-[#c97f26] text-[#fffaf0] active:bg-[#a6671a]'
                      : 'cursor-not-allowed bg-[#dfd5c5] text-[#968371]'
                }`}
              >
                {bakeryStage < 4 ? 'Stage 4' : tablesMaxed ? 'Max' : `₹${tableCost}`}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Subtle footer inside closed-by-default drawer for festival theme, staff auto-work, sound & graphics quality */}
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
        {bakeryStage < 5 && (
          <p className="text-[10px] font-medium text-[#7a5436]">
            Full festival lighting & flex boards unlock at Stage 5
          </p>
        )}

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
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute sound' : 'Mute sound'}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#d6c2a5] bg-[#faf4ea] px-2 py-1.5 text-[11px] font-bold text-[#3b2419]"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              <span>{muted ? 'Off' : 'On'}</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-0.5 rounded-lg border border-[#d6c2a5] bg-[#faf4ea] p-0.5" role="group" aria-label="Graphics Quality">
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
