/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect, useRef, useState } from 'react';
import { DaySummaryModal } from './components/DaySummaryModal';
import { HudOverlay } from './components/HudOverlay';
import { RestockDrawer } from './components/RestockDrawer';
import { TitleScreen } from './components/TitleScreen';
import { BakeryEngine } from './game/BakeryEngine';
import { hasSavedProgress } from './game/storage';
import {
  CameraPreset,
  DAY_DURATION_SECONDS,
  DEFAULT_INGREDIENTS,
  DEFAULT_UPGRADES,
  HudSnapshot,
  IngredientKey,
} from './types/game';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  day: 1,
  cash: 850,
  reputation: 4.0,
  timeRemaining: DAY_DURATION_SECONDS,
  dayDuration: DAY_DURATION_SECONDS,
  muted: false,
  cameraPreset: 'full',
  ingredients: { ...DEFAULT_INGREDIENTS },
  upgrades: { ...DEFAULT_UPGRADES },
  highScore: 0,
  stock: {
    rawDough: 0,
    proofedDough: 0,
    shelfBread: 0,
    shelfCakes: 0,
    breadReady: 4,
    packedParcels: 2,
    displayCakes: 2,
  },
  queues: {
    travelers: 0,
    cash: 0,
    parcel: 0,
    dineToClear: 0,
  },
  revenue: { traveler: 0, parcel: 0, dineIn: 0, cakeDisplay: 0 },
  servedOrders: 0,
  missedOrders: 0,
  summary: null,
  popups: [],
  hoverHint: null,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<BakeryEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [restockOpen, setRestockOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [hadSave] = useState(() => hasSavedProgress());

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const engine = new BakeryEngine(el, (snap) => {
      setHud(snap);
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;
      if (hud.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        engine.startGame();
      } else if (e.key === 'Escape' && (hud.phase === 'playing' || hud.phase === 'paused')) {
        if (restockOpen) {
          setRestockOpen(false);
        } else {
          engine.togglePause();
        }
      } else if (e.key.toLowerCase() === 'h' && hud.phase === 'playing') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hud.phase, restockOpen]);

  const handleStart = () => engineRef.current?.startGame();
  const handleNextDay = () => {
    setRestockOpen(false);
    engineRef.current?.nextDay();
  };
  const handleCamera = (preset: CameraPreset) => engineRef.current?.setCameraPreset(preset);
  const handleTogglePause = () => engineRef.current?.togglePause();
  const handleToggleMute = () => engineRef.current?.toggleMute();
  const handleBuyIngredient = (key: IngredientKey) => engineRef.current?.buyIngredient(key);
  const handleBuyUpgrade = (kind: 'oven' | 'extraCakeTable' | 'banner' | 'dineTable') =>
    engineRef.current?.buyUpgrade(kind);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#d8c8b0]">
      {/* Isolated WebGL viewport mount container */}
      <div ref={mountRef} className="h-full w-full" />

      {hud.phase === 'title' && (
        <TitleScreen
          day={hud.day}
          cash={hud.cash}
          highScore={hud.highScore}
          hasSave={hadSave}
          onStart={handleStart}
        />
      )}

      {(hud.phase === 'playing' || hud.phase === 'paused') && (
        <>
          <HudOverlay
            hud={hud}
            dockCollapsed={dockCollapsed}
            onToggleDock={() => setDockCollapsed((v) => !v)}
            onCameraPreset={handleCamera}
            onTogglePause={handleTogglePause}
            onToggleMute={handleToggleMute}
            onToggleRestock={() => setRestockOpen((v) => !v)}
            restockOpen={restockOpen}
          />
          <RestockDrawer
            open={restockOpen && hud.phase === 'playing'}
            cash={hud.cash}
            ingredients={hud.ingredients}
            onBuy={handleBuyIngredient}
            onClose={() => setRestockOpen(false)}
          />
        </>
      )}

      {hud.phase === 'summary' && hud.summary && (
        <DaySummaryModal
          summary={hud.summary}
          cash={hud.cash}
          upgrades={hud.upgrades}
          onBuyUpgrade={handleBuyUpgrade}
          onNextDay={handleNextDay}
        />
      )}
    </main>
  );
}
