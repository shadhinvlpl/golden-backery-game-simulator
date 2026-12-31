import React, { useRef, useState } from 'react';
import { Hand, Megaphone, PackagePlus, Shirt, Star, TrendingUp } from 'lucide-react';
import { getNextStageDef, getStageDef, HudSnapshot } from '../types/game';

interface HudOverlayProps {
  hud: HudSnapshot;
  restockOpen: boolean;
  onJoystick: (x: number, y: number) => void;
  onInteract: () => void;
  onToggleRestock: () => void;
  onOpenWardrobe: () => void;
  onCounterPromo: () => void;
  onExpandStage: () => void;
}

const JOY_RADIUS = 44;

/** Compact lace-trimmed cake box icon for Festival Cake Orders */
const LaceBoxIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-3.5 w-3.5 shrink-0"
    fill="none"
    aria-hidden="true"
  >
    <rect x="3" y="9" width="18" height="11" rx="2" fill="#fff6e6" stroke="#c97f26" strokeWidth="1.8" />
    <path d="M2.5 9h19v-2.5a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 6.5V9Z" fill="#ffd98a" stroke="#b86c16" strokeWidth="1.5" />
    <path d="M3 13.5c1.5 1 3-1 4.5 0s3-1 4.5 0 3-1 4.5 0 3-1 4.5 0" stroke="#e2a63b" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M12 5v15" stroke="#a6362b" strokeWidth="1.6" />
    <circle cx="12" cy="4.8" r="1.6" fill="#a6362b" />
  </svg>
);

export const HudOverlay: React.FC<HudOverlayProps> = ({
  hud,
  restockOpen,
  onJoystick,
  onInteract,
  onToggleRestock,
  onOpenWardrobe,
  onCounterPromo,
  onExpandStage,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > JOY_RADIUS) {
      dx = (dx / dist) * JOY_RADIUS;
      dy = (dy / dist) * JOY_RADIUS;
    }
    setKnob({ x: dx, y: dy });
    // Screen +Y is down, so forward joystick output is -dy / radius (dead-zone & curve handled in engine)
    onJoystick(dx / JOY_RADIUS, -dy / JOY_RADIUS);
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    onJoystick(0, 0);
  };

  const prompt = hud.interactPrompt;
  const comp = hud.competition;
  const share = Math.max(0, Math.min(100, Math.round(comp.playerShare)));
  const rivalShare = 100 - share;
  const shareColor =
    comp.leadStatus === 'winning'
      ? '#62db89'
      : comp.leadStatus === 'close'
        ? '#f2c14e'
        : '#f27d72';
  const activeEvent = comp.activeEvent;
  const festivalOrder = hud.festivalOrder;
  const festivalStep =
    festivalOrder?.stage === 'frost'
      ? 'Frost'
      : festivalOrder?.stage === 'sprinkle'
        ? 'Sprinkle'
        : 'Pack Box';
  const promoCost = activeEvent?.counterPromoCost ?? 150;
  const canLaunchPromo =
    activeEvent?.kind === 'rival_discount' &&
    !activeEvent.counterPromoActive &&
    hud.cash >= promoCost;

  const currentStageDef = getStageDef(hud.bakeryStage);
  const nextStageDef = getNextStageDef(hud.bakeryStage);
  const stageCashPct = nextStageDef ? Math.min(1, hud.cash / nextStageDef.cost) : 1;
  const stageOrderPct = nextStageDef ? Math.min(1, hud.servedOrders / nextStageDef.minOrders) : 1;
  const stageRepPct = nextStageDef ? Math.min(1, hud.reputation / nextStageDef.minRep) : 1;
  const stageProgressPct = Math.round(((stageCashPct + stageOrderPct + stageRepPct) / 3) * 100);
  const canExpandStage = Boolean(
    nextStageDef &&
      hud.cash >= nextStageDef.cost &&
      hud.servedOrders >= nextStageDef.minOrders &&
      hud.reputation >= nextStageDef.minRep,
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-10 select-none overflow-hidden touch-none">
      {/* Ultra-clean mobile top bar: cash, reputation, Customize & Restock buttons */}
      <header
        className="pointer-events-none fixed inset-x-0 top-0 flex flex-col items-stretch gap-1.5"
        style={{
          paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
          paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
          paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div
            className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-[#6d4c37] px-3 py-2 text-[#faf3e7] shadow-lg"
            style={{ backgroundColor: 'rgba(38, 24, 18, 0.92)' }}
          >
            <span className="font-mono-num text-base font-bold text-[#ffd670] whitespace-nowrap">
              ₹{hud.cash.toLocaleString('en-IN')}
            </span>
            <span className="h-3.5 w-px bg-[#6d4c37]" aria-hidden="true" />
            <span
              className="inline-flex items-center gap-1 font-mono-num text-xs font-semibold text-[#f8e7cc] whitespace-nowrap"
              title={`Reputation ${hud.reputation.toFixed(1)}`}
            >
              <Star className="h-3.5 w-3.5 fill-[#f2c14e] text-[#f2c14e]" />
              {hud.reputation.toFixed(1)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenWardrobe}
              aria-label="Customize Manager"
              className="pointer-events-auto inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#6d4c37] px-3 py-2 text-xs font-bold text-[#f8e7cc] shadow-lg transition-colors whitespace-nowrap active:bg-[#4a3125]"
              style={{ backgroundColor: 'rgba(38, 24, 18, 0.92)' }}
            >
              <Shirt className="h-4 w-4 shrink-0 text-[#f2c14e]" />
              <span className="hidden sm:inline">Customize</span>
            </button>

            <button
              type="button"
              onClick={onToggleRestock}
              className={`pointer-events-auto inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold shadow-lg transition-colors whitespace-nowrap ${
                restockOpen
                  ? 'border-[#ffe295] bg-[#c97f26] text-[#fffaf0]'
                  : 'border-[#6d4c37] bg-[#261812]/92 text-[#ffe5a3]'
              }`}
            >
              <PackagePlus className="h-4 w-4 shrink-0" />
              <span className="sm:hidden">Restock</span>
              <span className="hidden sm:inline">Restock & Upgrades</span>
            </button>
          </div>
        </div>

        {/* Compact top-edge Competition Meter + Event & Festival Order alerts */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div
            className="pointer-events-none flex w-[min(220px,calc(100vw-1.5rem))] flex-col gap-1 rounded-lg border border-[#6d4c37]/90 px-2.5 py-1.5 shadow-md"
            style={{ backgroundColor: 'rgba(34, 21, 15, 0.88)' }}
          >
            <div className="flex items-center justify-between text-[10px] font-bold leading-none">
              <span style={{ color: shareColor }}>
                Golden <span className="font-mono-num">{share}%</span>
              </span>
              <span className="text-[#d9c0a8]">
                {comp.rivalName} <span className="font-mono-num">{rivalShare}%</span>
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#6b3330]">
              <div
                className="h-full rounded-full transition-[width] duration-300"
                style={{ width: `${share}%`, backgroundColor: shareColor }}
              />
            </div>
          </div>

          {/* Compact Next Expansion Stage progress bar / one-tap Expand button */}
          {nextStageDef ? (
            canExpandStage ? (
              <button
                type="button"
                onClick={onExpandStage}
                className="pointer-events-auto inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#ffe295] bg-[#c97f26] px-2.5 py-1 text-[10px] font-bold text-[#fffaf0] shadow-md transition-transform active:scale-95 whitespace-nowrap sm:text-[11px]"
              >
                <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Expand → Stage {nextStageDef.stage} · ₹{nextStageDef.cost}
                </span>
              </button>
            ) : (
              <div
                className="pointer-events-none flex w-[min(210px,calc(100vw-1.5rem))] flex-col gap-1 rounded-lg border border-[#6d4c37]/90 px-2.5 py-1.5 shadow-md"
                style={{ backgroundColor: 'rgba(34, 21, 15, 0.88)' }}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] font-bold leading-none">
                  <span className="truncate text-[#ffd670]">
                    S{hud.bakeryStage}/5 · {currentStageDef.shortLabel}
                  </span>
                  <span className="font-mono-num text-[#e8d5bb] whitespace-nowrap">
                    {stageProgressPct}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#4d3426]">
                  <div
                    className="h-full rounded-full bg-[#f2c14e] transition-[width] duration-300"
                    style={{ width: `${stageProgressPct}%` }}
                  />
                </div>
              </div>
            )
          ) : (
            <div
              className="pointer-events-none inline-flex items-center gap-1 rounded-lg border border-[#d4a34a]/80 px-2.5 py-1 text-[10px] font-bold text-[#ffd670] shadow-md whitespace-nowrap"
              style={{ backgroundColor: 'rgba(34, 21, 15, 0.88)' }}
            >
              <TrendingUp className="h-3 w-3 shrink-0" />
              <span>Stage 5/5 · Golden Empire</span>
            </div>
          )}

          {activeEvent && (
            <div
              className="pointer-events-auto inline-flex flex-wrap items-center gap-1.5 rounded-lg border px-2 py-1 text-[10px] font-bold shadow-md sm:text-[11px]"
              style={{
                backgroundColor:
                  activeEvent.kind === 'rival_discount'
                    ? activeEvent.counterPromoActive
                      ? 'rgba(138, 86, 18, 0.94)'
                      : 'rgba(116, 36, 32, 0.94)'
                    : activeEvent.kind === 'festival_surge'
                      ? 'rgba(156, 98, 22, 0.92)'
                      : 'rgba(28, 96, 128, 0.92)',
                borderColor:
                  activeEvent.kind === 'rival_discount'
                    ? activeEvent.counterPromoActive
                      ? '#ffe08a'
                      : '#f2a199'
                    : activeEvent.kind === 'festival_surge'
                      ? '#ffe08a'
                      : '#8ee0ff',
                color: '#fffaf0',
              }}
            >
              <span className="whitespace-nowrap">
                {activeEvent.counterPromoActive ? 'Golden Promo Live' : activeEvent.label}
              </span>
              <span className="font-mono-num opacity-95 whitespace-nowrap">
                {activeEvent.target
                  ? `${activeEvent.progress ?? 0}/${activeEvent.target} · +₹${activeEvent.bonus}`
                  : `${Math.ceil(activeEvent.timeLeft)}s`}
              </span>
              {activeEvent.kind === 'rival_discount' && !activeEvent.counterPromoActive && (
                <button
                  type="button"
                  disabled={!canLaunchPromo}
                  onClick={onCounterPromo}
                  className={`inline-flex min-h-[24px] cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold whitespace-nowrap transition-colors ${
                    canLaunchPromo
                      ? 'bg-[#ffd26a] text-[#2c150c] active:bg-[#f0bd4d]'
                      : 'cursor-not-allowed bg-[#592420] text-[#d9a8a3]'
                  }`}
                >
                  <Megaphone className="h-3 w-3 shrink-0" />
                  <span>Counter-Promo ₹{promoCost}</span>
                </button>
              )}
            </div>
          )}

          {festivalOrder && (
            <div
              className="pointer-events-none inline-flex items-center gap-1.5 rounded-lg border border-[#f5c86b] px-2.5 py-1 text-[10px] font-bold text-[#fff8e8] shadow-md whitespace-nowrap sm:text-[11px]"
              style={{ backgroundColor: 'rgba(84, 42, 18, 0.92)' }}
            >
              <LaceBoxIcon />
              <span>{festivalOrder.occasion}</span>
              <span className="text-[#ffd670]">{festivalStep}</span>
              <span className="font-mono-num text-[#a3f0b6]">+₹{festivalOrder.payout}</span>
              <span className="font-mono-num opacity-90">{Math.ceil(festivalOrder.timeLeft)}s</span>
            </div>
          )}
        </div>
      </header>

      {/* World-projected floating +₹ / status popups */}
      {hud.popups.map((p) => {
        const toneColor =
          p.tone === 'green'
            ? '#8ef0a8'
            : p.tone === 'cyan'
              ? '#7ee2ff'
              : p.tone === 'red'
                ? '#ff9d91'
                : p.tone === 'amber'
                  ? '#ffc966'
                  : p.tone === 'gold'
                    ? '#ffe07a'
                    : '#fff5e4';
        return (
          <div
            key={p.id}
            className="floating-toast pointer-events-none absolute font-mono-num text-sm font-bold"
            style={{
              left: `${p.x}px`,
              top: `${p.y}px`,
              color: toneColor,
              textShadow: '0 2px 6px rgba(20,12,8,0.9)',
            }}
          >
            {p.text}
          </div>
        );
      })}

      {/* Baker proximity badge inside kitchen */}
      {hud.bakerBadge && !restockOpen && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-md border border-[#d4a34a] px-2.5 py-1 text-center shadow-lg"
          style={{
            left: `${hud.bakerBadge.x}px`,
            top: `${hud.bakerBadge.y - 6}px`,
            backgroundColor: 'rgba(34, 21, 15, 0.92)',
          }}
        >
          <div className="text-xs font-bold text-[#ffd670] whitespace-nowrap">{hud.bakerBadge.name}</div>
          <div className="text-[10px] font-medium text-[#e8d5bb] whitespace-nowrap">{hud.bakerBadge.role}</div>
        </div>
      )}

      {/* Anchored bottom-left virtual analog touch joystick with dead-zone protection */}
      <div
        ref={padRef}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          e.currentTarget.setPointerCapture(e.pointerId);
          pointerIdRef.current = e.pointerId;
          setActive(true);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (pointerIdRef.current !== e.pointerId) return;
          e.preventDefault();
          e.stopPropagation();
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (pointerIdRef.current !== e.pointerId) return;
          e.stopPropagation();
          resetStick();
        }}
        onPointerCancel={(e) => {
          if (pointerIdRef.current !== e.pointerId) return;
          resetStick();
        }}
        className="pointer-events-auto fixed z-20 flex h-28 w-28 touch-none select-none items-center justify-center rounded-full border-2 border-[#d4a34a]/70 shadow-xl"
        style={{
          bottom: 'max(1.5rem, env(safe-area-inset-bottom))',
          left: 'max(1.25rem, env(safe-area-inset-left))',
          backgroundColor: 'rgba(34, 21, 15, 0.62)',
          touchAction: 'none',
        }}
        aria-label="Walk Joystick"
      >
        <div
          className={`h-12 w-12 rounded-full border-2 border-[#ffe295] bg-[#c97f26]/90 shadow-md ${
            active ? '' : 'transition-transform duration-150 ease-out'
          }`}
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
          }}
        />
      </div>

      {/* Contextual bottom-right Interact button */}
      {prompt && !restockOpen && (
        <button
          type="button"
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onInteract();
          }}
          style={{
            touchAction: 'none',
            bottom: 'max(1.75rem, env(safe-area-inset-bottom))',
            right: 'max(1.25rem, env(safe-area-inset-right))',
          }}
          className={`pointer-events-auto fixed z-20 flex min-w-[136px] touch-none cursor-pointer flex-col items-center justify-center rounded-2xl border-2 px-5 py-3.5 text-center shadow-2xl transition-transform active:scale-95 ${
            prompt.canAct
              ? 'border-[#ffe295] bg-[#c97f26] text-[#fffaf0]'
              : 'border-[#7a5b46] bg-[#362218]/90 text-[#d8c4a6]'
          }`}
        >
          <div className="flex items-center gap-1.5 text-sm font-bold leading-tight">
            <Hand className="h-4 w-4 shrink-0" />
            <span>{prompt.action}</span>
          </div>
          <div className="mt-0.5 text-[11px] font-medium opacity-90 whitespace-nowrap">
            {prompt.label}
          </div>
        </button>
      )}
    </div>
  );
};
