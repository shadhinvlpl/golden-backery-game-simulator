/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect, useRef, useState } from 'react';
import { HudOverlay } from './components/HudOverlay';
import { ManagerWardrobe } from './components/ManagerWardrobe';
import { RestockDrawer } from './components/RestockDrawer';
import { TitleScreen } from './components/TitleScreen';
import { BakeryEngine } from './game/BakeryEngine';
import { hasSavedProgress } from './game/storage';
import {
  DEFAULT_COMPETITION,
  DEFAULT_INGREDIENTS,
  DEFAULT_MANAGER_APPEARANCE,
  DEFAULT_STAFF_UNIFORM,
  DEFAULT_UPGRADES,
  detectFestivalTheme,
  FestivalOverride,
  GraphicsQuality,
  HudSnapshot,
  IngredientKey,
  ManagerAppearance,
  SpeedUpgradeKind,
  StaffUniformId,
} from './types/game';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  cash: 350,
  reputation: 4.2,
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
  activeFestivalTheme: detectFestivalTheme(),
  ingredients: { ...DEFAULT_INGREDIENTS },
  coldDrinks: 8,
  upgrades: { ...DEFAULT_UPGRADES },
  stock: {
    rawDough: 0,
    proofedDough: 0,
    shelfBread: 0,
    shelfCakes: 0,
    breadReady: 4,
    packedParcels: 1,
    displayCakes: 2,
    coldDrinks: 8,
  },
  servedOrders: 0,
  competition: { ...DEFAULT_COMPETITION },
  festivalOrder: null,
  popups: [],
  interactPrompt: null,
  bakerBadge: null,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<BakeryEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [restockOpen, setRestockOpen] = useState(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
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

  const handleStart = () => engineRef.current?.startGame();
  const handleJoystick = (x: number, y: number) => engineRef.current?.setJoystickInput(x, y);
  const handleInteract = () => engineRef.current?.interactNow();
  const handleToggleMute = () => engineRef.current?.toggleMute();
  const handleToggleVoiceAnnouncements = () => engineRef.current?.toggleVoiceAnnouncements();
  const handleVolumeChange = (volume: number) => engineRef.current?.setAudioVolume(volume);
  const handleToggleStaffAutoWork = () => engineRef.current?.toggleStaffAutoWork();
  const handleQualityChange = (q: GraphicsQuality) => engineRef.current?.setGraphicsQuality(q);
  const handleBuyIngredient = (key: IngredientKey) => engineRef.current?.buyIngredient(key);
  const handleBuyColdDrinks = () => engineRef.current?.buyColdDrinks();
  const handleBuyUpgrade = (kind: 'extraCakeTable' | 'banner' | 'dineTable') =>
    engineRef.current?.buyUpgrade(kind);
  const handleBuySpeedUpgrade = (kind: SpeedUpgradeKind) =>
    engineRef.current?.buySpeedUpgrade(kind);
  const handleAppearanceChange = (next: ManagerAppearance) =>
    engineRef.current?.setManagerAppearance(next);
  const handleSelectStaffUniform = (id: StaffUniformId) =>
    engineRef.current?.selectStaffUniform(id);
  const handleCounterPromo = () => engineRef.current?.launchCounterPromo();
  const handleFestivalOverrideChange = (override: FestivalOverride) =>
    engineRef.current?.setFestivalOverride(override);

  const openWardrobe = () => {
    setRestockOpen(false);
    setWardrobeOpen(true);
  };
  const toggleRestock = () => {
    setWardrobeOpen(false);
    setRestockOpen((v) => !v);
  };

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#d8c8b0] touch-none">
      {/* Isolated WebGL viewport mount container */}
      <div ref={mountRef} className="h-full w-full" />

      {hud.phase === 'title' && (
        <TitleScreen
          cash={hud.cash}
          hasSave={hadSave}
          activeFestivalTheme={hud.activeFestivalTheme}
          onStart={handleStart}
        />
      )}

      {hud.phase === 'playing' && (
        <>
          <HudOverlay
            hud={hud}
            restockOpen={restockOpen}
            onJoystick={handleJoystick}
            onInteract={handleInteract}
            onToggleRestock={toggleRestock}
            onOpenWardrobe={openWardrobe}
            onCounterPromo={handleCounterPromo}
          />
          <RestockDrawer
            open={restockOpen}
            cash={hud.cash}
            ingredients={hud.ingredients}
            coldDrinks={hud.coldDrinks}
            upgrades={hud.upgrades}
            muted={hud.muted}
            soundVolume={hud.soundVolume}
            voiceAnnouncements={hud.voiceAnnouncements}
            staffAutoWork={hud.staffAutoWork}
            graphicsQuality={hud.graphicsQuality}
            festivalOverride={hud.festivalOverride}
            activeFestivalTheme={hud.activeFestivalTheme}
            onBuy={handleBuyIngredient}
            onBuyColdDrinks={handleBuyColdDrinks}
            onBuyUpgrade={handleBuyUpgrade}
            onBuySpeedUpgrade={handleBuySpeedUpgrade}
            onToggleMute={handleToggleMute}
            onToggleVoiceAnnouncements={handleToggleVoiceAnnouncements}
            onVolumeChange={handleVolumeChange}
            onToggleStaffAutoWork={handleToggleStaffAutoWork}
            onQualityChange={handleQualityChange}
            onFestivalOverrideChange={handleFestivalOverrideChange}
            onClose={() => setRestockOpen(false)}
          />
          <ManagerWardrobe
            open={wardrobeOpen}
            appearance={hud.managerAppearance}
            cash={hud.cash}
            staffUniform={hud.staffUniform}
            unlockedStaffUniforms={hud.unlockedStaffUniforms}
            festivalOverride={hud.festivalOverride}
            activeFestivalTheme={hud.activeFestivalTheme}
            onChange={handleAppearanceChange}
            onSelectStaffUniform={handleSelectStaffUniform}
            onFestivalOverrideChange={handleFestivalOverrideChange}
            onClose={() => setWardrobeOpen(false)}
          />
        </>
      )}
    </main>
  );
}
