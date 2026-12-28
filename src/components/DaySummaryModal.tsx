import React from 'react';
import {
  DaySummaryData,
  UPGRADE_COSTS,
  Upgrades,
} from '../types/game';

interface DaySummaryModalProps {
  summary: DaySummaryData;
  cash: number;
  upgrades: Upgrades;
  onBuyUpgrade: (kind: 'oven' | 'extraCakeTable' | 'banner' | 'dineTable') => void;
  onNextDay: () => void;
}

export const DaySummaryModal: React.FC<DaySummaryModalProps> = ({
  summary,
  cash,
  upgrades,
  onBuyUpgrade,
  onNextDay,
}) => {
  const ovenCost = upgrades.ovenLevel < 3 ? UPGRADE_COSTS.oven[upgrades.ovenLevel] : null;
  const bannerCost = upgrades.bannerLevel < 3 ? UPGRADE_COSTS.banner[upgrades.bannerLevel] : null;
  const dineCost = upgrades.extraDineTables < 2 ? UPGRADE_COSTS.dineTable[upgrades.extraDineTables] : null;
  const cakeTableCost = !upgrades.extraCakeTable ? UPGRADE_COSTS.extraCakeTable : null;

  const upgradeCards: Array<{
    key: 'oven' | 'extraCakeTable' | 'banner' | 'dineTable';
    title: string;
    detail: string;
    levelText: string;
    cost: number | null;
  }> = [
    {
      key: 'oven',
      title: 'Faster Ovens',
      detail: '+30% bake, mix & proofing speed',
      levelText: `Level ${upgrades.ovenLevel}/3`,
      cost: ovenCost,
    },
    {
      key: 'extraCakeTable',
      title: 'Extra Cake Table',
      detail: 'Unlocks 2nd stainless prep bench',
      levelText: upgrades.extraCakeTable ? 'Unlocked' : 'Locked',
      cost: cakeTableCost,
    },
    {
      key: 'banner',
      title: 'Bigger Roadside Flex Banner',
      detail: 'Larger hoarding draws more travelers',
      levelText: `Level ${upgrades.bannerLevel}/3`,
      cost: bannerCost,
    },
    {
      key: 'dineTable',
      title: 'Extra Dine-In Table',
      detail: 'Adds bistro seating in front shop',
      levelText: `${2 + upgrades.extraDineTables}/4 Tables`,
      cost: dineCost,
    },
  ];

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(24, 14, 10, 0.72)' }}
    >
      <div className="modal-enter max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#c8963e] bg-[#faf4ea] p-6 text-[#261812] shadow-2xl">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#dfd0b8] pb-3">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#3b1c14]">
              Day {summary.day} Summary
            </h2>
            <p className="mt-0.5 text-sm text-[#6b4d39]">
              Served {summary.servedOrders} orders · Missed {summary.missedOrders} orders
              {summary.isNewHighScore ? ' · New Best Profit' : ''}
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs font-medium text-[#6b4d39]">Available Cash</div>
            <div className="font-mono-num text-xl font-bold text-[#3b1c14]">
              ₹{cash.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Revenue Split Ledger */}
        <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2 border-b border-[#dfd0b8] pb-4 text-sm sm:grid-cols-4">
          <div>
            <div className="text-xs text-[#73543d]">Traveler Window</div>
            <div className="font-mono-num text-base font-bold text-[#2d1a11]">
              ₹{summary.revenue.traveler.toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#73543d]">Parcel</div>
            <div className="font-mono-num text-base font-bold text-[#2d1a11]">
              ₹{summary.revenue.parcel.toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#73543d]">Dine-In</div>
            <div className="font-mono-num text-base font-bold text-[#2d1a11]">
              ₹{summary.revenue.dineIn.toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#73543d]">Cake Display</div>
            <div className="font-mono-num text-base font-bold text-[#2d1a11]">
              ₹{summary.revenue.cakeDisplay.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Profit Row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-b border-[#dfd0b8] pb-4 text-sm">
          <div className="flex items-center gap-4">
            <span>
              Total Sales{' '}
              <strong className="font-mono-num text-[#2e6b3f]">
                ₹{summary.totalRevenue.toLocaleString('en-IN')}
              </strong>
            </span>
            <span aria-hidden="true" className="text-[#c5b093]">·</span>
            <span>
              Restock Spend{' '}
              <strong className="font-mono-num text-[#a8382b]">
                ₹{summary.ingredientSpend.toLocaleString('en-IN')}
              </strong>
            </span>
          </div>
          <div className="text-base font-bold">
            Net Profit{' '}
            <span
              className={`font-mono-num ${
                summary.netProfit >= 0 ? 'text-[#28683a]' : 'text-[#a83226]'
              }`}
            >
              {summary.netProfit >= 0 ? '+' : ''}₹{summary.netProfit.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Upgrades Shop */}
        <div className="mt-4">
          <h3 className="font-display text-lg font-bold text-[#3b1c14]">Upgrades Shop</h3>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {upgradeCards.map((u) => {
              const canAfford = u.cost !== null && cash >= u.cost;
              return (
                <div
                  key={u.key}
                  className="flex flex-col justify-between gap-2 rounded-lg border border-[#dfd0b8] bg-[#f3eadb] p-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#2b1910]">{u.title}</span>
                      <span className="text-xs font-medium text-[#705038]">{u.levelText}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#694c38]">{u.detail}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyUpgrade(u.key)}
                    className={`cursor-pointer rounded-md px-3 py-1.5 font-mono-num text-xs font-bold transition-colors ${
                      u.cost === null
                        ? 'cursor-default bg-[#e0d4c0] text-[#7a6552]'
                        : canAfford
                          ? 'bg-[#3b1c14] text-[#ffd670] hover:bg-[#52271c]'
                          : 'cursor-not-allowed bg-[#e0d4c0] text-[#8d7967]'
                    }`}
                  >
                    {u.cost === null ? 'Maxed Out' : `Upgrade · ₹${u.cost.toLocaleString('en-IN')}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Next Day CTA */}
        <div className="mt-6 flex items-center justify-between gap-4">
          <span className="font-mono-num text-xs text-[#73543d]">
            Best Daily Profit: ₹{summary.highScore.toLocaleString('en-IN')}
          </span>
          <button
            type="button"
            onClick={onNextDay}
            className="cursor-pointer rounded-lg bg-[#c97f26] px-7 py-2.5 text-sm font-bold text-[#fffaf0] shadow-md transition-colors hover:bg-[#b56f1e]"
          >
            Start Day {summary.day + 1}
          </button>
        </div>
      </div>
    </div>
  );
};
