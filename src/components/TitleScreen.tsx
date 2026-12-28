import React from 'react';

interface TitleScreenProps {
  day: number;
  cash: number;
  highScore: number;
  hasSave: boolean;
  onStart: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  day,
  cash,
  highScore,
  hasSave,
  onStart,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-10">
      {/* Upper scrim for clean legibility over the bright sunlit sky without obscuring the 3D bakery */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-56"
        style={{
          background:
            'linear-gradient(180deg, rgba(38,24,18,0.68) 0%, rgba(38,24,18,0.28) 60%, rgba(38,24,18,0) 100%)',
        }}
      />

      {/* Top-left bespoke SVG lockup over calm sky negative space */}
      <div className="relative z-10 max-w-xl">
        <svg
          viewBox="0 0 460 112"
          className="h-auto w-[300px] drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)] sm:w-[390px]"
          aria-label="Golden Bakery"
        >
          <g fill="none" stroke="#F4C960" strokeWidth="2.5">
            <path d="M8 22 H452" strokeOpacity="0.65" />
            <path d="M8 100 H452" strokeOpacity="0.65" />
          </g>
          {/* Wheat emblem */}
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
            3D BAKERY MANAGEMENT SIMULATOR
          </text>
        </svg>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm font-medium text-[#fff4de] drop-shadow">
          <span>Day {day}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">Cash ₹{cash.toLocaleString('en-IN')}</span>
          {highScore > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">Best Profit ₹{highScore.toLocaleString('en-IN')}</span>
            </>
          )}
        </div>
      </div>

      {/* Bottom CTA strip leaving the central 3D diorama fully unobstructed */}
      <div className="relative z-10 flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="pointer-events-auto flex items-center gap-4">
          <button
            type="button"
            onClick={onStart}
            className="cursor-pointer rounded-lg border border-[#f5cf72] bg-[#c97f26] px-8 py-3.5 text-base font-bold text-[#fffaf0] shadow-[0_8px_22px_rgba(38,24,18,0.45)] transition-transform duration-150 hover:scale-[1.03] hover:bg-[#d98e30] active:scale-[0.98]"
          >
            {hasSave && day > 1 ? `Continue Day ${day}` : 'Open Bakery'}
          </button>
        </div>

        <p
          className="rounded-md px-3 py-1.5 text-xs font-medium tracking-wide text-[#faf0de]"
          style={{ backgroundColor: 'rgba(38, 24, 18, 0.84)' }}
        >
          Click stations to bake &amp; serve · Drag to orbit · Scroll to zoom · Enter to start
        </p>
      </div>
    </div>
  );
};
