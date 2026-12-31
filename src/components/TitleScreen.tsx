import React from 'react';
import { FESTIVAL_LABELS, FestivalThemeId } from '../types/game';

interface TitleScreenProps {
  cash: number;
  hasSave: boolean;
  activeFestivalTheme: FestivalThemeId;
  onStart: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  cash,
  hasSave,
  activeFestivalTheme,
  onStart,
}) => {
  const showFestivalBadge = activeFestivalTheme !== 'regular';
  const festivalLabel = FESTIVAL_LABELS[activeFestivalTheme];

  return (
    <div
      className="modal-enter pointer-events-none fixed inset-0 z-20 flex flex-col justify-between"
      style={{
        paddingTop: 'max(1.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(1.5rem, env(safe-area-inset-left))',
        paddingRight: 'max(1.5rem, env(safe-area-inset-right))',
      }}
    >
      {/* Subtle top scrim for crisp legibility over sky */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-56"
        style={{
          background:
            'linear-gradient(180deg, rgba(38,24,18,0.72) 0%, rgba(38,24,18,0.24) 65%, rgba(38,24,18,0) 100%)',
        }}
      />

      <div className="relative z-10 max-w-md">
        <svg
          viewBox="0 0 460 112"
          className="h-auto w-[280px] drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)] sm:w-[360px]"
          aria-label="Golden Bakery"
        >
          <g fill="none" stroke="#F4C960" strokeWidth="2.5">
            <path d="M8 22 H452" strokeOpacity="0.65" />
            <path d="M8 100 H452" strokeOpacity="0.65" />
          </g>
          <g transform="translate(36,61)" fill="#F4C960">
            <path d="M0 24 V-22" stroke="#F4C960" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="-6.5" cy="-10" rx="5.5" ry="3" transform="rotate(-32 -6.5 -10)" />
            <ellipse cx="6.5" cy="-10" rx="5.5" ry="3" transform="rotate(32 6.5 -10)" />
            <ellipse cx="-6.5" cy="1" rx="5.5" ry="3" transform="rotate(-32 -6.5 1)" />
            <ellipse cx="6.5" cy="1" rx="5.5" ry="3" transform="rotate(32 6.5 1)" />
            <ellipse cx="-6.5" cy="12" rx="5.5" ry="3" transform="rotate(-32 -6.5 12)" />
            <ellipse cx="6.5" cy="12" rx="5.5" ry="3" transform="rotate(32 6.5 12)" />
            <ellipse cx="0" cy="-21" rx="3.2" ry="6" />
          </g>
          <text
            x="66"
            y="64"
            fontFamily="Fraunces, Georgia, serif"
            fontWeight="700"
            fontSize="44"
            fill="#FFE295"
            letterSpacing="1.2"
          >
            Golden Bakery
          </text>
          <text
            x="68"
            y="88"
            fontFamily="Plus Jakarta Sans, Arial, sans-serif"
            fontWeight="600"
            fontSize="12.5"
            fill="#FAF1E1"
            letterSpacing="2.4"
          >
            UNLIMITED BAKERY SIMULATOR
          </text>
        </svg>

        <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
          {showFestivalBadge && (
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-[#f5c86b] px-3 py-1 text-xs font-bold text-[#ffe9a8] shadow-md"
              style={{ backgroundColor: 'rgba(66, 32, 16, 0.88)' }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#ffd26a]" aria-hidden="true" />
              {festivalLabel} Special
            </span>
          )}
          {hasSave && (
            <span className="font-mono-num text-sm font-semibold text-[#fff4de] drop-shadow">
              Cash ₹{cash.toLocaleString('en-IN')}
            </span>
          )}
        </div>
      </div>

      {/* Bottom centered mobile-friendly start button */}
      <div className="relative z-10 flex w-full flex-col items-center gap-3 pb-2">
        <button
          type="button"
          onClick={onStart}
          className="pointer-events-auto min-w-[200px] cursor-pointer rounded-xl border-2 border-[#f5cf72] bg-[#c97f26] px-10 py-4 text-lg font-bold text-[#fffaf0] shadow-[0_8px_22px_rgba(38,24,18,0.5)] transition-transform duration-150 active:scale-95"
        >
          {hasSave ? 'Continue' : 'Start Shift'}
        </button>
      </div>
    </div>
  );
};
