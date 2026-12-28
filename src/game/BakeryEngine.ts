import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CameraPreset,
  DAY_DURATION_SECONDS,
  DaySummaryData,
  FloatingPopup,
  GamePhase,
  HoverHint,
  HudSnapshot,
  INGREDIENT_CATALOG,
  IngredientKey,
  Ingredients,
  PRICES,
  RECIPES,
  RevenueSplit,
  StationId,
  UPGRADE_COSTS,
  Upgrades,
} from '../types/game';
import { BakeryAudio } from './audio';
import {
  buildBakeryShell,
  buildCashCounter,
  buildCakePrepTable,
  buildDeckOven,
  buildDineInTable,
  buildGlassDisplayCounter,
  buildLowPolyPerson,
  buildParcelCounter,
  buildProoferCabinet,
  buildSpiralMixer,
  buildVehicle,
  createMaterials,
  MaterialLibrary,
} from './models';
import { loadProgress, saveProgress } from './storage';
import {
  createOrderBubbleTexture,
  createProgressBarCanvas,
  createSkyGradientTexture,
  createSteamSpriteTexture,
  drawProgressBar,
} from './textures';

interface StationProgressWidget {
  sprite: THREE.Sprite;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

interface ClickableEntry {
  id: StationId;
  mesh: THREE.Mesh;
  focusGroup: THREE.Object3D;
  bounds: THREE.Box3;
}

interface CustomerActor {
  id: number;
  kind: 'traveler' | 'cake_display' | 'parcel' | 'dine_in';
  group: THREE.Group;
  rig: ReturnType<typeof buildLowPolyPerson>;
  state: 'walking_in' | 'waiting' | 'to_cash' | 'eating' | 'leaving';
  pos: THREE.Vector3;
  target: THREE.Vector3;
  patience: number;
  maxPatience: number;
  orderValue: number;
  orderItem: 'bread' | 'cake';
  eatTimer: number;
  tableIndex: number;
  walkPhase: number;
  bubble: THREE.Sprite;
  patienceBar: StationProgressWidget;
  servedHappy: boolean;
}

interface TrafficVehicle {
  group: THREE.Group;
  kind: 'car' | 'scooter';
  laneZ: number;
  dir: 1 | -1;
  speed: number;
  baseSpeed: number;
  stoppingAtWindow: boolean;
  stopTimer: number;
}

interface Particle {
  sprite: THREE.Sprite;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  kind: 'steam' | 'sparkle';
  baseScale: number;
}

interface CakeTableState {
  id: StationId;
  stage: 'empty' | 'baked' | 'frosted' | 'decorated';
  busy: boolean;
  timer: number;
  duration: number;
  targetStage: 'frosted' | 'decorated' | null;
  rig: ReturnType<typeof buildCakePrepTable>;
  progress: StationProgressWidget;
  pos: THREE.Vector3;
}

interface DineTableState {
  id: StationId;
  unlocked: boolean;
  status: 'empty' | 'reserved' | 'eating' | 'dirty';
  customerId: number | null;
  pendingPay: number;
  rig: ReturnType<typeof buildDineInTable>;
  bubble: THREE.Sprite;
  pos: THREE.Vector3;
}

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  full: { pos: [9.2, 19.2, 23.8], target: [0.3, 1.0, 0.8] },
  kitchen: { pos: [-0.2, 12.6, 2.2], target: [0.0, 1.1, -6.2] },
  front: { pos: [3.2, 10.2, 13.0], target: [1.0, 1.0, 1.3] },
  roadside: { pos: [-12.6, 7.6, 18.2], target: [-2.8, 1.6, 6.2] },
};

const _v3 = new THREE.Vector3();
const _v3b = new THREE.Vector3();
const _boxCenter = new THREE.Vector3();
const _boxSize = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class BakeryEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private mats: MaterialLibrary;
  private audio: BakeryAudio;
  private maxAnisotropy: number;

  // Lighting for smooth day-cycle arc
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private ovenLight!: THREE.PointLight;
  private shopLight1!: THREE.PointLight;
  private shopLight2!: THREE.PointLight;

  // Scene refs
  private shell!: ReturnType<typeof buildBakeryShell>;
  private mixerRig!: ReturnType<typeof buildSpiralMixer>;
  private prooferRig!: ReturnType<typeof buildProoferCabinet>;
  private ovenBreadRig!: ReturnType<typeof buildDeckOven>;
  private ovenCakeRig!: ReturnType<typeof buildDeckOven>;
  private displayRig!: ReturnType<typeof buildGlassDisplayCounter>;
  private parcelRig!: ReturnType<typeof buildParcelCounter>;
  private cashRig!: ReturnType<typeof buildCashCounter>;
  private cakeTables: CakeTableState[] = [];
  private dineTables: DineTableState[] = [];

  // Progress widgets
  private mixerProg!: StationProgressWidget;
  private prooferProg!: StationProgressWidget;
  private ovenBreadProg!: StationProgressWidget;
  private ovenCakeProg!: StationProgressWidget;

  // Hover highlight wireframe
  private hoverOutline!: THREE.LineSegments;
  private hoveredStation: ClickableEntry | null = null;
  private clickables: ClickableEntry[] = [];
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2(-99, -99);
  private lastHoverCheck = 0;
  private pointerDownPos = { x: 0, y: 0 };

  // Dynamic textures cache for order bubbles
  private bubbleTexCache = new Map<string, THREE.CanvasTexture>();
  private steamTex!: THREE.CanvasTexture;
  private particles: Particle[] = [];
  private customers: CustomerActor[] = [];
  private vehicles: TrafficVehicle[] = [];
  private nextCustomerId = 1;
  private nextPopupId = 1;
  private popups: Array<FloatingPopup & { life: number }> = [];

  // Simulation state
  private phase: GamePhase = 'title';
  private day = 1;
  private cash = 850;
  private reputation = 4.0;
  private highScore = 0;
  private upgrades: Upgrades = { ovenLevel: 0, extraCakeTable: false, bannerLevel: 0, extraDineTables: 0 };
  private ingredients: Ingredients = { flour: 16, sugar: 14, butter: 10, eggs: 14, cream: 10 };
  private timeRemaining = DAY_DURATION_SECONDS;
  private revenue: RevenueSplit = { traveler: 0, parcel: 0, dineIn: 0, cakeDisplay: 0 };
  private ingredientSpend = 0;
  private servedOrders = 0;
  private missedOrders = 0;
  private summary: DaySummaryData | null = null;

  // Production state
  private mixerBusy = false;
  private mixerTimer = 0;
  private mixerDuration = 3.5;
  private rawDoughBatches = 0;

  private prooferBusy = false;
  private prooferTimer = 0;
  private prooferDuration = 3.0;
  private proofedDoughBatches = 0;

  private ovenBreadBusy = false;
  private ovenBreadTimer = 0;
  private ovenBreadDuration = 4.5;

  private ovenCakeBusy = false;
  private ovenCakeTimer = 0;
  private ovenCakeDuration = 4.5;

  private shelfBread = 0; // batches waiting on pass-through shelf (each batch = 4 loaves/puffs)
  private shelfCakes = 0; // decorated cakes waiting on pass-through shelf
  private breadReady = 4; // hot bread/puffs available in front shop / traveler window
  private packedParcels = 2; // takeaway kraft bags pre-packed on parcel counter
  private displayCakes = 2; // decorated cakes visible inside glass chiller (0..6)

  private hatchOpenTimer = 0;
  private drawerPopTimer = 0;

  // Spawners
  private travelerSpawnTimer = 2.0;
  private walkinSpawnTimer = 3.2;
  private trafficSpawnTimer = 1.0;
  private steamEmitTimer = 0;
  private elapsedClock = 0;

  // Camera transition damping
  private cameraPreset: CameraPreset = 'full';
  private camTransitionActive = false;
  private camTargetPos = new THREE.Vector3(...CAMERA_PRESETS.full.pos);
  private camTargetLook = new THREE.Vector3(...CAMERA_PRESETS.full.target);

  // Loop & lifecycle
  private frameId = 0;
  private lastTimestamp = 0;
  private lastHudPush = 0;
  private disposed = false;

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.audio = new BakeryAudio();

    const saved = loadProgress();
    this.day = saved.day;
    this.cash = saved.cash;
    this.reputation = saved.reputation;
    this.highScore = saved.highScore;
    this.upgrades = { ...saved.upgrades };
    this.ingredients = { ...saved.ingredients };
    this.audio.setMuted(saved.muted);

    this.isSoftwareGl = detectSoftwareWebGL();
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xc8d9e2);
    this.scene.fog = new THREE.FogExp2(0xeadac2, 0.011);

    // Environment map (RoomEnvironment) for crisp stainless steel, brass & glass reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const aspect = (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(38, aspect, 0.5, 160);
    this.camera.position.set(...CAMERA_PRESETS.full.pos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...CAMERA_PRESETS.full.target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.45;
    this.controls.minPolarAngle = Math.PI * 0.14;
    this.controls.minDistance = 8.5;
    this.controls.maxDistance = 42;
    this.controls.enablePan = true;
    this.controls.addEventListener('start', () => {
      this.camTransitionActive = false;
    });
    this.controls.update();

    this.mats = createMaterials(this.maxAnisotropy, this.isSoftwareGl);
    this.steamTex = createSteamSpriteTexture();

    this.buildSkyAndLights();
    this.buildWorld();
    this.buildParticles();
    this.seedInitialTraffic();
    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.syncVisualStock();
    this.pushHud(true);

    this.lastTimestamp = performance.now();
    this.scheduleNextFrame();
  }

  private buildSkyAndLights(): void {
    const skyGeo = new THREE.SphereGeometry(95, 24, 16);
    const skyMat = new THREE.MeshBasicMaterial({
      map: createSkyGradientTexture(),
      side: THREE.BackSide,
      fog: false,
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Cool sky / warm ground hemisphere fill
    this.hemiLight = new THREE.HemisphereLight(0xcbe0f5, 0x8d6e4c, 0.85);
    this.scene.add(this.hemiLight);

    // Warm sunlight directional key light (tight shadow bounds for crisp soft shadows)
    this.sunLight = new THREE.DirectionalLight(0xfff0d4, 1.85);
    this.sunLight.position.set(16, 26, 18);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.left = -22;
    this.sunLight.shadow.camera.right = 22;
    this.sunLight.shadow.camera.top = 18;
    this.sunLight.shadow.camera.bottom = -18;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 68;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);

    // Cool rim backlight for separation
    const rim = new THREE.DirectionalLight(0xbdd6f5, 0.48);
    rim.position.set(-18, 12, -16);
    this.scene.add(rim);

    // Warm interior point lights (shop + oven glow)
    this.ovenLight = new THREE.PointLight(0xff7a1e, 3.2, 9, 1.5);
    this.ovenLight.position.set(-2.0, 2.0, -6.2);
    this.scene.add(this.ovenLight);

    this.shopLight1 = new THREE.PointLight(0xffd796, 5.5, 16, 1.4);
    this.shopLight1.position.set(-2.5, 3.2, 0.9);
    this.scene.add(this.shopLight1);

    this.shopLight2 = new THREE.PointLight(0xffd28a, 5.2, 16, 1.4);
    this.shopLight2.position.set(6.5, 3.2, 1.4);
    this.scene.add(this.shopLight2);
  }

  private createProgressWidget(parent: THREE.Object3D, y: number, scaleX = 2.0): StationProgressWidget {
    const { ctx, texture } = createProgressBarCanvas();
    const mat = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(scaleX, 0.36, 1);
    sprite.position.set(0, y, 0);
    sprite.visible = false;
    sprite.renderOrder = 20;
    parent.add(sprite);
    return { sprite, ctx, texture };
  }

  private getBubbleTex(kind: 'bread' | 'cake' | 'parcel' | 'pay' | 'clear', label: string): THREE.CanvasTexture {
    const key = `${kind}|${label}`;
    let tex = this.bubbleTexCache.get(key);
    if (!tex) {
      tex = createOrderBubbleTexture(kind, label, this.maxAnisotropy);
      this.bubbleTexCache.set(key, tex);
    }
    return tex;
  }

  private registerClickable(id: StationId, targetObj: THREE.Object3D, w: number, h: number, d: number, cx = 0, cy = h / 2, cz = 0): void {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshBasicMaterial({ visible: false });
    const proxy = new THREE.Mesh(geo, mat);
    proxy.position.set(cx, cy, cz);
    proxy.userData.stationId = id;
    targetObj.add(proxy);
    targetObj.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(cx, cy, cz).applyMatrix4(targetObj.matrixWorld),
      new THREE.Vector3(w, h, d),
    );
    this.clickables.push({ id, mesh: proxy, focusGroup: targetObj, bounds });
  }

  private buildWorld(): void {
    this.shell = buildBakeryShell(this.mats, this.maxAnisotropy);
    this.scene.add(this.shell.group);
    this.shell.roadsideHoarding.setLevel(this.upgrades.bannerLevel);

    // ── KITCHEN (Back-of-House) ──
    this.mixerRig = buildSpiralMixer(this.mats);
    this.mixerRig.group.position.set(-8.4, 0.055, -6.5);
    this.scene.add(this.mixerRig.group);
    this.mixerProg = this.createProgressWidget(this.mixerRig.group, 2.35, 1.85);
    this.registerClickable('mixer', this.mixerRig.group, 1.8, 2.1, 1.8, 0, 1.0, 0);

    this.prooferRig = buildProoferCabinet(this.mats);
    this.prooferRig.group.position.set(-5.9, 0.055, -7.2);
    this.scene.add(this.prooferRig.group);
    this.prooferProg = this.createProgressWidget(this.prooferRig.group, 2.75, 1.9);
    this.registerClickable('proofer', this.prooferRig.group, 1.8, 2.4, 1.5, 0, 1.2, 0);

    this.ovenBreadRig = buildDeckOven(this.mats, 0x9f3f2d);
    this.ovenBreadRig.group.position.set(-3.2, 0.055, -7.3);
    this.scene.add(this.ovenBreadRig.group);
    this.ovenBreadProg = this.createProgressWidget(this.ovenBreadRig.group, 2.85, 2.1);
    this.registerClickable('oven_bread', this.ovenBreadRig.group, 2.3, 2.6, 1.7, 0, 1.3, 0);

    this.ovenCakeRig = buildDeckOven(this.mats, 0xc98a2c);
    this.ovenCakeRig.group.position.set(-0.5, 0.055, -7.3);
    this.scene.add(this.ovenCakeRig.group);
    this.ovenCakeProg = this.createProgressWidget(this.ovenCakeRig.group, 2.85, 2.1);
    this.registerClickable('oven_cake', this.ovenCakeRig.group, 2.3, 2.6, 1.7, 0, 1.3, 0);

    // Cake Prep Tables (1 always active, 2 unlocked by Extra Cake Table upgrade)
    const ct1 = buildCakePrepTable(this.mats, 0);
    ct1.group.position.set(4.5, 0.055, -5.8);
    this.scene.add(ct1.group);
    const ct1Prog = this.createProgressWidget(ct1.group, 2.15, 1.95);
    this.registerClickable('cake_table_1', ct1.group, 2.6, 1.8, 1.6, 0, 0.9, 0);
    this.cakeTables.push({
      id: 'cake_table_1',
      stage: 'empty',
      busy: false,
      timer: 0,
      duration: 2.8,
      targetStage: null,
      rig: ct1,
      progress: ct1Prog,
      pos: ct1.group.position.clone(),
    });

    const ct2 = buildCakePrepTable(this.mats, 1);
    ct2.group.position.set(8.1, 0.055, -5.8);
    ct2.placeholder.position.set(8.1, 0.055, -5.8);
    ct2.group.visible = this.upgrades.extraCakeTable;
    ct2.placeholder.visible = !this.upgrades.extraCakeTable;
    this.scene.add(ct2.group, ct2.placeholder);
    const ct2Prog = this.createProgressWidget(ct2.group, 2.15, 1.95);
    this.registerClickable('cake_table_2', ct2.group, 2.6, 1.8, 1.6, 0, 0.9, 0);
    this.cakeTables.push({
      id: 'cake_table_2',
      stage: 'empty',
      busy: false,
      timer: 0,
      duration: 2.8,
      targetStage: null,
      rig: ct2,
      progress: ct2Prog,
      pos: ct2.group.position.clone(),
    });

    // Pass-Through Hatch proxy
    const hatchAnchor = new THREE.Group();
    hatchAnchor.position.set(0, 0.055, -2.0);
    this.scene.add(hatchAnchor);
    this.registerClickable('pass_hatch', hatchAnchor, 3.4, 2.2, 1.9, 0, 1.5, 0);

    // ── FRONT SHOP (Public Area) ──
    this.parcelRig = buildParcelCounter(this.mats);
    this.parcelRig.group.position.set(-6.6, 0.055, 0.6);
    this.scene.add(this.parcelRig.group);
    this.registerClickable('parcel_counter', this.parcelRig.group, 3.4, 1.9, 1.7, 0, 0.95, 0);

    this.displayRig = buildGlassDisplayCounter(this.mats);
    this.displayRig.group.position.set(-1.9, 0.055, 0.7);
    this.scene.add(this.displayRig.group);
    this.registerClickable('display_counter', this.displayRig.group, 4.1, 2.0, 1.7, 0, 1.0, 0);

    this.cashRig = buildCashCounter(this.mats);
    this.cashRig.group.position.set(2.4, 0.055, 0.7);
    this.scene.add(this.cashRig.group);
    this.registerClickable('cash_counter', this.cashRig.group, 2.8, 2.2, 2.6, 0, 1.0, 0.4);

    // Roadside Traveler Window proxy
    const windowAnchor = new THREE.Group();
    windowAnchor.position.set(-7.1, 0.055, 5.2);
    this.scene.add(windowAnchor);
    this.registerClickable('traveler_window', windowAnchor, 4.8, 2.8, 2.6, 0, 1.4, 0.6);

    // Dine-In Seating Tables (2 starter + 2 upgradeable)
    const dineCoords: Array<[StationId, number, number, boolean]> = [
      ['dine_1', 6.4, 0.4, true],
      ['dine_2', 9.0, 0.4, true],
      ['dine_3', 6.4, 3.2, this.upgrades.extraDineTables >= 1],
      ['dine_4', 9.0, 3.2, this.upgrades.extraDineTables >= 2],
    ];
    for (const [id, tx, tz, unlocked] of dineCoords) {
      const rig = buildDineInTable(this.mats);
      rig.group.position.set(tx, 0.055, tz);
      rig.group.visible = unlocked;
      this.scene.add(rig.group);
      const bubble = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.getBubbleTex('clear', 'Clear'), transparent: true, depthTest: false }),
      );
      bubble.scale.set(1.55, 0.78, 1);
      bubble.position.set(0, 2.25, 0);
      bubble.visible = false;
      bubble.renderOrder = 22;
      rig.group.add(bubble);
      this.registerClickable(id, rig.group, 2.1, 1.8, 1.8, 0, 0.9, 0);
      this.dineTables.push({
        id,
        unlocked,
        status: 'empty',
        customerId: null,
        pendingPay: 0,
        rig,
        bubble,
        pos: rig.group.position.clone(),
      });
    }

    // Subtle golden hover outline box
    const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    this.hoverOutline = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0xffcf54, transparent: true, opacity: 0.92 }),
    );
    this.hoverOutline.visible = false;
    this.scene.add(this.hoverOutline);
  }

  private buildParticles(): void {
    for (let i = 0; i < 42; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.steamTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      this.scene.add(sprite);
      this.particles.push({
        sprite,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        kind: 'steam',
        baseScale: 0.6,
      });
    }
  }

  private emitParticle(x: number, y: number, z: number, kind: 'steam' | 'sparkle', count = 1): void {
    let spawned = 0;
    for (const p of this.particles) {
      if (p.life > 0) continue;
      p.kind = kind;
      p.sprite.visible = true;
      p.sprite.position.set(
        x + (Math.random() - 0.5) * (kind === 'steam' ? 0.8 : 0.4),
        y + (Math.random() - 0.5) * 0.15,
        z + (Math.random() - 0.5) * 0.4,
      );
      if (kind === 'steam') {
        p.vel.set((Math.random() - 0.5) * 0.35, 1.15 + Math.random() * 0.55, (Math.random() - 0.5) * 0.35);
        p.maxLife = 1.4 + Math.random() * 0.5;
        p.baseScale = 0.55 + Math.random() * 0.35;
        (p.sprite.material as THREE.SpriteMaterial).color.setHex(0xfff4e0);
      } else {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.2 + Math.random() * 1.4;
        p.vel.set(Math.cos(ang) * spd, 2.6 + Math.random() * 1.4, Math.sin(ang) * spd);
        p.maxLife = 0.65 + Math.random() * 0.25;
        p.baseScale = 0.42;
        (p.sprite.material as THREE.SpriteMaterial).color.setHex(0xffd54a);
      }
      p.life = p.maxLife;
      spawned++;
      if (spawned >= count) break;
    }
  }

  private seedInitialTraffic(): void {
    const carColors = [0xb34338, 0x3b6c8d, 0xdec995, 0x457051, 0xd9843b];
    for (let i = 0; i < 3; i++) {
      const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const laneZ = dir === 1 ? 12.1 : 9.1;
      const kind: 'car' | 'scooter' = i === 1 ? 'scooter' : 'car';
      const mesh = buildVehicle(kind, carColors[i % carColors.length], this.mats);
      mesh.position.set(-22 + i * 20, 0.02, laneZ);
      mesh.rotation.y = dir === 1 ? 0 : Math.PI;
      this.scene.add(mesh);
      this.vehicles.push({
        group: mesh,
        kind,
        laneZ,
        dir,
        speed: kind === 'scooter' ? 6.8 : 8.4,
        baseSpeed: kind === 'scooter' ? 6.8 : 8.4,
        stoppingAtWindow: false,
        stopTimer: 0,
      });
    }
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    window.addEventListener('resize', this.handleResize);
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('webglcontextlost', this.handleContextLost, false);
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
  };

  private handleResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private updatePointerNDC(e: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerMove = (e: PointerEvent): void => {
    this.updatePointerNDC(e);
    if (this.phase !== 'playing') {
      this.hoveredStation = null;
      this.hoverOutline.visible = false;
      this.renderer.domElement.style.cursor = 'grab';
      return;
    }
    const now = performance.now();
    if (now - this.lastHoverCheck < 55) return;
    this.lastHoverCheck = now;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const meshes = this.clickables.filter((c) => this.isStationActive(c.id)).map((c) => c.mesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length > 0) {
      const hitId = hits[0].object.userData.stationId as StationId;
      this.hoveredStation = this.clickables.find((c) => c.id === hitId) ?? null;
      if (this.hoveredStation) {
        this.hoveredStation.bounds.getCenter(_boxCenter);
        this.hoveredStation.bounds.getSize(_boxSize);
        this.hoverOutline.position.copy(_boxCenter);
        this.hoverOutline.scale.copy(_boxSize).multiplyScalar(1.03);
        this.hoverOutline.visible = true;
        this.renderer.domElement.style.cursor = 'pointer';
      }
    } else {
      this.hoveredStation = null;
      this.hoverOutline.visible = false;
      this.renderer.domElement.style.cursor = 'grab';
    }
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.audio.unlock();
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (this.phase !== 'playing') return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (dx * dx + dy * dy > 49) return; // drag orbit, not click

    this.updatePointerNDC(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const meshes = this.clickables.filter((c) => this.isStationActive(c.id)).map((c) => c.mesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length > 0) {
      const id = hits[0].object.userData.stationId as StationId;
      this.interactStation(id);
      this.pushHud(true);
    }
  };

  private isStationActive(id: StationId): boolean {
    if (id === 'cake_table_2') return this.upgrades.extraCakeTable;
    if (id === 'dine_3') return this.upgrades.extraDineTables >= 1;
    if (id === 'dine_4') return this.upgrades.extraDineTables >= 2;
    return true;
  }

  private speedMultiplier(): number {
    return 1 + this.upgrades.ovenLevel * 0.3;
  }

  private canAffordIngredients(cost: Partial<Ingredients>): string | null {
    for (const [k, qty] of Object.entries(cost) as Array<[IngredientKey, number]>) {
      if ((this.ingredients[k] ?? 0) < qty) {
        const def = INGREDIENT_CATALOG.find((i) => i.key === k);
        return def?.label ?? k;
      }
    }
    return null;
  }

  private consumeIngredients(cost: Partial<Ingredients>): void {
    for (const [k, qty] of Object.entries(cost) as Array<[IngredientKey, number]>) {
      this.ingredients[k] = Math.max(0, (this.ingredients[k] ?? 0) - qty);
    }
  }

  private addPopup(worldPos: THREE.Vector3, text: string, tone: FloatingPopup['tone'] = 'gold'): void {
    _v3.copy(worldPos);
    _v3.y += 2.3;
    _v3.project(this.camera);
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const sx = ((_v3.x + 1) / 2) * w;
    const sy = (-(_v3.y - 1) / 2) * h;
    this.popups.push({ id: this.nextPopupId++, text, x: sx, y: sy, tone, life: 1.25 });
    if (this.popups.length > 10) this.popups.shift();
  }

  private getStationHint(id: StationId): { label: string; action: string; detail: string } {
    switch (id) {
      case 'mixer':
        if (this.mixerBusy) return { label: 'Spiral Dough Mixer', action: 'Mixing...', detail: `${Math.ceil(this.mixerTimer)}s remaining` };
        return { label: 'Spiral Dough Mixer', action: 'Mix Bread Dough', detail: `2 Flour · 1 Butter · 1 Sugar (Raw: ${this.rawDoughBatches})` };
      case 'proofer':
        if (this.prooferBusy) return { label: 'Proofer Cabinet', action: 'Rising...', detail: `${Math.ceil(this.prooferTimer)}s remaining` };
        return { label: 'Proofer Cabinet', action: 'Proof Dough', detail: `Raw: ${this.rawDoughBatches} → Proofed: ${this.proofedDoughBatches}` };
      case 'oven_bread':
        if (this.ovenBreadBusy) return { label: 'Deck Oven (Bread & Puffs)', action: 'Baking...', detail: `${Math.ceil(this.ovenBreadTimer)}s remaining` };
        return { label: 'Deck Oven (Bread & Puffs)', action: 'Bake Hot Batch (×4)', detail: `Proofed dough ready: ${this.proofedDoughBatches}` };
      case 'oven_cake':
        if (this.ovenCakeBusy) return { label: 'Deck Oven (Cake Sponge)', action: 'Baking...', detail: `${Math.ceil(this.ovenCakeTimer)}s remaining` };
        return { label: 'Deck Oven (Cake Sponge)', action: 'Bake Cake Sponge', detail: '2 Flour · 2 Eggs · 1 Sugar · 1 Butter' };
      case 'cake_table_1':
      case 'cake_table_2': {
        const ct = this.cakeTables.find((t) => t.id === id)!;
        if (ct.busy) return { label: 'Cake Prep Workbench', action: ct.targetStage === 'frosted' ? 'Frosting...' : 'Decorating...', detail: `${Math.ceil(ct.timer)}s left` };
        if (ct.stage === 'baked') return { label: 'Cake Prep Workbench', action: 'Frost Cake', detail: '1 Cream · 1 Sugar' };
        if (ct.stage === 'frosted') return { label: 'Cake Prep Workbench', action: 'Decorate Cake', detail: '1 Cream → Ready to display' };
        return { label: 'Cake Prep Workbench', action: 'Waiting for Sponge', detail: 'Bake a sponge in Cake Oven' };
      }
      case 'pass_hatch':
        return {
          label: 'Pass-Through Hatch',
          action: 'Route to Front Shop',
          detail: `Bread batches: ${this.shelfBread} · Cakes: ${this.shelfCakes}`,
        };
      case 'parcel_counter': {
        const waiting = this.customers.filter((c) => c.kind === 'parcel' && c.state === 'waiting').length;
        return {
          label: 'Parcel / Takeaway Counter',
          action: waiting > 0 ? 'Hand Over Parcel' : 'Pack Kraft Bag',
          detail: `Hot Bread: ${this.breadReady} · Packed Bags: ${this.packedParcels}`,
        };
      }
      case 'display_counter':
        return {
          label: 'Glass Cake Display Chiller',
          action: 'Serve Cake Customer',
          detail: `Visible Cakes: ${this.displayCakes}/6`,
        };
      case 'cash_counter': {
        const q = this.customers.filter((c) => c.state === 'to_cash').length;
        return {
          label: 'Cash Register Counter',
          action: q > 0 ? `Collect Payment (${q})` : 'Ready to Bill',
          detail: 'Click to ring up queued customers',
        };
      }
      case 'traveler_window': {
        const tw = this.customers.filter((c) => c.kind === 'traveler' && c.state === 'waiting').length;
        return {
          label: 'Roadside Traveler Window',
          action: tw > 0 ? `Serve Traveler (${tw})` : 'Drive-Up Window',
          detail: `Hot Bread ready: ${this.breadReady}`,
        };
      }
      case 'dine_1':
      case 'dine_2':
      case 'dine_3':
      case 'dine_4': {
        const dt = this.dineTables.find((t) => t.id === id)!;
        if (dt.status === 'dirty') return { label: 'Dine-In Table', action: 'Clear Plates & Collect', detail: `Collect ₹${dt.pendingPay}` };
        if (dt.status === 'eating') return { label: 'Dine-In Table', action: 'Guest Dining', detail: 'Enjoying fresh bakery treats' };
        return { label: 'Dine-In Table', action: 'Open Table', detail: 'Ready for walk-in guests' };
      }
    }
  }

  private interactStation(id: StationId): void {
    const mult = this.speedMultiplier();

    if (id === 'mixer') {
      if (this.mixerBusy) return;
      const missing = this.canAffordIngredients(RECIPES.breadDough);
      if (missing) {
        this.audio.playWarning();
        this.addPopup(this.mixerRig.group.position, `Need ${missing}!`, 'red');
        return;
      }
      this.consumeIngredients(RECIPES.breadDough);
      this.mixerBusy = true;
      this.mixerDuration = 3.4 / mult;
      this.mixerTimer = this.mixerDuration;
      this.mixerRig.doughBall.visible = true;
      this.audio.playStartAction();
      this.addPopup(this.mixerRig.group.position, 'Mixing dough...', 'cream');
      return;
    }

    if (id === 'proofer') {
      if (this.prooferBusy) return;
      if (this.rawDoughBatches <= 0) {
        this.audio.playWarning();
        this.addPopup(this.prooferRig.group.position, 'Mix dough first!', 'amber');
        return;
      }
      this.rawDoughBatches--;
      this.prooferBusy = true;
      this.prooferDuration = 2.8 / mult;
      this.prooferTimer = this.prooferDuration;
      this.prooferRig.trayDoughs.forEach((d) => {
        d.visible = true;
        d.scale.set(1.6, 0.42, 0.9);
      });
      this.audio.playStartAction();
      this.addPopup(this.prooferRig.group.position, 'Proofing...', 'cream');
      return;
    }

    if (id === 'oven_bread') {
      if (this.ovenBreadBusy) return;
      if (this.proofedDoughBatches <= 0) {
        this.audio.playWarning();
        this.addPopup(this.ovenBreadRig.group.position, 'Proof dough first!', 'amber');
        return;
      }
      this.proofedDoughBatches--;
      this.ovenBreadBusy = true;
      this.ovenBreadDuration = 4.2 / mult;
      this.ovenBreadTimer = this.ovenBreadDuration;
      this.ovenBreadRig.bakedItemLower.visible = true;
      this.ovenBreadRig.bakedItemUpper.visible = true;
      this.audio.playStartAction();
      this.addPopup(this.ovenBreadRig.group.position, 'Baking hot puffs!', 'amber');
      return;
    }

    if (id === 'oven_cake') {
      if (this.ovenCakeBusy) return;
      const openTable = this.cakeTables.find(
        (t) => this.isStationActive(t.id) && t.stage === 'empty' && !t.busy,
      );
      if (!openTable) {
        this.audio.playWarning();
        this.addPopup(this.ovenCakeRig.group.position, 'Cake table full!', 'amber');
        return;
      }
      const missing = this.canAffordIngredients(RECIPES.cakeSponge);
      if (missing) {
        this.audio.playWarning();
        this.addPopup(this.ovenCakeRig.group.position, `Need ${missing}!`, 'red');
        return;
      }
      this.consumeIngredients(RECIPES.cakeSponge);
      this.ovenCakeBusy = true;
      this.ovenCakeDuration = 4.2 / mult;
      this.ovenCakeTimer = this.ovenCakeDuration;
      this.ovenCakeRig.bakedItemLower.visible = true;
      this.audio.playStartAction();
      this.addPopup(this.ovenCakeRig.group.position, 'Baking sponge...', 'amber');
      return;
    }

    if (id === 'cake_table_1' || id === 'cake_table_2') {
      const ct = this.cakeTables.find((t) => t.id === id);
      if (!ct || ct.busy) return;
      if (ct.stage === 'empty') {
        this.audio.playWarning();
        this.addPopup(ct.pos, 'Bake sponge first!', 'amber');
        return;
      }
      if (ct.stage === 'baked') {
        const missing = this.canAffordIngredients(RECIPES.frostCake);
        if (missing) {
          this.audio.playWarning();
          this.addPopup(ct.pos, `Need ${missing}!`, 'red');
          return;
        }
        this.consumeIngredients(RECIPES.frostCake);
        ct.busy = true;
        ct.targetStage = 'frosted';
        ct.duration = 2.6 / mult;
        ct.timer = ct.duration;
        this.audio.playFrost();
        this.addPopup(ct.pos, 'Frosting...', 'cream');
      } else if (ct.stage === 'frosted') {
        const missing = this.canAffordIngredients(RECIPES.decorateCake);
        if (missing) {
          this.audio.playWarning();
          this.addPopup(ct.pos, `Need ${missing}!`, 'red');
          return;
        }
        this.consumeIngredients(RECIPES.decorateCake);
        ct.busy = true;
        ct.targetStage = 'decorated';
        ct.duration = 2.4 / mult;
        ct.timer = ct.duration;
        this.audio.playFrost();
        this.addPopup(ct.pos, 'Decorating...', 'cream');
      }
      return;
    }

    if (id === 'pass_hatch') {
      if (this.shelfBread <= 0 && this.shelfCakes <= 0) {
        this.audio.playClick();
        this.addPopup(new THREE.Vector3(0, 0.4, -2), 'Shelf empty', 'cream');
        return;
      }
      let movedAny = false;
      if (this.shelfBread > 0) {
        this.breadReady += this.shelfBread * 4;
        this.addPopup(new THREE.Vector3(-0.7, 0.8, -2), `+${this.shelfBread * 4} Hot Bread`, 'gold');
        this.shelfBread = 0;
        movedAny = true;
      }
      if (this.shelfCakes > 0) {
        const space = Math.max(0, 6 - this.displayCakes);
        const moveCakes = Math.min(space, this.shelfCakes);
        if (moveCakes > 0) {
          this.displayCakes += moveCakes;
          this.shelfCakes -= moveCakes;
          this.addPopup(new THREE.Vector3(0.7, 0.8, -2), `+${moveCakes} Display Cake`, 'gold');
          movedAny = true;
        } else {
          this.addPopup(new THREE.Vector3(0.7, 0.8, -2), 'Display full (6/6)', 'amber');
        }
      }
      if (movedAny) {
        this.hatchOpenTimer = 1.6;
        this.audio.playHatch();
        this.emitParticle(0, 1.5, -1.8, 'sparkle', 6);
        this.syncVisualStock();
      }
      return;
    }

    if (id === 'traveler_window') {
      const waiter = this.customers.find((c) => c.kind === 'traveler' && c.state === 'waiting');
      if (!waiter) {
        this.audio.playClick();
        return;
      }
      if (waiter.orderItem === 'cake') {
        if (this.displayCakes <= 0) {
          this.audio.playWarning();
          this.addPopup(waiter.pos, 'Need Cake!', 'red');
          return;
        }
        this.displayCakes--;
      } else {
        if (this.breadReady <= 0 && this.packedParcels <= 0) {
          this.audio.playWarning();
          this.addPopup(waiter.pos, 'Bake Bread & Puffs!', 'red');
          return;
        }
        if (this.breadReady > 0) this.breadReady--;
        else this.packedParcels--;
      }
      const bonus = this.upgrades.bannerLevel * 12;
      const earned = waiter.orderValue + bonus;
      this.collectSale('traveler', earned, waiter.pos);
      waiter.servedHappy = true;
      waiter.state = 'leaving';
      waiter.target.set(waiter.pos.x > 0 ? 22 : -22, 0.05, 6.2);
      waiter.bubble.visible = false;
      waiter.patienceBar.sprite.visible = false;
      this.syncVisualStock();
      return;
    }

    if (id === 'parcel_counter') {
      const parcelWaiter = this.customers.find((c) => c.kind === 'parcel' && c.state === 'waiting');
      if (parcelWaiter && (this.packedParcels > 0 || this.breadReady > 0)) {
        if (this.packedParcels > 0) this.packedParcels--;
        else this.breadReady--;
        parcelWaiter.state = 'to_cash';
        parcelWaiter.patience = Math.min(parcelWaiter.maxPatience, parcelWaiter.patience + 8);
        parcelWaiter.bubble.material.map = this.getBubbleTex('pay', `₹${parcelWaiter.orderValue}`);
        parcelWaiter.bubble.material.needsUpdate = true;
        this.updateCashQueuePositions();
        this.audio.playHatch();
        this.addPopup(this.parcelRig.group.position, 'Parcel handed!', 'cream');
        this.syncVisualStock();
        return;
      }
      // Pack hot bread into kraft takeaway bag
      if (this.breadReady > 0 && this.packedParcels < 6) {
        this.breadReady--;
        this.packedParcels++;
        this.audio.playClick();
        this.addPopup(this.parcelRig.group.position, 'Packed kraft bag', 'gold');
        this.syncVisualStock();
      } else {
        this.audio.playWarning();
        this.addPopup(this.parcelRig.group.position, this.packedParcels >= 6 ? 'Counter full!' : 'Need Hot Bread!', 'amber');
      }
      return;
    }

    if (id === 'display_counter') {
      const cakeWaiter = this.customers.find((c) => c.kind === 'cake_display' && c.state === 'waiting');
      if (!cakeWaiter) {
        if (this.shelfCakes > 0 && this.displayCakes < 6) {
          this.shelfCakes--;
          this.displayCakes++;
          this.hatchOpenTimer = 1.1;
          this.audio.playHatch();
          this.addPopup(this.displayRig.group.position, 'Restocked cake!', 'gold');
          this.syncVisualStock();
        } else {
          this.audio.playClick();
        }
        return;
      }
      if (this.displayCakes <= 0) {
        this.audio.playWarning();
        this.addPopup(this.displayRig.group.position, 'Bake & decorate Cake!', 'red');
        return;
      }
      this.displayCakes--;
      cakeWaiter.state = 'to_cash';
      cakeWaiter.patience = Math.min(cakeWaiter.maxPatience, cakeWaiter.patience + 10);
      cakeWaiter.bubble.material.map = this.getBubbleTex('pay', `₹${cakeWaiter.orderValue}`);
      cakeWaiter.bubble.material.needsUpdate = true;
      this.updateCashQueuePositions();
      this.audio.playFrost();
      this.addPopup(this.displayRig.group.position, 'Boxed cake!', 'cream');
      this.syncVisualStock();
      return;
    }

    if (id === 'cash_counter') {
      const cashQueue = this.customers.filter((c) => c.state === 'to_cash');
      if (cashQueue.length === 0) {
        this.audio.playClick();
        return;
      }
      const next = cashQueue[0];
      const stream = next.kind === 'cake_display' ? 'cakeDisplay' : 'parcel';
      this.collectSale(stream, next.orderValue, this.cashRig.group.position);
      this.drawerPopTimer = 0.7;
      next.servedHappy = true;
      next.state = 'leaving';
      next.target.set(2.5, 0.05, 6.2);
      next.bubble.visible = false;
      next.patienceBar.sprite.visible = false;
      this.updateCashQueuePositions();
      return;
    }

    if (id === 'dine_1' || id === 'dine_2' || id === 'dine_3' || id === 'dine_4') {
      const dt = this.dineTables.find((t) => t.id === id);
      if (!dt || !dt.unlocked) return;
      if (dt.status === 'dirty') {
        dt.rig.dirtyPlates.visible = false;
        dt.bubble.visible = false;
        const pay = dt.pendingPay;
        dt.pendingPay = 0;
        dt.status = 'empty';
        this.collectSale('dineIn', pay, dt.pos);
        this.audio.playPlateClear();
      } else {
        this.audio.playClick();
      }
    }
  }

  private collectSale(stream: keyof RevenueSplit, amount: number, pos: THREE.Vector3): void {
    this.cash += amount;
    this.revenue[stream] += amount;
    this.servedOrders++;
    this.reputation = Math.min(5.0, Math.round((this.reputation + 0.05) * 100) / 100);
    this.audio.playCoin();
    this.emitParticle(pos.x, pos.y + 1.5, pos.z, 'sparkle', 8);
    this.addPopup(pos, `+₹${amount}`, 'green');
    this.persist();
  }

  private updateCashQueuePositions(): void {
    const queue = this.customers.filter((c) => c.state === 'to_cash');
    queue.forEach((c, idx) => {
      c.target.set(2.4, 0.05, 2.2 + idx * 0.95);
    });
  }

  private syncVisualStock(): void {
    // Pass-through shelf visuals
    this.shell.shelfBreadSlots.forEach((m, i) => (m.visible = i < this.shelfBread));
    this.shell.shelfCakeSlots.forEach((m, i) => (m.visible = i < this.shelfCakes));
    // Glass display counter cakes
    this.displayRig.cakeSlots.forEach((m, i) => (m.visible = i < this.displayCakes));
    // Parcel counter bags & decorative cake boxes
    this.parcelRig.bagSlots.forEach((m, i) => (m.visible = i < this.packedParcels));
    this.parcelRig.boxSlots.forEach((m, i) => (m.visible = i < Math.min(4, Math.ceil(this.displayCakes / 2))));
  }

  private spawnTraveler(): void {
    const existing = this.customers.filter((c) => c.kind === 'traveler' && c.state !== 'leaving');
    if (existing.length >= 2) return;

    const slot = existing.length;
    const isCakeOrder = this.displayCakes > 0 && Math.random() < 0.25;
    const shirtPalette = [0xc95a38, 0x3b6e8c, 0x6f8545, 0xc79238, 0x7d4c6e];
    const rig = buildLowPolyPerson(
      shirtPalette[Math.floor(Math.random() * shirtPalette.length)],
      0x2f343c,
      0x281e1a,
      true,
    );
    const fromLeft = Math.random() < 0.55;
    const startX = fromLeft ? -16.5 : 15.5;
    const pos = new THREE.Vector3(startX, 0.05, 6.2);
    rig.group.position.copy(pos);
    this.scene.add(rig.group);

    const orderItem: 'bread' | 'cake' = isCakeOrder ? 'cake' : 'bread';
    const orderValue = isCakeOrder ? PRICES.travelerCombo + 90 : PRICES.travelerBread + (Math.random() < 0.35 ? 25 : 0);
    const bubbleTex = this.getBubbleTex(isCakeOrder ? 'cake' : 'bread', `₹${orderValue}`);
    const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex, transparent: true, depthTest: false }));
    bubble.scale.set(1.6, 0.8, 1);
    bubble.position.set(0, 2.35, 0);
    bubble.visible = false;
    bubble.renderOrder = 22;
    rig.group.add(bubble);

    const patienceBar = this.createProgressWidget(rig.group, 1.88, 1.05);
    const maxPatience = 28;
    const actor: CustomerActor = {
      id: this.nextCustomerId++,
      kind: 'traveler',
      group: rig.group,
      rig,
      state: 'walking_in',
      pos,
      target: new THREE.Vector3(-7.1 + slot * 1.15, 0.05, 6.15),
      patience: maxPatience,
      maxPatience,
      orderValue,
      orderItem,
      eatTimer: 0,
      tableIndex: -1,
      walkPhase: Math.random() * 6,
      bubble,
      patienceBar,
      servedHappy: false,
    };
    this.customers.push(actor);
  }

  private spawnWalkIn(): void {
    const activeWalkins = this.customers.filter((c) => c.kind !== 'traveler' && c.state !== 'leaving');
    if (activeWalkins.length >= 6) return;

    const freeTableIdx = this.dineTables.findIndex((t) => t.unlocked && t.status === 'empty');
    const roll = Math.random();
    let kind: CustomerActor['kind'] = 'parcel';
    if (freeTableIdx >= 0 && roll < 0.36) kind = 'dine_in';
    else if (roll < 0.7) kind = 'cake_display';
    else kind = 'parcel';

    const shirtPalette = [0x4c7c7d, 0xb54b5c, 0x9b6b43, 0x52648f, 0xc7a04a];
    const rig = buildLowPolyPerson(
      shirtPalette[Math.floor(Math.random() * shirtPalette.length)],
      0x342c29,
      0x2c201a,
      false,
    );
    const pos = new THREE.Vector3(2.45 + (Math.random() - 0.5) * 0.6, 0.05, 6.4);
    rig.group.position.copy(pos);
    this.scene.add(rig.group);

    let target = new THREE.Vector3(-6.4, 0.05, 2.05);
    let orderValue = PRICES.parcelBag;
    let orderItem: 'bread' | 'cake' = 'bread';
    let bKind: 'bread' | 'cake' | 'parcel' = 'parcel';
    let tableIndex = -1;

    if (kind === 'cake_display') {
      target = new THREE.Vector3(-1.9 + (Math.random() - 0.5) * 1.4, 0.05, 2.05);
      orderValue = PRICES.cakeDisplay;
      orderItem = 'cake';
      bKind = 'cake';
    } else if (kind === 'dine_in' && freeTableIdx >= 0) {
      const dt = this.dineTables[freeTableIdx];
      dt.status = 'reserved';
      tableIndex = freeTableIdx;
      target = new THREE.Vector3(dt.pos.x - 0.85, 0.05, dt.pos.z);
      orderItem = Math.random() < 0.45 && this.displayCakes > 0 ? 'cake' : 'bread';
      orderValue = orderItem === 'cake' ? PRICES.dineInCake : PRICES.dineInBread;
      bKind = orderItem === 'cake' ? 'cake' : 'bread';
    } else {
      target = new THREE.Vector3(-6.5 + (Math.random() - 0.5) * 1.2, 0.05, 2.05);
      orderValue = PRICES.parcelBag;
      bKind = 'parcel';
    }

    const bubbleTex = this.getBubbleTex(bKind, `₹${orderValue}`);
    const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex, transparent: true, depthTest: false }));
    bubble.scale.set(1.55, 0.78, 1);
    bubble.position.set(0, 2.35, 0);
    bubble.visible = false;
    bubble.renderOrder = 22;
    rig.group.add(bubble);

    const patienceBar = this.createProgressWidget(rig.group, 1.88, 1.0);
    const maxPatience = 30;
    const actor: CustomerActor = {
      id: this.nextCustomerId++,
      kind,
      group: rig.group,
      rig,
      state: 'walking_in',
      pos,
      target,
      patience: maxPatience,
      maxPatience,
      orderValue,
      orderItem,
      eatTimer: 0,
      tableIndex,
      walkPhase: Math.random() * 6,
      bubble,
      patienceBar,
      servedHappy: false,
    };
    if (tableIndex >= 0) {
      this.dineTables[tableIndex].customerId = actor.id;
    }
    this.customers.push(actor);
  }

  private removeCustomer(c: CustomerActor): void {
    this.scene.remove(c.group);
    c.patienceBar.texture.dispose();
    const idx = this.customers.indexOf(c);
    if (idx >= 0) this.customers.splice(idx, 1);
  }

  private updateSimulation(dt: number): void {
    this.elapsedClock += dt;

    // Title screen gentle live diorama orbit
    if (this.phase === 'title') {
      const ang = this.elapsedClock * 0.14;
      this.camera.position.set(Math.sin(ang) * 11 + 4, 17.5, Math.cos(ang) * 8 + 18);
      this.controls.target.set(0, 1.2, 0.2);
      this.controls.update();
    } else if (this.camTransitionActive) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.camTargetPos.x, 5.5, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.camTargetPos.y, 5.5, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.camTargetPos.z, 5.5, dt);
      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.camTargetLook.x, 5.5, dt);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.camTargetLook.y, 5.5, dt);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.camTargetLook.z, 5.5, dt);
      if (this.camera.position.distanceTo(this.camTargetPos) < 0.08) {
        this.camTransitionActive = false;
      }
      this.controls.update();
    } else {
      this.controls.update();
    }

    // Subtle ambient oven steam & turntable motion even on title screen
    this.cakeTables.forEach((ct) => {
      if (ct.stage !== 'empty' || ct.busy) {
        ct.rig.turntable.rotation.y += dt * (ct.busy ? 2.6 : 0.65);
      }
    });

    this.steamEmitTimer -= dt;
    if (this.steamEmitTimer <= 0) {
      this.steamEmitTimer = this.ovenBreadBusy || this.ovenCakeBusy ? 0.16 : 0.45;
      this.emitParticle(-3.2, 3.4, -7.6, 'steam', 1);
      if (this.ovenCakeBusy) this.emitParticle(-0.5, 3.4, -7.6, 'steam', 1);
    }

    // Particles
    for (const p of this.particles) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.sprite.visible = false;
        continue;
      }
      p.sprite.position.addScaledVector(p.vel, dt);
      if (p.kind === 'sparkle') {
        p.vel.y -= 6.5 * dt;
      } else {
        p.vel.x += Math.sin(this.elapsedClock * 3 + p.sprite.position.y) * 0.25 * dt;
      }
      const t = 1 - p.life / p.maxLife;
      const mat = p.sprite.material as THREE.SpriteMaterial;
      mat.opacity = p.kind === 'steam' ? Math.sin(t * Math.PI) * 0.55 : 1 - t;
      const sc = p.baseScale * (p.kind === 'steam' ? 0.8 + t * 1.45 : 1 - t * 0.45);
      p.sprite.scale.set(sc, sc, 1);
    }

    // Road traffic loop (always alive!)
    this.updateTraffic(dt);

    if (this.phase !== 'playing') return;

    // ── DAY TIMER & SUNLIGHT ARC ──
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    const dayPct = 1 - this.timeRemaining / DAY_DURATION_SECONDS;
    const sunAngle = THREE.MathUtils.lerp(0.25, Math.PI - 0.25, dayPct);
    this.sunLight.position.set(Math.cos(sunAngle) * 24, 12 + Math.sin(sunAngle) * 18, 16);
    if (dayPct > 0.72) {
      const dusk = (dayPct - 0.72) / 0.28;
      this.sunLight.color.setHex(0xffd09a).lerp(new THREE.Color(0xff9a5c), dusk * 0.55);
      this.sunLight.intensity = 1.85 - dusk * 0.55;
      this.shopLight1.intensity = 5.5 + dusk * 3.0;
      this.shopLight2.intensity = 5.2 + dusk * 2.8;
    } else {
      this.sunLight.color.setHex(0xfff0d4);
      this.sunLight.intensity = 1.85;
    }

    // Animated hatch shutter & cash drawer
    const targetShutterRot = this.hatchOpenTimer > 0 ? -Math.PI * 0.52 : 0;
    this.shell.hatchShutter.rotation.x = THREE.MathUtils.damp(this.shell.hatchShutter.rotation.x, targetShutterRot, 9, dt);
    if (this.hatchOpenTimer > 0) this.hatchOpenTimer = Math.max(0, this.hatchOpenTimer - dt);

    const targetDrawerZ = this.drawerPopTimer > 0 ? 0.34 : 0.06;
    this.cashRig.registerDrawer.position.z = THREE.MathUtils.damp(this.cashRig.registerDrawer.position.z, targetDrawerZ, 12, dt);
    if (this.drawerPopTimer > 0) this.drawerPopTimer = Math.max(0, this.drawerPopTimer - dt);

    // ── KITCHEN MACHINES ──
    if (this.mixerBusy) {
      this.mixerTimer -= dt;
      this.mixerRig.bowl.rotation.y += dt * 4.5;
      this.mixerRig.hook.rotation.y -= dt * 7.5;
      const pct = 1 - Math.max(0, this.mixerTimer) / this.mixerDuration;
      this.mixerRig.doughBall.scale.set(0.9 + pct * 0.28, 0.58 + pct * 0.16, 0.9 + pct * 0.28);
      this.mixerProg.sprite.visible = true;
      drawProgressBar(this.mixerProg.ctx, this.mixerProg.texture, pct, '#e6b24c');
      if (this.mixerTimer <= 0) {
        this.mixerBusy = false;
        this.mixerProg.sprite.visible = false;
        this.mixerRig.doughBall.visible = false;
        this.rawDoughBatches++;
        this.audio.playOvenDing();
        this.addPopup(this.mixerRig.group.position, 'Dough Ready!', 'gold');
      }
    }

    if (this.prooferBusy) {
      this.prooferTimer -= dt;
      const pct = 1 - Math.max(0, this.prooferTimer) / this.prooferDuration;
      this.prooferRig.trayDoughs.forEach((d) => d.scale.set(1.6 + pct * 0.55, 0.42 + pct * 0.25, 0.9 + pct * 0.25));
      this.prooferProg.sprite.visible = true;
      drawProgressBar(this.prooferProg.ctx, this.prooferProg.texture, pct, '#f0a642');
      if (this.prooferTimer <= 0) {
        this.prooferBusy = false;
        this.prooferProg.sprite.visible = false;
        this.prooferRig.trayDoughs.forEach((d) => (d.visible = false));
        this.proofedDoughBatches++;
        this.audio.playOvenDing();
        this.addPopup(this.prooferRig.group.position, 'Proofed!', 'gold');
      }
    }

    if (this.ovenBreadBusy) {
      this.ovenBreadTimer -= dt;
      const pct = 1 - Math.max(0, this.ovenBreadTimer) / this.ovenBreadDuration;
      this.ovenBreadRig.glowMat.emissiveIntensity = 1.2 + Math.sin(this.elapsedClock * 8) * 0.25;
      this.ovenBreadProg.sprite.visible = true;
      drawProgressBar(this.ovenBreadProg.ctx, this.ovenBreadProg.texture, pct, '#ff7d26');
      if (this.ovenBreadTimer <= 0) {
        this.ovenBreadBusy = false;
        this.ovenBreadRig.glowMat.emissiveIntensity = 0.28;
        this.ovenBreadRig.bakedItemLower.visible = false;
        this.ovenBreadRig.bakedItemUpper.visible = false;
        this.ovenBreadProg.sprite.visible = false;
        this.shelfBread = Math.min(3, this.shelfBread + 1);
        this.syncVisualStock();
        this.audio.playOvenDing();
        this.emitParticle(0, 1.5, -2.0, 'sparkle', 5);
        this.addPopup(this.ovenBreadRig.group.position, 'Bread on Shelf!', 'gold');
      }
    } else {
      this.ovenBreadRig.glowMat.emissiveIntensity = 0.28;
    }

    if (this.ovenCakeBusy) {
      this.ovenCakeTimer -= dt;
      const pct = 1 - Math.max(0, this.ovenCakeTimer) / this.ovenCakeDuration;
      this.ovenCakeRig.glowMat.emissiveIntensity = 1.2 + Math.sin(this.elapsedClock * 8) * 0.25;
      this.ovenCakeProg.sprite.visible = true;
      drawProgressBar(this.ovenCakeProg.ctx, this.ovenCakeProg.texture, pct, '#f59e3d');
      if (this.ovenCakeTimer <= 0) {
        this.ovenCakeBusy = false;
        this.ovenCakeRig.glowMat.emissiveIntensity = 0.28;
        this.ovenCakeRig.bakedItemLower.visible = false;
        this.ovenCakeProg.sprite.visible = false;
        const openTable = this.cakeTables.find((t) => this.isStationActive(t.id) && t.stage === 'empty' && !t.busy);
        if (openTable) {
          openTable.stage = 'baked';
          this.syncCakeTableVisual(openTable);
          this.addPopup(openTable.pos, 'Sponge Baked!', 'gold');
        }
        this.audio.playOvenDing();
      }
    } else {
      this.ovenCakeRig.glowMat.emissiveIntensity = 0.28;
    }

    // Cake prep tables progress
    for (const ct of this.cakeTables) {
      if (!ct.busy) continue;
      ct.timer -= dt;
      const pct = 1 - Math.max(0, ct.timer) / ct.duration;
      ct.progress.sprite.visible = true;
      drawProgressBar(ct.progress.ctx, ct.progress.texture, pct, ct.targetStage === 'frosted' ? '#f29cb0' : '#ffd24d');
      if (ct.timer <= 0) {
        ct.busy = false;
        ct.progress.sprite.visible = false;
        if (ct.targetStage === 'frosted') {
          ct.stage = 'frosted';
          this.syncCakeTableVisual(ct);
          this.audio.playFrost();
          this.addPopup(ct.pos, 'Frosted!', 'cream');
        } else {
          // Decorated -> immediately moves to Pass-Through shelf!
          ct.stage = 'decorated';
          this.syncCakeTableVisual(ct);
          this.emitParticle(ct.pos.x, ct.pos.y + 1.5, ct.pos.z, 'sparkle', 6);
          this.audio.playOvenDing();
          this.shelfCakes = Math.min(2, this.shelfCakes + 1);
          ct.stage = 'empty';
          this.syncCakeTableVisual(ct);
          this.syncVisualStock();
          this.addPopup(ct.pos, 'Cake to Shelf!', 'gold');
        }
        ct.targetStage = null;
      }
    }

    // Oven interior light pulse
    this.ovenLight.intensity = this.ovenBreadBusy || this.ovenCakeBusy ? 5.8 + Math.sin(this.elapsedClock * 9) * 0.9 : 2.6;

    // ── SPAWNERS ──
    const bannerBoost = 1 + this.upgrades.bannerLevel * 0.28;
    this.travelerSpawnTimer -= dt * bannerBoost;
    if (this.travelerSpawnTimer <= 0) {
      this.travelerSpawnTimer = Math.max(4.5, 9.8 - this.day * 0.45);
      this.spawnTraveler();
    }

    this.walkinSpawnTimer -= dt;
    if (this.walkinSpawnTimer <= 0) {
      this.walkinSpawnTimer = Math.max(4.2, 8.2 - this.day * 0.35);
      this.spawnWalkIn();
    }

    // ── CUSTOMERS ──
    this.updateCustomers(dt);

    // ── FLOATING POPUPS ──
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }

    // ── END OF DAY CHECK ──
    if (this.timeRemaining <= 0) {
      this.finishDay();
    }
  }

  private syncCakeTableVisual(ct: CakeTableState): void {
    const { group, sponge, frosting, decor } = ct.rig.cake;
    if (ct.stage === 'empty') {
      group.visible = false;
      return;
    }
    group.visible = true;
    sponge.visible = ct.stage === 'baked';
    frosting.visible = ct.stage === 'frosted' || ct.stage === 'decorated';
    decor.visible = ct.stage === 'decorated';
  }

  private updateCustomers(dt: number): void {
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      const dx = c.target.x - c.pos.x;
      const dz = c.target.z - c.pos.z;
      const dist = Math.hypot(dx, dz);

      if (c.state === 'walking_in' || c.state === 'to_cash' || c.state === 'leaving') {
        if (dist > 0.14) {
          const speed = c.state === 'leaving' ? 3.2 : 2.7;
          c.pos.x += (dx / dist) * speed * dt;
          c.pos.z += (dz / dist) * speed * dt;
          c.group.position.copy(c.pos);
          c.group.rotation.y = Math.atan2(dx, dz);
          c.walkPhase += dt * 9;
          c.rig.legL.rotation.x = Math.sin(c.walkPhase) * 0.45;
          c.rig.legR.rotation.x = -Math.sin(c.walkPhase) * 0.45;
          c.rig.armL.rotation.x = -Math.sin(c.walkPhase) * 0.35;
          c.rig.armR.rotation.x = Math.sin(c.walkPhase) * 0.35;
        } else {
          c.rig.legL.rotation.x = 0;
          c.rig.legR.rotation.x = 0;
          c.rig.armL.rotation.x = 0;
          c.rig.armR.rotation.x = 0;
          if (c.state === 'walking_in') {
            if (c.kind === 'dine_in' && c.tableIndex >= 0) {
              const dtObj = this.dineTables[c.tableIndex];
              c.state = 'eating';
              c.eatTimer = 6.2;
              c.group.rotation.y = Math.PI / 2;
              c.group.position.y = -0.22; // seated posture
              dtObj.status = 'eating';
              dtObj.rig.foodOnTable.visible = true;
              c.bubble.visible = false;
              c.patienceBar.sprite.visible = false;
              if (c.orderItem === 'cake' && this.displayCakes > 0) this.displayCakes--;
              else if (this.breadReady > 0) this.breadReady--;
              this.syncVisualStock();
            } else {
              c.state = 'waiting';
              c.bubble.visible = true;
              c.patienceBar.sprite.visible = true;
              c.group.rotation.y = c.kind === 'traveler' ? Math.PI : Math.PI;
            }
          } else if (c.state === 'to_cash') {
            c.group.rotation.y = Math.PI;
            c.bubble.visible = true;
            c.patienceBar.sprite.visible = true;
          } else if (c.state === 'leaving') {
            this.removeCustomer(c);
            continue;
          }
        }
      }

      if (c.state === 'eating') {
        c.eatTimer -= dt;
        c.group.position.y = -0.22 + Math.abs(Math.sin(this.elapsedClock * 3.5 + c.id)) * 0.04;
        if (c.eatTimer <= 0 && c.tableIndex >= 0) {
          const dtObj = this.dineTables[c.tableIndex];
          dtObj.status = 'dirty';
          dtObj.pendingPay = c.orderValue + (Math.random() < 0.4 ? 25 : 0);
          dtObj.rig.foodOnTable.visible = false;
          dtObj.rig.dirtyPlates.visible = true;
          dtObj.bubble.material.map = this.getBubbleTex('clear', `₹${dtObj.pendingPay}`);
          dtObj.bubble.material.needsUpdate = true;
          dtObj.bubble.visible = true;
          c.group.position.y = 0.05;
          c.state = 'leaving';
          c.target.set(2.5, 0.05, 6.2);
          c.tableIndex = -1;
        }
        continue;
      }

      if (c.state === 'waiting' || c.state === 'to_cash') {
        c.patience -= dt;
        const pct = Math.max(0, c.patience / c.maxPatience);
        const col = pct > 0.5 ? '#3aa85e' : pct > 0.25 ? '#e8a838' : '#d63e34';
        drawProgressBar(c.patienceBar.ctx, c.patienceBar.texture, pct, col);

        if (c.patience <= 0) {
          this.missedOrders++;
          this.reputation = Math.max(1.0, Math.round((this.reputation - 0.2) * 100) / 100);
          this.audio.playMiss();
          this.addPopup(c.pos, 'Order Missed!', 'red');
          c.bubble.visible = false;
          c.patienceBar.sprite.visible = false;
          c.state = 'leaving';
          c.target.set(c.kind === 'traveler' ? -22 : 2.5, 0.05, 6.2);
          if (c.state === 'leaving' && c.kind === 'cake_display') {
            // keep display cake intact since not paid
          }
          this.updateCashQueuePositions();
        }
      }
    }
  }

  private updateTraffic(dt: number): void {
    const colors = [0xb34338, 0x3b6c8d, 0xdec995, 0x457051, 0xd9843b, 0x6e4b7d];
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      v.group.position.x += v.dir * v.speed * dt;
      if (Math.abs(v.group.position.x) > 36) {
        this.scene.remove(v.group);
        this.vehicles.splice(i, 1);
      }
    }
    this.trafficSpawnTimer -= dt;
    const maxTraffic = 3 + this.upgrades.bannerLevel;
    if (this.trafficSpawnTimer <= 0 && this.vehicles.length < maxTraffic) {
      this.trafficSpawnTimer = 2.8 + Math.random() * 2.5;
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const kind: 'car' | 'scooter' = Math.random() < 0.42 ? 'scooter' : 'car';
      const mesh = buildVehicle(kind, colors[Math.floor(Math.random() * colors.length)], this.mats);
      const laneZ = dir === 1 ? 12.1 : 9.1;
      mesh.position.set(dir === 1 ? -34 : 34, 0.02, laneZ);
      mesh.rotation.y = dir === 1 ? 0 : Math.PI;
      this.scene.add(mesh);
      this.vehicles.push({
        group: mesh,
        kind,
        laneZ,
        dir,
        speed: kind === 'scooter' ? 6.5 + Math.random() * 1.5 : 8.0 + Math.random() * 2.0,
        baseSpeed: kind === 'scooter' ? 6.5 : 8.0,
        stoppingAtWindow: false,
        stopTimer: 0,
      });
    }
  }

  private finishDay(): void {
    this.phase = 'summary';
    this.audio.playDayEnd();
    const totalRevenue =
      this.revenue.traveler + this.revenue.parcel + this.revenue.dineIn + this.revenue.cakeDisplay;
    const netProfit = totalRevenue - this.ingredientSpend;
    const isNewHighScore = netProfit > this.highScore;
    if (isNewHighScore) this.highScore = netProfit;

    this.summary = {
      day: this.day,
      revenue: { ...this.revenue },
      totalRevenue,
      ingredientSpend: this.ingredientSpend,
      netProfit,
      missedOrders: this.missedOrders,
      servedOrders: this.servedOrders,
      isNewHighScore,
      highScore: this.highScore,
    };
    this.persist();
    this.pushHud(true);
  }

  private persist(): void {
    saveProgress({
      day: this.day,
      cash: Math.round(this.cash),
      reputation: this.reputation,
      highScore: this.highScore,
      upgrades: { ...this.upgrades },
      ingredients: { ...this.ingredients },
      muted: this.audio.isMuted(),
    });
  }

  // ── PUBLIC UI API ──
  public startGame(): void {
    this.audio.unlock();
    this.audio.playStartAction();
    this.phase = 'playing';
    this.setCameraPreset('full');
    this.timeRemaining = DAY_DURATION_SECONDS;
    this.revenue = { traveler: 0, parcel: 0, dineIn: 0, cakeDisplay: 0 };
    this.ingredientSpend = 0;
    this.servedOrders = 0;
    this.missedOrders = 0;
    this.summary = null;
    this.travelerSpawnTimer = 1.6;
    this.walkinSpawnTimer = 2.6;
    this.syncVisualStock();
    this.pushHud(true);
  }

  public nextDay(): void {
    this.audio.unlock();
    this.day++;
    // Clear remaining day actors & tables cleanly
    for (const c of [...this.customers]) {
      this.removeCustomer(c);
    }
    for (const dt of this.dineTables) {
      dt.status = 'empty';
      dt.pendingPay = 0;
      dt.customerId = null;
      dt.rig.foodOnTable.visible = false;
      dt.rig.dirtyPlates.visible = false;
      dt.bubble.visible = false;
    }
    this.breadReady = Math.max(4, this.breadReady);
    this.displayCakes = Math.max(2, this.displayCakes);
    this.packedParcels = Math.max(2, this.packedParcels);
    this.persist();
    this.startGame();
  }

  public togglePause(): void {
    if (this.phase === 'playing') this.phase = 'paused';
    else if (this.phase === 'paused') this.phase = 'playing';
    this.audio.playClick();
    this.pushHud(true);
  }

  public toggleMute(): void {
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    this.persist();
    this.pushHud(true);
  }

  public setCameraPreset(preset: CameraPreset): void {
    this.cameraPreset = preset;
    const cfg = CAMERA_PRESETS[preset];
    this.camTargetPos.set(...cfg.pos);
    this.camTargetLook.set(...cfg.target);
    this.camTransitionActive = true;
    this.pushHud(true);
  }

  public buyIngredient(key: IngredientKey): void {
    const def = INGREDIENT_CATALOG.find((i) => i.key === key);
    if (!def) return;
    if (this.cash < def.packCost) {
      this.audio.playWarning();
      return;
    }
    this.cash -= def.packCost;
    this.ingredientSpend += def.packCost;
    this.ingredients[key] += def.packQty;
    this.audio.playRestock();
    this.persist();
    this.pushHud(true);
  }

  public buyUpgrade(kind: 'oven' | 'extraCakeTable' | 'banner' | 'dineTable'): void {
    if (kind === 'oven' && this.upgrades.ovenLevel < 3) {
      const cost = UPGRADE_COSTS.oven[this.upgrades.ovenLevel];
      if (this.cash < cost) return;
      this.cash -= cost;
      this.upgrades.ovenLevel++;
    } else if (kind === 'extraCakeTable' && !this.upgrades.extraCakeTable) {
      if (this.cash < UPGRADE_COSTS.extraCakeTable) return;
      this.cash -= UPGRADE_COSTS.extraCakeTable;
      this.upgrades.extraCakeTable = true;
      const t2 = this.cakeTables[1];
      if (t2) {
        t2.rig.group.visible = true;
        t2.rig.placeholder.visible = false;
      }
    } else if (kind === 'banner' && this.upgrades.bannerLevel < 3) {
      const cost = UPGRADE_COSTS.banner[this.upgrades.bannerLevel];
      if (this.cash < cost) return;
      this.cash -= cost;
      this.upgrades.bannerLevel++;
      this.shell.roadsideHoarding.setLevel(this.upgrades.bannerLevel);
    } else if (kind === 'dineTable' && this.upgrades.extraDineTables < 2) {
      const cost = UPGRADE_COSTS.dineTable[this.upgrades.extraDineTables];
      if (this.cash < cost) return;
      this.cash -= cost;
      this.upgrades.extraDineTables++;
      const targetIdx = 1 + this.upgrades.extraDineTables;
      if (this.dineTables[targetIdx]) {
        this.dineTables[targetIdx].unlocked = true;
        this.dineTables[targetIdx].rig.group.visible = true;
      }
    } else {
      return;
    }
    this.audio.playUpgrade();
    this.persist();
    this.pushHud(true);
  }

  private pushHud(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastHudPush < 110) return;
    this.lastHudPush = now;

    let hoverHint: HoverHint | null = null;
    if (this.hoveredStation && this.phase === 'playing') {
      const info = this.getStationHint(this.hoveredStation.id);
      this.hoveredStation.bounds.getCenter(_v3b);
      _v3b.y = this.hoveredStation.bounds.max.y + 0.5;
      _v3b.project(this.camera);
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      hoverHint = {
        ...info,
        x: Math.min(w - 130, Math.max(130, ((_v3b.x + 1) / 2) * w)),
        y: Math.max(82, (-(_v3b.y - 1) / 2) * h),
      };
    }

    this.onHudUpdate({
      phase: this.phase,
      day: this.day,
      cash: Math.round(this.cash),
      reputation: this.reputation,
      timeRemaining: this.timeRemaining,
      dayDuration: DAY_DURATION_SECONDS,
      muted: this.audio.isMuted(),
      cameraPreset: this.cameraPreset,
      ingredients: { ...this.ingredients },
      upgrades: { ...this.upgrades },
      highScore: this.highScore,
      stock: {
        rawDough: this.rawDoughBatches,
        proofedDough: this.proofedDoughBatches,
        shelfBread: this.shelfBread,
        shelfCakes: this.shelfCakes,
        breadReady: this.breadReady,
        packedParcels: this.packedParcels,
        displayCakes: this.displayCakes,
      },
      queues: {
        travelers: this.customers.filter((c) => c.kind === 'traveler' && c.state === 'waiting').length,
        cash: this.customers.filter((c) => c.state === 'to_cash').length,
        parcel: this.customers.filter((c) => c.kind === 'parcel' && c.state === 'waiting').length,
        dineToClear: this.dineTables.filter((t) => t.status === 'dirty').length,
      },
      revenue: { ...this.revenue },
      servedOrders: this.servedOrders,
      missedOrders: this.missedOrders,
      summary: this.summary,
      popups: this.popups.map((p) => ({ id: p.id, text: p.text, x: p.x, y: p.y, tone: p.tone })),
      hoverHint,
    });
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private tick = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = (now - this.lastTimestamp) / 1000;
    this.lastTimestamp = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    this.updateSimulation(dt);
    this.renderer.render(this.scene, this.camera);
    this.pushHud(false);
    this.scheduleNextFrame();
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    const dom = this.renderer.domElement;
    window.removeEventListener('resize', this.handleResize);
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    this.bubbleTexCache.forEach((t) => t.dispose());
    this.bubbleTexCache.clear();
    this.steamTex.dispose();
    this.controls.dispose();
    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
