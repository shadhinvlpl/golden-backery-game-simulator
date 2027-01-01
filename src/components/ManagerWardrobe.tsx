import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Check, Glasses, RotateCcw, X } from 'lucide-react';
import { buildManagerCharacter, ManagerRig, MaterialLibrary } from '../game/models';
import {
  APRON_SWATCHES,
  DEFAULT_MANAGER_APPEARANCE,
  FESTIVAL_LABELS,
  FESTIVAL_OVERRIDE_OPTIONS,
  FestivalOverride,
  FestivalThemeId,
  HAIR_STYLE_OPTIONS,
  HAIR_SWATCHES,
  HEADWEAR_OPTIONS,
  ManagerAppearance,
  OUTFIT_PRESETS,
  SHOE_SWATCHES,
  SKIN_SWATCHES,
  STAFF_UNIFORMS,
  StaffUniformId,
} from '../types/game';

interface ManagerWardrobeProps {
  open: boolean;
  appearance: ManagerAppearance;
  cash: number;
  staffUniform: StaffUniformId;
  unlockedStaffUniforms: StaffUniformId[];
  festivalOverride: FestivalOverride;
  activeFestivalTheme: FestivalThemeId;
  onChange: (next: ManagerAppearance) => void;
  onSelectStaffUniform: (id: StaffUniformId) => void;
  onFestivalOverrideChange: (override: FestivalOverride) => void;
  onClose: () => void;
}

type SwatchRowProps = {
  label: string;
  colors: string[];
  value: string;
  onPick: (hex: string) => void;
};

const SwatchRow: React.FC<SwatchRowProps> = ({ label, colors, value, onPick }) => (
  <div className="space-y-1.5">
    <div className="text-[11px] font-bold uppercase tracking-wider text-[#7a5436]">{label}</div>
    <div className="flex flex-wrap gap-2">
      {colors.map((hex) => {
        const active = value.toLowerCase() === hex.toLowerCase();
        return (
          <button
            key={hex}
            type="button"
            onClick={() => onPick(hex)}
            aria-label={`${label} ${hex}`}
            aria-pressed={active}
            className={`relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 transition-transform active:scale-95 ${
              active ? 'scale-105 border-[#3b1c14] ring-2 ring-[#d48d28]' : 'border-[#d6c2a5]'
            }`}
            style={{ backgroundColor: hex }}
          >
            {active && (
              <Check
                className="h-4 w-4 drop-shadow"
                style={{ color: hex.toLowerCase() === '#f0c9a5' ? '#261812' : '#fffaf0' }}
              />
            )}
          </button>
        );
      })}
    </div>
  </div>
);

function makeContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
    grad.addColorStop(0, 'rgba(30, 18, 12, 0.42)');
    grad.addColorStop(0.55, 'rgba(30, 18, 12, 0.16)');
    grad.addColorStop(1, 'rgba(30, 18, 12, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function disposeObjectTree(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      geometries.add(mesh.geometry);
    }
    const mat = mesh.material;
    if (!mat) return;
    const list = Array.isArray(mat) ? mat : [mat];
    for (const m of list) {
      materials.add(m);
      const std = m as THREE.MeshStandardMaterial;
      if (std.map) textures.add(std.map);
      if (std.normalMap) textures.add(std.normalMap);
      if (std.roughnessMap) textures.add(std.roughnessMap);
      if (std.metalnessMap) textures.add(std.metalnessMap);
    }
  });

  geometries.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}

export const ManagerWardrobe: React.FC<ManagerWardrobeProps> = ({
  open,
  appearance,
  cash,
  staffUniform,
  unlockedStaffUniforms,
  festivalOverride,
  activeFestivalTheme,
  onChange,
  onSelectStaffUniform,
  onFestivalOverrideChange,
  onClose,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<ManagerRig | null>(null);
  const yawRef = useRef(0.32); // Slight angled front hero view
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const renderNowRef = useRef<(() => void) | null>(null);
  const [section, setSection] = useState<'outfit' | 'style' | 'colors' | 'staff'>('outfit');

  useEffect(() => {
    if (!open) return;
    const el = mountRef.current;
    if (!el) return;

    const width = Math.max(el.clientWidth, 240);
    const height = Math.max(el.clientHeight, 220);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'default',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ede0cc');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 20);
    camera.position.set(0, 1.24, 3.35);
    camera.lookAt(0, 0.96, 0);

    // Warm studio key + cool fill + rim backlight for crisp clothing contrast
    const hemi = new THREE.HemisphereLight(0xfff5e4, 0x8f7158, 0.85);
    const key = new THREE.DirectionalLight(0xffe7c2, 1.65);
    key.position.set(2.4, 4.2, 3.2);
    const fill = new THREE.DirectionalLight(0xc2d9f2, 0.68);
    fill.position.set(-2.6, 2.0, 1.8);
    const rim = new THREE.DirectionalLight(0xffcb82, 0.95);
    rim.position.set(-0.6, 2.6, -2.8);
    scene.add(hemi, key, fill, rim);

    // Simple circular bakery turntable pedestal
    const pedestalGeo = new THREE.CylinderGeometry(0.76, 0.84, 0.14, 28);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0xd9c2a2,
      roughness: 0.72,
      metalness: 0.05,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.07;
    const rimGeo = new THREE.TorusGeometry(0.76, 0.018, 8, 36);
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xc9963e,
      roughness: 0.34,
      metalness: 0.72,
    });
    const rimRing = new THREE.Mesh(rimGeo, brassMat);
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = 0.002;
    scene.add(pedestal, rimRing);

    const shadowTex = makeContactShadowTexture();
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });

    const miniMats = {
      shadowPlane: shadowPlaneMat,
      brass: brassMat,
    } as unknown as MaterialLibrary;

    const rig = buildManagerCharacter(miniMats, appearance);
    rig.group.position.set(0, -0.02, 0);
    rig.group.rotation.y = yawRef.current;
    scene.add(rig.group);
    rigRef.current = rig;

    let rafId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const draw = () => {
      if (disposed) return;
      renderer.render(scene, camera);
    };
    renderNowRef.current = draw;

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (!draggingRef.current) {
        yawRef.current += 0.0035;
      }
      rig.group.rotation.y = yawRef.current;
      rig.torso.rotation.x = Math.sin(t * 1.8) * 0.018;
      rig.armL.rotation.z = 0.08 + Math.sin(t * 1.8) * 0.015;
      rig.armR.rotation.z = -0.08 - Math.sin(t * 1.8) * 0.015;
      draw();
    };
    rafId = requestAnimationFrame(animate);

    const onResize = () => {
      if (!el || disposed) return;
      const w = Math.max(el.clientWidth, 240);
      const h = Math.max(el.clientHeight, 220);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      draw();
    };
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(el);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      renderNowRef.current = null;
      rigRef.current = null;
      disposeObjectTree(scene);
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === el) {
        el.removeChild(renderer.domElement);
      }
    };
    // Intentionally mount WebGL preview once while wardrobe is open; appearance updates apply via rigRef below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open || !rigRef.current) return;
    rigRef.current.applyAppearance(appearance);
    renderNowRef.current?.();
  }, [appearance, open]);

  if (!open) return null;

  const update = <K extends keyof ManagerAppearance>(key: K, value: ManagerAppearance[K]) => {
    onChange({ ...appearance, [key]: value });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    lastXRef.current = e.clientX;
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    yawRef.current += dx * 0.012;
    if (rigRef.current) {
      rigRef.current.group.rotation.y = yawRef.current;
    }
    renderNowRef.current?.();
  };
  const handlePointerEnd = () => {
    draggingRef.current = false;
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#21140d]/85"
      style={{
        paddingTop: 'max(0.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(0.5rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.5rem, env(safe-area-inset-right))',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Manager Wardrobe"
    >
      <section className="modal-enter flex h-[min(700px,calc(100dvh-1rem))] w-[min(860px,100%)] flex-col overflow-hidden rounded-2xl border border-[#c8963e] bg-[#faf4ea] text-[#261812] shadow-2xl sm:flex-row">
        {/* Live 3D rotatable preview */}
        <div className="relative flex h-[44%] w-full shrink-0 flex-col bg-[#ede0cc] sm:h-full sm:w-[48%]">
          <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-lg border border-[#c9b08e] bg-[#faf4ea]/95 px-2.5 py-1 text-[11px] font-bold text-[#523421] shadow-sm">
            Drag to rotate 360°
          </div>
          <button
            type="button"
            onClick={() => {
              yawRef.current = Math.PI;
              renderNowRef.current?.();
            }}
            className="absolute bottom-3 left-3 z-10 cursor-pointer rounded-lg border border-[#c9b08e] bg-[#faf4ea]/95 px-2.5 py-1.5 text-[11px] font-bold text-[#4a2b1c] shadow-sm active:bg-[#e5d4bb]"
          >
            Back View
          </button>
          <button
            type="button"
            onClick={() => {
              yawRef.current = 0.32;
              renderNowRef.current?.();
            }}
            className="absolute bottom-3 right-3 z-10 cursor-pointer rounded-lg border border-[#c9b08e] bg-[#faf4ea]/95 px-2.5 py-1.5 text-[11px] font-bold text-[#4a2b1c] shadow-sm active:bg-[#e5d4bb]"
          >
            Front View
          </button>
          <div
            ref={mountRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
          />
        </div>

        {/* Wardrobe controls */}
        <div className="flex min-h-0 flex-1 flex-col border-t border-[#dfd0b8] sm:border-l sm:border-t-0">
          <div className="flex items-center justify-between border-b border-[#dfd0b8] px-4 py-3">
            <div>
              <h2 className="font-display text-lg font-bold leading-tight text-[#3b1c14]">
                Wardrobe & Uniforms
              </h2>
              <p className="font-mono-num text-xs font-semibold text-[#7a5436]">
                Cash ₹{cash.toLocaleString('en-IN')} · Manager look & crew gear
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onChange({ ...DEFAULT_MANAGER_APPEARANCE })}
                title="Reset default look"
                aria-label="Reset default look"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#d6c2a5] bg-[#f4eadb] text-[#5c3d2a] active:bg-[#e5d4bb]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close wardrobe"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#5c3d2a] active:bg-[#e5d4bb]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1 border-b border-[#e6dac6] bg-[#f1e6d5] p-2">
            {(
              [
                { id: 'outfit', label: 'Outfit' },
                { id: 'style', label: 'Head' },
                { id: 'colors', label: 'Colors' },
                { id: 'staff', label: 'Staff' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSection(t.id)}
                className={`cursor-pointer rounded-lg py-2 text-[11px] font-bold transition-colors sm:text-xs ${
                  section === t.id
                    ? 'bg-[#c97f26] text-[#fffaf0]'
                    : 'text-[#5b3d2b] active:bg-[#e5d4bb]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
            {section === 'outfit' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#7a5436]">
                    Outfit Preset
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {OUTFIT_PRESETS.map((preset) => {
                      const active = appearance.outfit === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => update('outfit', preset.id)}
                          className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left transition-colors ${
                            active
                              ? 'border-[#b9711e] bg-[#f7e2bc] text-[#2e160d]'
                              : 'border-[#dfd0b8] bg-[#fffaf2] text-[#452c1f] active:bg-[#f0e3cf]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold">{preset.label}</span>
                            {active && (
                              <span className="font-mono-num text-[10px] font-bold text-[#9f5c16]">
                                Active
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-[10px] text-[#75533a]">{preset.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <SwatchRow
                  label="Apron Color"
                  colors={APRON_SWATCHES}
                  value={appearance.apronColor}
                  onPick={(hex) => update('apronColor', hex)}
                />
              </div>
            )}

            {section === 'style' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#7a5436]">
                    Headwear
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {HEADWEAR_OPTIONS.map((opt) => {
                      const active = appearance.headwear === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => update('headwear', opt.id)}
                          className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                            active
                              ? 'border-[#b9711e] bg-[#c97f26] text-[#fffaf0]'
                              : 'border-[#dfd0b8] bg-[#fffaf2] text-[#452c1f] active:bg-[#f0e3cf]'
                          }`}
                        >
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#7a5436]">
                    Hair Style
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {HAIR_STYLE_OPTIONS.map((opt) => {
                      const active = appearance.hairStyle === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => update('hairStyle', opt.id)}
                          className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                            active
                              ? 'border-[#b9711e] bg-[#c97f26] text-[#fffaf0]'
                              : 'border-[#dfd0b8] bg-[#fffaf2] text-[#452c1f] active:bg-[#f0e3cf]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#dfd0b8] bg-[#fffaf2] px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#3b2217]">
                    <Glasses className="h-4 w-4 text-[#8c5a2b]" />
                    <span>Reading Glasses</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => update('glasses', !appearance.glasses)}
                    className={`min-h-[34px] cursor-pointer rounded-lg px-3.5 font-mono-num text-xs font-bold transition-colors ${
                      appearance.glasses
                        ? 'bg-[#3a7d4c] text-[#f4fcf6]'
                        : 'border border-[#d6c2a5] bg-[#f4eadb] text-[#5e4736]'
                    }`}
                  >
                    {appearance.glasses ? 'On' : 'Off'}
                  </button>
                </div>
              </div>
            )}

            {section === 'colors' && (
              <div className="space-y-4">
                <SwatchRow
                  label="Skin Tone"
                  colors={SKIN_SWATCHES}
                  value={appearance.skinTone}
                  onPick={(hex) => update('skinTone', hex)}
                />
                <SwatchRow
                  label="Hair Color"
                  colors={HAIR_SWATCHES}
                  value={appearance.hairColor}
                  onPick={(hex) => update('hairColor', hex)}
                />
                <SwatchRow
                  label="Shoe Color"
                  colors={SHOE_SWATCHES}
                  value={appearance.shoeColor}
                  onPick={(hex) => update('shoeColor', hex)}
                />
              </div>
            )}

            {section === 'staff' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#7a5436]">
                  <span className="uppercase tracking-wider">Entire Crew Uniforms</span>
                  <span className="font-mono-num">₹{cash.toLocaleString('en-IN')}</span>
                </div>
                <div className="space-y-2">
                  {STAFF_UNIFORMS.map((u) => {
                    const unlocked = unlockedStaffUniforms.includes(u.id);
                    const equipped = staffUniform === u.id;
                    const canBuy = !unlocked && cash >= u.cost;
                    return (
                      <div
                        key={u.id}
                        className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 transition-colors ${
                          equipped
                            ? 'border-[#b9711e] bg-[#f7e2bc]'
                            : 'border-[#dfd0b8] bg-[#fffaf2]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#2e160d]">{u.label}</span>
                            <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                              {[u.palette.coat, u.palette.apron, u.palette.scarf, u.palette.cap].map(
                                (c, idx) => (
                                  <span
                                    key={`${u.id}-${idx}`}
                                    className="h-3 w-3 rounded-full border border-[#a88f70]"
                                    style={{ backgroundColor: c }}
                                  />
                                ),
                              )}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[10px] font-semibold text-[#2e7041]">
                            {u.perk}
                          </div>
                          <div className="mt-0.5 text-[10px] text-[#75533a]">{u.desc}</div>
                        </div>

                        <button
                          type="button"
                          disabled={equipped || (!unlocked && !canBuy)}
                          onClick={() => onSelectStaffUniform(u.id)}
                          className={`min-h-[34px] shrink-0 cursor-pointer rounded-lg px-3 py-1.5 font-mono-num text-[11px] font-bold transition-colors whitespace-nowrap ${
                            equipped
                              ? 'cursor-default bg-[#3a7d4c] text-[#f4fcf6]'
                              : unlocked
                                ? 'bg-[#c97f26] text-[#fffaf0] active:bg-[#a6671a]'
                                : canBuy
                                  ? 'bg-[#1c4f82] text-[#f2f8ff] active:bg-[#14395e]'
                                  : 'cursor-not-allowed bg-[#e3d7c6] text-[#8a7562]'
                          }`}
                        >
                          {equipped
                            ? 'Active'
                            : unlocked
                              ? 'Equip'
                              : `₹${u.cost.toLocaleString('en-IN')}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e6dac6] bg-[#f1e6d5] px-4 py-3">
            <label className="flex min-w-0 items-center gap-1.5 text-[11px] font-bold text-[#5c3d2a]">
              <span className="shrink-0">Festival:</span>
              <select
                value={festivalOverride}
                onChange={(e) => onFestivalOverrideChange(e.target.value as FestivalOverride)}
                aria-label="Festival Theme Override"
                className="min-h-[36px] max-w-[165px] cursor-pointer rounded-lg border border-[#c9b08e] bg-[#fffaf2] px-2 text-xs font-bold text-[#3b1c14] focus:border-[#c97f26] focus:outline-none"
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

            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#c97f26] px-5 text-sm font-bold text-[#fffaf0] shadow-md transition-colors active:bg-[#a6671a]"
            >
              <Check className="h-4 w-4" />
              <span>Wear & Return</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
