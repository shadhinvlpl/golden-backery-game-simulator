import React from 'react';
import { X } from 'lucide-react';
import { INGREDIENT_CATALOG, IngredientKey, Ingredients } from '../types/game';

interface RestockDrawerProps {
  open: boolean;
  cash: number;
  ingredients: Ingredients;
  onBuy: (key: IngredientKey) => void;
  onClose: () => void;
}

export const RestockDrawer: React.FC<RestockDrawerProps> = ({
  open,
  cash,
  ingredients,
  onBuy,
  onClose,
}) => {
  if (!open) return null;

  return (
    <aside
      className="modal-enter pointer-events-auto fixed right-4 top-16 z-30 w-[min(320px,calc(100vw-2rem))] rounded-xl border border-[#c8963e] bg-[#faf4ea] p-4 text-[#261812] shadow-2xl"
      aria-label="Ingredient Restock Drawer"
    >
      <div className="flex items-center justify-between border-b border-[#dfd0b8] pb-2.5">
        <div>
          <h2 className="font-display text-lg font-bold text-[#3b1c14]">Ingredient Restock</h2>
          <p className="font-mono-num text-xs font-medium text-[#6e4f39]">
            Available ₹{cash.toLocaleString('en-IN')}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close restock drawer"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#5c3d2a] hover:bg-[#ede0cc]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 divide-y divide-[#e6dac6]">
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
                    Stock: {qty} {item.unit}
                    {low ? ' · Low' : ''}
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={!canBuy}
                onClick={() => onBuy(item.key)}
                className={`cursor-pointer rounded-md px-3 py-1.5 font-mono-num text-xs font-bold transition-colors ${
                  canBuy
                    ? 'bg-[#c97f26] text-[#fffaf0] hover:bg-[#b56f1e]'
                    : 'cursor-not-allowed bg-[#dfd5c5] text-[#968371]'
                }`}
              >
                +{item.packQty} · ₹{item.packCost}
              </button>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
