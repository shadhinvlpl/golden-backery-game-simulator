import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ActiveEventHud,
  BakerBadge,
  BAKERY_MENU,
  COLD_DRINK_RESTOCK,
  CompetitionHud,
  DEFAULT_MANAGER_APPEARANCE,
  DEFAULT_STAFF_UNIFORM,
  FESTIVAL_LABELS,
  FestivalOrderHud,
  FestivalOverride,
  FestivalThemeId,
  FloatingPopup,
  GamePhase,
  GraphicsQuality,
  HudSnapshot,
  INGREDIENT_CATALOG,
  IngredientKey,
  Ingredients,
  InteractPrompt,
  MALAYALAM_CUSTOMER_LINES,
  ManagerAppearance,
  PRICES,
  RECIPES,
  resolveFestivalTheme,
  RevenueSplit,
  SPEED_UPGRADE_COSTS,
  SpeedUpgradeKind,
  STAFF_UNIFORMS,
  StaffRoleId,
  StaffUniformId,
  StationId,
  UPGRADE_COSTS,
  Upgrades,
} from '../types/game';
import { BakeryAudio, CustomerVoiceSlot } from './audio';
import {
  ArticulatedPersonRig,
  buildBakeryShell,
  buildCashCounter,
  buildCakePrepTable,
  buildDeckOven,
  buildLowPolyPerson,
  buildManagerCharacter,
  buildParcelCounter,
  buildProoferCabinet,
  buildSpiralMixer,
  buildVehicle,
  createMaterials,
  ManagerRig,
  MaterialLibrary,
  VehicleRig,
} from './models';
import {
  buildBlastChiller,
  buildCoolingRack,
  buildDetailedDiningTable,
  buildDoughSheeter,
  buildExpandedDisplayCounter,
  buildHorizonHills,
  buildNeighborShop,
  buildNpcBaker,
  buildPrepIsland,
  buildRivalBakery,
  buildVisiCooler,
  buildWallSpiceShelf,
  clearExpansionCaches,
  StaffUniformMaterials,
} from './modelsExpansion';
import { BakeryDetailsController, buildBakeryDetails } from './bakeryDetails';
import { buildFestivalDecorController, FestivalDecorController } from './festivalDecor';
import { buildKeralaNeighborhood, KeralaNeighborhoodResult } from './keralaNeighborhood';
import { loadProgress, saveProgress } from './storage';
import {
  createOrderBubbleTexture,
  createProgressBarCanvas,
  createSkyGradientTexture,
  createSteamSpriteTexture,
  drawProgressBar,
  OrderBubbleKind,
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
  rig: ArticulatedPersonRig;
  state: 'walking_in' | 'waiting' | 'to_cash' | 'eating' | 'leaving';
  pos: THREE.Vector3;
  target: THREE.Vector3;
  patience: number;
  maxPatience: number;
  orderValue: number;
  orderItem: 'bread' | 'cake' | 'drink';
  eatTimer: number;
  tableIndex: number;
  seatSide: -1 | 1;
  isPartner: boolean;
  walkPhase: number;
  bubble: THREE.Sprite;
  patienceBar: StationProgressWidget;
  clickProxy: THREE.Mesh;
  servedHappy: boolean;
  speechLine: string;
  impatientSpoken: boolean;
  greetedNear: boolean;
  diningAsked?: boolean;
  happyBubbleTimer: number;
}

// StaffRoleId is imported from ../types/game

interface NpcBakerActor {
  roleId: StaffRoleId;
  name: string;
  role: string;
  rig: ReturnType<typeof buildNpcBaker>;
  proxy: THREE.Mesh;
  waypoints: Array<{ x: number; z: number; pause: number; face: number; carryTray: boolean }>;
  wpIndex: number;
  pauseTimer: number;
  walkPhase: number;
  speed: number;
  cleaningTableIdx: number;
  cleaningTimer: number;
  workAnimTimer: number;
  lastVoiceAt: number;
}

interface TrafficVehicle {
  rig: VehicleRig;
  kind: 'car' | 'suv' | 'van' | 'scooter';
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
  rig: ReturnType<typeof buildDetailedDiningTable>;
  bubble: THREE.Sprite;
  pos: THREE.Vector3;
}

const MANAGER_RADIUS = 0.44;
const CAM_IDEAL_DIST = 3.55;
const CAM_SHOULDER = 0.26;
const CAM_MIN_PITCH = -0.18;
const CAM_MAX_PITCH = 0.62;
const AMBIENT_CYCLE_SECONDS = 200;
const SOUNDBOX_MAX_RADIUS = 12.5;
const CUSTOMER_BUBBLE_RADIUS = 4.0;
const CUSTOMER_VOICE_RADIUS = 3.6;
const STAFF_VOICE_RADIUS = 3.0;

interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  active?: () => boolean;
}

const _v3 = new THREE.Vector3();
const _v3b = new THREE.Vector3();
const _boxCenter = new THREE.Vector3();
const _boxSize = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  let diff = target - current;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  return current + diff * (1 - Math.exp(-lambda * dt));
}

function pickMenuLabel(category: 'savory' | 'cake' | 'drink'): string {
  const list = BAKERY_MENU.filter((m) => m.category === category);
  return list[Math.floor(Math.random() * list.length)].label;
}

const _walkPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.04);
const _hitPoint = new THREE.Vector3();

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
  private mats: MaterialLibrary;
  private audio: BakeryAudio;
  private maxAnisotropy: number;

  // Lighting for smooth day-cycle arc
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private ovenLight!: THREE.PointLight;
  private shopLight1!: THREE.PointLight;
  private shopLight2!: THREE.PointLight;
  private kitchenLight1!: THREE.PointLight;
  private visiLight!: THREE.PointLight;

  // Scene refs
  private shell!: ReturnType<typeof buildBakeryShell>;
  private neighborhood: KeralaNeighborhoodResult | null = null;
  private mixerRig!: ReturnType<typeof buildSpiralMixer>;
  private sheeterRig!: ReturnType<typeof buildDoughSheeter>;
  private prooferRig!: ReturnType<typeof buildProoferCabinet>;
  private ovenBreadRig!: ReturnType<typeof buildDeckOven>;
  private ovenCakeRig!: ReturnType<typeof buildDeckOven>;
  private displayRig!: ReturnType<typeof buildExpandedDisplayCounter>;
  private visiRig!: ReturnType<typeof buildVisiCooler>;
  private parcelRig!: ReturnType<typeof buildParcelCounter>;
  private cashRig!: ReturnType<typeof buildCashCounter>;
  private cakeTables: CakeTableState[] = [];
  private dineTables: DineTableState[] = [];
  private bakers: NpcBakerActor[] = [];
  private stage2Fixtures: THREE.Object3D[] = [];
  private blastChillerObj: THREE.Object3D | null = null;

  // Progress widgets
  private mixerProg!: StationProgressWidget;
  private sheeterProg!: StationProgressWidget;
  private prooferProg!: StationProgressWidget;
  private ovenBreadProg!: StationProgressWidget;
  private ovenCakeProg!: StationProgressWidget;

  // Target highlight wireframe & tap-to-walk floor marker
  private hoverOutline!: THREE.LineSegments;
  private walkTargetRing!: THREE.Mesh;
  private clickables: ClickableEntry[] = [];
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2(-99, -99);
  private pointerDownPos = { x: 0, y: 0 };
  private pointerDownTime = 0;

  // Dynamic textures cache for order bubbles
  private bubbleTexCache = new Map<string, THREE.CanvasTexture>();
  private steamTex!: THREE.CanvasTexture;
  private particles: Particle[] = [];
  private customers: CustomerActor[] = [];
  private vehicles: TrafficVehicle[] = [];
  private nextCustomerId = 1;
  private nextPopupId = 1;
  private popups: Array<FloatingPopup & { life: number }> = [];

  // Simulation state (unlimited continuous shift — no day timer/levels)
  private phase: GamePhase = 'title';
  private soundVolume = 0.75;
  private graphicsQuality: GraphicsQuality = 'medium';
  private cash = 350;
  private reputation = 4.2;
  private autoInteract = false;
  private autoInteractCooldown = 0;
  private staffAutoWork = true;
  private staffTaskTimer = 0.8;
  private upgrades: Upgrades = {
    moveSpeedLevel: 0,
    bakeSpeedLevel: 0,
    serveSpeedLevel: 0,
    extraCakeTable: false,
    bannerLevel: 0,
    extraDineTables: 0,
  };
  private ingredients: Ingredients = { flour: 8, sugar: 6, butter: 5, eggs: 4, cream: 4 };
  private coldDrinks = 8;
  private revenue: RevenueSplit = { traveler: 0, parcel: 0, dineIn: 0, cakeDisplay: 0, coldDrinks: 0 };
  private servedOrders = 0;

  // Production state
  private mixerBusy = false;
  private mixerTimer = 0;
  private mixerDuration = 3.4;
  private rawDoughBatches = 0;

  private sheeterBusy = false;
  private sheeterTimer = 0;
  private sheeterDuration = 1.9;

  private prooferBusy = false;
  private prooferTimer = 0;
  private prooferDuration = 2.8;
  private proofedDoughBatches = 0;

  private ovenBreadBusy = false;
  private ovenBreadTimer = 0;
  private ovenBreadDuration = 4.2;
  private breadBeepPlayed = false;

  private ovenCakeBusy = false;
  private ovenCakeTimer = 0;
  private ovenCakeDuration = 4.2;
  private cakeBeepPlayed = false;

  private shelfBread = 0;
  private shelfCakes = 0;
  private breadReady = 3;
  private packedParcels = 0;
  private displayCakes = 0;

  private hatchOpenTimer = 0;
  private drawerPopTimer = 0;

  // Spawners
  private travelerSpawnTimer = 2.0;
  private walkinSpawnTimer = 3.0;
  private trafficSpawnTimer = 0.8;
  private steamEmitTimer = 0;
  private elapsedClock = 0;

  // Third-person Manager character & soft follow camera state
  private managerRig!: ManagerRig;
  private managerAppearance: ManagerAppearance = { ...DEFAULT_MANAGER_APPEARANCE };
  private managerPos = new THREE.Vector3(1.6, 0.04, 4.9);
  private managerYaw = Math.PI; // facing -Z into the shop
  private managerVel = new THREE.Vector3();
  private managerWalkPhase = 0;
  private lastStrideIndex = 0;
  private walkTarget: THREE.Vector3 | null = null;
  private pendingInteractId: StationId | null = null;

  private camYaw = 0; // looking along -Z into the bakery
  private camYawTarget = 0;
  private camPitch = 0.2;
  private camPitchTarget = 0.2;
  private camDistCurrent = CAM_IDEAL_DIST;
  private camPosSmoothed = new THREE.Vector3(1.86, 2.24, 8.45);
  private camLookSmoothed = new THREE.Vector3(1.6, 1.48, 3.8);

  private joyX = 0;
  private joyY = 0;
  private lookPointerId: number | null = null;
  private lastLookPointer = { x: 0, y: 0 };
  private keysPressed = new Set<string>();
  private colliders: ColliderBox[] = [];
  private targetStationId: StationId | null = null;
  private nearBaker: NpcBakerActor | null = null;
  private cashAutoCollectCooldown = 0;
  private ambientClock = 18; // starts in warm bright morning light
  private pmremRT: THREE.WebGLRenderTarget | null = null;
  private _skyColor = new THREE.Color(0xc8d9e2);
  private _fogColor = new THREE.Color(0xeadac2);

  // Rival Bakery ("Royal Oven") competition & pressure events state
  private rivalSignMat: THREE.MeshStandardMaterial | null = null;
  private playerSalesLog: Array<{ t: number; amount: number }> = [];
  private rivalSalesLog: Array<{ t: number; amount: number }> = [];
  private rivalTickTimer = 3.2;
  private nextEventTimer = 16.0;
  private activeEvent: ActiveEventHud | null = null;
  private rivalPromoIdx = 0;

  // Special Cake Orders state (synced strictly to the real active festival theme)
  private festivalOrder: FestivalOrderHud | null = null;
  private festivalOrderSeq = 1;
  private nextFestivalTimer = 24.0;

  // Shared staff uniform materials (mutated in-place for zero geometry rebuilds)
  private staffUniform: StaffUniformId = DEFAULT_STAFF_UNIFORM;
  private unlockedStaffUniforms: StaffUniformId[] = [DEFAULT_STAFF_UNIFORM];
  private staffUniformMats: StaffUniformMaterials;

  // Real-time seasonal festival decoration system
  private festivalOverride: FestivalOverride = 'auto';
  private activeFestivalTheme: FestivalThemeId = 'regular';
  private festivalDecor: FestivalDecorController | null = null;
  private bakeryDetails: BakeryDetailsController | null = null;

  // Exterior-only Soundbox (strictly controlled by physical 3D wall switch, default OFF) & proximity Malayalam voice state
  private soundboxEnabled = false;
  private voiceAnnouncements = true;
  private adAnnounceTimer = 3.5;

  private skyDome!: THREE.Mesh;

  // Dynamic DPR scaling & tab-hidden pause state
  private dynamicDpr = 1.0;
  private perfAccumTime = 0;
  private perfAccumFrames = 0;
  private isTabHidden = false;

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
    this.soundVolume = saved.soundVolume;
    this.cash = saved.cash;
    this.reputation = saved.reputation;
    this.servedOrders = saved.servedOrders;
    this.upgrades = { ...saved.upgrades };
    this.ingredients = { ...saved.ingredients };
    this.coldDrinks = saved.coldDrinks;
    this.breadReady = 4;
    this.displayCakes = 2;
    this.packedParcels = 1;
    this.graphicsQuality = saved.graphicsQuality;
    this.autoInteract = saved.autoInteract;
    this.staffAutoWork = saved.staffAutoWork;
    this.managerAppearance = { ...saved.managerAppearance };
    this.staffUniform = saved.staffUniform;
    this.unlockedStaffUniforms = [...saved.unlockedStaffUniforms];
    this.staffUniformMats = {
      coat: new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.72 }),
      apron: new THREE.MeshStandardMaterial({ color: 0xe5e0d5, roughness: 0.76 }),
      scarf: new THREE.MeshStandardMaterial({ color: 0xc97f26, roughness: 0.68 }),
      pants: new THREE.MeshStandardMaterial({ color: 0x2f333a, roughness: 0.82 }),
      cap: new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.72 }),
    };
    this.applyStaffUniformColors(this.staffUniform);
    this.festivalOverride = saved.festivalOverride;
    this.activeFestivalTheme = resolveFestivalTheme(this.festivalOverride);
    this.voiceAnnouncements = saved.voiceAnnouncements;
    this.audio.setMuted(saved.muted);
    this.audio.setVolume(this.soundVolume);
    this.audio.setVoiceEnabled(this.voiceAnnouncements);
    this.audio.probeLocalClips();

    this.isSoftwareGl = detectSoftwareWebGL();
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && this.graphicsQuality !== 'low',
      powerPreference: 'high-performance',
      logarithmicDepthBuffer: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    // Freeze static shadow maps so shadows aren't re-rendered every frame
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.domElement.style.touchAction = 'none';
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.maxAnisotropy = Math.min(2, this.renderer.capabilities.getMaxAnisotropy());
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xc8d9e2);
    this.scene.fog = new THREE.FogExp2(0xeadac2, 0.0072);

    // Lightweight environment map for crisp stainless steel & brass reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new RoomEnvironment();
    this.pmremRT = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = this.pmremRT.texture;
    envScene.dispose();
    pmrem.dispose();

    const w = container.clientWidth || window.innerWidth;
    const h = Math.max(1, container.clientHeight || window.innerHeight);
    const fov = w < h ? 60 : 50; // comfortable mobile portrait & landscape FOV
    this.camera = new THREE.PerspectiveCamera(fov, w / h, 0.3, 210);
    this.camera.position.copy(this.camPosSmoothed);
    this.camera.lookAt(this.camLookSmoothed);

    this.mats = createMaterials(this.maxAnisotropy, this.isSoftwareGl);
    this.steamTex = createSteamSpriteTexture();

    this.buildSkyAndLights();
    this.applyGraphicsQuality(this.graphicsQuality, false);
    this.buildWorld();
    this.applyBakeryStageVisuals();
    this.buildColliders();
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
    const skyGeo = new THREE.SphereGeometry(195, 18, 12);
    const skyMat = new THREE.MeshBasicMaterial({
      map: createSkyGradientTexture(),
      side: THREE.BackSide,
      fog: false,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);

    this.hemiLight = new THREE.HemisphereLight(0xcbe0f5, 0x8d6e4c, 0.9);
    this.scene.add(this.hemiLight);

    // Single directional shadow-casting light (1024x1024 PCFShadowMap for steady 60 FPS)
    this.sunLight = new THREE.DirectionalLight(0xfff0d4, 1.85);
    this.sunLight.position.set(22, 34, 24);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.left = -32;
    this.sunLight.shadow.camera.right = 32;
    this.sunLight.shadow.camera.top = 28;
    this.sunLight.shadow.camera.bottom = -28;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 92;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.045;
    this.scene.add(this.sunLight);

    const rim = new THREE.DirectionalLight(0xbdd6f5, 0.48);
    rim.position.set(-28, 16, -24);
    this.scene.add(rim);

    // Oven glow light in closed kitchen
    this.ovenLight = new THREE.PointLight(0xff7a1e, 3.6, 12, 1.45);
    this.ovenLight.position.set(-1.7, 2.2, -11.4);
    this.scene.add(this.ovenLight);

    // Clean bright commercial kitchen lighting
    this.kitchenLight1 = new THREE.PointLight(0xfff8eb, 4.6, 22, 1.3);
    this.kitchenLight1.position.set(2.0, 4.2, -7.8);
    this.scene.add(this.kitchenLight1);

    // Warm dining hall & shop lighting
    this.shopLight1 = new THREE.PointLight(0xffd796, 6.2, 22, 1.35);
    this.shopLight1.position.set(-4.5, 3.6, 2.6);
    this.scene.add(this.shopLight1);

    this.shopLight2 = new THREE.PointLight(0xffd28a, 6.4, 24, 1.35);
    this.shopLight2.position.set(12.2, 3.8, 3.0);
    this.scene.add(this.shopLight2);

    // Cool-white illuminated Visi-Cooler cold drinks glow
    this.visiLight = new THREE.PointLight(0x9ee6ff, 3.0, 6.5, 1.4);
    this.visiLight.position.set(0.2, 1.6, 2.6);
    this.scene.add(this.visiLight);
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

  private getBubbleTex(kind: OrderBubbleKind, label: string, speechText?: string): THREE.CanvasTexture {
    const key = `${kind}|${label}|${speechText ?? ''}`;
    let tex = this.bubbleTexCache.get(key);
    if (!tex) {
      tex = createOrderBubbleTexture(kind, label, this.maxAnisotropy, speechText);
      this.bubbleTexCache.set(key, tex);
    }
    return tex;
  }

  private pickCustomerSpeech(kind: 'bread' | 'cake' | 'parcel' | 'drink'): string {
    if (kind === 'cake') {
      const list = MALAYALAM_CUSTOMER_LINES.cake;
      return list[Math.floor(Math.random() * list.length)];
    }
    if (kind === 'parcel') return MALAYALAM_CUSTOMER_LINES.parcel[0];
    return MALAYALAM_CUSTOMER_LINES.snacks[0];
  }

  private isSameAcousticZone(az: number, bz: number): boolean {
    if ((az < -2.5) !== (bz < -2.5)) return false;
    if ((az >= 8.75) !== (bz >= 8.75)) return false;
    return true;
  }

  private isManagerOutsideBakery(): boolean {
    const { x, z } = this.managerPos;
    return z > 9.15 || z < -15.15 || x < -19.15 || x > 19.15;
  }

  private getSoundboxProximity(): number {
    if (!this.isManagerOutsideBakery()) return 0;
    const sp = this.bakeryDetails?.speakerPos;
    if (!sp) return 0;
    const dist = Math.hypot(this.managerPos.x - sp.x, this.managerPos.z - sp.z);
    if (dist >= SOUNDBOX_MAX_RADIUS) return 0;
    const distFade = Math.pow(1 - dist / SOUNDBOX_MAX_RADIUS, 1.2);
    return Math.max(0.28, Math.min(1, distFade));
  }

  private showHappyBubble(c: CustomerActor, playAudio = true): void {
    const line = MALAYALAM_CUSTOMER_LINES.happy[0];
    const mat = c.bubble.material as THREE.SpriteMaterial;
    mat.map = this.getBubbleTex('happy', '', line);
    mat.needsUpdate = true;
    c.bubble.scale.set(2.05, 0.74, 1);
    c.happyBubbleTimer = 2.0;
    const dist = Math.hypot(this.managerPos.x - c.pos.x, this.managerPos.z - c.pos.z);
    const inZone = this.isSameAcousticZone(this.managerPos.z, c.pos.z);
    c.bubble.visible = inZone && dist <= CUSTOMER_BUBBLE_RADIUS;
    if (playAudio && inZone && dist <= CUSTOMER_VOICE_RADIUS) {
      const distFactor = Math.max(0, 1 - dist / CUSTOMER_VOICE_RADIUS);
      this.audio.playCustomerVoice('paid', distFactor);
    }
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

    // Real-time seasonal festival decorations
    this.festivalDecor = buildFestivalDecorController(this.maxAnisotropy, {
      mainSignMat: this.shell.mainSignMat,
      entrySignMat: this.shell.entrySignMat,
      setHoardingFestivalTexture: this.shell.roadsideHoarding.setFestivalTexture,
    });
    this.scene.add(this.festivalDecor.root);

    // ── SURROUNDING WORLD: HORIZON HILLS & NEIGHBORING SHOPS ──
    const hills = buildHorizonHills();
    this.scene.add(hills);

    // Phase 1 Open Neighborhood: Kerala road upgrades, coconut palms, house across the road & rocky outcrops
    this.neighborhood = buildKeralaNeighborhood(this.mats, this.maxAnisotropy);
    this.scene.add(this.neighborhood.group);

    // Nearby Rival Bakery ("Royal Oven") visible along the roadside
    const rival = buildRivalBakery(this.mats, this.maxAnisotropy);
    rival.group.position.set(-31.5, 0, 1.5);
    this.rivalSignMat = rival.signMat;
    this.scene.add(rival.group);

    const shopSpecs: Array<[number, number, number, number, number, number, number, number]> = [
      [-46.5, -3.5, 11.5, 8.2, 11.0, 0xead8c0, 0x9f3f2d, 0],
      [-60.5, -4.2, 12.2, 6.8, 10.6, 0xdfe3dc, 0x457051, 0],
      [-24.0, 31.5, 12.4, 6.0, 10.2, 0xdccbb4, 0xc97f26, Math.PI],
      [22.0, 31.5, 12.8, 6.4, 10.4, 0xe4ddd0, 0x3b6c8d, Math.PI],
    ];
    for (const [sx, sz, w, h, d, wc, ac, rotY] of shopSpecs) {
      const shop = buildNeighborShop(this.mats, w, h, d, wc, ac);
      shop.position.set(sx, 0, sz);
      shop.rotation.y = rotY;
      this.scene.add(shop);
    }

    // ── ENLARGED CLOSED KITCHEN (Z: -15.0 .. -2.5) ──
    this.mixerRig = buildSpiralMixer(this.mats);
    this.mixerRig.group.position.set(-14.8, 0.04, -10.8);
    this.scene.add(this.mixerRig.group);
    this.mixerProg = this.createProgressWidget(this.mixerRig.group, 2.35, 1.9);
    this.registerClickable('mixer', this.mixerRig.group, 1.9, 2.15, 1.9, 0, 1.05, 0);

    this.sheeterRig = buildDoughSheeter(this.mats);
    this.sheeterRig.group.position.set(-11.2, 0.04, -11.2);
    this.scene.add(this.sheeterRig.group);
    this.sheeterProg = this.createProgressWidget(this.sheeterRig.group, 2.15, 2.0);
    this.registerClickable('sheeter', this.sheeterRig.group, 3.2, 1.85, 1.4, 0, 0.92, 0);

    this.prooferRig = buildProoferCabinet(this.mats);
    this.prooferRig.group.position.set(-7.8, 0.04, -12.6);
    this.scene.add(this.prooferRig.group);
    this.prooferProg = this.createProgressWidget(this.prooferRig.group, 2.75, 1.95);
    this.registerClickable('proofer', this.prooferRig.group, 1.85, 2.4, 1.55, 0, 1.2, 0);

    this.ovenBreadRig = buildDeckOven(this.mats, 0x9f3f2d);
    this.ovenBreadRig.group.position.set(-3.8, 0.04, -12.6);
    this.scene.add(this.ovenBreadRig.group);
    this.ovenBreadProg = this.createProgressWidget(this.ovenBreadRig.group, 2.95, 2.15);
    this.registerClickable('oven_bread', this.ovenBreadRig.group, 2.35, 2.65, 1.75, 0, 1.32, 0);

    this.ovenCakeRig = buildDeckOven(this.mats, 0xc98a2c);
    this.ovenCakeRig.group.position.set(0.4, 0.04, -12.6);
    this.scene.add(this.ovenCakeRig.group);
    this.ovenCakeProg = this.createProgressWidget(this.ovenCakeRig.group, 2.95, 2.15);
    this.registerClickable('oven_cake', this.ovenCakeRig.group, 2.35, 2.65, 1.75, 0, 1.32, 0);

    // Commercial Kitchen Fixtures: Cooling Racks, Prep Islands, Wall Spice Shelves, Blast Chiller
    const rack1 = buildCoolingRack(this.mats);
    rack1.position.set(-13.5, 0.04, -5.5);
    const rack2 = buildCoolingRack(this.mats);
    rack2.position.set(-9.5, 0.04, -5.5);
    this.scene.add(rack1, rack2);
    this.stage2Fixtures.push(rack1, rack2);

    const island1 = buildPrepIsland(this.mats);
    island1.position.set(-4.2, 0.04, -6.8);
    const island2 = buildPrepIsland(this.mats);
    island2.position.set(3.2, 0.04, -6.8);
    this.scene.add(island1, island2);
    this.stage2Fixtures.push(island1, island2);

    for (const sx of [-12.5, -5.0, 9.5]) {
      const shelf = buildWallSpiceShelf(this.mats);
      shelf.position.set(sx, 2.2, -14.52);
      this.scene.add(shelf);
      this.stage2Fixtures.push(shelf);
    }

    const blastChiller = buildBlastChiller(this.mats);
    blastChiller.position.set(15.8, 0.04, -12.2);
    this.scene.add(blastChiller);
    this.blastChillerObj = blastChiller;

    // Cake Prep Workbenches (1 starter + 1 upgradeable)
    const ct1 = buildCakePrepTable(this.mats, 0);
    ct1.group.position.set(7.5, 0.04, -8.6);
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
    ct2.group.position.set(11.8, 0.04, -8.6);
    ct2.placeholder.position.set(11.8, 0.04, -8.6);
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

    // Pass-Through Hatch proxy (centered on Z = -2.5 dividing wall)
    const hatchAnchor = new THREE.Group();
    hatchAnchor.position.set(0, 0.04, -2.5);
    this.scene.add(hatchAnchor);
    this.registerClickable('pass_hatch', hatchAnchor, 4.0, 2.4, 2.0, 0, 1.5, 0);

    // Full NPC Staff Crew (3 Kitchen Bakers + 4 Front-of-House Staff)
    this.buildNpcBakers();

    // ── FRONT SHOP & DINING HALL (Z: -2.5 .. +9.0) ──
    this.parcelRig = buildParcelCounter(this.mats);
    this.parcelRig.group.position.set(-12.2, 0.04, 1.8);
    this.scene.add(this.parcelRig.group);
    this.registerClickable('parcel_counter', this.parcelRig.group, 4.3, 2.1, 1.7, 0, 1.0, 0);

    this.displayRig = buildExpandedDisplayCounter(this.mats, this.maxAnisotropy);
    this.displayRig.group.position.set(-4.2, 0.04, 1.8);
    this.scene.add(this.displayRig.group);
    this.registerClickable('display_counter', this.displayRig.group, 5.9, 2.25, 1.75, 0, 1.1, 0);

    this.visiRig = buildVisiCooler(this.mats, this.maxAnisotropy);
    this.visiRig.group.position.set(0.2, 0.04, 1.6);
    this.scene.add(this.visiRig.group);
    this.registerClickable('visi_cooler', this.visiRig.group, 1.85, 2.75, 1.25, 0, 1.38, 0);

    this.cashRig = buildCashCounter(this.mats);
    this.cashRig.group.position.set(3.5, 0.04, 1.8);
    this.scene.add(this.cashRig.group);
    this.registerClickable('cash_counter', this.cashRig.group, 2.7, 2.2, 2.9, 0, 1.0, 0.55);

    // Authentic bakery micro-details: real-time wall clock, menu board, counter props, ceiling fans, AC, pallet/trays, welcome mat, A-frame, scooter & streetlamp moths
    this.bakeryDetails = buildBakeryDetails(this.mats, this.maxAnisotropy, this.cashRig.group.position);
    this.scene.add(this.bakeryDetails.root);
    this.bakeryDetails.setSoundboxSwitchState(this.soundboxEnabled);
    this.registerClickable('soundbox_switch', this.bakeryDetails.soundboxSwitchGroup, 1.3, 1.7, 1.2, 0, 0, 0.35);

    // Roadside Traveler Ordering Window proxy (Z = +9.0 facade)
    const windowAnchor = new THREE.Group();
    windowAnchor.position.set(-12.0, 0.04, 9.2);
    this.scene.add(windowAnchor);
    this.registerClickable('traveler_window', windowAnchor, 6.2, 3.0, 2.8, 0, 1.4, 0.6);

    // 6 Detailed Dining Hall Tables (4 starter + 2 upgradeable)
    const dineCoords: Array<[StationId, number, number, boolean]> = [
      ['dine_1', 9.2, 0.8, true],
      ['dine_2', 12.8, 0.8, true],
      ['dine_3', 16.2, 0.8, true],
      ['dine_4', 9.2, 5.2, true],
      ['dine_5', 12.8, 5.2, this.upgrades.extraDineTables >= 1],
      ['dine_6', 16.2, 5.2, this.upgrades.extraDineTables >= 2],
    ];
    for (const [id, tx, tz, unlocked] of dineCoords) {
      const rig = buildDetailedDiningTable(this.mats);
      rig.group.position.set(tx, 0.04, tz);
      rig.group.visible = unlocked;
      this.scene.add(rig.group);
      const bubble = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.getBubbleTex('clear', 'Clear'), transparent: true, depthTest: false }),
      );
      bubble.scale.set(1.6, 0.8, 1);
      bubble.position.set(0, 2.45, 0);
      bubble.visible = false;
      bubble.renderOrder = 22;
      rig.group.add(bubble);
      this.registerClickable(id, rig.group, 2.6, 1.9, 1.85, 0, 0.95, 0);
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

    // Playable Third-Person Bakery Manager character (live customizable wardrobe)
    this.managerRig = buildManagerCharacter(this.mats, this.managerAppearance);
    this.managerRig.group.position.copy(this.managerPos);
    this.managerRig.group.rotation.y = this.managerYaw;
    this.scene.add(this.managerRig.group);

    // Subtle golden ring on floor showing tap-to-walk destination
    const ringGeo = new THREE.RingGeometry(0.28, 0.42, 24);
    ringGeo.rotateX(-Math.PI / 2);
    this.walkTargetRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0xffd670, transparent: true, opacity: 0.78, side: THREE.DoubleSide }),
    );
    this.walkTargetRing.position.y = 0.062;
    this.walkTargetRing.visible = false;
    this.scene.add(this.walkTargetRing);

    // Subtle golden target outline box
    const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    this.hoverOutline = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0xffcf54, transparent: true, opacity: 0.92 }),
    );
    this.hoverOutline.visible = false;
    this.scene.add(this.hoverOutline);
  }

  private buildColliders(): void {
    // Solid AABBs matching walls, counters, tables & kitchen equipment
    // Leaves front entrance gap (X: 0.1..3.1, Z: 9.0) and swinging staff kitchen door (X: 5.4..7.0, Z: -2.5)
    this.colliders = [
      // Outer walls (X: -19..+19, Z: -15..+9)
      { minX: -20.0, maxX: -18.7, minZ: -15.5, maxZ: 9.5 },
      { minX: 18.7, maxX: 20.0, minZ: -15.5, maxZ: 9.5 },
      { minX: -19.5, maxX: 19.5, minZ: -15.6, maxZ: -14.7 },
      // Front facade wall with open entrance gap (X: 0.1..3.1)
      { minX: -19.5, maxX: 0.1, minZ: 8.7, maxZ: 9.4 },
      { minX: 3.1, maxX: 19.5, minZ: 8.7, maxZ: 9.4 },
      // Front compound wall segments flanking open walkway (X: -0.6..3.8) and leaving drive-thru open (X: -22.5..-9.2)
      { minX: -9.2, maxX: -0.6, minZ: 11.35, maxZ: 11.75 },
      { minX: 3.8, maxX: 22.5, minZ: 11.35, maxZ: 11.75 },
      // Solid interior dividing wall separating kitchen & customers with staff door gap (X: 5.4..7.0)
      { minX: -19.5, maxX: 5.42, minZ: -2.9, maxZ: -2.1 },
      { minX: 6.98, maxX: 19.5, minZ: -2.9, maxZ: -2.1 },
      // Front-of-house counters & fixtures (wide aisles behind every counter)
      { minX: -14.3, maxX: -10.1, minZ: 1.05, maxZ: 2.55 }, // parcel_counter
      { minX: -7.1, maxX: -1.3, minZ: 1.0, maxZ: 2.6 }, // display_counter
      { minX: -0.7, maxX: 1.1, minZ: 1.05, maxZ: 2.2 }, // visi_cooler
      { minX: 2.3, maxX: 4.7, minZ: 1.15, maxZ: 2.5 }, // cash_counter
      // Dining Hall tables (4 starter + 2 upgradeable)
      { minX: 8.2, maxX: 10.2, minZ: 0.15, maxZ: 1.45 }, // dine_1
      { minX: 11.8, maxX: 13.8, minZ: 0.15, maxZ: 1.45 }, // dine_2
      { minX: 15.2, maxX: 17.2, minZ: 0.15, maxZ: 1.45 }, // dine_3
      { minX: 8.2, maxX: 10.2, minZ: 4.55, maxZ: 5.85 }, // dine_4
      { minX: 11.8, maxX: 13.8, minZ: 4.55, maxZ: 5.85, active: () => this.upgrades.extraDineTables >= 1 },
      { minX: 15.2, maxX: 17.2, minZ: 4.55, maxZ: 5.85, active: () => this.upgrades.extraDineTables >= 2 },
      // Kitchen machines, islands, racks & cake workbenches
      { minX: -15.7, maxX: -13.9, minZ: -11.7, maxZ: -9.9 }, // mixer
      { minX: -12.9, maxX: -9.5, minZ: -11.8, maxZ: -10.6 }, // sheeter
      { minX: -8.7, maxX: -6.9, minZ: -13.3, maxZ: -11.9 }, // proofer
      { minX: -5.0, maxX: -2.6, minZ: -13.5, maxZ: -11.7 }, // oven_bread
      { minX: -0.8, maxX: 1.6, minZ: -13.5, maxZ: -11.7 }, // oven_cake
      { minX: 14.7, maxX: 16.9, minZ: -12.9, maxZ: -11.5 }, // blast chiller
      { minX: -14.4, maxX: -12.6, minZ: -6.1, maxZ: -4.9 }, // cooling rack 1
      { minX: -10.4, maxX: -8.6, minZ: -6.1, maxZ: -4.9 }, // cooling rack 2
      { minX: -6.0, maxX: -2.4, minZ: -7.6, maxZ: -6.0 }, // prep island 1
      { minX: 1.4, maxX: 5.0, minZ: -7.6, maxZ: -6.0 }, // prep island 2
      { minX: 6.2, maxX: 8.8, minZ: -9.4, maxZ: -7.8 }, // cake_table_1
      { minX: 10.5, maxX: 13.1, minZ: -9.4, maxZ: -7.8, active: () => this.upgrades.extraCakeTable }, // cake_table_2
    ];
    if (this.neighborhood) {
      for (const nc of this.neighborhood.colliders) {
        this.colliders.push(nc);
      }
    }
  }

  private isCollidingXZ(x: number, z: number): boolean {
    const r = MANAGER_RADIUS;
    for (let i = 0; i < this.colliders.length; i++) {
      const b = this.colliders[i];
      if (b.active && !b.active()) continue;
      if (x + r > b.minX && x - r < b.maxX && z + r > b.minZ && z - r < b.maxZ) {
        return true;
      }
    }
    return false;
  }

  private isCameraWallBlocked(x: number, z: number): boolean {
    const insideBakery =
      this.managerPos.z < 9.0 && this.managerPos.x > -19.25 && this.managerPos.x < 19.25;
    if (!insideBakery) {
      // Allow free outdoor camera orbit when crossing the road & exploring the house yard
      return false;
    }
    if (x < -18.55 || x > 18.55 || z < -14.55) return true;
    // Front facade wall (open across main entrance doorway X: 0.3..2.9)
    if (z > 8.45 && z < 9.55 && x < 19.2 && !(x > 0.35 && x < 2.85)) return true;
    // Solid interior divider wall between kitchen & customers (open at staff door X: 5.5..6.9)
    if (x < 19.0 && z > -3.05 && z < -1.95 && !(x > 5.55 && x < 6.85)) return true;
    return false;
  }

  private buildNpcBakers(): void {
    const configs: Array<{
      roleId: StaffRoleId;
      name: string;
      role: string;
      accent: number;
      skin: number;
      shirt: number;
      hat: 'toque' | 'cap' | 'visor';
      startX: number;
      startZ: number;
      speed: number;
      waypoints: NpcBakerActor['waypoints'];
    }> = [
      // ── Kitchen Crew (3 Bakers in white jackets & tall chef toques) ──
      {
        roleId: 'baker_bread',
        name: 'Chef Arjun',
        role: 'Bread Master',
        accent: 0xc97f26,
        skin: 0xd0976b,
        shirt: 0xf7f5f0,
        hat: 'toque',
        startX: -14.2,
        startZ: -9.0,
        speed: 2.35,
        waypoints: [
          { x: -14.6, z: -9.2, pause: 2.0, face: Math.PI, carryTray: false }, // Mixer
          { x: -11.2, z: -9.5, pause: 1.8, face: Math.PI, carryTray: false }, // Sheeter
          { x: -7.8, z: -10.8, pause: 1.6, face: Math.PI, carryTray: true }, // Proofer
          { x: -3.8, z: -10.8, pause: 2.1, face: Math.PI, carryTray: true }, // Bread Oven
          { x: -0.9, z: -4.2, pause: 1.4, face: 0, carryTray: true }, // Pass-through Hatch
        ],
      },
      {
        roleId: 'baker_cake',
        name: 'Chef Meera',
        role: 'Pastry & Cakes',
        accent: 0x9f3f2d,
        skin: 0xdfa882,
        shirt: 0xf7f5f0,
        hat: 'toque',
        startX: 6.8,
        startZ: -6.8,
        speed: 2.2,
        waypoints: [
          { x: 0.4, z: -10.6, pause: 1.8, face: Math.PI, carryTray: true }, // Cake Oven
          { x: 3.2, z: -5.2, pause: 1.6, face: Math.PI, carryTray: false }, // Prep Island
          { x: 7.5, z: -7.0, pause: 2.2, face: Math.PI, carryTray: false }, // Cake Table 1
          { x: 14.5, z: -10.8, pause: 1.5, face: Math.PI / 2, carryTray: true }, // Blast Chiller
          { x: 0.9, z: -4.2, pause: 1.5, face: 0, carryTray: true }, // Pass-through Hatch
        ],
      },
      {
        roleId: 'baker_hatch',
        name: 'Chef Vikram',
        role: 'Finishing & Hatch',
        accent: 0x3b6c8d,
        skin: 0xbc8258,
        shirt: 0xf7f5f0,
        hat: 'toque',
        startX: -9.0,
        startZ: -4.2,
        speed: 2.1,
        waypoints: [
          { x: -13.0, z: -4.2, pause: 1.9, face: Math.PI, carryTray: false }, // Cooling Rack 1
          { x: -9.5, z: -4.2, pause: 1.7, face: Math.PI, carryTray: true }, // Cooling Rack 2
          { x: -4.2, z: -5.2, pause: 2.0, face: Math.PI, carryTray: false }, // Prep Island Left
          { x: 11.4, z: -7.0, pause: 1.8, face: Math.PI, carryTray: false }, // Cake Table 2 zone
          { x: 0.0, z: -4.1, pause: 1.3, face: 0, carryTray: true }, // Pass-through Hatch
        ],
      },
      // ── Front-of-House Crew (Distinct shirts, aprons & role headwear) ──
      {
        roleId: 'counter',
        name: 'Anaya',
        role: 'Counter & Drinks',
        accent: 0x1c7ba3,
        skin: 0xdca47e,
        shirt: 0xe8f4f4,
        hat: 'visor',
        startX: -4.2,
        startZ: 0.25,
        speed: 2.15,
        waypoints: [
          { x: -12.2, z: 0.25, pause: 2.2, face: 0, carryTray: false }, // Behind Parcel Counter
          { x: -4.2, z: 0.25, pause: 2.5, face: 0, carryTray: false }, // Behind Cake Display
          { x: 0.2, z: 0.25, pause: 1.9, face: 0, carryTray: true }, // Behind Cold-Drinks Fridge
        ],
      },
      {
        roleId: 'cashier',
        name: 'Rohan',
        role: 'Cashier',
        accent: 0xc97f26,
        skin: 0xcf9468,
        shirt: 0xf5eadb,
        hat: 'cap',
        startX: 3.5,
        startZ: 0.35,
        speed: 1.8,
        waypoints: [
          { x: 3.5, z: 0.35, pause: 3.5, face: 0, carryTray: false }, // Stationary behind Cash Counter
        ],
      },
      {
        roleId: 'traveler',
        name: 'Kabir',
        role: 'Traveler Window',
        accent: 0x9f3f2d,
        skin: 0xc2865c,
        shirt: 0xfaf0dc,
        hat: 'cap',
        startX: -12.0,
        startZ: 7.4,
        speed: 1.8,
        waypoints: [
          { x: -12.0, z: 7.4, pause: 3.0, face: 0, carryTray: false }, // Facing out Traveler Window
          { x: -10.8, z: 7.4, pause: 1.8, face: 0, carryTray: true },
        ],
      },
      {
        roleId: 'busser',
        name: 'Priya',
        role: 'Dining Cleaner',
        accent: 0x3a7d4c,
        skin: 0xdca783,
        shirt: 0xf7f5f0,
        hat: 'visor',
        startX: 9.2,
        startZ: 2.9,
        speed: 2.35,
        waypoints: [
          { x: 9.2, z: 2.9, pause: 1.8, face: Math.PI, carryTray: false },
          { x: 12.8, z: 2.9, pause: 1.8, face: 0, carryTray: false },
          { x: 16.2, z: 2.9, pause: 1.8, face: Math.PI, carryTray: false },
        ],
      },
    ];

    const proxyGeo = new THREE.BoxGeometry(0.85, 2.0, 0.85);
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
    for (const cfg of configs) {
      const rig = buildNpcBaker(this.mats, cfg.accent, cfg.skin, cfg.shirt, cfg.hat, this.staffUniformMats);
      rig.group.position.set(cfg.startX, 0.04, cfg.startZ);
      const proxy = new THREE.Mesh(proxyGeo, proxyMat);
      proxy.position.y = 1.0;
      rig.group.add(proxy);
      this.scene.add(rig.group);
      this.bakers.push({
        roleId: cfg.roleId,
        name: cfg.name,
        role: cfg.role,
        rig,
        proxy,
        waypoints: cfg.waypoints,
        wpIndex: 0,
        pauseTimer: Math.random() * 0.8,
        walkPhase: Math.random() * Math.PI * 2,
        speed: cfg.speed,
        cleaningTableIdx: -1,
        cleaningTimer: 0,
        workAnimTimer: 0,
        lastVoiceAt: -30,
      });
    }
  }

  private buildParticles(): void {
    for (let i = 0; i < 48; i++) {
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

  private emitParticle(x: number, y: number, z: number, kind: 'steam' | 'sparkle', count = 1, hexColor?: number): void {
    let spawned = 0;
    for (const p of this.particles) {
      if (p.life > 0) continue;
      p.kind = kind;
      p.sprite.visible = true;
      p.sprite.position.set(
        x + (Math.random() - 0.5) * (kind === 'steam' ? 0.85 : 0.45),
        y + (Math.random() - 0.5) * 0.15,
        z + (Math.random() - 0.5) * 0.45,
      );
      if (kind === 'steam') {
        p.vel.set((Math.random() - 0.5) * 0.35, 1.2 + Math.random() * 0.55, (Math.random() - 0.5) * 0.35);
        p.maxLife = 1.45 + Math.random() * 0.5;
        p.baseScale = 0.6 + Math.random() * 0.35;
        (p.sprite.material as THREE.SpriteMaterial).color.setHex(hexColor ?? 0xfff4e0);
      } else {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.2 + Math.random() * 1.4;
        p.vel.set(Math.cos(ang) * spd, 2.7 + Math.random() * 1.4, Math.sin(ang) * spd);
        p.maxLife = 0.65 + Math.random() * 0.25;
        p.baseScale = 0.42;
        (p.sprite.material as THREE.SpriteMaterial).color.setHex(hexColor ?? 0xffd54a);
      }
      p.life = p.maxLife;
      spawned++;
      if (spawned >= count) break;
    }
  }

  private seedInitialTraffic(): void {
    const carColors = [0xb34338, 0x3b6c8d, 0xdec995, 0x457051, 0xd9843b];
    const kinds: Array<TrafficVehicle['kind']> = ['car', 'scooter', 'van', 'suv'];
    for (let i = 0; i < 4; i++) {
      const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const laneZ = dir === 1 ? 19.3 : 14.8;
      const kind = kinds[i % kinds.length];
      const rig = buildVehicle(kind, carColors[i % carColors.length], this.mats);
      rig.group.position.set(-34 + i * 22, 0.02, laneZ);
      rig.group.rotation.y = dir === 1 ? 0 : Math.PI;
      this.scene.add(rig.group);
      const baseSpeed = kind === 'scooter' ? 7.2 : kind === 'van' ? 7.6 : kind === 'suv' ? 8.6 : 9.2;
      this.vehicles.push({
        rig,
        kind,
        laneZ,
        dir,
        speed: baseSpeed,
        baseSpeed,
        stoppingAtWindow: false,
        stopTimer: 0,
      });
    }
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    window.addEventListener('resize', this.handleResize);
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('pointercancel', this.handlePointerUp);
    dom.addEventListener('webglcontextlost', this.handleContextLost, false);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
  }

  private handleVisibilityChange = (): void => {
    this.isTabHidden = document.hidden;
    if (this.isTabHidden) {
      this.keysPressed.clear();
      this.joyX = 0;
      this.joyY = 0;
      this.lookPointerId = null;
      this.audio.setMusicActive(false);
    } else {
      this.lastTimestamp = performance.now();
      this.perfAccumTime = 0;
      this.perfAccumFrames = 0;
      this.audio.setMusicActive(this.phase === 'playing');
    }
  };

  private handleWindowBlur = (): void => {
    this.keysPressed.clear();
    this.joyX = 0;
    this.joyY = 0;
    this.lookPointerId = null;
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.keysPressed.add(e.code);
    if (this.phase === 'playing' && e.code === 'KeyE' && this.targetStationId) {
      e.preventDefault();
      this.interactNow();
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keysPressed.delete(e.code);
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
  };

  private handleResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 60 : 50;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private updatePointerNDC(e: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private getActiveRaycastTargets(): THREE.Mesh[] {
    const stationMeshes = this.clickables
      .filter((c) => this.isStationActive(c.id))
      .map((c) => c.mesh);
    const customerMeshes: THREE.Mesh[] = [];
    for (const c of this.customers) {
      if (c.state === 'waiting' || c.state === 'to_cash') {
        const targetId: StationId =
          c.state === 'to_cash'
            ? 'cash_counter'
            : c.kind === 'traveler'
              ? 'traveler_window'
              : c.kind === 'cake_display'
                ? 'display_counter'
                : 'parcel_counter';
        c.clickProxy.userData.stationId = targetId;
        c.clickProxy.userData.isCustomer = true;
        customerMeshes.push(c.clickProxy);
      }
    }
    return [...customerMeshes, ...stationMeshes];
  }

  private handlePointerDown = (e: PointerEvent): void => {
    this.audio.unlock();
    if (this.lookPointerId !== null) return;
    this.lookPointerId = e.pointerId;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    this.lastLookPointer = { x: e.clientX, y: e.clientY };
    this.pointerDownTime = performance.now();
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.phase !== 'playing') return;
    if (e.pointerId !== this.lookPointerId) return;
    const dx = e.clientX - this.lastLookPointer.x;
    const dy = e.clientY - this.lastLookPointer.y;
    this.lastLookPointer = { x: e.clientX, y: e.clientY };
    this.setLookDelta(dx, dy);
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (e.pointerId !== this.lookPointerId) return;
    this.lookPointerId = null;
    if (this.phase !== 'playing') return;

    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    const dtMs = performance.now() - this.pointerDownTime;
    // Short clean tap = tap-to-walk on floor OR walk-to-interact with tapped station
    if (dx * dx + dy * dy > 100 || dtMs > 380) return;

    this.updatePointerNDC(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const hits = this.raycaster.intersectObjects(this.getActiveRaycastTargets(), false);
    if (hits.length > 0) {
      const id = hits[0].object.userData.stationId as StationId;
      const entry = this.clickables.find((c) => c.id === id);
      if (entry) {
        entry.bounds.getCenter(_boxCenter);
        const dist = Math.hypot(_boxCenter.x - this.managerPos.x, _boxCenter.z - this.managerPos.z);
        const sameSide = (_boxCenter.z < -2.5) === (this.managerPos.z < -2.5) || id === 'pass_hatch';
        if (sameSide && dist <= 4.3) {
          this.interactStation(id);
          this.pushHud(true);
          return;
        }
        // Walk toward the tapped station and auto-trigger on arrival
        this.walkTarget = new THREE.Vector3(
          THREE.MathUtils.clamp(_boxCenter.x, -18.0, 18.0),
          0.04,
          THREE.MathUtils.clamp(_boxCenter.z + (id === 'traveler_window' ? 1.0 : _boxCenter.z < -2.5 ? 1.8 : 1.9), -13.8, 12.0),
        );
        this.pendingInteractId = id;
        this.walkTargetRing.position.set(this.walkTarget.x, 0.062, this.walkTarget.z);
        this.walkTargetRing.visible = true;
        return;
      }
    }

    // Otherwise raycast walkable floor plane for tap-to-walk
    if (this.raycaster.ray.intersectPlane(_walkPlane, _hitPoint)) {
      const tx = THREE.MathUtils.clamp(_hitPoint.x, -18.2, 18.2);
      const tz = THREE.MathUtils.clamp(_hitPoint.z, -13.8, 12.0);
      if (!this.isCollidingXZ(tx, tz)) {
        this.walkTarget = new THREE.Vector3(tx, 0.04, tz);
        this.pendingInteractId = null;
        this.walkTargetRing.position.set(tx, 0.062, tz);
        this.walkTargetRing.visible = true;
      }
    }
  };

  private isStaffRoleUnlocked(_roleId: StaffRoleId): boolean {
    return true;
  }

  private applyBakeryStageVisuals(): void {
    this.shell.dividerWallGroup.visible = true;
    this.shell.exhaustHoodGroup.visible = true;
    this.shell.travelerBayGroup.visible = true;
    this.shell.rooftopSignGroup.visible = true;
    this.shell.bannersGroup.visible = true;
    this.shell.roadsideHoarding.group.visible = true;

    this.bakeryDetails?.setStage(5);

    this.kitchenLight1.intensity = 4.6;
    this.visiLight.visible = true;

    this.mixerRig.group.visible = true;
    this.sheeterRig.group.visible = true;
    this.prooferRig.group.visible = true;
    for (const obj of this.stage2Fixtures) obj.visible = true;

    this.ovenCakeRig.group.visible = true;
    this.displayRig.group.visible = true;
    this.visiRig.group.visible = true;
    if (this.blastChillerObj) this.blastChillerObj.visible = true;

    const ct1 = this.cakeTables[0];
    if (ct1) {
      ct1.rig.group.visible = true;
      ct1.rig.placeholder.visible = false;
    }
    const ct2 = this.cakeTables[1];
    if (ct2) {
      ct2.rig.group.visible = this.upgrades.extraCakeTable;
      ct2.rig.placeholder.visible = !this.upgrades.extraCakeTable;
    }

    this.parcelRig.group.visible = true;

    const tableUnlocks = [
      true,
      true,
      true,
      true,
      this.upgrades.extraDineTables >= 1,
      this.upgrades.extraDineTables >= 2,
    ];
    this.dineTables.forEach((dt, idx) => {
      const unlocked = Boolean(tableUnlocks[idx]);
      dt.unlocked = unlocked;
      dt.rig.group.visible = unlocked;
    });

    for (const b of this.bakers) {
      b.rig.group.visible = true;
    }

    if (this.festivalDecor) {
      this.festivalDecor.root.visible = true;
      this.festivalDecor.setTheme(this.activeFestivalTheme);
    }

    this.shell.eastExpansionDoorBarrier.visible = true;
    this.renderer.shadowMap.needsUpdate = true;
  }

  private isStationActive(id: StationId): boolean {
    if (id === 'cake_table_2') return this.upgrades.extraCakeTable;
    if (id === 'dine_5') return this.upgrades.extraDineTables >= 1;
    if (id === 'dine_6') return this.upgrades.extraDineTables >= 2;
    return true;
  }

  private speedMultiplier(): number {
    const outfitBonus = this.managerAppearance.outfit === 'chef_coat' ? 0.06 : 0;
    const uniformBonus =
      this.staffUniform === 'royal_blue' || this.staffUniform === 'festive_gold' ? 0.12 : 0;
    return 1 + this.upgrades.bakeSpeedLevel * 0.18 + outfitBonus + uniformBonus;
  }

  private moveSpeedMultiplier(): number {
    const outfitBonus = this.managerAppearance.outfit === 'casual' ? 0.05 : 0;
    return 1 + this.upgrades.moveSpeedLevel * 0.1 + outfitBonus;
  }

  private serveSpeedMultiplier(): number {
    const uniformBonus =
      this.staffUniform === 'royal_blue' || this.staffUniform === 'festive_gold' ? 0.12 : 0;
    return 1 + this.upgrades.serveSpeedLevel * 0.15 + uniformBonus;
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
    _v3.y += 2.35;
    _v3.project(this.camera);
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const sx = ((_v3.x + 1) / 2) * w;
    const sy = (-(_v3.y - 1) / 2) * h;
    this.popups.push({ id: this.nextPopupId++, text, x: sx, y: sy, tone, life: 1.25 });
    if (this.popups.length > 10) this.popups.shift();
  }

  private getStationHint(id: StationId): { label: string; action: string; detail: string; canAct: boolean } {
    switch (id) {
      case 'mixer':
        if (this.mixerBusy) return { label: 'Spiral Dough Mixer', action: 'Mixing...', detail: `${Math.ceil(this.mixerTimer)}s left`, canAct: false };
        return {
          label: 'Spiral Dough Mixer',
          action: 'Mix Dough',
          detail: `Raw dough: ${this.rawDoughBatches}`,
          canAct: !this.canAffordIngredients(RECIPES.breadDough),
        };
      case 'sheeter':
        if (this.sheeterBusy) return { label: 'Dough Sheeter', action: 'Rolling...', detail: `${Math.ceil(this.sheeterTimer)}s left`, canAct: false };
        return {
          label: 'Dough Sheeter',
          action: 'Roll Dough',
          detail: `Raw: ${this.rawDoughBatches} → Proofed: ${this.proofedDoughBatches}`,
          canAct: this.rawDoughBatches > 0,
        };
      case 'proofer':
        if (this.prooferBusy) return { label: 'Proofer Cabinet', action: 'Rising...', detail: `${Math.ceil(this.prooferTimer)}s left`, canAct: false };
        return {
          label: 'Proofer Cabinet',
          action: 'Proof Dough',
          detail: `Raw: ${this.rawDoughBatches} → Proofed: ${this.proofedDoughBatches}`,
          canAct: this.rawDoughBatches > 0,
        };
      case 'oven_bread':
        if (this.ovenBreadBusy) return { label: 'Bread Oven', action: 'Baking...', detail: `${Math.ceil(this.ovenBreadTimer)}s left`, canAct: false };
        return {
          label: 'Bread Oven',
          action: 'Bake Bread',
          detail: `Proofed: ${this.proofedDoughBatches}`,
          canAct: this.proofedDoughBatches > 0,
        };
      case 'oven_cake': {
        if (this.ovenCakeBusy) return { label: 'Cake Oven', action: 'Baking...', detail: `${Math.ceil(this.ovenCakeTimer)}s left`, canAct: false };
        const hasOpenTable = this.cakeTables.some((t) => this.isStationActive(t.id) && t.stage === 'empty' && !t.busy);
        return {
          label: 'Cake Oven',
          action: 'Bake Cake',
          detail: hasOpenTable ? 'Sponge ready to bake' : 'Cake table busy',
          canAct: hasOpenTable && !this.canAffordIngredients(RECIPES.cakeSponge),
        };
      }
      case 'cake_table_1':
      case 'cake_table_2': {
        if (this.festivalOrder && this.festivalOrder.stage === 'frost') {
          return {
            label: `${this.festivalOrder.occasion} Cake`,
            action: 'Frost Festival Cake',
            detail: '1 Cream · 1 Sugar',
            canAct: !this.canAffordIngredients(RECIPES.frostCake),
          };
        }
        if (this.festivalOrder && this.festivalOrder.stage === 'sprinkle') {
          return {
            label: `${this.festivalOrder.occasion} Cake`,
            action: 'Add Sprinkles',
            detail: '1 Cream → Ready to Pack',
            canAct: !this.canAffordIngredients(RECIPES.decorateCake),
          };
        }
        const ct = this.cakeTables.find((t) => t.id === id)!;
        if (ct.busy) return { label: 'Cake Station', action: ct.targetStage === 'frosted' ? 'Frosting...' : 'Decorating...', detail: `${Math.ceil(ct.timer)}s left`, canAct: false };
        if (ct.stage === 'baked') return { label: 'Cake Station', action: 'Frost Cake', detail: '1 Cream · 1 Sugar', canAct: !this.canAffordIngredients(RECIPES.frostCake) };
        if (ct.stage === 'frosted') return { label: 'Cake Station', action: 'Decorate Cake', detail: '1 Cream → Ready', canAct: !this.canAffordIngredients(RECIPES.decorateCake) };
        return { label: 'Cake Station', action: 'Needs Sponge', detail: 'Bake in Cake Oven', canAct: false };
      }
      case 'pass_hatch': {
        const ready = this.shelfBread + this.shelfCakes;
        return {
          label: 'Pass Hatch',
          action: ready > 0 ? 'Send to Front' : 'Hatch Empty',
          detail: `Bread: ${this.shelfBread} · Cakes: ${this.shelfCakes}`,
          canAct: ready > 0,
        };
      }
      case 'parcel_counter': {
        if (this.festivalOrder && this.festivalOrder.stage === 'pack') {
          return {
            label: `${this.festivalOrder.occasion} Box`,
            action: 'Pack Lace Box',
            detail: `Payout ₹${this.festivalOrder.payout}`,
            canAct: true,
          };
        }
        const waiting = this.customers.filter((c) => c.kind === 'parcel' && c.state === 'waiting').length;
        const canHand = waiting > 0 && (this.packedParcels > 0 || this.breadReady > 0);
        const canPack = waiting === 0 && this.breadReady > 0 && this.packedParcels < 6;
        return {
          label: 'Parcel Counter',
          action: waiting > 0 ? 'Hand Parcel' : 'Pack Parcel',
          detail: `Bread: ${this.breadReady} · Bags: ${this.packedParcels}`,
          canAct: canHand || canPack,
        };
      }
      case 'display_counter': {
        const waiting = this.customers.filter((c) => c.kind === 'cake_display' && c.state === 'waiting').length;
        const canServe = waiting > 0 && this.displayCakes > 0;
        const canRestock = waiting === 0 && this.shelfCakes > 0 && this.displayCakes < 6;
        return {
          label: 'Cake Display',
          action: waiting > 0 ? 'Serve Cake' : canRestock ? 'Restock Cake' : 'Cake Display',
          detail: `Cakes: ${this.displayCakes}/6`,
          canAct: canServe || canRestock,
        };
      }
      case 'visi_cooler':
        return {
          label: 'Cold Drinks',
          action: this.coldDrinks > 0 ? 'Serve Drink' : 'Fridge Empty',
          detail: `Stock: ${this.coldDrinks}/${COLD_DRINK_RESTOCK.maxStock}`,
          canAct: this.coldDrinks > 0,
        };
      case 'cash_counter': {
        const q = this.customers.filter((c) => c.state === 'to_cash').length;
        return {
          label: 'Cash Counter',
          action: q > 0 ? `Collect ₹ (${q})` : 'Register Ready',
          detail: q > 0 ? 'Tap to ring up' : 'No queue',
          canAct: q > 0,
        };
      }
      case 'traveler_window': {
        const tw = this.customers.filter((c) => c.kind === 'traveler' && c.state === 'waiting');
        const waiter = tw[0];
        let canServe = false;
        if (waiter) {
          canServe =
            waiter.orderItem === 'drink'
              ? this.coldDrinks > 0
              : waiter.orderItem === 'cake'
                ? this.displayCakes > 0
                : this.breadReady > 0 || this.packedParcels > 0;
        }
        return {
          label: 'Traveler Window',
          action: tw.length > 0 ? `Serve (${tw.length})` : 'Roadside Window',
          detail: `Bread: ${this.breadReady} · Drinks: ${this.coldDrinks}`,
          canAct: canServe,
        };
      }
      case 'dine_1':
      case 'dine_2':
      case 'dine_3':
      case 'dine_4':
      case 'dine_5':
      case 'dine_6': {
        const dt = this.dineTables.find((t) => t.id === id)!;
        if (dt.status === 'dirty') return { label: 'Dining Table', action: 'Clear Table', detail: `Collect ₹${dt.pendingPay}`, canAct: true };
        if (dt.status === 'eating') return { label: 'Dining Table', action: 'Check Food', detail: 'Ask guests', canAct: true };
        return { label: 'Dining Table', action: 'Open Table', detail: 'Ready for guests', canAct: false };
      }
      case 'soundbox_switch': {
        return {
          label: 'Soundbox',
          action: this.soundboxEnabled ? 'Switch OFF' : 'Switch ON',
          detail: this.soundboxEnabled ? 'Outdoor speaker ON' : 'Outdoor speaker OFF',
          canAct: true,
        };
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

    if (id === 'sheeter') {
      if (this.sheeterBusy) return;
      if (this.rawDoughBatches <= 0) {
        this.audio.playWarning();
        this.addPopup(this.sheeterRig.group.position, 'Mix dough first!', 'amber');
        return;
      }
      this.rawDoughBatches--;
      this.sheeterBusy = true;
      this.sheeterDuration = 1.8 / mult;
      this.sheeterTimer = this.sheeterDuration;
      this.audio.playStartAction();
      this.addPopup(this.sheeterRig.group.position, 'Rolling dough sheet...', 'cream');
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
        this.addPopup(this.ovenBreadRig.group.position, 'Proof/sheet dough first!', 'amber');
        return;
      }
      this.proofedDoughBatches--;
      this.ovenBreadBusy = true;
      this.breadBeepPlayed = false;
      this.ovenBreadDuration = 4.2 / mult;
      this.ovenBreadTimer = this.ovenBreadDuration;
      this.ovenBreadRig.bakedItemLower.visible = true;
      this.ovenBreadRig.bakedItemUpper.visible = true;
      this.audio.playOvenBeep();
      this.addPopup(this.ovenBreadRig.group.position, 'Baking hot batch!', 'amber');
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
      this.cakeBeepPlayed = false;
      this.ovenCakeDuration = 4.2 / mult;
      this.ovenCakeTimer = this.ovenCakeDuration;
      this.ovenCakeRig.bakedItemLower.visible = true;
      this.audio.playOvenBeep();
      this.audio.playStartAction();
      this.addPopup(this.ovenCakeRig.group.position, 'Baking sponge...', 'amber');
      return;
    }

    if (id === 'cake_table_1' || id === 'cake_table_2') {
      const ct = this.cakeTables.find((t) => t.id === id);
      if (!ct) return;
      if (this.festivalOrder && this.festivalOrder.stage === 'frost') {
        const missing = this.canAffordIngredients(RECIPES.frostCake);
        if (missing) {
          this.audio.playWarning();
          this.addPopup(ct.pos, `Need ${missing}!`, 'red');
          return;
        }
        this.consumeIngredients(RECIPES.frostCake);
        this.festivalOrder.stage = 'sprinkle';
        this.audio.playFrost();
        this.emitParticle(ct.pos.x, ct.pos.y + 1.4, ct.pos.z, 'sparkle', 9, 0xffe08a);
        this.addPopup(ct.pos, `${this.festivalOrder.occasion}: Add Sprinkles!`, 'gold');
        this.persist();
        return;
      }
      if (this.festivalOrder && this.festivalOrder.stage === 'sprinkle') {
        const missing = this.canAffordIngredients(RECIPES.decorateCake);
        if (missing) {
          this.audio.playWarning();
          this.addPopup(ct.pos, `Need ${missing}!`, 'red');
          return;
        }
        this.consumeIngredients(RECIPES.decorateCake);
        this.festivalOrder.stage = 'pack';
        this.audio.playUpgrade();
        this.emitParticle(ct.pos.x, ct.pos.y + 1.5, ct.pos.z, 'sparkle', 12, 0xffd26a);
        this.addPopup(ct.pos, 'Sprinkled! Pack at Parcel Counter', 'gold');
        this.persist();
        return;
      }
      if (ct.busy) return;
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
        this.addPopup(new THREE.Vector3(0, 0.5, -2.5), 'Shelf empty', 'cream');
        return;
      }
      let movedAny = false;
      if (this.shelfBread > 0) {
        this.breadReady += this.shelfBread * 4;
        this.addPopup(new THREE.Vector3(-0.8, 0.85, -2.5), `+${this.shelfBread * 4} Hot Bread`, 'gold');
        this.shelfBread = 0;
        movedAny = true;
      }
      if (this.shelfCakes > 0) {
        const space = Math.max(0, 6 - this.displayCakes);
        const moveCakes = Math.min(space, this.shelfCakes);
        if (moveCakes > 0) {
          this.displayCakes += moveCakes;
          this.shelfCakes -= moveCakes;
          this.addPopup(new THREE.Vector3(0.8, 0.85, -2.5), `+${moveCakes} Display Cake`, 'gold');
          movedAny = true;
        } else {
          this.addPopup(new THREE.Vector3(0.8, 0.85, -2.5), 'Display full (6/6)', 'amber');
        }
      }
      if (movedAny) {
        this.hatchOpenTimer = 1.6;
        this.audio.playHatch();
        this.emitParticle(0, 1.5, -2.3, 'sparkle', 6);
        this.syncVisualStock();
      }
      return;
    }

    if (id === 'visi_cooler') {
      if (this.coldDrinks <= 0) {
        this.audio.playWarning();
        this.addPopup(this.visiRig.group.position, 'Restock Cold Drinks!', 'cyan');
        return;
      }
      this.coldDrinks--;
      const drinkName = pickMenuLabel('drink');
      const baseDrink =
        drinkName === 'Cold Coffee' ? 44 : drinkName === 'Rose Milk' ? 36 : drinkName === 'Packaged Water' ? 18 : 28;
      const earned = baseDrink + this.upgrades.serveSpeedLevel * 2;
      this.cash += earned;
      this.revenue.coldDrinks += earned;
      this.playerSalesLog.push({ t: this.elapsedClock, amount: earned });
      if (this.activeEvent?.kind === 'rival_discount') {
        this.activeEvent.playerPromoSales = (this.activeEvent.playerPromoSales ?? 0) + earned;
      }
      this.servedOrders++;
      this.reputation = Math.min(5.0, Math.round((this.reputation + 0.03) * 100) / 100);
      this.audio.playFridgePop();
      this.audio.playCoin();
      this.emitParticle(this.visiRig.group.position.x, 1.8, this.visiRig.group.position.z + 0.5, 'sparkle', 7, 0x7ee2ff);
      this.addPopup(this.visiRig.group.position, `+₹${earned} ${drinkName}`, 'cyan');
      this.syncVisualStock();
      this.persist();
      return;
    }

    if (id === 'traveler_window') {
      const waiter = this.customers.find((c) => c.kind === 'traveler' && c.state === 'waiting');
      if (!waiter) {
        this.audio.playClick();
        return;
      }
      if (waiter.orderItem === 'drink') {
        if (this.coldDrinks <= 0) {
          this.audio.playWarning();
          this.addPopup(waiter.pos, 'Restock Drinks!', 'cyan');
          return;
        }
        this.coldDrinks--;
        const bonus = this.upgrades.bannerLevel * 5;
        const earned = waiter.orderValue + bonus;
        this.cash += earned;
        this.revenue.coldDrinks += earned;
        this.servedOrders++;
        this.reputation = Math.min(5.0, Math.round((this.reputation + 0.04) * 100) / 100);
        this.audio.playCoin();
        this.emitParticle(waiter.pos.x, waiter.pos.y + 1.5, waiter.pos.z, 'sparkle', 7, 0x7ee2ff);
        this.addPopup(waiter.pos, `+₹${earned} Drink`, 'cyan');
        this.persist();
      } else if (waiter.orderItem === 'cake') {
        if (this.displayCakes <= 0) {
          this.audio.playWarning();
          this.addPopup(waiter.pos, 'Need Cake!', 'red');
          return;
        }
        this.displayCakes--;
        const bonus = this.upgrades.bannerLevel * 6;
        this.collectSale('traveler', waiter.orderValue + bonus, waiter.pos);
      } else {
        if (this.breadReady <= 0 && this.packedParcels <= 0) {
          this.audio.playWarning();
          this.addPopup(waiter.pos, 'Bake Bread & Puffs!', 'red');
          return;
        }
        if (this.breadReady > 0) this.breadReady--;
        else this.packedParcels--;
        const bonus = this.upgrades.bannerLevel * 6;
        this.collectSale('traveler', waiter.orderValue + bonus, waiter.pos);
      }
      waiter.servedHappy = true;
      waiter.state = 'leaving';
      waiter.target.set(waiter.pos.x > 0 ? 30 : -30, 0.04, 10.2);
      this.showHappyBubble(waiter);
      waiter.patienceBar.sprite.visible = false;
      this.syncVisualStock();
      return;
    }

    if (id === 'parcel_counter') {
      if (this.festivalOrder && this.festivalOrder.stage === 'pack') {
        const order = this.festivalOrder;
        this.cash += order.payout;
        this.revenue.parcel += order.payout;
        this.playerSalesLog.push({ t: this.elapsedClock, amount: order.payout });
        if (this.activeEvent?.kind === 'rival_discount') {
          this.activeEvent.playerPromoSales = (this.activeEvent.playerPromoSales ?? 0) + order.payout;
        }
        this.servedOrders++;
        this.reputation = Math.min(5.0, Math.round((this.reputation + order.repBonus) * 100) / 100);
        this.audio.playUpgrade();
        this.emitParticle(this.parcelRig.group.position.x, 1.9, this.parcelRig.group.position.z + 0.3, 'sparkle', 16, 0xffe07a);
        this.addPopup(this.parcelRig.group.position, `${order.occasion} Box +₹${order.payout}!`, 'gold');
        this.festivalOrder = null;
        this.nextFestivalTimer = 46 + Math.random() * 18;
        this.persist();
        return;
      }
      const parcelWaiter = this.customers.find((c) => c.kind === 'parcel' && c.state === 'waiting');
      if (parcelWaiter && (this.packedParcels > 0 || this.breadReady > 0)) {
        if (this.packedParcels > 0) this.packedParcels--;
        else this.breadReady--;
        parcelWaiter.state = 'to_cash';
        parcelWaiter.patience = Math.min(parcelWaiter.maxPatience, parcelWaiter.patience + 7);
        parcelWaiter.bubble.material.map = this.getBubbleTex('pay', `₹${parcelWaiter.orderValue}`);
        parcelWaiter.bubble.material.needsUpdate = true;
        parcelWaiter.bubble.scale.set(1.55, 0.78, 1);
        this.updateCashQueuePositions();
        this.audio.playHatch();
        const itemLabel = pickMenuLabel('savory');
        this.addPopup(this.parcelRig.group.position, `${itemLabel} packed!`, 'cream');
        this.recordBulkParcelProgress();
        this.syncVisualStock();
        return;
      }
      if (this.breadReady > 0 && this.packedParcels < 6) {
        this.breadReady--;
        this.packedParcels++;
        this.audio.playClick();
        const itemLabel = pickMenuLabel('savory');
        this.addPopup(this.parcelRig.group.position, `Packed ${itemLabel}`, 'gold');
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
      cakeWaiter.patience = Math.min(cakeWaiter.maxPatience, cakeWaiter.patience + 8);
      cakeWaiter.bubble.material.map = this.getBubbleTex('pay', `₹${cakeWaiter.orderValue}`);
      cakeWaiter.bubble.material.needsUpdate = true;
      cakeWaiter.bubble.scale.set(1.55, 0.78, 1);
      this.updateCashQueuePositions();
      this.audio.playFrost();
      this.addPopup(this.displayRig.group.position, `${pickMenuLabel('cake')} boxed!`, 'cream');
      this.syncVisualStock();
      return;
    }

    if (id === 'cash_counter') {
      if (!this.collectNextCashCustomer()) {
        this.audio.playClick();
      }
      return;
    }

    if (
      id === 'dine_1' ||
      id === 'dine_2' ||
      id === 'dine_3' ||
      id === 'dine_4' ||
      id === 'dine_5' ||
      id === 'dine_6'
    ) {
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
      } else if (dt.status === 'eating') {
        this.audio.playManagerToCustomer(1.0, true);
        const seated = this.customers.find(
          (c) => c.state === 'eating' && !c.isPartner && c.tableIndex === this.dineTables.indexOf(dt),
        );
        if (seated) {
          seated.diningAsked = true;
          this.showHappyBubble(seated, false);
        }
      } else {
        this.audio.playClick();
      }
    } else if (id === 'soundbox_switch') {
      this.soundboxEnabled = !this.soundboxEnabled;
      this.bakeryDetails?.setSoundboxSwitchState(this.soundboxEnabled);
      this.audio.playClick();
      if (!this.soundboxEnabled) {
        this.audio.updateSoundboxLoop(0);
      }
      if (this.bakeryDetails) {
        this.addPopup(
          this.bakeryDetails.soundboxSwitchPos,
          this.soundboxEnabled ? 'Switch ON' : 'Switch OFF',
          this.soundboxEnabled ? 'green' : 'amber',
        );
      }
    }
  }

  private collectNextCashCustomer(): boolean {
    const cashQueue = this.customers.filter((c) => c.state === 'to_cash');
    if (cashQueue.length === 0) return false;
    const next = cashQueue[0];
    const stream = next.kind === 'cake_display' ? 'cakeDisplay' : 'parcel';
    this.collectSale(stream, next.orderValue, this.cashRig.group.position);
    this.drawerPopTimer = 0.7;
    next.servedHappy = true;
    next.state = 'leaving';
    next.target.set(1.6, 0.04, 10.2);
    this.showHappyBubble(next);
    next.patienceBar.sprite.visible = false;
    this.updateCashQueuePositions();
    return true;
  }

  private recordBulkParcelProgress(): void {
    if (!this.activeEvent || this.activeEvent.kind !== 'bulk_parcel') return;
    this.activeEvent.progress = (this.activeEvent.progress ?? 0) + 1;
    if (this.activeEvent.progress >= (this.activeEvent.target ?? 3)) {
      const bonus = this.activeEvent.bonus;
      this.cash += bonus;
      this.revenue.parcel += bonus;
      this.playerSalesLog.push({ t: this.elapsedClock, amount: bonus });
      this.reputation = Math.min(5.0, Math.round((this.reputation + 0.15) * 100) / 100);
      this.audio.playUpgrade();
      this.emitParticle(this.parcelRig.group.position.x, 1.9, this.parcelRig.group.position.z, 'sparkle', 12, 0xffd670);
      this.addPopup(this.parcelRig.group.position, `Bulk Bonus +₹${bonus}!`, 'gold');
      this.activeEvent = null;
      this.nextEventTimer = 26 + Math.random() * 10;
      this.persist();
    }
  }

  private collectSale(stream: keyof RevenueSplit, amount: number, pos: THREE.Vector3): void {
    const promoBonus =
      this.activeEvent?.kind === 'rival_discount' && this.activeEvent.counterPromoActive
        ? Math.round(amount * 0.14)
        : 0;
    const serveTip = this.upgrades.serveSpeedLevel * 4;
    const wardrobeTip =
      (this.managerAppearance.outfit === 'festive_kurta' ? 8 : 0) +
      (this.managerAppearance.glasses ? 5 : 0) +
      (this.staffUniform === 'golden_apron' ? 10 : this.staffUniform === 'festive_gold' ? 15 : 0);

    const finalAmount = amount + promoBonus + serveTip + wardrobeTip;
    this.cash += finalAmount;
    this.revenue[stream] += finalAmount;
    this.playerSalesLog.push({ t: this.elapsedClock, amount: finalAmount });
    if (this.activeEvent?.kind === 'rival_discount') {
      this.activeEvent.playerPromoSales = (this.activeEvent.playerPromoSales ?? 0) + finalAmount;
    }
    this.servedOrders++;
    const repGain = this.staffUniform === 'festive_gold' ? 0.06 : 0.04;
    this.reputation = Math.min(5.0, Math.round((this.reputation + repGain) * 100) / 100);
    this.audio.playCoin();
    this.emitParticle(pos.x, pos.y + 1.5, pos.z, 'sparkle', 8);
    this.addPopup(pos, promoBonus > 0 ? `+₹${finalAmount} Promo` : `+₹${finalAmount}`, 'green');
    this.persist();
  }

  private updateCashQueuePositions(): void {
    const queue = this.customers.filter((c) => c.state === 'to_cash');
    queue.forEach((c, idx) => {
      c.target.set(3.5, 0.04, 3.6 + idx * 1.0);
    });
  }

  private syncVisualStock(): void {
    // Pass-through shelf visuals
    this.shell.shelfBreadSlots.forEach((m, i) => (m.visible = i < this.shelfBread));
    this.shell.shelfCakeSlots.forEach((m, i) => (m.visible = i < this.shelfCakes));
    // Glass display counter cakes & rich bakery goods (9 dynamic slots)
    this.displayRig.cakeSlots.forEach((m, i) => (m.visible = i < this.displayCakes));
    this.displayRig.pastrySlots.forEach((m, i) => (m.visible = i < Math.min(9, this.breadReady)));
    // Visi-Cooler cold drink bottles/cans (InstancedMesh batched 24 slots)
    this.visiRig.syncBottles(this.coldDrinks);
    // Parcel counter bags & decorative cake boxes
    this.parcelRig.bagSlots.forEach((m, i) => (m.visible = i < this.packedParcels));
    this.parcelRig.boxSlots.forEach((m, i) => (m.visible = i < Math.min(4, Math.ceil(this.displayCakes / 2))));
  }

  private spawnTraveler(): void {
    const existing = this.customers.filter((c) => c.kind === 'traveler' && c.state !== 'leaving');
    if (existing.length >= 2) return;

    const slot = existing.length;
    const roll = Math.random();
    let orderItem: 'bread' | 'cake' | 'drink' = 'bread';
    if (this.coldDrinks > 0 && roll < 0.25) orderItem = 'drink';
    else if (this.displayCakes > 0 && roll < 0.45) orderItem = 'cake';

    const shirtPalette = [0xc95a38, 0x3b6e8c, 0x6f8545, 0xc79238, 0x7d4c6e];
    const rig = buildLowPolyPerson(
      shirtPalette[Math.floor(Math.random() * shirtPalette.length)],
      0x2f343c,
      0x281e1a,
      true,
    );
    const fromLeft = Math.random() < 0.55;
    const startX = fromLeft ? -25.0 : 25.0;
    const pos = new THREE.Vector3(startX, 0.04, 10.1);
    rig.group.position.copy(pos);
    this.scene.add(rig.group);

    const orderValue =
      orderItem === 'drink'
        ? PRICES.coldDrink
        : orderItem === 'cake'
          ? PRICES.travelerCombo + 36
          : PRICES.travelerBread + (Math.random() < 0.35 ? 12 : 0);
    const speechLine = this.pickCustomerSpeech(orderItem);
    const bubbleTex = this.getBubbleTex(orderItem, `₹${orderValue}`, speechLine);
    const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex, transparent: true, depthTest: false }));
    bubble.scale.set(2.05, 0.74, 1);
    bubble.position.set(0, 2.35, 0);
    bubble.visible = false;
    bubble.renderOrder = 22;
    rig.group.add(bubble);

    const patienceBar = this.createProgressWidget(rig.group, 1.88, 1.05);
    const clickProxy = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.85, 0.95),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    clickProxy.position.y = 0.95;
    rig.group.add(clickProxy);
    const maxPatience = 21;
    const actor: CustomerActor = {
      id: this.nextCustomerId++,
      kind: 'traveler',
      group: rig.group,
      rig,
      state: 'walking_in',
      pos,
      target: new THREE.Vector3(-12.0 + slot * 1.3, 0.04, 10.05),
      patience: maxPatience,
      maxPatience,
      orderValue,
      orderItem,
      eatTimer: 0,
      tableIndex: -1,
      seatSide: -1,
      isPartner: false,
      walkPhase: Math.random() * 6,
      bubble,
      patienceBar,
      clickProxy,
      servedHappy: false,
      speechLine,
      impatientSpoken: false,
      greetedNear: false,
      happyBubbleTimer: 0,
    };
    this.customers.push(actor);
  }

  private spawnWalkIn(): void {
    const activeWalkins = this.customers.filter((c) => c.kind !== 'traveler' && c.state !== 'leaving');
    if (activeWalkins.length >= 6) return; // Mobile cap: max 6 walk-ins + 2 travelers = 8 customers

    const freeTableIdx = this.dineTables.findIndex((t) => t.unlocked && t.status === 'empty');
    const roll = Math.random();
    let kind: CustomerActor['kind'] = 'parcel';
    if (freeTableIdx >= 0 && roll < 0.44) kind = 'dine_in';
    else if (roll < 0.74) kind = 'cake_display';

    const shirtPalette = [0x4c7c7d, 0xb54b5c, 0x9b6b43, 0x52648f, 0xc7a04a];
    const rig = buildLowPolyPerson(
      shirtPalette[Math.floor(Math.random() * shirtPalette.length)],
      0x342c29,
      0x2c201a,
      false,
    );
    const pos = new THREE.Vector3(1.6 + (Math.random() - 0.5) * 0.6, 0.04, 9.8);
    rig.group.position.copy(pos);
    this.scene.add(rig.group);

    let target = new THREE.Vector3(-12.2, 0.04, 3.6);
    let orderValue = PRICES.parcelBag;
    let orderItem: 'bread' | 'cake' | 'drink' = 'bread';
    let bKind: 'bread' | 'cake' | 'parcel' = 'parcel';
    let tableIndex = -1;

    if (kind === 'cake_display') {
      target = new THREE.Vector3(-4.2 + (Math.random() - 0.5) * 2.4, 0.04, 3.6);
      orderValue = PRICES.cakeDisplay;
      orderItem = 'cake';
      bKind = 'cake';
    } else if (kind === 'dine_in' && freeTableIdx >= 0) {
      const dt = this.dineTables[freeTableIdx];
      dt.status = 'reserved';
      tableIndex = freeTableIdx;
      target = new THREE.Vector3(dt.pos.x - 1.15, 0.04, dt.pos.z);
      orderItem = Math.random() < 0.45 && this.displayCakes > 0 ? 'cake' : 'bread';
      orderValue = orderItem === 'cake' ? PRICES.dineInCake : PRICES.dineInBread;
      bKind = orderItem === 'cake' ? 'cake' : 'bread';
    } else {
      target = new THREE.Vector3(-12.2 + (Math.random() - 0.5) * 1.6, 0.04, 3.6);
      orderValue = PRICES.parcelBag;
      bKind = 'parcel';
    }

    const speechLine = this.pickCustomerSpeech(bKind);
    const bubbleTex = this.getBubbleTex(bKind, `₹${orderValue}`, speechLine);
    const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex, transparent: true, depthTest: false }));
    bubble.scale.set(2.05, 0.74, 1);
    bubble.position.set(0, 2.35, 0);
    bubble.visible = false;
    bubble.renderOrder = 22;
    rig.group.add(bubble);

    const patienceBar = this.createProgressWidget(rig.group, 1.88, 1.0);
    const clickProxy = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.85, 0.95),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    clickProxy.position.y = 0.95;
    rig.group.add(clickProxy);
    const maxPatience = 23;
    const isCouple = kind === 'dine_in' && tableIndex >= 0 && Math.random() < 0.52;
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
      orderValue: isCouple ? orderValue + 24 : orderValue,
      orderItem,
      eatTimer: 0,
      tableIndex,
      seatSide: -1,
      isPartner: false,
      walkPhase: Math.random() * 6,
      bubble,
      patienceBar,
      clickProxy,
      servedHappy: false,
      speechLine,
      impatientSpoken: false,
      greetedNear: false,
      happyBubbleTimer: 0,
    };
    if (tableIndex >= 0) {
      this.dineTables[tableIndex].customerId = actor.id;
    }
    this.customers.push(actor);
    if (this.phase === 'playing') this.audio.playDoorBell();

    // Spawn a second diner sitting across the opposing chair for lively couple/family tables
    if (isCouple && tableIndex >= 0 && activeWalkins.length < 7) {
      const dt = this.dineTables[tableIndex];
      const pRig = buildLowPolyPerson(
        shirtPalette[(Math.floor(Math.random() * shirtPalette.length) + 2) % shirtPalette.length],
        0x2e333c,
        0x36241b,
        false,
      );
      const pPos = new THREE.Vector3(1.6 + (Math.random() - 0.5) * 0.6, 0.04, 10.4);
      pRig.group.position.copy(pPos);
      this.scene.add(pRig.group);
      const pBubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex, transparent: true, depthTest: false }));
      pBubble.visible = false;
      pRig.group.add(pBubble);
      const pBar = this.createProgressWidget(pRig.group, 1.88, 1.0);
      pBar.sprite.visible = false;
      const pProxy = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.85, 0.95),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      pProxy.visible = false;
      pRig.group.add(pProxy);
      this.customers.push({
        id: this.nextCustomerId++,
        kind: 'dine_in',
        group: pRig.group,
        rig: pRig,
        state: 'walking_in',
        pos: pPos,
        target: new THREE.Vector3(dt.pos.x + 1.15, 0.04, dt.pos.z),
        patience: maxPatience,
        maxPatience,
        orderValue: 0,
        orderItem,
        eatTimer: 0,
        tableIndex,
        seatSide: 1,
        isPartner: true,
        walkPhase: Math.random() * 6,
        bubble: pBubble,
        patienceBar: pBar,
        clickProxy: pProxy,
        servedHappy: false,
        speechLine: '',
        impatientSpoken: true,
        greetedNear: true,
        happyBubbleTimer: 0,
      });
    }
  }

  private removeCustomer(c: CustomerActor): void {
    this.scene.remove(c.group);
    c.patienceBar.texture.dispose();
    c.clickProxy.geometry.dispose();
    (c.clickProxy.material as THREE.Material).dispose();
    const idx = this.customers.indexOf(c);
    if (idx >= 0) this.customers.splice(idx, 1);
  }

  private triggerStaffWorkAnim(roleId: StaffRoleId, duration = 0.9): void {
    const member = this.bakers.find((b) => b.roleId === roleId);
    if (member) member.workAnimTimer = Math.max(member.workAnimTimer, duration);
  }

  private updateStaffAutoTasks(dt: number): void {
    if (!this.staffAutoWork || this.phase !== 'playing') return;

    // Cashier keeps queued bills happy while waiting for the manager to walk near register
    if (this.isStaffRoleUnlocked('cashier')) {
      const cashQueue = this.customers.filter((c) => c.state === 'to_cash');
      if (cashQueue.length > 0) {
        for (const c of cashQueue) {
          c.patience = Math.min(c.maxPatience, c.patience + dt * 0.95);
        }
        this.triggerStaffWorkAnim('cashier', 0.5);
      }
    }

    this.staffTaskTimer -= dt;
    if (this.staffTaskTimer > 0) return;
    this.staffTaskTimer = 1.45 / this.serveSpeedMultiplier();

    const mult = this.speedMultiplier();

    // 1. Kitchen Bread Baker (Stage 2+): mix -> sheet/proof -> bake
    if (this.isStaffRoleUnlocked('baker_bread')) {
    if (!this.mixerBusy && this.rawDoughBatches < 3 && !this.canAffordIngredients(RECIPES.breadDough)) {
      this.consumeIngredients(RECIPES.breadDough);
      this.mixerBusy = true;
      this.mixerDuration = 3.4 / mult;
      this.mixerTimer = this.mixerDuration;
      this.mixerRig.doughBall.visible = true;
      this.triggerStaffWorkAnim('baker_bread', 1.2);
    } else if (!this.sheeterBusy && this.rawDoughBatches > 0 && this.proofedDoughBatches < 3) {
      this.rawDoughBatches--;
      this.sheeterBusy = true;
      this.sheeterDuration = 1.8 / mult;
      this.sheeterTimer = this.sheeterDuration;
      this.triggerStaffWorkAnim('baker_bread', 1.0);
    } else if (!this.prooferBusy && this.rawDoughBatches > 0 && this.proofedDoughBatches < 3) {
      this.rawDoughBatches--;
      this.prooferBusy = true;
      this.prooferDuration = 2.8 / mult;
      this.prooferTimer = this.prooferDuration;
      this.prooferRig.trayDoughs.forEach((d) => {
        d.visible = true;
        d.scale.set(1.6, 0.42, 0.9);
      });
      this.triggerStaffWorkAnim('baker_bread', 1.0);
    } else if (!this.ovenBreadBusy && this.proofedDoughBatches > 0 && this.shelfBread < 4) {
      this.proofedDoughBatches--;
      this.ovenBreadBusy = true;
      this.ovenBreadDuration = 4.2 / mult;
      this.ovenBreadTimer = this.ovenBreadDuration;
      this.ovenBreadRig.bakedItemLower.visible = true;
      this.ovenBreadRig.bakedItemUpper.visible = true;
      this.triggerStaffWorkAnim('baker_bread', 1.2);
    }
    }

    // 2. Kitchen Pastry Baker (Stage 3+): decorate -> frost -> bake sponge
    if (this.isStaffRoleUnlocked('baker_cake')) {
    const frostedTable = this.cakeTables.find((t) => this.isStationActive(t.id) && t.stage === 'frosted' && !t.busy);
    const bakedTable = this.cakeTables.find((t) => this.isStationActive(t.id) && t.stage === 'baked' && !t.busy);
    const openCakeTable = this.cakeTables.find((t) => this.isStationActive(t.id) && t.stage === 'empty' && !t.busy);
    if (frostedTable && !this.canAffordIngredients(RECIPES.decorateCake)) {
      this.consumeIngredients(RECIPES.decorateCake);
      frostedTable.busy = true;
      frostedTable.targetStage = 'decorated';
      frostedTable.duration = 2.4 / mult;
      frostedTable.timer = frostedTable.duration;
      this.triggerStaffWorkAnim('baker_cake', 1.2);
    } else if (bakedTable && !this.canAffordIngredients(RECIPES.frostCake)) {
      this.consumeIngredients(RECIPES.frostCake);
      bakedTable.busy = true;
      bakedTable.targetStage = 'frosted';
      bakedTable.duration = 2.6 / mult;
      bakedTable.timer = bakedTable.duration;
      this.triggerStaffWorkAnim('baker_cake', 1.2);
    } else if (!this.ovenCakeBusy && openCakeTable && this.shelfCakes < 3 && !this.canAffordIngredients(RECIPES.cakeSponge)) {
      this.consumeIngredients(RECIPES.cakeSponge);
      this.ovenCakeBusy = true;
      this.ovenCakeDuration = 4.2 / mult;
      this.ovenCakeTimer = this.ovenCakeDuration;
      this.ovenCakeRig.bakedItemLower.visible = true;
      this.triggerStaffWorkAnim('baker_cake', 1.2);
    }
    }

    // 3. Kitchen Hatch Baker (Stage 4+): transfer finished bread & cakes through pass-through hatch
    if (this.isStaffRoleUnlocked('baker_hatch') && (this.shelfBread > 0 || (this.shelfCakes > 0 && this.displayCakes < 6))) {
      let moved = false;
      if (this.shelfBread > 0) {
        this.breadReady += this.shelfBread * 4;
        this.shelfBread = 0;
        moved = true;
      }
      if (this.shelfCakes > 0 && this.displayCakes < 6) {
        const moveCakes = Math.min(6 - this.displayCakes, this.shelfCakes);
        this.displayCakes += moveCakes;
        this.shelfCakes -= moveCakes;
        moved = true;
      }
      if (moved) {
        this.hatchOpenTimer = 1.4;
        this.emitParticle(0, 1.5, -2.3, 'sparkle', 4);
        this.syncVisualStock();
        this.triggerStaffWorkAnim('baker_hatch', 1.0);
      }
    }

    // 4. Counter & Drinks Staff (Stage 3+): serve parcel & cake display guests, or pre-pack kraft bags
    if (this.isStaffRoleUnlocked('counter')) {
    const parcelWaiter = this.customers.find((c) => c.kind === 'parcel' && c.state === 'waiting');
    const cakeWaiter = this.customers.find((c) => c.kind === 'cake_display' && c.state === 'waiting');
    if (parcelWaiter && (this.packedParcels > 0 || this.breadReady > 0)) {
      if (this.packedParcels > 0) this.packedParcels--;
      else this.breadReady--;
      parcelWaiter.state = 'to_cash';
      parcelWaiter.patience = Math.min(parcelWaiter.maxPatience, parcelWaiter.patience + 8);
      parcelWaiter.bubble.material.map = this.getBubbleTex('pay', `₹${parcelWaiter.orderValue}`);
      parcelWaiter.bubble.material.needsUpdate = true;
      parcelWaiter.bubble.scale.set(1.55, 0.78, 1);
      this.updateCashQueuePositions();
      this.syncVisualStock();
      this.triggerStaffWorkAnim('counter', 1.0);
    } else if (cakeWaiter && this.displayCakes > 0) {
      this.displayCakes--;
      cakeWaiter.state = 'to_cash';
      cakeWaiter.patience = Math.min(cakeWaiter.maxPatience, cakeWaiter.patience + 10);
      cakeWaiter.bubble.material.map = this.getBubbleTex('pay', `₹${cakeWaiter.orderValue}`);
      cakeWaiter.bubble.material.needsUpdate = true;
      cakeWaiter.bubble.scale.set(1.55, 0.78, 1);
      this.updateCashQueuePositions();
      this.syncVisualStock();
      this.triggerStaffWorkAnim('counter', 1.0);
    } else if (this.breadReady > 2 && this.packedParcels < 4) {
      this.breadReady--;
      this.packedParcels++;
      this.syncVisualStock();
      this.triggerStaffWorkAnim('counter', 0.8);
    }
    }

      // 5. Traveler Window Attendant: serve waiting highway travelers if item in stock
    const traveler = this.isStaffRoleUnlocked('traveler')
      ? this.customers.find((c) => c.kind === 'traveler' && c.state === 'waiting')
      : undefined;
    if (traveler) {
      let served = false;
      if (traveler.orderItem === 'drink' && this.coldDrinks > 0) {
        this.coldDrinks--;
        const earned = traveler.orderValue + this.upgrades.bannerLevel * 5;
        this.cash += earned;
        this.revenue.coldDrinks += earned;
        this.servedOrders++;
        this.reputation = Math.min(5.0, Math.round((this.reputation + 0.04) * 100) / 100);
        this.audio.playCoin();
        this.emitParticle(traveler.pos.x, traveler.pos.y + 1.5, traveler.pos.z, 'sparkle', 6, 0x7ee2ff);
        this.addPopup(traveler.pos, `+₹${earned} Drink`, 'cyan');
        this.persist();
        served = true;
      } else if (traveler.orderItem === 'cake' && this.displayCakes > 0) {
        this.displayCakes--;
        this.collectSale('traveler', traveler.orderValue + this.upgrades.bannerLevel * 6, traveler.pos);
        served = true;
      } else if (traveler.orderItem === 'bread' && (this.breadReady > 0 || this.packedParcels > 0)) {
        if (this.breadReady > 0) this.breadReady--;
        else this.packedParcels--;
        this.collectSale('traveler', traveler.orderValue + this.upgrades.bannerLevel * 6, traveler.pos);
        served = true;
      }
      if (served) {
        traveler.servedHappy = true;
        traveler.state = 'leaving';
        traveler.target.set(traveler.pos.x > 0 ? 30 : -30, 0.04, 10.2);
        this.showHappyBubble(traveler);
        traveler.patienceBar.sprite.visible = false;
        this.syncVisualStock();
        this.triggerStaffWorkAnim('traveler', 1.1);
      }
    }
  }

  private updateNpcBakers(dt: number): void {
    for (let bi = 0; bi < this.bakers.length; bi++) {
      const b = this.bakers[bi];
      if (!b.rig.group.visible) continue;
      // Subtle breathing & gentle natural head-turn idle across all crew members
      b.rig.torso.scale.y = 1 + Math.sin(this.elapsedClock * 2.4 + bi * 1.1) * 0.015;
      b.rig.head.rotation.y = Math.sin(this.elapsedClock * 0.85 + bi * 2.1) * 0.14;
      if (b.workAnimTimer > 0) b.workAnimTimer = Math.max(0, b.workAnimTimer - dt);

      const breath = 1 + Math.sin(this.elapsedClock * 2.8 + b.speed) * 0.018;
      b.rig.torso.scale.y = breath;

      // Subtle head turn toward manager when nearby on the same side of the dividing wall
      const dxp = this.managerPos.x - b.rig.group.position.x;
      const dzp = this.managerPos.z - b.rig.group.position.z;
      const sameSide = (b.rig.group.position.z < -2.5) === (this.managerPos.z < -2.5);
      const playerNear = sameSide && Math.hypot(dxp, dzp) < 5.0;
      if (playerNear) {
        const angToPlayer = Math.atan2(dxp, dzp) - b.rig.group.rotation.y;
        const clamped = THREE.MathUtils.clamp(Math.atan2(Math.sin(angToPlayer), Math.cos(angToPlayer)), -0.65, 0.65);
        b.rig.head.rotation.y = THREE.MathUtils.damp(b.rig.head.rotation.y, clamped, 6, dt);
      } else {
        b.rig.head.rotation.y = THREE.MathUtils.damp(b.rig.head.rotation.y, Math.sin(this.elapsedClock * 0.9 + b.wpIndex) * 0.14, 4, dt);
      }

      // Dedicated Dining Busser / Cleaner logic: seeks & wipes dirty tables automatically
      if (b.roleId === 'busser' && this.staffAutoWork && this.phase === 'playing') {
        if (b.cleaningTableIdx >= 0) {
          const dtObj = this.dineTables[b.cleaningTableIdx];
          if (!dtObj || dtObj.status !== 'dirty') {
            b.cleaningTableIdx = -1;
            b.cleaningTimer = 0;
          } else {
            const tx = dtObj.pos.x;
            const tz = dtObj.pos.z + 1.25;
            const pos = b.rig.group.position;
            const dx = tx - pos.x;
            const dz = tz - pos.z;
            const dist = Math.hypot(dx, dz);
            b.rig.heldTray.visible = b.cleaningTimer > 0;
            if (dist > 0.25) {
              pos.x += (dx / dist) * (b.speed + 0.35) * dt;
              pos.z += (dz / dist) * (b.speed + 0.35) * dt;
              b.rig.group.rotation.y = Math.atan2(dx, dz);
              b.walkPhase += dt * 9.5;
              b.rig.legL.rotation.x = Math.sin(b.walkPhase) * 0.48;
              b.rig.legR.rotation.x = -Math.sin(b.walkPhase) * 0.48;
              b.rig.armL.rotation.x = -Math.sin(b.walkPhase) * 0.36;
              b.rig.armR.rotation.x = Math.sin(b.walkPhase) * 0.36;
            } else {
              b.rig.group.rotation.y = Math.PI;
              b.rig.legL.rotation.x = THREE.MathUtils.damp(b.rig.legL.rotation.x, 0, 10, dt);
              b.rig.legR.rotation.x = THREE.MathUtils.damp(b.rig.legR.rotation.x, 0, 10, dt);
              b.rig.armL.rotation.x = -0.65 + Math.sin(this.elapsedClock * 9.5) * 0.24;
              b.rig.armR.rotation.x = -0.65 - Math.sin(this.elapsedClock * 9.5) * 0.24;
              b.cleaningTimer += dt;
              if (b.cleaningTimer >= 1.05) {
                dtObj.rig.dirtyPlates.visible = false;
                dtObj.bubble.visible = false;
                const pay = dtObj.pendingPay;
                dtObj.pendingPay = 0;
                dtObj.status = 'empty';
                if (pay > 0) this.collectSale('dineIn', pay, dtObj.pos);
                this.audio.playPlateClear();
                b.cleaningTableIdx = -1;
                b.cleaningTimer = 0;
              }
            }
            continue;
          }
        } else {
          const dirtyIdx = this.dineTables.findIndex((t) => t.unlocked && t.status === 'dirty');
          if (dirtyIdx >= 0) {
            b.cleaningTableIdx = dirtyIdx;
            b.cleaningTimer = 0;
            continue;
          }
        }
      }

      const wp = b.waypoints[b.wpIndex];
      const workingNow = b.workAnimTimer > 0;
      b.rig.heldTray.visible = wp.carryTray && b.pauseTimer <= 0;

      if (b.pauseTimer > 0) {
        b.pauseTimer -= dt;
        b.rig.legL.rotation.x = THREE.MathUtils.damp(b.rig.legL.rotation.x, 0, 10, dt);
        b.rig.legR.rotation.x = THREE.MathUtils.damp(b.rig.legR.rotation.x, 0, 10, dt);
        b.rig.torso.rotation.y = THREE.MathUtils.damp(b.rig.torso.rotation.y, 0, 8, dt);
        const swingFreq = workingNow ? 9.5 : 5.5;
        const swingAmp = workingNow ? 0.28 : 0.14;
        b.rig.armL.rotation.x = -0.35 + Math.sin(this.elapsedClock * swingFreq + b.wpIndex) * swingAmp;
        b.rig.armR.rotation.x = -0.35 - Math.sin(this.elapsedClock * swingFreq + b.wpIndex) * swingAmp;
        b.rig.group.rotation.y = dampAngle(b.rig.group.rotation.y, wp.face, 7.5, dt);
        continue;
      }

      const pos = b.rig.group.position;
      const dx = wp.x - pos.x;
      const dz = wp.z - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.16) {
        pos.x += (dx / dist) * b.speed * dt;
        pos.z += (dz / dist) * b.speed * dt;
        b.rig.group.rotation.y = dampAngle(b.rig.group.rotation.y, Math.atan2(dx, dz), 9.0, dt);
        // Velocity-synced stride so feet never slide
        b.walkPhase += dt * (b.speed * 3.8);
        const legSwing = Math.sin(b.walkPhase) * 0.46;
        b.rig.legL.rotation.x = legSwing;
        b.rig.legR.rotation.x = -legSwing;
        b.rig.torso.rotation.y = Math.sin(b.walkPhase) * 0.06;
        if (wp.carryTray) {
          b.rig.armL.rotation.x = -1.02;
          b.rig.armR.rotation.x = -1.02;
        } else {
          b.rig.armL.rotation.x = -legSwing * 0.72;
          b.rig.armR.rotation.x = legSwing * 0.72;
        }
      } else {
        b.pauseTimer = wp.pause;
        b.wpIndex = (b.wpIndex + 1) % b.waypoints.length;
      }
    }
  }

  private updateSimulation(dt: number): void {
    this.elapsedClock += dt;
    this.festivalDecor?.update(this.elapsedClock);

    if (this.phase === 'title') {
      // Calm welcoming exterior view framing the compound walls, front facade, signage & pitched roof
      const sway = Math.sin(this.elapsedClock * 0.28) * 1.8;
      this.camera.position.set(1.8 + sway, 4.5, 20.0 + Math.cos(this.elapsedClock * 0.22) * 0.6);
      this.camera.lookAt(0.5, 3.7, 7.5);
    } else {
      this.updateManagerAndCamera(dt);
    }

    // Keep sky dome centered on camera
    this.skyDome.position.set(this.camera.position.x, 0, this.camera.position.z);

    // Always animate NPC staff crew, automatic task loops, cake turntables, dough sheeter, steam & traffic
    this.updateStaffAutoTasks(dt);
    this.updateNpcBakers(dt);

    this.cakeTables.forEach((ct) => {
      if (ct.stage !== 'empty' || ct.busy) {
        ct.rig.turntable.rotation.y += dt * (ct.busy ? 2.6 : 0.65);
      }
    });

    if (this.sheeterBusy) {
      this.sheeterRig.rollerTop.rotation.z += dt * 7;
      this.sheeterRig.rollerBot.rotation.z -= dt * 7;
      this.sheeterRig.doughSheet.position.x = Math.sin(this.elapsedClock * 6.5) * 0.72;
    } else {
      this.sheeterRig.rollerTop.rotation.z += dt * 0.8;
      this.sheeterRig.rollerBot.rotation.z -= dt * 0.8;
      this.sheeterRig.doughSheet.position.x = Math.sin(this.elapsedClock * 1.1) * 0.45;
    }

    // Gentle breeze sway on hanging exterior vertical flex banners
    for (let bi = 0; bi < this.shell.swayBanners.length; bi++) {
      const pivot = this.shell.swayBanners[bi];
      pivot.rotation.x = Math.sin(this.elapsedClock * 1.45 + bi * 1.35) * 0.045;
      pivot.rotation.z = Math.cos(this.elapsedClock * 1.1 + bi * 0.9) * 0.018;
    }

    this.steamEmitTimer -= dt;
    if (this.steamEmitTimer <= 0 && this.graphicsQuality !== 'low') {
      this.steamEmitTimer = this.ovenBreadBusy || this.ovenCakeBusy ? 0.22 : 0.6;
      this.emitParticle(-3.8, 4.4, -12.6, 'steam', 1);
      if (this.ovenCakeBusy) this.emitParticle(0.4, 4.4, -12.6, 'steam', 1);
      // Gentle wisps rising from fresh tea/coffee cups on occupied dining tables
      for (let ti = 0; ti < this.dineTables.length; ti++) {
        const dtObj = this.dineTables[ti];
        if (!dtObj.unlocked) continue;
        if (dtObj.rig.foodOnTable.visible && Math.random() < 0.45) {
          this.emitParticle(dtObj.pos.x - 0.48, 0.98, dtObj.pos.z - 0.22, 'steam', 1);
        }
        if (dtObj.rig.foodOnTable2.visible && Math.random() < 0.35) {
          this.emitParticle(dtObj.pos.x + 0.48, 0.98, dtObj.pos.z + 0.24, 'steam', 1);
        }
      }
    }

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

    this.updateTraffic(dt);

    if (this.phase !== 'playing') return;

    // ── CONTINUOUS AMBIENT DAY → GOLDEN EVENING → MORNING LOOP (no timer/reset) ──
    this.ambientClock = (this.ambientClock + dt) % AMBIENT_CYCLE_SECONDS;
    const cycle = this.ambientClock / AMBIENT_CYCLE_SECONDS; // 0..1 gentle loop
    const sunAngle = THREE.MathUtils.lerp(0.28, Math.PI - 0.28, cycle);
    this.sunLight.position.set(Math.cos(sunAngle) * 32, Math.max(12, 14 + Math.sin(sunAngle) * 20), 22);

    // Subtle warm dusk wave without getting too dark on phone screens
    const dusk = Math.max(0, Math.sin((cycle - 0.62) * Math.PI * 2.2)) * 0.55;
    this.bakeryDetails?.update(this.elapsedClock, dusk);
    this.sunLight.color.setHex(0xfff1d6).lerp(new THREE.Color(0xff9d5c), dusk);
    this.sunLight.intensity = 1.9 - dusk * 0.62;
    this.hemiLight.intensity = 0.94 - dusk * 0.22;
    this._skyColor.setHex(0xc4d8e6).lerp(new THREE.Color(0xe3a078), dusk);
    this._fogColor.setHex(0xe8dfd0).lerp(new THREE.Color(0xd99b76), dusk);

    this.scene.background = this._skyColor;
    if (this.scene.fog) {
      this.scene.fog.color.copy(this._fogColor);
    }
    this.shopLight1.intensity = 6.2 + dusk * 4.2;
    this.shopLight2.intensity = 6.4 + dusk * 4.2;
    this.visiLight.intensity = 3.0 + dusk * 1.8;
    this.shell.mainSignMat.emissiveIntensity = 0.48 + dusk * 0.65;
    this.shell.canopyMat.emissiveIntensity = 0.36 + dusk * 0.55;
    this.shell.entrySignMat.emissiveIntensity = 0.34 + dusk * 0.55;
    this.shell.streetConeMat.opacity = dusk * 0.2;
    if (this.neighborhood) {
      this.neighborhood.extraConeMat.opacity = dusk * 0.18;
    }
    for (const v of this.vehicles) {
      for (const cone of v.rig.headlightCones) {
        (cone.material as THREE.MeshBasicMaterial).opacity = dusk * 0.22;
        cone.visible = dusk > 0.1;
      }
    }

    // Swinging staff kitchen door opens smoothly when manager walks near (6.2, -2.5)
    const doorDist = Math.hypot(this.managerPos.x - 6.2, this.managerPos.z + 2.5);
    const doorTargetRot = doorDist < 2.6 ? -Math.PI * 0.48 : 0;
    this.shell.staffDoorPivot.rotation.y = THREE.MathUtils.damp(this.shell.staffDoorPivot.rotation.y, doorTargetRot, 8, dt);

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

    if (this.sheeterBusy) {
      this.sheeterTimer -= dt;
      const pct = 1 - Math.max(0, this.sheeterTimer) / this.sheeterDuration;
      this.sheeterProg.sprite.visible = true;
      drawProgressBar(this.sheeterProg.ctx, this.sheeterProg.texture, pct, '#e5b962');
      if (this.sheeterTimer <= 0) {
        this.sheeterBusy = false;
        this.sheeterProg.sprite.visible = false;
        this.proofedDoughBatches++;
        this.audio.playOvenDing();
        this.addPopup(this.sheeterRig.group.position, 'Sheeted & Ready!', 'gold');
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
      if (!this.breadBeepPlayed && pct >= 0.8) {
        this.breadBeepPlayed = true;
        this.audio.playOvenBeep();
      }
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
        this.emitParticle(0, 1.5, -2.5, 'sparkle', 5);
        this.addPopup(this.ovenBreadRig.group.position, 'Bread on Shelf!', 'gold');
      }
    } else {
      this.ovenBreadRig.glowMat.emissiveIntensity = 0.28;
    }

    if (this.ovenCakeBusy) {
      this.ovenCakeTimer -= dt;
      const pct = 1 - Math.max(0, this.ovenCakeTimer) / this.ovenCakeDuration;
      if (!this.cakeBeepPlayed && pct >= 0.8) {
        this.cakeBeepPlayed = true;
        this.audio.playOvenBeep();
      }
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

    this.ovenLight.intensity = this.ovenBreadBusy || this.ovenCakeBusy ? 6.2 + Math.sin(this.elapsedClock * 9) * 0.9 : 2.8;

    // ── RIVAL BAKERY ("ROYAL OVEN") ROLLING COMPETITION & PRESSURE EVENTS ──
    const cutoff = this.elapsedClock - 60;
    while (this.playerSalesLog.length > 0 && this.playerSalesLog[0].t < cutoff) this.playerSalesLog.shift();
    while (this.rivalSalesLog.length > 0 && this.rivalSalesLog[0].t < cutoff) this.rivalSalesLog.shift();

    this.rivalTickTimer -= dt;
    if (this.rivalTickTimer <= 0) {
      this.rivalTickTimer = 4.2 + Math.random() * 2.2;
      const isRivalPromo = this.activeEvent?.kind === 'rival_discount';
      const promoBoost = isRivalPromo
        ? this.activeEvent?.counterPromoActive
          ? 1.15
          : 1.5
        : 1.0;
      const rivalSale = Math.round((85 + Math.random() * 75) * promoBoost);
      this.rivalSalesLog.push({ t: this.elapsedClock, amount: rivalSale });
      if (isRivalPromo && this.activeEvent) {
        this.activeEvent.rivalPromoSales = (this.activeEvent.rivalPromoSales ?? 0) + rivalSale;
      }
    }

    if (this.activeEvent) {
      this.activeEvent.timeLeft = Math.max(0, this.activeEvent.timeLeft - dt);
      if (this.activeEvent.timeLeft <= 0) {
        if (this.activeEvent.kind === 'rival_discount') {
          const pSales = this.activeEvent.playerPromoSales ?? 0;
          const rSales = this.activeEvent.rivalPromoSales ?? 0;
          const beatRival =
            pSales >= rSales || (Boolean(this.activeEvent.counterPromoActive) && pSales >= 260);
          if (beatRival) {
            const bonus = this.activeEvent.bonus;
            this.cash += bonus;
            this.playerSalesLog.push({ t: this.elapsedClock, amount: bonus + 120 });
            this.reputation = Math.min(5.0, Math.round((this.reputation + 0.15) * 100) / 100);
            this.audio.playUpgrade();
            this.addPopup(this.managerPos, `Beat Royal Oven! +₹${bonus}`, 'gold');
            this.persist();
          } else {
            this.addPopup(this.managerPos, 'Royal Oven won rush', 'amber');
          }
        } else if (this.activeEvent.kind === 'festival_surge') {
          const hasDirty = this.dineTables.some((t) => t.unlocked && t.status === 'dirty');
          if (!hasDirty) {
            const bonus = this.activeEvent.bonus;
            this.cash += bonus;
            this.playerSalesLog.push({ t: this.elapsedClock, amount: bonus });
            this.reputation = Math.min(5.0, Math.round((this.reputation + 0.1) * 100) / 100);
            this.audio.playUpgrade();
            this.addPopup(this.managerPos, `Surge Bonus +₹${bonus}!`, 'gold');
            this.persist();
          }
        }
        this.activeEvent = null;
        this.nextEventTimer = 28 + Math.random() * 14;
      }
    } else {
      this.nextEventTimer -= dt;
      if (this.nextEventTimer <= 0) {
        const promoTitles = [
          'Royal Oven 20% Off Rush',
          'Royal Oven Buy-1-Get-1',
          'Royal Oven Fresh Bun Deal',
        ];
        const roll = Math.random();
        if (roll < 0.56) {
          const title = promoTitles[this.rivalPromoIdx % promoTitles.length];
          this.rivalPromoIdx++;
          this.activeEvent = {
            kind: 'rival_discount',
            label: title,
            timeLeft: 45,
            bonus: 280,
            counterPromoCost: 150,
            counterPromoActive: false,
            playerPromoSales: 0,
            rivalPromoSales: 0,
          };
          this.addPopup(this.managerPos, 'Rival 45s Promo!', 'amber');
        } else if (roll < 0.8) {
          const rushLabel =
            this.activeFestivalTheme === 'regular'
              ? 'Highway Traveler Surge'
              : `${FESTIVAL_LABELS[this.activeFestivalTheme]} Rush`;
          this.activeEvent = {
            kind: 'festival_surge',
            label: rushLabel,
            timeLeft: 28,
            bonus: 150,
          };
          this.addPopup(this.managerPos, rushLabel, 'cyan');
        } else {
          this.activeEvent = {
            kind: 'bulk_parcel',
            label: 'Bulk Parcel Order',
            timeLeft: 40,
            progress: 0,
            target: 3,
            bonus: 260,
          };
          this.addPopup(this.parcelRig.group.position, 'Bulk Order: 3 Parcels!', 'gold');
        }
      }
    }

    // ── SPECIAL CAKE ORDERS (strictly matched to real active festival date/theme) ──
    if (this.festivalOrder) {
      this.festivalOrder.timeLeft = Math.max(0, this.festivalOrder.timeLeft - dt);
      if (this.festivalOrder.timeLeft <= 0) {
        this.addPopup(this.parcelRig.group.position, `${this.festivalOrder.occasion} order expired`, 'amber');
        this.festivalOrder = null;
        this.nextFestivalTimer = 38 + Math.random() * 16;
      }
    } else {
      this.nextFestivalTimer -= dt;
      if (this.nextFestivalTimer <= 0) {
        const occasion =
          this.activeFestivalTheme === 'regular'
            ? 'Big Birthday'
            : FESTIVAL_LABELS[this.activeFestivalTheme];
        const payout = this.activeFestivalTheme === 'regular' ? 280 : 320;
        const repBonus = this.activeFestivalTheme === 'regular' ? 0.15 : 0.2;
        this.festivalOrder = {
          id: this.festivalOrderSeq++,
          occasion,
          stage: 'frost',
          timeLeft: 85,
          maxTime: 85,
          payout,
          repBonus,
        };
        this.audio.playRestock();
        this.addPopup(this.cakeTables[0].pos, `${occasion} Cake Order!`, 'gold');
      }
    }

    if (this.rivalSignMat) {
      const duskGlow = this.activeEvent?.kind === 'rival_discount' ? 0.95 : 0.45;
      this.rivalSignMat.emissiveIntensity = THREE.MathUtils.damp(this.rivalSignMat.emissiveIntensity, duskGlow, 4, dt);
    }

    // ── CONTINUOUS SPAWNERS (unlimited mode) ──
    const surgeBoost = this.activeEvent?.kind === 'festival_surge' ? 1.85 : this.activeEvent?.counterPromoActive ? 1.42 : 1.0;
    const bannerBoost = (1 + this.upgrades.bannerLevel * 0.25) * surgeBoost;
    this.travelerSpawnTimer -= dt * bannerBoost;
    if (this.travelerSpawnTimer <= 0) {
      this.travelerSpawnTimer = 6.8 + Math.random() * 2.2;
      this.spawnTraveler();
    }

    const walkinBoost = this.activeEvent?.kind === 'festival_surge' ? 1.35 : this.activeEvent?.counterPromoActive ? 1.32 : 1.0;
    this.walkinSpawnTimer -= dt * walkinBoost;
    if (this.walkinSpawnTimer <= 0) {
      this.walkinSpawnTimer = 5.0 + Math.random() * 1.8;
      this.spawnWalkIn();
    }

    // ── EXTERIOR-ONLY SOUNDBOX LOOP (strictly OFF unless physical 3D wall switch is ON, muted/stopped indoors) ──
    const soundboxGain =
      this.phase === 'playing' && this.soundboxEnabled ? this.getSoundboxProximity() : 0;
    const soundboxPlaying = this.audio.updateSoundboxLoop(soundboxGain);
    this.adAnnounceTimer -= dt;
    if (soundboxPlaying && this.adAnnounceTimer <= 0) {
      this.bakeryDetails?.triggerSoundboxPulse(3.2);
      this.adAnnounceTimer = 4.2;
    }

    this.updateCustomers(dt);

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }
  }

  private updateManagerAndCamera(dt: number): void {
    // Smooth exponential camera orbit damping
    this.camYaw = THREE.MathUtils.damp(this.camYaw, this.camYawTarget, 10, dt);
    this.camPitch = THREE.MathUtils.damp(this.camPitch, this.camPitchTarget, 10, dt);
    this.camPitch = THREE.MathUtils.clamp(this.camPitch, CAM_MIN_PITCH, CAM_MAX_PITCH);

    // Camera-basis horizontal axes
    _camForward.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw)).normalize();
    _camRight.set(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw)).normalize();

    // Combine touch virtual joystick + silent desktop WASD/Arrow fallback
    let ix = this.joyX;
    let iy = this.joyY; // +1 forward, -1 backward
    if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) iy += 1;
    if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) iy -= 1;
    if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) ix += 1;
    if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) ix -= 1;

    const maxSpeed = 4.4 * this.moveSpeedMultiplier();
    const deadZone = 0.14;
    const manualMag = Math.hypot(ix, iy);
    if (manualMag > deadZone) {
      // Cancel tap-to-walk target whenever player steers with joystick / keys
      this.walkTarget = null;
      this.pendingInteractId = null;
      this.walkTargetRing.visible = false;
      // Smooth dead-zone remap + clean speed cap at 1.0
      const remapped = Math.min(1, (manualMag - deadZone) / (1 - deadZone));
      const curvedMag = remapped * remapped * (3 - 2 * remapped);
      _v3
        .set(0, 0, 0)
        .addScaledVector(_camForward, iy / manualMag)
        .addScaledVector(_camRight, ix / manualMag)
        .multiplyScalar(maxSpeed * curvedMag);
    } else if (this.walkTarget) {
      const dx = this.walkTarget.x - this.managerPos.x;
      const dz = this.walkTarget.z - this.managerPos.z;
      const dist = Math.hypot(dx, dz);
      // Animate floor ring gently
      const pulse = 0.88 + Math.sin(this.elapsedClock * 6) * 0.14;
      this.walkTargetRing.scale.set(pulse, 1, pulse);
      if (dist > 0.35) {
        _v3.set((dx / dist) * maxSpeed, 0, (dz / dist) * maxSpeed);
      } else {
        _v3.set(0, 0, 0);
        this.walkTarget = null;
        this.walkTargetRing.visible = false;
        if (this.pendingInteractId) {
          const id = this.pendingInteractId;
          this.pendingInteractId = null;
          this.interactStation(id);
          this.pushHud(true);
        }
      }
    } else {
      _v3.set(0, 0, 0);
    }

    // Smooth acceleration & gentler deceleration damping for fluid thumb feel
    const velDamp = _v3.lengthSq() > 0.01 ? 10.5 : 8.5;
    this.managerVel.x = THREE.MathUtils.damp(this.managerVel.x, _v3.x, velDamp, dt);
    this.managerVel.z = THREE.MathUtils.damp(this.managerVel.z, _v3.z, velDamp, dt);

    // Slide-along-wall collision clamping across bakery, road & Kerala house yard across the road
    const nextX = THREE.MathUtils.clamp(this.managerPos.x + this.managerVel.x * dt, -25.0, 25.0);
    if (!this.isCollidingXZ(nextX, this.managerPos.z)) {
      this.managerPos.x = nextX;
    } else {
      this.managerVel.x = 0;
    }
    const nextZ = THREE.MathUtils.clamp(this.managerPos.z + this.managerVel.z * dt, -14.1, 30.5);
    if (!this.isCollidingXZ(this.managerPos.x, nextZ)) {
      this.managerPos.z = nextZ;
    } else {
      this.managerVel.z = 0;
    }
    // Smooth step-up elevation onto the Kerala house front sit-out veranda across the road (X: -4.1..7.3, Z: 28.2..31.0)
    let groundY = 0.04;
    if (this.managerPos.x >= -4.1 && this.managerPos.x <= 7.3) {
      if (this.managerPos.z >= 29.1 && this.managerPos.z <= 31.1) {
        groundY = 0.52;
      } else if (this.managerPos.z > 28.15 && this.managerPos.z < 29.1) {
        const t = (this.managerPos.z - 28.15) / (29.1 - 28.15);
        groundY = THREE.MathUtils.lerp(0.04, 0.52, t);
      }
    }
    this.managerPos.y = THREE.MathUtils.damp(this.managerPos.y, groundY, 16, dt);

    // Update Manager character transform, smooth shortest-arc turning & velocity-synced gait
    const speed = Math.hypot(this.managerVel.x, this.managerVel.z);
    if (speed > 0.16) {
      const targetYaw = Math.atan2(this.managerVel.x, this.managerVel.z);
      this.managerYaw = dampAngle(this.managerYaw, targetYaw, 10.5, dt);
      // Stride frequency proportional to actual speed so feet plant cleanly
      this.managerWalkPhase += dt * (speed * 2.35 + 1.2);
      const strideIndex = Math.floor(this.managerWalkPhase / Math.PI);
      if (strideIndex !== this.lastStrideIndex) {
        this.lastStrideIndex = strideIndex;
        if (speed > 0.55) {
          const onTile = this.managerPos.z < -2.5;
          this.audio.playFootstep(onTile);
        }
      }
      const strideAmt = Math.min(1, speed / 3.8);
      const swing = Math.sin(this.managerWalkPhase) * 0.52 * strideAmt;
      this.managerRig.legL.rotation.x = THREE.MathUtils.damp(this.managerRig.legL.rotation.x, swing, 16, dt);
      this.managerRig.legR.rotation.x = THREE.MathUtils.damp(this.managerRig.legR.rotation.x, -swing, 16, dt);
      this.managerRig.armL.rotation.x = THREE.MathUtils.damp(this.managerRig.armL.rotation.x, -swing * 0.68, 14, dt);
      this.managerRig.armR.rotation.x = THREE.MathUtils.damp(this.managerRig.armR.rotation.x, swing * 0.68, 14, dt);
      // Subtle hip bob & natural shoulder counter-sway
      const bob = Math.abs(Math.sin(this.managerWalkPhase)) * 0.032 * strideAmt;
      this.managerRig.pelvis.position.y = THREE.MathUtils.damp(this.managerRig.pelvis.position.y, 0.84 + bob, 14, dt);
      this.managerRig.pelvis.rotation.y = Math.sin(this.managerWalkPhase) * 0.05 * strideAmt;
      this.managerRig.torso.position.y = THREE.MathUtils.damp(this.managerRig.torso.position.y, 0.92 + bob * 1.1, 14, dt);
      this.managerRig.torso.rotation.y = -Math.sin(this.managerWalkPhase) * 0.075 * strideAmt;
      this.managerRig.torso.rotation.z = Math.cos(this.managerWalkPhase) * 0.025 * strideAmt;
    } else {
      // Smooth foot-planting settle damping to neutral idle stance
      this.managerRig.legL.rotation.x = THREE.MathUtils.damp(this.managerRig.legL.rotation.x, 0, 11, dt);
      this.managerRig.legR.rotation.x = THREE.MathUtils.damp(this.managerRig.legR.rotation.x, 0, 11, dt);
      this.managerRig.armL.rotation.x = THREE.MathUtils.damp(this.managerRig.armL.rotation.x, 0, 11, dt);
      this.managerRig.armR.rotation.x = THREE.MathUtils.damp(this.managerRig.armR.rotation.x, 0, 11, dt);
      this.managerRig.pelvis.position.y = THREE.MathUtils.damp(this.managerRig.pelvis.position.y, 0.84, 11, dt);
      this.managerRig.pelvis.rotation.y = THREE.MathUtils.damp(this.managerRig.pelvis.rotation.y, 0, 11, dt);
      this.managerRig.torso.position.y = THREE.MathUtils.damp(this.managerRig.torso.position.y, 0.92, 11, dt);
      this.managerRig.torso.rotation.y = THREE.MathUtils.damp(this.managerRig.torso.rotation.y, 0, 11, dt);
      this.managerRig.torso.rotation.z = THREE.MathUtils.damp(this.managerRig.torso.rotation.z, 0, 11, dt);
      this.managerRig.head.rotation.y = Math.sin(this.elapsedClock * 0.72) * 0.14;
    }
    if (speed > 0.16) {
      this.managerRig.head.rotation.y = THREE.MathUtils.damp(this.managerRig.head.rotation.y, 0, 8, dt);
    }
    this.managerRig.torso.scale.y = 1 + Math.sin(this.elapsedClock * 2.6) * 0.015;
    this.managerRig.group.position.set(
      Math.round(this.managerPos.x * 1000) / 1000,
      this.managerPos.y,
      Math.round(this.managerPos.z * 1000) / 1000,
    );
    this.managerRig.group.rotation.y = this.managerYaw;

    // ── SOFT THIRD-PERSON OVER-THE-SHOULDER FOLLOW CAMERA WITH WALL CLAMPING ──
    const anchorX = this.managerPos.x + _camRight.x * CAM_SHOULDER;
    const anchorY = 1.5 + this.managerPos.y;
    const anchorZ = this.managerPos.z + _camRight.z * CAM_SHOULDER;
    const horizDist = Math.cos(this.camPitch) * CAM_IDEAL_DIST;
    const idealX = anchorX - _camForward.x * horizDist;
    const idealY = anchorY + Math.sin(this.camPitch) * CAM_IDEAL_DIST + 0.55;
    const idealZ = anchorZ - _camForward.z * horizDist;

    // Step-march from shoulder anchor toward ideal camera position to prevent wall clipping
    let safeFrac = 1.0;
    const steps = 12;
    for (let i = 1; i <= steps; i++) {
      const f = i / steps;
      const sx = THREE.MathUtils.lerp(anchorX, idealX, f);
      const sz = THREE.MathUtils.lerp(anchorZ, idealZ, f);
      if (this.isCameraWallBlocked(sx, sz)) {
        safeFrac = Math.max(0.28, (i - 1) / steps);
        break;
      }
    }
    const targetDist = CAM_IDEAL_DIST * safeFrac;
    const dampSpeed = targetDist < this.camDistCurrent ? 14 : 5.5;
    this.camDistCurrent = THREE.MathUtils.damp(this.camDistCurrent, targetDist, dampSpeed, dt);
    const appliedFrac = this.camDistCurrent / CAM_IDEAL_DIST;

    _v3b.set(
      THREE.MathUtils.lerp(anchorX, idealX, appliedFrac),
      Math.max(1.25, THREE.MathUtils.lerp(anchorY, idealY, appliedFrac)),
      THREE.MathUtils.lerp(anchorZ, idealZ, appliedFrac),
    );
    this.camPosSmoothed.x = THREE.MathUtils.damp(this.camPosSmoothed.x, _v3b.x, 10, dt);
    this.camPosSmoothed.y = THREE.MathUtils.damp(this.camPosSmoothed.y, _v3b.y, 10, dt);
    this.camPosSmoothed.z = THREE.MathUtils.damp(this.camPosSmoothed.z, _v3b.z, 10, dt);

    const lookX = this.managerPos.x + _camForward.x * 1.45;
    const lookY = 1.42;
    const lookZ = this.managerPos.z + _camForward.z * 1.45;
    this.camLookSmoothed.x = THREE.MathUtils.damp(this.camLookSmoothed.x, lookX, 12, dt);
    this.camLookSmoothed.y = THREE.MathUtils.damp(this.camLookSmoothed.y, lookY, 12, dt);
    this.camLookSmoothed.z = THREE.MathUtils.damp(this.camLookSmoothed.z, lookZ, 12, dt);

    this.camera.position.copy(this.camPosSmoothed);
    this.camera.lookAt(this.camLookSmoothed);

    // Proximity staff badge & tight-radius human check-in clip
    this.nearBaker = null;
    {
      let bestDist = 4.2;
      for (const b of this.bakers) {
        if (!b.rig.group.visible) continue;
        const sameSide = (b.rig.group.position.z < -2.5) === (this.managerPos.z < -2.5);
        if (!sameSide) continue;
        const d = Math.hypot(b.rig.group.position.x - this.managerPos.x, b.rig.group.position.z - this.managerPos.z);
        if (d < bestDist) {
          bestDist = d;
          this.nearBaker = b;
        }
      }
      if (
        this.phase === 'playing' &&
        this.nearBaker &&
        bestDist <= STAFF_VOICE_RADIUS &&
        this.elapsedClock - this.nearBaker.lastVoiceAt >= 20
      ) {
        const distFactor = Math.max(0, 1 - bestDist / STAFF_VOICE_RADIUS);
        if (this.audio.playStaffCheckIn(distFactor)) {
          this.nearBaker.lastVoiceAt = this.elapsedClock;
        }
      }
    }

    // Auto-collect pending payments whenever Manager walks within 2.5m of the Cash Counter
    if (this.cashAutoCollectCooldown > 0) {
      this.cashAutoCollectCooldown = Math.max(0, this.cashAutoCollectCooldown - dt);
    }
    const distToCash = Math.hypot(
      this.managerPos.x - this.cashRig.group.position.x,
      this.managerPos.z - this.cashRig.group.position.z,
    );
    if (distToCash <= 2.5 && this.cashAutoCollectCooldown <= 0) {
      if (this.collectNextCashCustomer()) {
        this.cashAutoCollectCooldown = 0.36;
        this.pushHud(true);
      }
    }

    // Generous proximity station finder for the contextual manual Interact button
    // (Skip cash_counter since walking within 2.5m auto-collects payments cleanly)
    let bestId: StationId | null = null;
    let bestScore = Infinity;
    for (let i = 0; i < this.clickables.length; i++) {
      const c = this.clickables[i];
      if (c.id === 'cash_counter') continue;
      if (!this.isStationActive(c.id)) continue;
      c.bounds.getCenter(_boxCenter);
      const sameSide = (_boxCenter.z < -2.5) === (this.managerPos.z < -2.5) || c.id === 'pass_hatch';
      if (!sameSide) continue;
      const dx = _boxCenter.x - this.managerPos.x;
      const dz = _boxCenter.z - this.managerPos.z;
      const dist = Math.hypot(dx, dz);
      // Only show the physical Soundbox switch prompt when standing right up next to it indoors
      if (c.id === 'soundbox_switch') {
        if (this.managerPos.z >= 8.95 || dist > 2.25) continue;
      } else if (dist > 3.9) {
        continue;
      }
      if (dist < bestScore) {
        bestScore = dist;
        bestId = c.id;
      }
    }
    this.targetStationId = bestId;

    if (bestId) {
      const entry = this.clickables.find((c) => c.id === bestId);
      if (entry) {
        entry.bounds.getCenter(_boxCenter);
        entry.bounds.getSize(_boxSize);
        this.hoverOutline.position.copy(_boxCenter);
        this.hoverOutline.scale.copy(_boxSize).multiplyScalar(1.03);
        this.hoverOutline.visible = true;
      }
    } else {
      this.hoverOutline.visible = false;
    }

    // Optional Auto-Interact toggle when manager stands close to an actionable station
    if (this.autoInteractCooldown > 0) this.autoInteractCooldown = Math.max(0, this.autoInteractCooldown - dt);
    if (this.autoInteract && this.targetStationId && this.autoInteractCooldown <= 0 && speed < 1.2) {
      const isEatingTable = this.dineTables.some((t) => t.id === this.targetStationId && t.status === 'eating');
      const hint = this.getStationHint(this.targetStationId);
      if (hint.canAct && !isEatingTable && this.targetStationId !== 'soundbox_switch') {
        this.interactStation(this.targetStationId);
        this.autoInteractCooldown = 0.9;
        this.pushHud(true);
      }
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
        if (dist > 0.16) {
          const speed = c.state === 'leaving' ? 3.5 : 3.0;
          c.pos.x += (dx / dist) * speed * dt;
          c.pos.z += (dz / dist) * speed * dt;
          c.group.position.copy(c.pos);
          c.group.rotation.y = dampAngle(c.group.rotation.y, Math.atan2(dx, dz), 9.5, dt);
          c.walkPhase += dt * (speed * 2.95);
          const swing = Math.sin(c.walkPhase) * 0.44;
          c.rig.legL.rotation.x = swing;
          c.rig.legR.rotation.x = -swing;
          c.rig.armL.rotation.x = -swing * 0.74;
          c.rig.armR.rotation.x = swing * 0.74;
          c.rig.torso.rotation.y = Math.sin(c.walkPhase) * 0.05;
        } else {
          c.rig.legL.rotation.x = THREE.MathUtils.damp(c.rig.legL.rotation.x, 0, 12, dt);
          c.rig.legR.rotation.x = THREE.MathUtils.damp(c.rig.legR.rotation.x, 0, 12, dt);
          c.rig.armL.rotation.x = THREE.MathUtils.damp(c.rig.armL.rotation.x, 0, 12, dt);
          c.rig.armR.rotation.x = THREE.MathUtils.damp(c.rig.armR.rotation.x, 0, 12, dt);
          c.rig.torso.rotation.y = THREE.MathUtils.damp(c.rig.torso.rotation.y, 0, 12, dt);
          if (c.state === 'walking_in') {
            if (c.kind === 'dine_in' && c.tableIndex >= 0) {
              const dtObj = this.dineTables[c.tableIndex];
              c.state = 'eating';
              c.eatTimer = 6.5;
              c.group.position.set(dtObj.pos.x + c.seatSide * 1.15, -0.16, dtObj.pos.z);
              c.group.rotation.y = c.seatSide === -1 ? Math.PI / 2 : -Math.PI / 2;
              c.rig.legL.rotation.x = -Math.PI / 2.2;
              c.rig.legR.rotation.x = -Math.PI / 2.2;
              dtObj.status = 'eating';
              if (c.isPartner) {
                dtObj.rig.foodOnTable2.visible = true;
              } else {
                dtObj.rig.foodOnTable.visible = true;
                if (c.orderItem === 'cake' && this.displayCakes > 0) this.displayCakes--;
                else if (this.breadReady > 0) this.breadReady--;
                this.syncVisualStock();
              }
              c.bubble.visible = false;
              c.patienceBar.sprite.visible = false;
            } else {
              c.state = 'waiting';
              c.patienceBar.sprite.visible = true;
              c.group.rotation.y = Math.PI;
            }
          } else if (c.state === 'to_cash') {
            c.group.rotation.y = Math.PI;
            c.patienceBar.sprite.visible = true;
          } else if (c.state === 'leaving') {
            this.removeCustomer(c);
            continue;
          }
        }
      }

      if (c.state === 'leaving' && c.happyBubbleTimer > 0) {
        c.happyBubbleTimer -= dt;
        const dLeave = Math.hypot(this.managerPos.x - c.pos.x, this.managerPos.z - c.pos.z);
        c.bubble.visible =
          c.happyBubbleTimer > 0 &&
          this.isSameAcousticZone(this.managerPos.z, c.pos.z) &&
          dLeave <= CUSTOMER_BUBBLE_RADIUS;
      }

      // Subtle breathing, head turn & strict proximity bubbles + human voice clips
      c.rig.torso.scale.y = 1 + Math.sin(this.elapsedClock * 2.5 + c.id) * 0.016;
      if (c.state === 'waiting' || c.state === 'to_cash') {
        const dxp = this.managerPos.x - c.group.position.x;
        const dzp = this.managerPos.z - c.group.position.z;
        const distToMgr = Math.hypot(dxp, dzp);
        const inZone = this.isSameAcousticZone(this.managerPos.z, c.pos.z);
        if (inZone && distToMgr < 5.0) {
          const ang = Math.atan2(dxp, dzp) - c.group.rotation.y;
          const clamped = THREE.MathUtils.clamp(Math.atan2(Math.sin(ang), Math.cos(ang)), -0.6, 0.6);
          c.rig.head.rotation.y = THREE.MathUtils.damp(c.rig.head.rotation.y, clamped, 6, dt);
        } else {
          c.rig.head.rotation.y = THREE.MathUtils.damp(c.rig.head.rotation.y, 0, 4, dt);
        }
        c.bubble.visible = !c.isPartner && inZone && distToMgr <= CUSTOMER_BUBBLE_RADIUS;
        if (
          !c.greetedNear &&
          !c.isPartner &&
          c.state === 'waiting' &&
          inZone &&
          distToMgr <= CUSTOMER_VOICE_RADIUS &&
          c.patience / c.maxPatience >= 0.42
        ) {
          const slot: CustomerVoiceSlot =
            c.kind === 'parcel' ? 'parcel' : c.orderItem === 'cake' ? 'cake' : 'snacks';
          const distFactor = Math.max(0, 1 - distToMgr / CUSTOMER_VOICE_RADIUS);
          c.greetedNear = true;
          this.audio.playCustomerVoice(slot, distFactor);
        }
      }

      if (c.state === 'eating') {
        c.eatTimer -= dt;
        c.group.position.y = -0.16 + Math.abs(Math.sin(this.elapsedClock * 3.5 + c.id)) * 0.035;
        if (
          this.phase === 'playing' &&
          !c.isPartner &&
          !c.diningAsked &&
          this.isSameAcousticZone(this.managerPos.z, c.pos.z)
        ) {
          const dMeal = Math.hypot(this.managerPos.x - c.pos.x, this.managerPos.z - c.pos.z);
          if (dMeal <= CUSTOMER_VOICE_RADIUS) {
            const distFactor = Math.max(0.25, 1 - dMeal / CUSTOMER_VOICE_RADIUS);
            if (this.audio.playManagerToCustomer(distFactor, false)) {
              c.diningAsked = true;
            }
          }
        }
        if (c.eatTimer <= 0 && c.tableIndex >= 0) {
          const dtObj = this.dineTables[c.tableIndex];
          if (!c.isPartner) {
            dtObj.status = 'dirty';
            dtObj.pendingPay = c.orderValue + (Math.random() < 0.4 ? 25 : 0);
            dtObj.rig.foodOnTable.visible = false;
            dtObj.rig.foodOnTable2.visible = false;
            dtObj.rig.dirtyPlates.visible = true;
            dtObj.bubble.material.map = this.getBubbleTex('clear', `₹${dtObj.pendingPay}`);
            dtObj.bubble.material.needsUpdate = true;
            dtObj.bubble.visible = true;
          }
          c.rig.legL.rotation.x = 0;
          c.rig.legR.rotation.x = 0;
          c.group.position.y = 0.04;
          c.state = 'leaving';
          c.target.set(1.6, 0.04, 10.2);
          c.tableIndex = -1;
        }
        continue;
      }

      if ((c.state === 'waiting' || c.state === 'to_cash') && !c.isPartner) {
        const rushMult =
          this.activeEvent?.kind === 'festival_surge' || this.activeEvent?.kind === 'rival_discount'
            ? 1.22
            : 1.0;
        const cashierCalm = c.state === 'to_cash' && this.isStaffRoleUnlocked('cashier') ? 0.78 : 1.0;
        c.patience -= dt * rushMult * cashierCalm;
        const pct = Math.max(0, c.patience / c.maxPatience);
        const col = pct > 0.5 ? '#3aa85e' : pct > 0.25 ? '#e8a838' : '#d63e34';
        drawProgressBar(c.patienceBar.ctx, c.patienceBar.texture, pct, col);

        if (pct < 0.42) {
          if (!c.bubble.userData.impatient) {
            c.bubble.userData.impatient = true;
            const impLine = MALAYALAM_CUSTOMER_LINES.impatient[0];
            const mat = c.bubble.material as THREE.SpriteMaterial;
            mat.map = this.getBubbleTex('impatient', `₹${c.orderValue}`, impLine);
            mat.needsUpdate = true;
            c.bubble.scale.set(2.05, 0.74, 1);
          }
          if (!c.impatientSpoken) {
            const dist = Math.hypot(this.managerPos.x - c.pos.x, this.managerPos.z - c.pos.z);
            const inZone = this.isSameAcousticZone(this.managerPos.z, c.pos.z);
            if (inZone && dist <= CUSTOMER_VOICE_RADIUS) {
              c.impatientSpoken = true;
              const distFactor = Math.max(0, 1 - dist / CUSTOMER_VOICE_RADIUS);
              this.audio.playCustomerVoice('waiting', distFactor);
            }
          }
        }

        if (c.patience <= 0) {
          this.reputation = Math.max(1.0, Math.round((this.reputation - 0.08) * 100) / 100);
          this.audio.playMiss();
          this.addPopup(c.pos, 'Left impatient!', 'red');
          c.bubble.visible = false;
          c.patienceBar.sprite.visible = false;
          c.state = 'leaving';
          c.target.set(c.kind === 'traveler' ? -30 : 1.6, 0.04, 10.2);
          this.updateCashQueuePositions();
        }
      }
    }
  }

  private updateTraffic(dt: number): void {
    const colors = [0xb34338, 0x3b6c8d, 0xdec995, 0x457051, 0xd9843b, 0x6e4b7d];
    const hasWaitingTraveler = this.customers.some((c) => c.kind === 'traveler' && c.state === 'waiting');
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      const nearWindow = v.laneZ < 16.0 && Math.abs(v.rig.group.position.x + 12.0) < 2.6;
      const braking = v.kind === 'scooter' && nearWindow && hasWaitingTraveler && v.stopTimer < 2.2;
      if (braking) {
        v.speed = THREE.MathUtils.damp(v.speed, 0.6, 5, dt);
        v.stopTimer += dt;
        v.rig.tailMat.emissiveIntensity = 1.65;
      } else {
        v.speed = THREE.MathUtils.damp(v.speed, v.baseSpeed, 3.5, dt);
        v.rig.tailMat.emissiveIntensity = 0.45;
      }
      v.rig.group.position.x += v.dir * v.speed * dt;
      // Rotate wheels realistically matching speed
      const wheelRot = v.speed * dt * 2.5;
      for (const w of v.rig.wheels) {
        w.rotation.z -= wheelRot;
      }
      if (Math.abs(v.rig.group.position.x) > 52) {
        this.scene.remove(v.rig.group);
        this.vehicles.splice(i, 1);
      }
    }
    this.trafficSpawnTimer -= dt;
    // Mobile anti-lag cap: max 4–5 simultaneous passing vehicles
    const maxTraffic = Math.min(5, 4 + (this.upgrades.bannerLevel >= 2 ? 1 : 0));
    if (this.trafficSpawnTimer <= 0 && this.vehicles.length < maxTraffic) {
      this.trafficSpawnTimer = 2.4 + Math.random() * 2.4;
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const roll = Math.random();
      const kind: TrafficVehicle['kind'] = roll < 0.34 ? 'scooter' : roll < 0.55 ? 'van' : roll < 0.78 ? 'suv' : 'car';
      const rig = buildVehicle(kind, colors[Math.floor(Math.random() * colors.length)], this.mats);
      const laneZ = dir === 1 ? 19.3 : 14.8;
      rig.group.position.set(dir === 1 ? -48 : 48, 0.02, laneZ);
      rig.group.rotation.y = dir === 1 ? 0 : Math.PI;
      this.scene.add(rig.group);
      const baseSpeed = kind === 'scooter' ? 6.8 : kind === 'van' ? 7.4 : kind === 'suv' ? 8.3 : 9.0;
      this.vehicles.push({
        rig,
        kind,
        laneZ,
        dir,
        speed: baseSpeed + Math.random() * 1.4,
        baseSpeed,
        stoppingAtWindow: false,
        stopTimer: 0,
      });
    }
  }

  private persist(): void {
    saveProgress({
      cash: Math.round(this.cash),
      reputation: this.reputation,
      servedOrders: this.servedOrders,
      upgrades: { ...this.upgrades },
      ingredients: { ...this.ingredients },
      coldDrinks: this.coldDrinks,
      muted: this.audio.isMuted(),
      soundVolume: this.soundVolume,
      autoInteract: this.autoInteract,
      staffAutoWork: this.staffAutoWork,
      graphicsQuality: this.graphicsQuality,
      managerAppearance: { ...this.managerAppearance },
      staffUniform: this.staffUniform,
      unlockedStaffUniforms: [...this.unlockedStaffUniforms],
      festivalOverride: this.festivalOverride,
      voiceAnnouncements: this.voiceAnnouncements,
    });
  }

  // ── PUBLIC MOBILE-FIRST UI API ──
  public startGame(): void {
    this.audio.unlock();
    this.audio.setMusicActive(true);
    this.audio.playStartAction();
    this.phase = 'playing';
    this.managerPos.set(1.6, 0.04, 4.9);
    this.managerYaw = Math.PI;
    this.camYaw = 0;
    this.camYawTarget = 0;
    this.camPitch = 0.2;
    this.camPitchTarget = 0.2;
    this.camDistCurrent = CAM_IDEAL_DIST;
    this.camPosSmoothed.set(1.86, 2.24, 8.45);
    this.camLookSmoothed.set(1.6, 1.42, 3.45);
    this.walkTarget = null;
    this.pendingInteractId = null;
    this.walkTargetRing.visible = false;
    this.travelerSpawnTimer = 1.6;
    this.walkinSpawnTimer = 2.4;
    this.syncVisualStock();
    this.pushHud(true);
  }

  public toggleMute(): void {
    this.audio.unlock();
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    this.persist();
    this.pushHud(true);
  }

  public toggleVoiceAnnouncements(): void {
    this.audio.unlock();
    this.voiceAnnouncements = !this.voiceAnnouncements;
    this.audio.setVoiceEnabled(this.voiceAnnouncements);
    this.audio.playClick();
    this.persist();
    this.pushHud(true);
  }

  public setAudioVolume(volume: number): void {
    this.audio.unlock();
    const clamped = THREE.MathUtils.clamp(volume, 0, 1);
    this.soundVolume = Math.round(clamped * 100) / 100;
    this.audio.setVolume(this.soundVolume);
    if (this.soundVolume > 0.02 && this.audio.isMuted()) {
      this.audio.setMuted(false);
    }
    this.persist();
    this.pushHud(true);
  }

  public toggleAutoInteract(): void {
    this.autoInteract = !this.autoInteract;
    this.audio.playClick();
    this.persist();
    this.pushHud(true);
  }

  public toggleStaffAutoWork(): void {
    this.staffAutoWork = !this.staffAutoWork;
    this.audio.playClick();
    this.persist();
    this.pushHud(true);
  }

  public setManagerAppearance(next: ManagerAppearance): void {
    this.managerAppearance = { ...next };
    this.managerRig.applyAppearance(this.managerAppearance);
    this.audio.playClick();
    this.persist();
    this.pushHud(true);
  }

  public setFestivalOverride(override: FestivalOverride): void {
    this.festivalOverride = override;
    this.activeFestivalTheme = resolveFestivalTheme(override);
    this.festivalDecor?.setTheme(this.activeFestivalTheme);
    // Keep any live HUD special order / surge label strictly matched to the 3D scene
    if (this.festivalOrder) {
      this.festivalOrder.occasion =
        this.activeFestivalTheme === 'regular'
          ? 'Big Birthday'
          : FESTIVAL_LABELS[this.activeFestivalTheme];
    }
    if (this.activeEvent?.kind === 'festival_surge') {
      this.activeEvent.label =
        this.activeFestivalTheme === 'regular'
          ? 'Highway Traveler Surge'
          : `${FESTIVAL_LABELS[this.activeFestivalTheme]} Rush`;
    }
    this.audio.playClick();
    this.persist();
    this.pushHud(true);
  }

  private applyStaffUniformColors(id: StaffUniformId): void {
    const def = STAFF_UNIFORMS.find((u) => u.id === id) ?? STAFF_UNIFORMS[0];
    this.staffUniformMats.coat.color.set(def.palette.coat);
    this.staffUniformMats.apron.color.set(def.palette.apron);
    this.staffUniformMats.scarf.color.set(def.palette.scarf);
    this.staffUniformMats.pants.color.set(def.palette.pants);
    this.staffUniformMats.cap.color.set(def.palette.cap);
  }

  public selectStaffUniform(id: StaffUniformId): void {
    const def = STAFF_UNIFORMS.find((u) => u.id === id);
    if (!def) return;
    const isUnlocked = this.unlockedStaffUniforms.includes(id);
    if (!isUnlocked) {
      if (this.cash < def.cost) {
        this.audio.playWarning();
        this.addPopup(this.managerPos, `Need ₹${def.cost}`, 'amber');
        return;
      }
      this.cash -= def.cost;
      this.unlockedStaffUniforms.push(id);
      this.audio.playUpgrade();
      this.addPopup(this.managerPos, `Unlocked ${def.label}!`, 'gold');
    } else {
      this.audio.playClick();
    }
    this.staffUniform = id;
    this.applyStaffUniformColors(id);
    this.persist();
    this.pushHud(true);
  }

  public launchCounterPromo(): void {
    if (!this.activeEvent || this.activeEvent.kind !== 'rival_discount') return;
    if (this.activeEvent.counterPromoActive) return;
    const cost = this.activeEvent.counterPromoCost ?? 150;
    if (this.cash < cost) {
      this.audio.playWarning();
      this.addPopup(this.managerPos, `Need ₹${cost} for promo!`, 'amber');
      return;
    }
    this.cash -= cost;
    this.activeEvent.counterPromoActive = true;
    // Immediately swing market momentum toward Golden Bakery
    this.playerSalesLog.push({ t: this.elapsedClock, amount: 240 });
    this.activeEvent.playerPromoSales = (this.activeEvent.playerPromoSales ?? 0) + 180;
    this.audio.playUpgrade();
    this.emitParticle(this.managerPos.x, 1.8, this.managerPos.z, 'sparkle', 14, 0xffe07a);
    this.addPopup(this.managerPos, 'Golden Counter-Promo Live!', 'gold');
    this.persist();
    this.pushHud(true);
  }

  public setJoystickInput(x: number, y: number): void {
    this.joyX = THREE.MathUtils.clamp(x, -1, 1);
    this.joyY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public setLookDelta(dx: number, dy: number): void {
    const sens = 0.0052;
    this.camYawTarget -= dx * sens;
    this.camPitchTarget = THREE.MathUtils.clamp(this.camPitchTarget + dy * sens * 0.72, CAM_MIN_PITCH, CAM_MAX_PITCH);
  }

  public interactNow(): void {
    this.audio.unlock();
    if (this.targetStationId) {
      const info = this.getStationHint(this.targetStationId);
      if (info.canAct || !this.nearBaker) {
        this.interactStation(this.targetStationId);
        this.pushHud(true);
        return;
      }
    }
    if (this.nearBaker) {
      this.audio.playManagerToStaff(1.0, true);
      this.nearBaker.lastVoiceAt = this.elapsedClock;
      this.pushHud(true);
    }
  }

  public setGraphicsQuality(quality: GraphicsQuality): void {
    this.applyGraphicsQuality(quality, true);
    this.pushHud(true);
  }

  private applyGraphicsQuality(quality: GraphicsQuality, save = true): void {
    this.graphicsQuality = quality;
    const maxDpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
    this.dynamicDpr = this.isSoftwareGl ? 1 : quality === 'low' ? 0.85 : maxDpr;
    this.renderer.setPixelRatio(this.dynamicDpr);

    const enableShadows = !this.isSoftwareGl && quality !== 'low';
    this.renderer.shadowMap.enabled = enableShadows;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    if (this.sunLight) {
      this.sunLight.castShadow = enableShadows;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      if (this.sunLight.shadow.map) {
        this.sunLight.shadow.map.dispose();
        this.sunLight.shadow.map = null;
      }
    }
    this.renderer.shadowMap.needsUpdate = enableShadows;
    this.renderer.setSize(this.container.clientWidth || window.innerWidth, this.container.clientHeight || window.innerHeight);
    if (save) this.persist();
  }

  public buyIngredient(key: IngredientKey): void {
    const def = INGREDIENT_CATALOG.find((i) => i.key === key);
    if (!def) return;
    if (this.cash < def.packCost) {
      this.audio.playWarning();
      return;
    }
    this.cash -= def.packCost;
    this.ingredients[key] += def.packQty;
    this.audio.playRestock();
    this.persist();
    this.pushHud(true);
  }

  public buyColdDrinks(): void {
    if (this.coldDrinks >= COLD_DRINK_RESTOCK.maxStock || this.cash < COLD_DRINK_RESTOCK.packCost) {
      this.audio.playWarning();
      return;
    }
    this.cash -= COLD_DRINK_RESTOCK.packCost;
    this.coldDrinks = Math.min(COLD_DRINK_RESTOCK.maxStock, this.coldDrinks + COLD_DRINK_RESTOCK.packQty);
    this.audio.playRestock();
    this.emitParticle(this.visiRig.group.position.x, 2.0, this.visiRig.group.position.z + 0.5, 'sparkle', 6, 0x7ee2ff);
    this.syncVisualStock();
    this.persist();
    this.pushHud(true);
  }

  public buySpeedUpgrade(kind: SpeedUpgradeKind): void {
    const level =
      kind === 'move'
        ? this.upgrades.moveSpeedLevel
        : kind === 'bake'
          ? this.upgrades.bakeSpeedLevel
          : this.upgrades.serveSpeedLevel;
    const costs = SPEED_UPGRADE_COSTS[kind];
    if (level >= costs.length) return;
    const cost = costs[level];
    if (this.cash < cost) {
      this.audio.playWarning();
      this.addPopup(this.managerPos, `Need ₹${cost}`, 'amber');
      return;
    }
    this.cash -= cost;
    if (kind === 'move') this.upgrades.moveSpeedLevel++;
    else if (kind === 'bake') this.upgrades.bakeSpeedLevel++;
    else this.upgrades.serveSpeedLevel++;
    this.audio.playUpgrade();
    this.emitParticle(this.managerPos.x, 1.7, this.managerPos.z, 'sparkle', 12, 0xffe07a);
    this.addPopup(
      this.managerPos,
      kind === 'move'
        ? `Walk Speed Lv ${this.upgrades.moveSpeedLevel}`
        : kind === 'bake'
          ? `Bake Speed Lv ${this.upgrades.bakeSpeedLevel}`
          : `Service Speed Lv ${this.upgrades.serveSpeedLevel}`,
      'gold',
    );
    this.persist();
    this.pushHud(true);
  }

  public buyUpgrade(kind: 'extraCakeTable' | 'banner' | 'dineTable'): void {
    if (kind === 'extraCakeTable' && !this.upgrades.extraCakeTable) {
      if (this.cash < UPGRADE_COSTS.extraCakeTable) return;
      this.cash -= UPGRADE_COSTS.extraCakeTable;
      this.upgrades.extraCakeTable = true;
      const t2 = this.cakeTables[1];
      if (t2) {
        t2.rig.group.visible = true;
        t2.rig.placeholder.visible = false;
        this.renderer.shadowMap.needsUpdate = true;
      }
    } else if (kind === 'banner' && this.upgrades.bannerLevel < 3) {
      const cost = UPGRADE_COSTS.banner[this.upgrades.bannerLevel];
      if (this.cash < cost) return;
      this.cash -= cost;
      this.upgrades.bannerLevel++;
      this.shell.roadsideHoarding.setLevel(this.upgrades.bannerLevel);
      this.renderer.shadowMap.needsUpdate = true;
    } else if (kind === 'dineTable' && this.upgrades.extraDineTables < 2) {
      const cost = UPGRADE_COSTS.dineTable[this.upgrades.extraDineTables];
      if (this.cash < cost) return;
      this.cash -= cost;
      this.upgrades.extraDineTables++;
      const targetIdx = 3 + this.upgrades.extraDineTables; // dine_5 (idx 4), dine_6 (idx 5)
      if (this.dineTables[targetIdx]) {
        this.dineTables[targetIdx].unlocked = true;
        this.dineTables[targetIdx].rig.group.visible = true;
        this.renderer.shadowMap.needsUpdate = true;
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
    // Throttle React HUD updates strictly to ~4 times/sec (240ms) for smooth mobile FPS
    if (!force && now - this.lastHudPush < 240) return;
    this.lastHudPush = now;

    let interactPrompt: InteractPrompt | null = null;
    let bakerBadge: BakerBadge | null = null;

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    if (this.phase === 'playing') {
      if (this.targetStationId) {
        const info = this.getStationHint(this.targetStationId);
        if (info.canAct || !this.nearBaker) {
          interactPrompt = {
            stationId: this.targetStationId,
            ...info,
          };
        }
      }
      if (this.nearBaker) {
        if (!interactPrompt) {
          interactPrompt = {
            stationId: 'oven_bread',
            label: this.nearBaker.name,
            action: 'Check In',
            detail: this.nearBaker.role,
            canAct: true,
          };
        }
        _v3b.copy(this.nearBaker.rig.group.position);
        _v3b.y += 2.25;
        _v3b.project(this.camera);
        if (_v3b.z > -1 && _v3b.z < 1) {
          bakerBadge = {
            name: this.nearBaker.name,
            role: this.nearBaker.role,
            x: Math.min(w - 110, Math.max(110, ((_v3b.x + 1) / 2) * w)),
            y: Math.max(68, (-(_v3b.y - 1) / 2) * h),
          };
        }
      }
    }

    const playerRev60 = this.playerSalesLog.reduce((s, e) => s + e.amount, 0);
    const rivalRev60 = this.rivalSalesLog.reduce((s, e) => s + e.amount, 0);
    const baseEdge = (this.reputation - 3.5) * 85;
    const total = Math.max(100, playerRev60 + baseEdge + rivalRev60);
    const playerShare = Math.round(
      THREE.MathUtils.clamp(((playerRev60 + baseEdge) / total) * 100, 18, 92),
    );
    const competition: CompetitionHud = {
      rivalName: 'Royal Oven',
      playerShare,
      playerRevenue60s: Math.round(playerRev60),
      rivalRevenue60s: Math.round(rivalRev60),
      leadStatus: playerShare >= 54 ? 'winning' : playerShare >= 44 ? 'close' : 'trailing',
      activeEvent: this.activeEvent ? { ...this.activeEvent } : null,
    };

    this.onHudUpdate({
      phase: this.phase,
      cash: Math.round(this.cash),
      reputation: this.reputation,
      muted: this.audio.isMuted(),
      soundVolume: this.soundVolume,
      voiceAnnouncements: this.voiceAnnouncements,
      autoInteract: this.autoInteract,
      staffAutoWork: this.staffAutoWork,
      graphicsQuality: this.graphicsQuality,
      managerAppearance: { ...this.managerAppearance },
      staffUniform: this.staffUniform,
      unlockedStaffUniforms: [...this.unlockedStaffUniforms],
      festivalOverride: this.festivalOverride,
      activeFestivalTheme: this.activeFestivalTheme,
      ingredients: { ...this.ingredients },
      coldDrinks: this.coldDrinks,
      upgrades: { ...this.upgrades },
      stock: {
        rawDough: this.rawDoughBatches,
        proofedDough: this.proofedDoughBatches,
        shelfBread: this.shelfBread,
        shelfCakes: this.shelfCakes,
        breadReady: this.breadReady,
        packedParcels: this.packedParcels,
        displayCakes: this.displayCakes,
        coldDrinks: this.coldDrinks,
      },
      servedOrders: this.servedOrders,
      competition,
      festivalOrder: this.festivalOrder ? { ...this.festivalOrder } : null,
      popups: this.popups.map((p) => ({ id: p.id, text: p.text, x: p.x, y: p.y, tone: p.tone })),
      interactPrompt,
      bakerBadge,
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

    // Pause background traffic, customer AI, timers & rendering when browser tab is hidden
    if (this.isTabHidden || document.hidden) {
      this.scheduleNextFrame();
      return;
    }

    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    // Dynamic resolution scaling for steady 60 FPS on mid-range phones (DPR strictly 0.85..1.25)
    if (!this.isSoftwareGl && this.graphicsQuality !== 'low' && rawDt < 0.25) {
      this.perfAccumTime += rawDt;
      this.perfAccumFrames++;
      if (this.perfAccumTime >= 1.1) {
        const avgFps = this.perfAccumFrames / this.perfAccumTime;
        const maxDpr = Math.min(window.devicePixelRatio || 1, 1.25);
        let nextDpr = this.dynamicDpr;
        if (avgFps < 45 && this.dynamicDpr > 0.85) {
          nextDpr = Math.max(0.85, Math.round((this.dynamicDpr - 0.1) * 100) / 100);
        } else if (avgFps > 56 && this.dynamicDpr < maxDpr) {
          nextDpr = Math.min(maxDpr, Math.round((this.dynamicDpr + 0.05) * 100) / 100);
        }
        if (nextDpr !== this.dynamicDpr) {
          this.dynamicDpr = nextDpr;
          this.renderer.setPixelRatio(this.dynamicDpr);
        }
        this.perfAccumTime = 0;
        this.perfAccumFrames = 0;
      }
    }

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
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('pointercancel', this.handlePointerUp);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);

    // Thorough GPU cleanup of unique geometries, materials & PBR maps
    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    const disposedTex = new Set<THREE.Texture>();
    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
        disposedGeos.add(mesh.geometry);
        mesh.geometry.dispose();
      }
      const mat = mesh.material;
      if (!mat) return;
      const list = Array.isArray(mat) ? mat : [mat];
      for (const m of list) {
        if (disposedMats.has(m)) continue;
        disposedMats.add(m);
        const std = m as THREE.MeshStandardMaterial;
        for (const tex of [std.map, std.roughnessMap, std.bumpMap, std.emissiveMap]) {
          if (tex && !disposedTex.has(tex)) {
            disposedTex.add(tex);
            tex.dispose();
          }
        }
        m.dispose();
      }
    });

    this.bubbleTexCache.forEach((t) => t.dispose());
    this.bubbleTexCache.clear();
    this.steamTex.dispose();
    this.festivalDecor?.dispose();
    this.festivalDecor = null;
    this.bakeryDetails = null;
    this.audio.dispose();
    clearExpansionCaches();
    if (this.pmremRT) {
      this.pmremRT.dispose();
      this.pmremRT = null;
    }
    this.scene.environment = null;
    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
