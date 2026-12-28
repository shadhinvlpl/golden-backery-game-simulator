import * as THREE from 'three';
import {
  createAwningStripeTexture,
  createCanopySignTexture,
  createChalkboardTexture,
  createKitchenTileTexture,
  createMainSignTexture,
  createPlasterTexture,
  createRoadsideHoardingTexture,
  createRoadTexture,
  createSoftShadowTexture,
  createSubwayTileTexture,
  createVerticalBannerTexture,
  createWoodFloorTexture,
} from './textures';

export interface MaterialLibrary {
  creamPlaster: THREE.MeshStandardMaterial;
  subwayTile: THREE.MeshStandardMaterial;
  kitchenFloor: THREE.MeshStandardMaterial;
  woodFloor: THREE.MeshStandardMaterial;
  darkWood: THREE.MeshStandardMaterial;
  warmWood: THREE.MeshStandardMaterial;
  lightOak: THREE.MeshStandardMaterial;
  stainless: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  ovenGlow: THREE.MeshStandardMaterial;
  ovenGlass: THREE.MeshPhysicalMaterial;
  counterGlass: THREE.MeshPhysicalMaterial;
  marble: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  awningStripe: THREE.MeshStandardMaterial;
  roadAsphalt: THREE.MeshStandardMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  kraftPaper: THREE.MeshStandardMaterial;
  cakeBoxCream: THREE.MeshStandardMaterial;
  cakeBoxRibbon: THREE.MeshStandardMaterial;
  sponge: THREE.MeshStandardMaterial;
  frostingPink: THREE.MeshStandardMaterial;
  frostingCream: THREE.MeshStandardMaterial;
  frostingChoco: THREE.MeshStandardMaterial;
  berryRed: THREE.MeshStandardMaterial;
  goldTopper: THREE.MeshStandardMaterial;
  breadCrust: THREE.MeshStandardMaterial;
  doughMat: THREE.MeshStandardMaterial;
  ceramicPlate: THREE.MeshStandardMaterial;
  shadowPlane: THREE.MeshBasicMaterial;
  softShadowTex: THREE.CanvasTexture;
}

export function createMaterials(maxAnisotropy: number, isSoftwareGl: boolean): MaterialLibrary {
  const plasterTex = createPlasterTexture(maxAnisotropy);
  const subwayTex = createSubwayTileTexture(maxAnisotropy);
  const kitchenTileTex = createKitchenTileTexture(maxAnisotropy);
  const woodFloorTex = createWoodFloorTexture(maxAnisotropy);
  const awningTex = createAwningStripeTexture(maxAnisotropy);
  const roadTex = createRoadTexture(maxAnisotropy);
  const softShadowTex = createSoftShadowTexture();

  return {
    creamPlaster: new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.88, metalness: 0.02 }),
    subwayTile: new THREE.MeshStandardMaterial({ map: subwayTex, roughness: 0.35, metalness: 0.05 }),
    kitchenFloor: new THREE.MeshStandardMaterial({ map: kitchenTileTex, roughness: 0.42, metalness: 0.04 }),
    woodFloor: new THREE.MeshStandardMaterial({ map: woodFloorTex, roughness: 0.56, metalness: 0.03 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x4f301e, roughness: 0.55, metalness: 0.04 }),
    warmWood: new THREE.MeshStandardMaterial({ color: 0x8a5632, roughness: 0.5, metalness: 0.04 }),
    lightOak: new THREE.MeshStandardMaterial({ color: 0xc8925c, roughness: 0.62, metalness: 0.02 }),
    stainless: new THREE.MeshStandardMaterial({ color: 0xcbd2da, roughness: 0.24, metalness: 0.86 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.42, metalness: 0.78 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd9a84c, roughness: 0.22, metalness: 0.92 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb86d42, roughness: 0.26, metalness: 0.88 }),
    ovenGlow: new THREE.MeshStandardMaterial({
      color: 0xff9a36,
      emissive: 0xff6208,
      emissiveIntensity: 1.5,
      roughness: 0.3,
    }),
    ovenGlass: new THREE.MeshPhysicalMaterial({
      color: 0xffb86a,
      emissive: 0xff6a14,
      emissiveIntensity: 0.55,
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.78,
    }),
    counterGlass: new THREE.MeshPhysicalMaterial({
      color: 0xeef6ff,
      roughness: 0.06,
      metalness: 0.0,
      transparent: true,
      opacity: isSoftwareGl ? 0.32 : 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      ior: 1.52,
      depthWrite: false,
    }),
    marble: new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.28, metalness: 0.06 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0x9f3f2d, roughness: 0.72, metalness: 0.02 }),
    awningStripe: new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.78, metalness: 0.02, side: THREE.DoubleSide }),
    roadAsphalt: new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.88, metalness: 0.02 }),
    sidewalk: new THREE.MeshStandardMaterial({ color: 0xd2c8ba, roughness: 0.84, metalness: 0.02 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x769959, roughness: 0.92, metalness: 0.0 }),
    kraftPaper: new THREE.MeshStandardMaterial({ color: 0xc2935e, roughness: 0.88, metalness: 0.0 }),
    cakeBoxCream: new THREE.MeshStandardMaterial({ color: 0xf8f0e2, roughness: 0.78, metalness: 0.0 }),
    cakeBoxRibbon: new THREE.MeshStandardMaterial({ color: 0xa7352e, roughness: 0.45, metalness: 0.1 }),
    sponge: new THREE.MeshStandardMaterial({ color: 0xdba04a, roughness: 0.82, metalness: 0.0 }),
    frostingPink: new THREE.MeshStandardMaterial({ color: 0xf29cb0, roughness: 0.42, metalness: 0.02 }),
    frostingCream: new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.45, metalness: 0.02 }),
    frostingChoco: new THREE.MeshStandardMaterial({ color: 0x563222, roughness: 0.36, metalness: 0.06 }),
    berryRed: new THREE.MeshStandardMaterial({ color: 0xc92539, roughness: 0.28, metalness: 0.05 }),
    goldTopper: new THREE.MeshStandardMaterial({ color: 0xf2c14e, roughness: 0.2, metalness: 0.95 }),
    breadCrust: new THREE.MeshStandardMaterial({ color: 0xc47a2c, roughness: 0.78, metalness: 0.0 }),
    doughMat: new THREE.MeshStandardMaterial({ color: 0xf2e2be, roughness: 0.85, metalness: 0.0 }),
    ceramicPlate: new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.24, metalness: 0.05 }),
    shadowPlane: new THREE.MeshBasicMaterial({
      map: softShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.48,
    }),
    softShadowTex,
  };
}

function addShadow(parent: THREE.Object3D, w: number, d: number, mat: THREE.MeshBasicMaterial, y = 0.06): void {
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  s.rotation.x = -Math.PI / 2;
  s.position.y = y;
  parent.add(s);
}

function setShadow(obj: THREE.Object3D, cast = true, receive = true): void {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      if (m.material instanceof THREE.MeshBasicMaterial) return;
      m.castShadow = cast;
      m.receiveShadow = receive;
    }
  });
}

/** Decorative rounded cake model with stage visibility (0=none, 1=baked, 2=frosted, 3=decorated) */
export function buildStageCake(mats: MaterialLibrary, variant = 0): {
  group: THREE.Group;
  sponge: THREE.Group;
  frosting: THREE.Group;
  decor: THREE.Group;
} {
  const group = new THREE.Group();
  const frostMat = variant % 3 === 0 ? mats.frostingPink : variant % 3 === 1 ? mats.frostingChoco : mats.frostingCream;

  const sponge = new THREE.Group();
  const layer1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.33, 0.16, 18), mats.sponge);
  layer1.position.y = 0.08;
  const layer2 = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.32, 0.14, 18), mats.sponge);
  layer2.position.y = 0.24;
  sponge.add(layer1, layer2);

  const frosting = new THREE.Group();
  const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.345, 0.33, 20), frostMat);
  coat.position.y = 0.165;
  const topLip = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 20), mats.frostingCream);
  topLip.rotation.x = Math.PI / 2;
  topLip.position.y = 0.32;
  frosting.add(coat, topLip);

  const decor = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const rosette = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mats.frostingCream);
    rosette.scale.y = 0.72;
    rosette.position.set(Math.cos(angle) * 0.23, 0.35, Math.sin(angle) * 0.23);
    decor.add(rosette);
    if (i % 2 === 0) {
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), mats.berryRed);
      berry.position.set(Math.cos(angle) * 0.23, 0.4, Math.sin(angle) * 0.23);
      decor.add(berry);
    }
  }
  const topperStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), mats.goldTopper);
  topperStem.position.y = 0.43;
  const topperRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 6, 16), mats.goldTopper);
  topperRing.position.y = 0.56;
  decor.add(topperStem, topperRing);

  group.add(sponge, frosting, decor);
  setShadow(group, true, true);
  return { group, sponge, frosting, decor };
}

export function buildBreadLoaf(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.26), mats.breadCrust);
  base.position.y = 0.08;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), mats.breadCrust);
  dome.scale.set(1.65, 0.78, 0.96);
  dome.position.y = 0.16;
  // Golden score lines
  const score1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.18), mats.doughMat);
  score1.position.set(-0.08, 0.26, 0);
  score1.rotation.y = 0.35;
  const score2 = score1.clone();
  score2.position.x = 0.08;
  g.add(base, dome, score1, score2);
  setShadow(g, true, false);
  return g;
}

export function buildKraftBag(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.22), mats.kraftPaper);
  body.position.y = 0.19;
  const fold = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.05, 0.23), mats.warmWood);
  fold.position.y = 0.38;
  const handle1 = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12, Math.PI), mats.darkWood);
  handle1.position.set(0, 0.4, 0.06);
  const handle2 = handle1.clone();
  handle2.position.z = -0.06;
  const sticker = new THREE.Mesh(new THREE.CircleGeometry(0.055, 12), mats.cakeBoxRibbon);
  sticker.position.set(0, 0.21, 0.112);
  g.add(body, fold, handle1, handle2, sticker);
  setShadow(g, true, false);
  return g;
}

export function buildRibbonCakeBox(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.56), mats.cakeBoxCream);
  box.position.y = 0.17;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.07, 0.59), mats.cakeBoxCream);
  lid.position.y = 0.34;
  const ribbonX = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.39, 0.06), mats.cakeBoxRibbon);
  ribbonX.position.y = 0.195;
  const ribbonZ = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.39, 0.6), mats.cakeBoxRibbon);
  ribbonZ.position.y = 0.195;
  const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12), mats.goldTopper);
  bowL.position.set(-0.07, 0.42, 0);
  bowL.rotation.z = 0.35;
  const bowR = bowL.clone();
  bowR.position.x = 0.07;
  bowR.rotation.z = -0.35;
  g.add(box, lid, ribbonX, ribbonZ, bowL, bowR);
  setShadow(g, true, false);
  return g;
}

export function buildSpiralMixer(mats: MaterialLibrary): {
  group: THREE.Group;
  bowl: THREE.Group;
  hook: THREE.Object3D;
  doughBall: THREE.Mesh;
} {
  const group = new THREE.Group();
  addShadow(group, 1.8, 1.6, mats.shadowPlane);

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 1.25), mats.stainless);
  base.position.y = 0.11;
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.5, 0.58), mats.creamPlaster);
  pillar.position.set(0, 0.92, -0.32);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 1.15), mats.creamPlaster);
  head.position.set(0, 1.58, 0.0);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 1.17), mats.terracotta);
  trim.position.set(0, 1.42, 0.0);

  // Control dial panel
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.06), mats.darkSteel);
  panel.position.set(0.3, 1.18, 0.0);
  panel.rotation.y = Math.PI / 2;
  const btnGreen = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 10), new THREE.MeshStandardMaterial({ color: 0x3b9a58, roughness: 0.4 }));
  btnGreen.rotation.z = Math.PI / 2;
  btnGreen.position.set(0.33, 1.21, 0.06);
  const btnRed = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 10), mats.terracotta);
  btnRed.rotation.z = Math.PI / 2;
  btnRed.position.set(0.33, 1.21, -0.06);

  // Spinning stainless bowl
  const bowl = new THREE.Group();
  bowl.position.set(0, 0.22, 0.26);
  const bowlWall = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.42, 0.62, 20, 1, true), mats.stainless);
  bowlWall.position.y = 0.31;
  bowlWall.material = mats.stainless.clone();
  bowlWall.material.side = THREE.DoubleSide;
  const bowlBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 20), mats.stainless);
  bowlBottom.position.y = 0.03;
  const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.032, 8, 24), mats.stainless);
  bowlRim.rotation.x = Math.PI / 2;
  bowlRim.position.y = 0.62;
  bowl.add(bowlWall, bowlBottom, bowlRim);

  const doughBall = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), mats.doughMat);
  doughBall.scale.set(1.0, 0.62, 1.0);
  doughBall.position.y = 0.26;
  doughBall.visible = false;
  bowl.add(doughBall);

  // Spiral mixing hook
  const hook = new THREE.Group();
  hook.position.set(0, 1.38, 0.26);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.56, 8), mats.stainless);
  shaft.position.y = -0.28;
  const spiral = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 16, Math.PI * 1.4), mats.stainless);
  spiral.position.set(0.04, -0.62, 0);
  hook.add(shaft, spiral);

  group.add(base, pillar, head, trim, panel, btnGreen, btnRed, bowl, hook);
  setShadow(group);
  return { group, bowl, hook, doughBall };
}

export function buildProoferCabinet(mats: MaterialLibrary): {
  group: THREE.Group;
  trayDoughs: THREE.Mesh[];
  interiorLight: THREE.Mesh;
} {
  const group = new THREE.Group();
  addShadow(group, 1.9, 1.4, mats.shadowPlane);

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.25, 1.05), mats.stainless);
  body.position.y = 1.125;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.14, 1.08), mats.darkSteel);
  plinth.position.y = 0.07;

  // Inner warm amber backing
  const inner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 1.65),
    new THREE.MeshStandardMaterial({ color: 0xffe0a6, emissive: 0xd98e2b, emissiveIntensity: 0.25, roughness: 0.6 }),
  );
  inner.position.set(0, 1.15, 0.44);

  // Rising dough trays
  const trayDoughs: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const y = 0.55 + i * 0.36;
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.03, 0.72), mats.darkSteel);
    tray.position.set(0, y, 0.18);
    group.add(tray);

    const dough = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), mats.doughMat);
    dough.scale.set(2.1, 0.6, 1.1);
    dough.position.set(0, y + 0.09, 0.24);
    dough.visible = false;
    trayDoughs.push(dough);
    group.add(dough);
  }

  // Front glass door with steel frame
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.72, 0.04), mats.counterGlass);
  doorGlass.position.set(0, 1.15, 0.54);
  doorGlass.renderOrder = 3;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), mats.brass);
  handle.position.set(0.54, 1.15, 0.58);

  const header = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.22, 1.09), mats.darkSteel);
  header.position.y = 2.18;
  const gauge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.04), new THREE.MeshStandardMaterial({ color: 0x1c2822, emissive: 0x4ad67f, emissiveIntensity: 0.7 }));
  gauge.position.set(0, 2.18, 0.55);

  group.add(body, plinth, inner, doorGlass, handle, header, gauge);
  setShadow(group);
  return { group, trayDoughs, interiorLight: inner };
}

export function buildDeckOven(mats: MaterialLibrary, labelColor: number): {
  group: THREE.Group;
  glassLower: THREE.Mesh;
  glassUpper: THREE.Mesh;
  glowMat: THREE.MeshPhysicalMaterial;
  bakedItemLower: THREE.Object3D;
  bakedItemUpper: THREE.Object3D;
} {
  const group = new THREE.Group();
  addShadow(group, 2.4, 1.7, mats.shadowPlane);

  const glowMat = mats.ovenGlass.clone();
  glowMat.emissiveIntensity = 0.28;

  const baseStand = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.45, 1.38), mats.darkSteel);
  baseStand.position.y = 0.225;
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.08, 1.78, 1.4), mats.stainless);
  body.position.y = 1.34;

  // Accent crown fascia
  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(2.14, 0.16, 1.46),
    new THREE.MeshStandardMaterial({ color: labelColor, roughness: 0.42, metalness: 0.18 }),
  );
  crown.position.y = 2.3;

  // Side control box
  const ctrl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.56, 0.06), mats.darkSteel);
  ctrl.position.set(0.84, 1.35, 0.72);
  for (let i = 0; i < 4; i++) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 10), mats.brass);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(0.84, 0.9 + i * 0.28, 0.76);
    group.add(knob);
  }

  // Two stacked oven deck doors with glowing orange glass
  const recessMat = new THREE.MeshStandardMaterial({ color: 0x3b1706, emissive: 0xff5a08, emissiveIntensity: 0.22, roughness: 0.9 });

  const cavityLower = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.56, 0.8), recessMat);
  cavityLower.position.set(-0.18, 0.95, 0.36);
  const glassLower = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.44, 0.04), glowMat);
  glassLower.position.set(-0.18, 0.95, 0.72);
  const handleLower = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.09), mats.brass);
  handleLower.position.set(-0.18, 0.73, 0.77);

  const cavityUpper = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.56, 0.8), recessMat);
  cavityUpper.position.set(-0.18, 1.72, 0.36);
  const glassUpper = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.44, 0.04), glowMat);
  glassUpper.position.set(-0.18, 1.72, 0.72);
  const handleUpper = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.09), mats.brass);
  handleUpper.position.set(-0.18, 1.5, 0.77);

  // Baked preview silhouettes inside glass
  const bakedItemLower = buildBreadLoaf(mats);
  bakedItemLower.position.set(-0.18, 0.76, 0.52);
  bakedItemLower.visible = false;
  const bakedItemUpper = buildBreadLoaf(mats);
  bakedItemUpper.position.set(-0.18, 1.53, 0.52);
  bakedItemUpper.visible = false;

  // Exhaust chimney pipe
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.0, 12), mats.stainless);
  pipe.position.set(0, 2.85, -0.32);

  group.add(
    baseStand,
    body,
    crown,
    ctrl,
    cavityLower,
    glassLower,
    handleLower,
    cavityUpper,
    glassUpper,
    handleUpper,
    bakedItemLower,
    bakedItemUpper,
    pipe,
  );
  setShadow(group);
  return { group, glassLower, glassUpper, glowMat, bakedItemLower, bakedItemUpper };
}

export function buildCakePrepTable(mats: MaterialLibrary, variant = 0): {
  group: THREE.Group;
  turntable: THREE.Group;
  cake: ReturnType<typeof buildStageCake>;
  placeholder: THREE.Group;
} {
  const group = new THREE.Group();
  addShadow(group, 2.6, 1.6, mats.shadowPlane);

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.1, 1.25), mats.stainless);
  tableTop.position.y = 0.92;
  const underShelf = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 1.1), mats.stainless);
  underShelf.position.y = 0.28;

  for (const sx of [-1.06, 1.06]) {
    for (const sz of [-0.52, 0.52]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8), mats.stainless);
      leg.position.set(sx, 0.45, sz);
      group.add(leg);
    }
  }

  // Rotating cake turntable stand
  const turntable = new THREE.Group();
  turntable.position.set(-0.22, 0.97, 0);
  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.08, 16), mats.stainless);
  standBase.position.y = 0.04;
  const standStem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.1, 12), mats.stainless);
  standStem.position.y = 0.12;
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.04, 24), mats.marble);
  plate.position.y = 0.18;
  turntable.add(standBase, standStem, plate);

  const cake = buildStageCake(mats, variant);
  cake.group.position.y = 0.2;
  cake.group.visible = false;
  turntable.add(cake.group);

  // Frosting bowls + piping cups on right side
  const bowlPositions: Array<[number, number, THREE.MeshStandardMaterial]> = [
    [0.62, -0.22, mats.frostingPink],
    [0.62, 0.25, mats.frostingChoco],
    [0.92, 0.02, mats.frostingCream],
  ];
  for (const [bx, bz, fMat] of bowlPositions) {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.12, 14), mats.stainless);
    bowl.position.set(bx, 1.03, bz);
    const fill = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 8), fMat);
    fill.scale.y = 0.38;
    fill.position.set(bx, 1.08, bz);
    group.add(bowl, fill);
  }

  // Spatula on left
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.04), mats.warmWood);
  handle.position.set(-0.92, 0.99, 0.3);
  handle.rotation.y = 0.4;
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.01, 0.05), mats.stainless);
  blade.position.set(-0.77, 0.99, 0.23);
  blade.rotation.y = 0.4;

  group.add(tableTop, underShelf, turntable, handle, blade);
  setShadow(group);

  // Expansion placeholder (shown before Extra Cake Table upgrade is purchased)
  const placeholder = new THREE.Group();
  const floorMark = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 1.25),
    new THREE.MeshBasicMaterial({ color: 0x8f7a5a, transparent: true, opacity: 0.28 }),
  );
  floorMark.rotation.x = -Math.PI / 2;
  floorMark.position.y = 0.065;
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.7), mats.lightOak);
  crate.position.set(0, 0.275, 0);
  placeholder.add(floorMark, crate);
  placeholder.visible = false;

  return { group, turntable, cake, placeholder };
}

export function buildGlassDisplayCounter(mats: MaterialLibrary): {
  group: THREE.Group;
  cakeSlots: THREE.Group[];
} {
  const group = new THREE.Group();
  addShadow(group, 4.2, 1.7, mats.shadowPlane);

  // Solid marble & warm wood plinth
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.76, 1.32), mats.warmWood);
  base.position.y = 0.38;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.08, 1.38), mats.brass);
  trim.position.y = 0.08;
  const marbleTop = new THREE.Mesh(new THREE.BoxGeometry(3.88, 0.08, 1.4), mats.marble);
  marbleTop.position.y = 0.78;

  // Interior glass display shelves
  const shelfLower = new THREE.Mesh(new THREE.BoxGeometry(3.56, 0.03, 1.04), mats.counterGlass);
  shelfLower.position.y = 0.84;
  const shelfUpper = new THREE.Mesh(new THREE.BoxGeometry(3.56, 0.03, 0.74), mats.counterGlass);
  shelfUpper.position.set(0, 1.24, -0.14);

  // Warm interior LED light bars
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xffe9b8 });
  const ledBar = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.035, 0.08), ledMat);
  ledBar.position.set(0, 1.62, 0.2);

  // Metal corner mullions
  for (const sx of [-1.82, 1.82]) {
    for (const sz of [-0.58, 0.58]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.88, 0.06), mats.brass);
      post.position.set(sx, 1.24, sz);
      group.add(post);
    }
  }

  // Outer transparent glass chiller dome (depthWrite=false for crisp interior)
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(3.68, 0.86, 0.035), mats.counterGlass);
  frontGlass.position.set(0, 1.24, 0.59);
  frontGlass.renderOrder = 4;
  const topGlass = new THREE.Mesh(new THREE.BoxGeometry(3.72, 0.035, 1.22), mats.counterGlass);
  topGlass.position.set(0, 1.67, 0);
  topGlass.renderOrder = 4;
  const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.86, 1.18), mats.counterGlass);
  leftGlass.position.set(-1.82, 1.24, 0);
  leftGlass.renderOrder = 4;
  const rightGlass = leftGlass.clone();
  rightGlass.position.x = 1.82;

  // 6 Dynamic cake slots (3 lower, 3 upper)
  const cakeSlots: THREE.Group[] = [];
  const slotCoords: Array<[number, number, number]> = [
    [-1.12, 0.85, 0.14],
    [0, 0.85, 0.14],
    [1.12, 0.85, 0.14],
    [-1.12, 1.26, -0.14],
    [0, 1.26, -0.14],
    [1.12, 1.26, -0.14],
  ];
  slotCoords.forEach(([cx, cy, cz], i) => {
    const slotGroup = new THREE.Group();
    slotGroup.position.set(cx, cy, cz);
    const doily = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.02, 18), mats.ceramicPlate);
    doily.position.y = 0.01;
    const c = buildStageCake(mats, i);
    c.group.position.y = 0.02;
    slotGroup.add(doily, c.group);
    slotGroup.visible = false;
    cakeSlots.push(slotGroup);
    group.add(slotGroup);
  });

  group.add(base, trim, marbleTop, shelfLower, shelfUpper, ledBar, frontGlass, topGlass, leftGlass, rightGlass);
  setShadow(group);
  return { group, cakeSlots };
}

export function buildParcelCounter(mats: MaterialLibrary): {
  group: THREE.Group;
  bagSlots: THREE.Group[];
  boxSlots: THREE.Group[];
} {
  const group = new THREE.Group();
  addShadow(group, 3.3, 1.6, mats.shadowPlane);

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.92, 1.25), mats.warmWood);
  body.position.y = 0.46;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 1.3), mats.darkWood);
  plinth.position.y = 0.05;
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.09, 1.35), mats.marble);
  top.position.y = 0.95;

  // Dynamic kraft bags (bread/puff parcels)
  const bagSlots: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const bag = buildKraftBag(mats);
    const col = i % 3;
    const row = Math.floor(i / 3);
    bag.position.set(-1.0 + col * 0.42, 0.995, -0.22 + row * 0.38);
    bag.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.08;
    bag.visible = false;
    bagSlots.push(bag);
    group.add(bag);
  }

  // Dynamic ribboned cake boxes
  const boxSlots: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const box = buildRibbonCakeBox(mats);
    const row = Math.floor(i / 2);
    const col = i % 2;
    box.position.set(0.45 + col * 0.62, 0.995 + row * 0.38, 0.05);
    box.rotation.y = (i % 2) * 0.12 - 0.05;
    box.visible = false;
    boxSlots.push(box);
    group.add(box);
  }

  group.add(body, plinth, top);
  setShadow(group);
  return { group, bagSlots, boxSlots };
}

export function buildCashCounter(mats: MaterialLibrary): {
  group: THREE.Group;
  registerDrawer: THREE.Mesh;
} {
  const group = new THREE.Group();
  addShadow(group, 2.6, 1.6, mats.shadowPlane);

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.92, 1.2), mats.darkWood);
  body.position.y = 0.46;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.07, 1.26), mats.brass);
  trim.position.y = 0.14;
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.08, 1.32), mats.marble);
  top.position.y = 0.95;

  // Classic 3D brass & espresso cash register
  const regBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.56), mats.darkSteel);
  regBase.position.set(-0.25, 1.07, 0);
  const registerDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.11, 0.5), mats.brass);
  registerDrawer.position.set(-0.25, 1.06, 0.06);
  const regBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.38), mats.darkSteel);
  regBody.position.set(-0.25, 1.26, -0.06);
  regBody.rotation.x = 0.18;
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.14, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x0e2a1b, emissive: 0x39e580, emissiveIntensity: 0.72 }),
  );
  screen.position.set(-0.25, 1.48, -0.18);

  // Brass service bell + glass tip jar
  const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.03, 14), mats.darkSteel);
  bellBase.position.set(0.58, 1.005, 0.2);
  const bellDome = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.brass);
  bellDome.position.set(0.58, 1.02, 0.2);
  const tipJar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 12), mats.counterGlass);
  tipJar.position.set(0.84, 1.09, 0.05);

  // Queue lane brass stanchions in front of register
  const stanchionMat = mats.brass;
  const ropeMat = mats.terracotta;
  const postCoords: Array<[number, number]> = [
    [-0.95, 1.5],
    [-0.95, 2.7],
    [0.95, 1.5],
    [0.95, 2.7],
  ];
  for (const [px, pz] of postCoords) {
    const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.04, 12), stanchionMat);
    pBase.position.set(px, 0.07, pz);
    const pPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.86, 8), stanchionMat);
    pPole.position.set(px, 0.5, pz);
    const pBall = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), stanchionMat);
    pBall.position.set(px, 0.94, pz);
    group.add(pBase, pPole, pBall);
  }
  const ropeL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 8), ropeMat);
  ropeL.rotation.x = Math.PI / 2;
  ropeL.position.set(-0.95, 0.78, 2.1);
  const ropeR = ropeL.clone();
  ropeR.position.x = 0.95;

  group.add(body, trim, top, regBase, registerDrawer, regBody, screen, bellBase, bellDome, tipJar, ropeL, ropeR);
  setShadow(group);
  return { group, registerDrawer };
}

export function buildDineInTable(mats: MaterialLibrary): {
  group: THREE.Group;
  foodOnTable: THREE.Group;
  dirtyPlates: THREE.Group;
} {
  const group = new THREE.Group();
  addShadow(group, 2.2, 2.2, mats.shadowPlane);

  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.06, 16), mats.darkSteel);
  ped.position.y = 0.03;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.72, 10), mats.darkSteel);
  col.position.y = 0.39;
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.7, 0.07, 22), mats.lightOak);
  tableTop.position.y = 0.76;

  // Small ceramic vase centerpiece
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.14, 10), mats.creamPlaster);
  vase.position.y = 0.86;
  const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), mats.frostingPink);
  bloom.position.y = 0.97;

  // Two opposing wooden bistro chairs
  for (const dir of [-1, 1]) {
    const chair = new THREE.Group();
    chair.position.set(dir * 0.92, 0, 0);
    chair.rotation.y = dir === -1 ? Math.PI / 2 : -Math.PI / 2;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.44), mats.warmWood);
    seat.position.y = 0.45;
    for (const lx of [-0.18, 0.18]) {
      for (const lz of [-0.17, 0.17]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.022, 0.44, 6), mats.darkWood);
        leg.position.set(lx, 0.22, lz);
        chair.add(leg);
      }
    }
    const backL = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 6), mats.darkWood);
    backL.position.set(-0.18, 0.68, -0.17);
    const backR = backL.clone();
    backR.position.x = 0.18;
    const backBar = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, 0.04), mats.warmWood);
    backBar.position.set(0, 0.82, -0.17);
    chair.add(seat, backL, backR, backBar);
    group.add(chair);
  }

  // Fresh food served while customer eats
  const foodOnTable = new THREE.Group();
  const plate1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.025, 14), mats.ceramicPlate);
  plate1.position.set(-0.34, 0.81, 0);
  const pastry = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mats.breadCrust);
  pastry.scale.set(1.2, 0.75, 0.9);
  pastry.position.set(-0.34, 0.86, 0);
  foodOnTable.add(plate1, pastry);
  foodOnTable.visible = false;

  // Empty plates left to clear after eating
  const dirtyPlates = new THREE.Group();
  const dPlate1 = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.03, 14), mats.ceramicPlate);
  dPlate1.position.set(-0.32, 0.81, 0.08);
  const dPlate2 = dPlate1.clone();
  dPlate2.position.set(-0.24, 0.84, -0.08);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.1, 10), mats.terracotta);
  cup.position.set(0.28, 0.84, 0.14);
  dirtyPlates.add(dPlate1, dPlate2, cup);
  dirtyPlates.visible = false;

  group.add(ped, col, tableTop, vase, bloom, foodOnTable, dirtyPlates);
  setShadow(group);
  return { group, foodOnTable, dirtyPlates };
}

export function buildRoadsideHoarding(mats: MaterialLibrary, maxAnisotropy: number): {
  group: THREE.Group;
  boardMesh: THREE.Mesh;
  poleL: THREE.Mesh;
  poleR: THREE.Mesh;
  frameMesh: THREE.Mesh;
  spotLightBar: THREE.Group;
  setLevel: (level: number) => void;
} {
  const group = new THREE.Group();
  const poleMat = mats.darkSteel;
  const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.6, 10), poleMat);
  poleL.position.set(-2.0, 2.3, 0);
  const poleR = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.6, 10), poleMat);
  poleR.position.set(2.0, 2.3, 0);

  const frameMesh = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.9, 0.24), mats.brass);
  frameMesh.position.set(0, 4.2, 0);

  const boardMat = new THREE.MeshStandardMaterial({
    map: createRoadsideHoardingTexture(maxAnisotropy, 0),
    emissive: 0xffd27a,
    emissiveIntensity: 0.22,
    roughness: 0.35,
    metalness: 0.05,
  });
  const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.32, 2.66), boardMat);
  boardMesh.position.set(0, 4.2, 0.13);

  const boardBack = new THREE.Mesh(new THREE.PlaneGeometry(5.32, 2.66), boardMat);
  boardBack.position.set(0, 4.2, -0.13);
  boardBack.rotation.y = Math.PI;

  const spotLightBar = new THREE.Group();
  for (const sx of [-1.9, 0, 1.9]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.65), mats.darkSteel);
    arm.position.set(sx, 5.7, 0.35);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.16), new THREE.MeshBasicMaterial({ color: 0xffe9aa }));
    bulb.position.set(sx, 5.65, 0.66);
    spotLightBar.add(arm, bulb);
  }
  spotLightBar.visible = false;

  group.add(poleL, poleR, frameMesh, boardMesh, boardBack, spotLightBar);
  setShadow(group);

  const setLevel = (level: number) => {
    const scale = 1 + level * 0.16;
    frameMesh.scale.set(scale, scale, 1);
    boardMesh.scale.set(scale, scale, 1);
    boardBack.scale.set(scale, scale, 1);
    const yCenter = 4.1 + level * 0.48;
    frameMesh.position.y = yCenter;
    boardMesh.position.y = yCenter;
    boardBack.position.y = yCenter;
    poleL.scale.y = 1 + level * 0.12;
    poleR.scale.y = 1 + level * 0.12;
    poleL.position.set(-2.0 * scale, 2.3 * (1 + level * 0.12), 0);
    poleR.position.set(2.0 * scale, 2.3 * (1 + level * 0.12), 0);
    spotLightBar.visible = level >= 1;
    spotLightBar.position.y = level * 0.48 + (scale - 1) * 1.45;
    if (boardMat.map) boardMat.map.dispose();
    boardMat.map = createRoadsideHoardingTexture(maxAnisotropy, level);
    boardMat.emissiveIntensity = 0.22 + level * 0.18;
    boardMat.needsUpdate = true;
  };

  return { group, boardMesh, poleL, poleR, frameMesh, spotLightBar, setLevel };
}

export function buildVerticalBanner(
  mats: MaterialLibrary,
  texture: THREE.CanvasTexture,
  sideFacingAngle = 0,
): THREE.Group {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.18, 12), mats.darkSteel);
  base.position.y = 0.09;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 4.1, 8), mats.darkSteel);
  pole.position.y = 2.05;
  const armTop = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.06), mats.brass);
  armTop.position.set(0.55, 3.85, 0);
  const armBot = armTop.clone();
  armBot.position.y = 1.45;
  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 2.36),
    new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.6,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );
  cloth.position.set(0.55, 2.65, 0);
  group.add(base, pole, armTop, armBot, cloth);
  group.rotation.y = sideFacingAngle;
  setShadow(group);
  return group;
}

export function buildLowPolyPerson(
  shirtColor: number,
  pantsColor: number,
  hairColor: number,
  isTraveler = false,
): {
  group: THREE.Group;
  legL: THREE.Object3D;
  legR: THREE.Object3D;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
} {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b992, roughness: 0.7 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.85 });

  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.56, 0.16), pantsMat);
  legL.position.set(-0.11, 0.28, 0);
  const legR = legL.clone();
  legR.position.x = 0.11;

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.26), shirtMat);
  torso.position.y = 0.84;

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.48, 0.14), shirtMat);
  armL.position.set(-0.28, 0.84, 0);
  const armR = armL.clone();
  armR.position.x = 0.28;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), skinMat);
  head.position.y = 1.32;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.y = 1.35;

  group.add(legL, legR, torso, armL, armR, head, hair);

  if (isTraveler) {
    const packMat = new THREE.MeshStandardMaterial({ color: 0x3f5e4d, roughness: 0.82 });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.46, 0.18), packMat);
    pack.position.set(0, 0.88, -0.2);
    const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.34, 8), new THREE.MeshStandardMaterial({ color: 0xd99b38, roughness: 0.8 }));
    bedroll.rotation.z = Math.PI / 2;
    bedroll.position.set(0, 1.14, -0.2);
    group.add(pack, bedroll);
  }

  setShadow(group, true, false);
  return { group, legL, legR, armL, armR };
}

export function buildVehicle(kind: 'car' | 'scooter', color: number, mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.28, metalness: 0.45 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x202226, roughness: 0.88 });
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfff0b8 });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xd9352a });

  if (kind === 'car') {
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.65, 1.62), bodyMat);
    chassis.position.y = 0.56;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.58, 1.44), bodyMat);
    cabin.position.set(-0.2, 1.14, 0);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.42, 1.32), new THREE.MeshStandardMaterial({ color: 0x2a3d4e, roughness: 0.12, metalness: 0.6 }));
    glass.position.set(-0.2, 1.15, 0);

    for (const wx of [-1.05, 1.05]) {
      for (const wz of [-0.78, 0.78]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 14), tireMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, 0.32, wz);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.26, 8), mats.stainless);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(wx, 0.32, wz);
        g.add(w, rim);
      }
    }
    const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.26), headlightMat);
    hlL.position.set(1.7, 0.6, 0.5);
    const hlR = hlL.clone();
    hlR.position.z = -0.5;
    const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.28), tailMat);
    tlL.position.set(-1.7, 0.6, 0.5);
    const tlR = tlL.clone();
    tlR.position.z = -0.5;
    g.add(chassis, cabin, glass, hlL, hlR, tlL, tlR);
  } else {
    // Low-poly delivery / traveler scooter + rider
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.22, 0.48), bodyMat);
    deck.position.y = 0.42;
    const front = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.78, 0.46), bodyMat);
    front.position.set(0.56, 0.72, 0);
    front.rotation.z = 0.18;
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.74, 6), mats.stainless);
    handlebar.rotation.x = Math.PI / 2;
    handlebar.position.set(0.46, 1.12, 0);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.16, 0.38), mats.darkWood);
    seat.position.set(-0.24, 0.68, 0);
    for (const wx of [-0.55, 0.55]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 12), tireMat);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.24, 0);
      g.add(w);
    }
    const rider = buildLowPolyPerson(0xe8a846, 0x2c3c4f, 0x2a1f1b, false);
    rider.group.scale.setScalar(0.86);
    rider.group.position.set(-0.15, 0.42, 0);
    rider.group.rotation.y = Math.PI / 2;
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.25 }));
    helmet.position.set(-0.15, 1.58, 0);
    g.add(deck, front, handlebar, seat, rider.group, helmet);
  }
  setShadow(g, true, false);
  return g;
}

export function buildTree(mats: MaterialLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.9, 8), mats.darkWood);
  trunk.position.y = 0.95;
  const fMat1 = new THREE.MeshStandardMaterial({ color: 0x4f7d41, roughness: 0.88 });
  const fMat2 = new THREE.MeshStandardMaterial({ color: 0x67944d, roughness: 0.88 });
  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), fMat1);
  c1.position.set(0, 2.3, 0);
  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.86, 0), fMat2);
  c2.position.set(0.55, 2.7, 0.35);
  const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8, 0), fMat1);
  c3.position.set(-0.55, 2.55, -0.35);
  g.add(trunk, c1, c2, c3);
  g.scale.setScalar(scale);
  setShadow(g, true, true);
  return g;
}

export function buildBakeryShell(mats: MaterialLibrary, maxAnisotropy: number): {
  group: THREE.Group;
  hatchShutter: THREE.Group;
  shelfBreadSlots: THREE.Group[];
  shelfCakeSlots: THREE.Group[];
  windowBell: THREE.Mesh;
  roadsideHoarding: ReturnType<typeof buildRoadsideHoarding>;
} {
  const group = new THREE.Group();

  // Outer continuous lawn ground extending to horizon fog
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), mats.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  group.add(ground);

  // Paved road strip in front of bakery
  const road = new THREE.Mesh(new THREE.PlaneGeometry(120, 6.2), mats.roadAsphalt);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.0, 10.6);
  road.receiveShadow = true;
  group.add(road);

  // Concrete sidewalks & curbs
  const sidewalkFront = new THREE.Mesh(new THREE.BoxGeometry(40, 0.08, 2.6), mats.sidewalk);
  sidewalkFront.position.set(0, 0.02, 6.2);
  sidewalkFront.receiveShadow = true;
  const sidewalkFar = new THREE.Mesh(new THREE.BoxGeometry(40, 0.08, 2.2), mats.sidewalk);
  sidewalkFar.position.set(0, 0.02, 14.8);
  sidewalkFar.receiveShadow = true;
  group.add(sidewalkFront, sidewalkFar);

  // Building base slab
  const slab = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.08, 14.4), mats.darkWood);
  slab.position.set(0, 0.01, -2.0);
  slab.receiveShadow = true;
  group.add(slab);

  // Kitchen floor (back-of-house: Z -9 to -2)
  const kitchenFloor = new THREE.Mesh(new THREE.PlaneGeometry(22, 7.0), mats.kitchenFloor);
  kitchenFloor.rotation.x = -Math.PI / 2;
  kitchenFloor.position.set(0, 0.055, -5.5);
  kitchenFloor.receiveShadow = true;
  group.add(kitchenFloor);

  // Front shop floor (front-of-house: Z -2 to +5)
  const frontFloor = new THREE.Mesh(new THREE.PlaneGeometry(22, 7.0), mats.woodFloor);
  frontFloor.rotation.x = -Math.PI / 2;
  frontFloor.position.set(0, 0.055, 1.5);
  frontFloor.receiveShadow = true;
  group.add(frontFloor);

  // Back wall (Z = -9.0)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(22.4, 4.1, 0.4), mats.creamPlaster);
  backWall.position.set(0, 2.05, -9.0);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  const backSubway = new THREE.Mesh(new THREE.PlaneGeometry(21.6, 2.4), mats.subwayTile);
  backSubway.position.set(0, 1.25, -8.78);
  group.add(backWall, backSubway);

  // Left & Right side walls (taller in back kitchen, stepped slightly down in front for diorama readability)
  const leftWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 4.1, 7.2), mats.creamPlaster);
  leftWallBack.position.set(-11.0, 2.05, -5.5);
  const leftWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.2, 7.2), mats.creamPlaster);
  leftWallFront.position.set(-11.0, 1.1, 1.5);
  const rightWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 4.1, 7.2), mats.creamPlaster);
  rightWallBack.position.set(11.0, 2.05, -5.5);
  const rightWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.0, 7.2), mats.creamPlaster);
  rightWallFront.position.set(11.0, 1.0, 1.5);
  group.add(leftWallBack, leftWallFront, rightWallBack, rightWallFront);

  // Tall solid interior dividing wall (Z = -2.0) — completely separates Kitchen from Front Shop!
  // Left section X: -11 to -1.5, Right section X: +1.5 to +11, Top lintel & lower wall under hatch
  const divLeft = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.65, 0.36), mats.creamPlaster);
  divLeft.position.set(-6.3, 1.825, -2.0);
  const divRight = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.65, 0.36), mats.creamPlaster);
  divRight.position.set(6.3, 1.825, -2.0);
  const divBottom = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.15, 0.36), mats.creamPlaster);
  divBottom.position.set(0, 0.575, -2.0);
  const divTop = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.5, 0.36), mats.creamPlaster);
  divTop.position.set(0, 2.9, -2.0);

  // Warm wood wainscoting on customer-facing side of dividing wall
  const wainscotL = new THREE.Mesh(new THREE.BoxGeometry(9.4, 1.0, 0.06), mats.warmWood);
  wainscotL.position.set(-6.3, 0.5, -1.8);
  const wainscotR = wainscotL.clone();
  wainscotR.position.x = 6.3;
  const wainscotCapL = new THREE.Mesh(new THREE.BoxGeometry(9.45, 0.08, 0.12), mats.brass);
  wainscotCapL.position.set(-6.3, 1.02, -1.78);
  const wainscotCapR = wainscotCapL.clone();
  wainscotCapR.position.x = 6.3;

  // Chalkboard menu on front side of dividing wall
  const chalkMat = new THREE.MeshStandardMaterial({ map: createChalkboardTexture(maxAnisotropy), roughness: 0.7 });
  const chalkBoard = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.85, 0.08), chalkMat);
  chalkBoard.position.set(5.6, 2.25, -1.78);

  // Brass wall trim along top of dividing wall
  const divTrim = new THREE.Mesh(new THREE.BoxGeometry(22.2, 0.12, 0.44), mats.darkWood);
  divTrim.position.set(0, 3.68, -2.0);

  group.add(divLeft, divRight, divBottom, divTop, wainscotL, wainscotR, wainscotCapL, wainscotCapR, chalkBoard, divTrim);

  // Pass-through hatch frame, stainless shelf, and hinged closed shutter
  const hatchShelf = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.09, 1.35), mats.stainless);
  hatchShelf.position.set(0, 1.15, -2.0);
  const hatchFrameTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.44), mats.darkWood);
  hatchFrameTop.position.set(0, 2.15, -2.0);
  const hatchFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.05, 0.44), mats.darkWood);
  hatchFrameL.position.set(-1.5, 1.65, -2.0);
  const hatchFrameR = hatchFrameL.clone();
  hatchFrameR.position.x = 1.5;

  // Hinged shutter pivots at top edge so it stays closed normally (privacy!) and swings open on click
  const hatchShutter = new THREE.Group();
  hatchShutter.position.set(0, 2.12, -1.94);
  const shutterPanel = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.92, 0.07), mats.warmWood);
  shutterPanel.position.y = -0.46;
  const shutterHandle = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.08), mats.brass);
  shutterHandle.position.set(0, -0.78, 0.06);
  hatchShutter.add(shutterPanel, shutterHandle);
  group.add(hatchShelf, hatchFrameTop, hatchFrameL, hatchFrameR, hatchShutter);

  // Pass-through shelf visible items (bread loaves on left, cakes on right)
  const shelfBreadSlots: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const b = buildBreadLoaf(mats);
    b.scale.setScalar(0.92);
    b.position.set(-1.05 + i * 0.46, 1.195, -2.0 + (i % 2) * 0.12);
    b.visible = false;
    shelfBreadSlots.push(b);
    group.add(b);
  }
  const shelfCakeSlots: THREE.Group[] = [];
  for (let i = 0; i < 2; i++) {
    const c = buildStageCake(mats, i);
    c.group.scale.setScalar(0.75);
    c.group.position.set(0.52 + i * 0.56, 1.195, -1.95);
    c.group.visible = false;
    shelfCakeSlots.push(c.group);
    group.add(c.group);
  }

  // Kitchen decorative exhaust hood + flour sacks
  const hood = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.55, 1.85), mats.stainless);
  hood.position.set(-2.2, 3.35, -7.5);
  group.add(hood);

  // Stacked flour & sugar sacks near mixer
  for (let i = 0; i < 3; i++) {
    const sack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.46), i === 2 ? mats.creamPlaster : mats.kraftPaper);
    sack.position.set(-9.9, 0.24 + (i === 2 ? 0.34 : 0), -4.1 + (i === 1 ? 0.52 : 0));
    sack.rotation.y = (i % 2) * 0.18 - 0.08;
    group.add(sack);
  }

  // Front facade: Roadside Traveler Window (left, X -9.5 to -4.1), cutaway glass center, open entry right
  const frontWallLeft = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.8, 0.34), mats.creamPlaster);
  frontWallLeft.position.set(-10.2, 1.4, 5.0);
  const windowCounter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.05, 0.44), mats.creamPlaster);
  windowCounter.position.set(-7.1, 0.525, 5.0);
  const windowLedge = new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.1, 0.85), mats.marble);
  windowLedge.position.set(-7.1, 1.08, 5.15);
  const windowPillarR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.8, 0.36), mats.creamPlaster);
  windowPillarR.position.set(-4.7, 1.4, 5.0);
  const windowLintel = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.42, 0.38), mats.creamPlaster);
  windowLintel.position.set(-7.4, 2.65, 5.0);

  // Traveler window awning & brass bell
  const awning = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 1.65), mats.awningStripe);
  awning.position.set(-7.1, 2.75, 5.75);
  awning.rotation.x = 0.32;
  const windowBell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.brass);
  windowBell.position.set(-5.6, 1.13, 5.38);

  // Low front display glass wall & brass entry posts (leaves shop interior totally visible!)
  const lowCurbL = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 0.28), mats.warmWood);
  lowCurbL.position.set(-1.6, 0.225, 5.0);
  const lowGlassL = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.85, 0.06), mats.counterGlass);
  lowGlassL.position.set(-1.6, 0.85, 5.0);
  const entryPostL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.8, 0.24), mats.darkWood);
  entryPostL.position.set(1.2, 0.9, 5.0);
  const entryPostR = entryPostL.clone();
  entryPostR.position.x = 3.7;
  const lowCurbR = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.45, 0.28), mats.warmWood);
  lowCurbR.position.set(7.4, 0.225, 5.0);
  const lowGlassR = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.85, 0.06), mats.counterGlass);
  lowGlassR.position.set(7.4, 0.85, 5.0);

  group.add(
    frontWallLeft,
    windowCounter,
    windowLedge,
    windowPillarR,
    windowLintel,
    awning,
    windowBell,
    lowCurbL,
    lowGlassL,
    entryPostL,
    entryPostR,
    lowCurbR,
    lowGlassR,
  );

  // ── BIG EXTERIOR 3D ADVERTISEMENTS & FLEXES ──
  // 1. Giant Illuminated "GOLDEN BAKERY" Roofline Signboard Flex crowning the back parapet
  const mainSignFrame = new THREE.Mesh(new THREE.BoxGeometry(17.8, 3.1, 0.42), mats.brass);
  mainSignFrame.position.set(0, 5.55, -8.98);
  const mainSignMat = new THREE.MeshStandardMaterial({
    map: createMainSignTexture(maxAnisotropy),
    emissive: 0xffc85c,
    emissiveIntensity: 0.34,
    roughness: 0.32,
  });
  const mainSignFace = new THREE.Mesh(new THREE.PlaneGeometry(17.2, 2.75), mainSignMat);
  mainSignFace.position.set(0, 5.55, -8.76);
  group.add(mainSignFrame, mainSignFace);

  // Warm glowing globe marquee bulbs along main sign
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe9a6 });
  for (let i = 0; i < 12; i++) {
    const bx = -7.7 + i * 1.4;
    const bulbTop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), bulbMat);
    bulbTop.position.set(bx, 7.1, -8.72);
    const bulbBot = bulbTop.clone();
    bulbBot.position.y = 4.02;
    group.add(bulbTop, bulbBot);
  }

  // 2. Front Window Illuminated Flex Canopy ("TRAVELER QUICK BITE")
  const canopyFrame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, 0.22), mats.darkSteel);
  canopyFrame.position.set(-7.1, 3.45, 5.1);
  const canopyMat = new THREE.MeshStandardMaterial({
    map: createCanopySignTexture(maxAnisotropy),
    emissive: 0xffb34d,
    emissiveIntensity: 0.28,
    roughness: 0.35,
  });
  const canopyFace = new THREE.Mesh(new THREE.PlaneGeometry(5.38, 0.96), canopyMat);
  canopyFace.position.set(-7.1, 3.45, 5.22);
  group.add(canopyFrame, canopyFace);

  // 3. Vertical Roadside Flex Banners
  const banner1 = buildVerticalBanner(
    mats,
    createVerticalBannerTexture(maxAnisotropy, 'FRESH HOT', 'BREAD &', 'PUFFS', '#7d281c', '#45140e', '#f4c55b'),
    0.2,
  );
  banner1.position.set(-12.2, 0.04, 6.2);
  const banner2 = buildVerticalBanner(
    mats,
    createVerticalBannerTexture(maxAnisotropy, 'CUSTOM', 'BIRTHDAY', 'CAKES', '#4d2230', '#2b1019', '#f6c970'),
    0,
  );
  banner2.position.set(-2.2, 0.04, 6.4);
  const banner3 = buildVerticalBanner(
    mats,
    createVerticalBannerTexture(maxAnisotropy, 'TRAVELER', 'QUICK', 'BITE', '#2a4a39', '#16281f', '#f4c55b'),
    -0.18,
  );
  banner3.position.set(11.6, 0.04, 6.3);
  group.add(banner1, banner2, banner3);

  // 4. Large Upgradeable Roadside Flex Hoarding beside the road
  const roadsideHoarding = buildRoadsideHoarding(mats, maxAnisotropy);
  roadsideHoarding.group.position.set(15.2, 0.02, 7.6);
  roadsideHoarding.group.rotation.y = -0.38;
  group.add(roadsideHoarding.group);

  // Warm decorative pendant lamps hanging over front counters
  for (const [lx, lz] of [
    [-6.6, 0.6],
    [-2.0, 0.9],
    [2.3, 0.9],
    [7.2, 1.2],
  ]) {
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.24, 14, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xb86d42, roughness: 0.3, metalness: 0.85, side: THREE.DoubleSide }),
    );
    shade.position.set(lx, 3.2, lz);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), bulbMat);
    glow.position.set(lx, 3.12, lz);
    group.add(shade, glow);
  }

  // Outdoor framing trees & hedges
  const treeCoords: Array<[number, number, number]> = [
    [-15.5, -5.5, 1.25],
    [-14.8, 1.8, 1.0],
    [-17.2, 15.8, 1.2],
    [15.8, -5.2, 1.15],
    [17.5, -1.5, 0.95],
    [13.5, 16.0, 1.15],
    [-6.5, 16.2, 0.95],
  ];
  for (const [tx, tz, ts] of treeCoords) {
    const t = buildTree(mats, ts);
    t.position.set(tx, 0, tz);
    group.add(t);
  }

  // Potted entrance shrubs
  for (const px of [0.8, 4.1]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.42, 10), mats.terracotta);
    pot.position.set(px, 0.25, 5.5);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), new THREE.MeshStandardMaterial({ color: 0x4b7740, roughness: 0.88 }));
    bush.position.set(px, 0.68, 5.5);
    group.add(pot, bush);
  }

  // Warm street lamp posts along the sidewalk
  for (const lx of [-13.5, 5.5, 18.5]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4.4, 8), mats.darkSteel);
    post.position.set(lx, 2.2, 14.3);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), bulbMat);
    globe.position.set(lx, 4.5, 14.3);
    group.add(post, globe);
  }

  setShadow(group, false, true);
  return {
    group,
    hatchShutter,
    shelfBreadSlots,
    shelfCakeSlots,
    windowBell,
    roadsideHoarding,
  };
}
