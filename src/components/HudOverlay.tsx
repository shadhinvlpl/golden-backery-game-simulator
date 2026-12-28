import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  PackagePlus,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CameraPreset, HudSnapshot } from '../types/game';

interface HudOverlayProps {
  hud: HudSnapshot;
  dockCollapsed: boolean;
  onToggleDock: () => void;
  onCameraPreset: (preset: CameraPreset) => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleRestock: () => void;
  restockOpen: boolean;
}

const CAMERA_OPTIONS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'full', label: 'Full View' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'front', label: 'Front Shop' },
  { id: 'roadside', label: 'Roadside' },
];

function formatClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  hud,
  dockCollapsed,
  onToggleDock,
  onCameraPreset,
  onTogglePause,
  onToggleMute,
  onToggleRestock,
  restockOpen,
}) => {
  const lowTime = hud.timeRemaining <= 20;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {/* Top Bar — compact single-row espresso strip (zero backdrop-filter over WebGL) */}
      <header
        className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 border-b border-[#5b3d2b] px-4 py-2.5 text-[#faf3e7] shadow-md sm:px-6"
        style={{ backgroundColor: 'rgba(38, 24, 18, 0.94)' }}
      >
        <div className="flex items-center gap-4">
          <span className="font-display text-lg font-bold tracking-wide text-[#ffd670] whitespace-nowrap">
            GOLDEN BAKERY
          </span>
          <span className="hidden h-4 w-px bg-[#5b3d2b] sm:inline-block" aria-hidden="true" />
          <div className="flex items-center gap-3 text-sm font-medium">
            <span className="text-[#e8d5bb] whitespace-nowrap">Day {hud.day}</span>
            <span aria-hidden="true" className="text-[#6d4c37]">·</span>
            <span className="font-mono-num font-semibold text-[#ffd670] whitespace-nowrap">
              ₹{hud.cash.toLocaleString('en-IN')}
            </span>
            <span aria-hidden="true" className="hidden text-[#6d4c37] sm:inline">·</span>
            <span className="hidden items-center gap-1 font-mono-num text-[#f8e7cc] sm:inline-flex whitespace-nowrap">
              <Star className="h-3.5 w-3.5 fill-[#f2c14e] text-[#f2c14e]" />
              {hud.reputation.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span
            className={`font-mono-num px-2.5 py-1 text-sm font-semibold rounded-md ${
              lowTime ? 'bg-[#7d241d] text-[#ffd9d2]' : 'bg-[#3b251b] text-[#ffe5a3]'
            }`}
          >
            {formatClock(hud.timeRemaining)}
          </span>

          <button
            type="button"
            onClick={onToggleRestock}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              restockOpen
                ? 'border-[#f5c75d] bg-[#c97f26] text-[#fffaf0]'
                : 'border-[#6d4c37] bg-[#3b251b] text-[#f7e7ce] hover:border-[#d4a34a]'
            }`}
          >
            <PackagePlus className="h-3.5 w-3.5" />
            Restock
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label={hud.phase === 'paused' ? 'Resume game' : 'Pause game'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#6d4c37] bg-[#3b251b] text-[#f7e7ce] transition-colors hover:border-[#d4a34a]"
          >
            {hud.phase === 'paused' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#6d4c37] bg-[#3b251b] text-[#f7e7ce] transition-colors hover:border-[#d4a34a]"
          >
            {hud.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </header>

      {/* World-projected floating +₹ / status popups */}
      {hud.popups.map((p) => {
        const toneColor =
          p.tone === 'green'
            ? '#8ef0a8'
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

      {/* Hover station tooltip */}
      {hud.hoverHint && !restockOpen && hud.phase === 'playing' && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-md border border-[#c8963e] px-3 py-2 text-left shadow-lg"
          style={{
            left: `${hud.hoverHint.x}px`,
            top: `${hud.hoverHint.y - 8}px`,
            backgroundColor: 'rgba(34, 21, 15, 0.94)',
            minWidth: '175px',
          }}
        >
          <div className="text-[11px] font-medium text-[#e5cba5]">{hud.hoverHint.label}</div>
          <div className="text-xs font-bold text-[#ffd670]">{hud.hoverHint.action}</div>
          <div className="font-mono-num text-[11px] text-[#f5ece0]">{hud.hoverHint.detail}</div>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div
        className="pointer-events-auto fixed bottom-4 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center transition-transform duration-200"
        style={{
          transform: dockCollapsed
            ? 'translate(-50%, calc(100% - 28px))'
            : 'translate(-50%, 0)',
          maxWidth: 'min(920px, 95vw)',
        }}
      >
        <button
          type="button"
          onClick={onToggleDock}
          className="inline-flex cursor-pointer items-center gap-1 rounded-t-md border border-b-0 border-[#5b3d2b] px-3 py-1 text-[11px] font-semibold text-[#e9d5b8] transition-colors hover:text-[#ffd670]"
          style={{ backgroundColor: 'rgba(38, 24, 18, 0.94)' }}
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" /> Show Controls
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" /> Hide Controls
            </>
          )}
        </button>

        <div
          className="flex flex-wrap items-center justify-center gap-3 rounded-lg border border-[#5b3d2b] px-3 py-2 shadow-xl sm:flex-nowrap sm:gap-5 sm:px-4"
          style={{ backgroundColor: 'rgba(38, 24, 18, 0.94)' }}
        >
          {/* Camera presets */}
          <div className="flex items-center gap-1 rounded-md bg-[#2a1a13] p-1">
            {CAMERA_OPTIONS.map((cam) => {
              const active = hud.cameraPreset === cam.id;
              return (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => onCameraPreset(cam.id)}
                  className={`cursor-pointer rounded px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#c97f26] text-[#fffaf0]'
                      : 'text-[#e3cfaf] hover:bg-[#3f281d] hover:text-[#fff6e6]'
                  }`}
                >
                  {cam.label}
                </button>
              );
            })}
          </div>

          <span className="hidden h-5 w-px bg-[#5b3d2b] sm:inline-block" aria-hidden="true" />

          {/* Clean unboxed live kitchen/front stock summary */}
          <div className="flex items-center gap-3 text-xs font-medium text-[#eddac0] whitespace-nowrap">
            <span>
              Bread <strong className="font-mono-num text-[#ffd670]">{hud.stock.breadReady}</strong>
            </span>
            <span aria-hidden="true" className="text-[#6d4c37]">·</span>
            <span>
              Cakes <strong className="font-mono-num text-[#ffd670]">{hud.stock.displayCakes}/6</strong>
            </span>
            <span aria-hidden="true" className="text-[#6d4c37]">·</span>
            <span>
              Bags <strong className="font-mono-num text-[#ffd670]">{hud.stock.packedParcels}</strong>
            </span>
            {(hud.stock.shelfBread > 0 || hud.stock.shelfCakes > 0) && (
              <>
                <span aria-hidden="true" className="text-[#6d4c37]">·</span>
                <span className="text-[#ffcf6e]">
                  Hatch{' '}
                  <strong className="font-mono-num">
                    {hud.stock.shelfBread + hud.stock.shelfCakes}
                  </strong>
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Pause Modal */}
      {hud.phase === 'paused' && (
        <div
          className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(22, 13, 9, 0.62)' }}
        >
          <div className="modal-enter w-full max-w-sm rounded-xl border border-[#c8963e] bg-[#faf4ea] p-6 text-center text-[#261812] shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-[#3b1c14]">Paused</h2>
            <p className="mt-1 text-sm text-[#6b4d39]">
              Day {hud.day} · {formatClock(hud.timeRemaining)} remaining
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onTogglePause}
                className="cursor-pointer rounded-lg bg-[#c97f26] px-5 py-2.5 text-sm font-bold text-[#fffaf0] transition-colors hover:bg-[#b56f1e]"
              >
                Resume Day {hud.day}
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                className="cursor-pointer rounded-lg border border-[#d6c2a5] bg-[#f0e4d2] px-5 py-2 text-sm font-semibold text-[#3b2419] hover:bg-[#e7d6be]"
              >
                {hud.muted ? 'Unmute Sound' : 'Mute Sound'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
