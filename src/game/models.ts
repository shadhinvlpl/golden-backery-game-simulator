import * as THREE from 'three';
import { DEFAULT_MANAGER_APPEARANCE, ManagerAppearance } from '../types/game';
import {
  createAoEdgeTexture,
  createAsphaltRoughnessMap,
  createAwningStripeTexture,
  createBrushedMetalMaps,
  createCanopySignTexture,
  createChalkboardTexture,
  createCondensationTexture,
  createDeliveryVanDecalTexture,
  createFloorRoughnessMap,
  createFrostingBumpMap,
  createKitchenTileTexture,
  createLightConeTexture,
  createMainSignTexture,
  createMarbleMaps,
  createOiledWoodMaps,
  createPlasterTexture,
  createRoadsideHoardingTexture,
  createRoadTexture,
  createSoftShadowTexture,
  createStaffDoorSignTexture,
  createSubwayTileMaps,
  createSubwayTileTexture,
  createVerticalBannerTexture,
  createVinylFlexBumpMap,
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
  ovenGlass: THREE.MeshStandardMaterial;
  counterGlass: THREE.MeshStandardMaterial;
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
  oiledWood: THREE.MeshStandardMaterial;
  vinylBump: THREE.CanvasTexture;
  softShadowTex: THREE.CanvasTexture;
  lightConeTex: THREE.CanvasTexture;
  condensationTex: THREE.CanvasTexture;
  aoEdgeTex: THREE.CanvasTexture;
  shadowPlane: THREE.MeshBasicMaterial;
}

export function createMaterials(maxAnisotropy: number, isSoftwareGl: boolean): MaterialLibrary {
  const plasterTex = createPlasterTexture(maxAnisotropy);
  const subwayTex = createSubwayTileTexture(maxAnisotropy);
  const subwayMaps = createSubwayTileMaps(maxAnisotropy);
  const kitchenTileTex = createKitchenTileTexture(maxAnisotropy);
  const kitchenRough = createFloorRoughnessMap(maxAnisotropy, true);
  const woodFloorTex = createWoodFloorTexture(maxAnisotropy);
  const woodFloorRough = createFloorRoughnessMap(maxAnisotropy, false);
  const oiledWoodMaps = createOiledWoodMaps(maxAnisotropy);
  const brushedMaps = createBrushedMetalMaps(maxAnisotropy);
  const asphaltRough = createAsphaltRoughnessMap(maxAnisotropy);
  const vinylBump = createVinylFlexBumpMap(maxAnisotropy);
  const awningTex = createAwningStripeTexture(maxAnisotropy);
  const roadTex = createRoadTexture(maxAnisotropy);
  const softShadowTex = createSoftShadowTexture();
  const marbleMaps = createMarbleMaps(maxAnisotropy);
  const frostingBump = createFrostingBumpMap(maxAnisotropy);
  const condensationTex = createCondensationTexture(maxAnisotropy);
  const lightConeTex = createLightConeTexture();
  const aoEdgeTex = createAoEdgeTexture();

  return {
    creamPlaster: new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.88, metalness: 0.02 }),
    subwayTile: new THREE.MeshStandardMaterial({
      map: subwayTex,
      roughnessMap: subwayMaps.roughnessMap,
      bumpMap: subwayMaps.bumpMap,
      bumpScale: 0.025,
      roughness: 0.9,
      metalness: 0.08,
      envMapIntensity: 1.15,
    }),
    kitchenFloor: new THREE.MeshStandardMaterial({
      map: kitchenTileTex,
      roughnessMap: kitchenRough,
      roughness: 0.9,
      metalness: 0.05,
      depthWrite: true,
      envMapIntensity: 1.05,
    }),
    woodFloor: new THREE.MeshStandardMaterial({
      map: woodFloorTex,
      roughnessMap: woodFloorRough,
      roughness: 0.95,
      metalness: 0.04,
      depthWrite: true,
      envMapIntensity: 1.05,
    }),
    oiledWood: new THREE.MeshStandardMaterial({
      map: oiledWoodMaps.map,
      roughnessMap: oiledWoodMaps.roughnessMap,
      bumpMap: oiledWoodMaps.bumpMap,
      bumpScale: 0.022,
      color: 0xf4dfbe,
      roughness: 0.84,
      metalness: 0.05,
      envMapIntensity: 1.2,
    }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x452716, roughness: 0.48, metalness: 0.06, envMapIntensity: 1.08 }),
    warmWood: new THREE.MeshStandardMaterial({ color: 0x945930, roughness: 0.42, metalness: 0.05, envMapIntensity: 1.18 }),
    lightOak: new THREE.MeshStandardMaterial({
      map: oiledWoodMaps.map,
      roughnessMap: oiledWoodMaps.roughnessMap,
      bumpMap: oiledWoodMaps.bumpMap,
      bumpScale: 0.016,
      color: 0xeacba0,
      roughness: 0.8,
      metalness: 0.04,
      envMapIntensity: 1.1,
    }),
    stainless: new THREE.MeshStandardMaterial({
      color: 0xd0d7df,
      roughnessMap: brushedMaps.roughnessMap,
      bumpMap: brushedMaps.bumpMap,
      bumpScale: 0.01,
      roughness: 0.95,
      metalness: 0.92,
      envMapIntensity: 1.35,
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: 0x353b42,
      roughnessMap: brushedMaps.roughnessMap,
      roughness: 0.9,
      metalness: 0.82,
      envMapIntensity: 1.2,
    }),
    brass: new THREE.MeshStandardMaterial({ color: 0xdba94c, roughness: 0.2, metalness: 0.94, envMapIntensity: 1.35 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xbc6e40, roughness: 0.24, metalness: 0.9, envMapIntensity: 1.3 }),
    ovenGlow: new THREE.MeshStandardMaterial({
      color: 0xffa642,
      emissive: 0xff6208,
      emissiveIntensity: 1.85,
      roughness: 0.28,
    }),
    ovenGlass: new THREE.MeshStandardMaterial({
      color: 0xffc070,
      emissive: 0xff6a14,
      emissiveIntensity: 0.72,
      roughness: 0.14,
      metalness: 0.22,
      transparent: true,
      opacity: 0.7,
      envMapIntensity: 1.5,
    }),
    counterGlass: new THREE.MeshStandardMaterial({
      color: 0xdff3ff,
      roughness: 0.08,
      metalness: 0.26,
      transparent: true,
      opacity: isSoftwareGl ? 0.28 : 0.24,
      depthWrite: false,
      envMapIntensity: 1.95,
    }),
    marble: new THREE.MeshStandardMaterial({
      map: marbleMaps.map,
      roughnessMap: marbleMaps.roughnessMap,
      roughness: 0.78,
      metalness: 0.06,
      envMapIntensity: 1.32,
    }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0x9f3f2d, roughness: 0.74, metalness: 0.02 }),
    awningStripe: new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.82, metalness: 0.02, side: THREE.DoubleSide }),
    roadAsphalt: new THREE.MeshStandardMaterial({
      map: roadTex,
      roughnessMap: asphaltRough,
      roughness: 0.98,
      metalness: 0.04,
      depthWrite: true,
    }),
    sidewalk: new THREE.MeshStandardMaterial({
      color: 0xcfc4b5,
      roughness: 0.86,
      metalness: 0.02,
      depthWrite: true,
    }),
    grass: new THREE.MeshStandardMaterial({
      color: 0x6f9453,
      roughness: 0.94,
      metalness: 0.0,
      depthWrite: true,
    }),
    kraftPaper: new THREE.MeshStandardMaterial({ color: 0xc2935e, roughness: 0.88, metalness: 0.0 }),
    cakeBoxCream: new THREE.MeshStandardMaterial({ color: 0xf8f0e2, roughness: 0.78, metalness: 0.0 }),
    cakeBoxRibbon: new THREE.MeshStandardMaterial({ color: 0xa7352e, roughness: 0.45, metalness: 0.1 }),
    sponge: new THREE.MeshStandardMaterial({ color: 0xdba04a, roughness: 0.82, metalness: 0.0 }),
    frostingPink: new THREE.MeshStandardMaterial({
      color: 0xf4a0b4,
      bumpMap: frostingBump,
      bumpScale: 0.015,
      roughness: 0.28,
      metalness: 0.04,
      envMapIntensity: 1.32,
    }),
    frostingCream: new THREE.MeshStandardMaterial({
      color: 0xfff7e8,
      bumpMap: frostingBump,
      bumpScale: 0.014,
      roughness: 0.3,
      metalness: 0.04,
      envMapIntensity: 1.32,
    }),
    frostingChoco: new THREE.MeshStandardMaterial({
      color: 0x4f2c1c,
      bumpMap: frostingBump,
      bumpScale: 0.016,
      roughness: 0.22,
      metalness: 0.09,
      envMapIntensity: 1.45,
    }),
    berryRed: new THREE.MeshStandardMaterial({ color: 0xc92539, roughness: 0.22, metalness: 0.06, envMapIntensity: 1.35 }),
    goldTopper: new THREE.MeshStandardMaterial({ color: 0xf2c14e, roughness: 0.18, metalness: 0.96, envMapIntensity: 1.4 }),
    breadCrust: new THREE.MeshStandardMaterial({ color: 0xc47a2c, roughness: 0.76, metalness: 0.0 }),
    doughMat: new THREE.MeshStandardMaterial({ color: 0xf2e2be, roughness: 0.85, metalness: 0.0 }),
    ceramicPlate: new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.2, metalness: 0.06, envMapIntensity: 1.2 }),
    vinylBump,
    lightConeTex,
    condensationTex,
    aoEdgeTex,
    shadowPlane: new THREE.MeshBasicMaterial({
      map: softShadowTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      opacity: 0.52,
    }),
    softShadowTex,
  };
}

function addShadow(parent: THREE.Object3D, w: number, d: number, mat: THREE.MeshBasicMaterial, y = 0.03): void {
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
  glowMat: THREE.MeshStandardMaterial;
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
  // Glowing amber digital timer dial readout above control knobs
  const timerFrame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.03), mats.darkSteel);
  timerFrame.position.set(0.84, 1.98, 0.755);
  const timerScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.19, 0.095),
    new THREE.MeshBasicMaterial({ color: 0xffa836 }),
  );
  timerScreen.position.set(0.84, 1.98, 0.772);
  const timerGlowBar = new THREE.Mesh(
    new THREE.PlaneGeometry(0.13, 0.022),
    new THREE.MeshBasicMaterial({ color: 0xffe8a3 }),
  );
  timerGlowBar.position.set(0.84, 1.98, 0.775);
  group.add(timerFrame, timerScreen, timerGlowBar);

  // Two stacked oven deck doors with glowing warm amber interiors
  const recessMat = new THREE.MeshStandardMaterial({ color: 0x4a1d06, emissive: 0xff6a12, emissiveIntensity: 0.52, roughness: 0.85 });
  const hearthGlowMat = new THREE.MeshBasicMaterial({ color: 0xffb34d });

  const cavityLower = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.56, 0.8), recessMat);
  cavityLower.position.set(-0.18, 0.95, 0.36);
  const stripLower = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.035, 0.08), hearthGlowMat);
  stripLower.position.set(-0.18, 1.18, 0.56);
  const glassLower = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.44, 0.04), glowMat);
  glassLower.position.set(-0.18, 0.95, 0.72);
  const handleLower = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.09), mats.brass);
  handleLower.position.set(-0.18, 0.73, 0.77);

  const cavityUpper = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.56, 0.8), recessMat);
  cavityUpper.position.set(-0.18, 1.72, 0.36);
  const stripUpper = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.035, 0.08), hearthGlowMat);
  stripUpper.position.set(-0.18, 1.95, 0.56);
  const glassUpper = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.44, 0.04), glowMat);
  glassUpper.position.set(-0.18, 1.72, 0.72);
  const handleUpper = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.09), mats.brass);
  handleUpper.position.set(-0.18, 1.5, 0.77);
  group.add(stripLower, stripUpper);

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

  // Spatula on left + piping bag stand & topping jars (sprinkles, choco chips, cherries)
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.04), mats.warmWood);
  handle.position.set(-0.92, 0.99, 0.3);
  handle.rotation.y = 0.4;
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.01, 0.05), mats.stainless);
  blade.position.set(-0.77, 0.99, 0.23);
  blade.rotation.y = 0.4;

  // Colorful sprinkle, choco-chip & cherry jars on back edge
  const jarColors = [0xf25d90, 0x523121, 0xc92539, 0x45b574];
  jarColors.forEach((col, i) => {
    const jGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.16, 10), mats.counterGlass);
    jGlass.position.set(-0.95 + i * 0.2, 1.05, -0.44);
    const jFill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.056, 0.095, 10),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 }),
    );
    jFill.position.set(-0.95 + i * 0.2, 1.03, -0.44);
    const jLid = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.03, 10), mats.brass);
    jLid.position.set(-0.95 + i * 0.2, 1.14, -0.44);
    group.add(jGlass, jFill, jLid);
  });

  // Piping bag cone holder
  const pipingCone = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.34, 12), mats.frostingCream);
  pipingCone.rotation.z = Math.PI;
  pipingCone.position.set(-0.88, 1.14, 0.0);
  const pipingRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 6, 12), mats.stainless);
  pipingRing.rotation.x = Math.PI / 2;
  pipingRing.position.set(-0.88, 1.24, 0.0);

  group.add(tableTop, underShelf, turntable, handle, blade, pipingCone, pipingRing);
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
  pastrySlots: THREE.Group[];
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
    [-1.12, 0.85, -0.02],
    [0, 0.85, -0.02],
    [1.12, 0.85, -0.02],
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

  // 6 Dynamic mini pastry/puff slots along the front glass edge
  const pastrySlots: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const pg = new THREE.Group();
    const px = -1.35 + i * 0.54;
    pg.position.set(px, 0.86, 0.38);
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.24), mats.ceramicPlate);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), i % 2 === 0 ? mats.breadCrust : mats.sponge);
    puff.scale.set(1.25, 0.62, 0.9);
    puff.position.y = 0.065;
    pg.add(tray, puff);
    pg.visible = false;
    pastrySlots.push(pg);
    group.add(pg);
  }

  group.add(base, trim, marbleTop, shelfLower, shelfUpper, ledBar, frontGlass, topGlass, leftGlass, rightGlass);
  setShadow(group);
  return { group, cakeSlots, pastrySlots };
}

export function buildParcelCounter(mats: MaterialLibrary): {
  group: THREE.Group;
  bagSlots: THREE.Group[];
  boxSlots: THREE.Group[];
} {
  const group = new THREE.Group();
  addShadow(group, 4.6, 1.8, mats.shadowPlane);

  const body = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.92, 1.32), mats.warmWood);
  body.position.y = 0.46;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.28, 0.1, 1.38), mats.darkWood);
  plinth.position.y = 0.05;
  const top = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.09, 1.42), mats.marble);
  top.position.y = 0.95;

  // Brass hanging bag rail with pre-hung kraft takeaway bags
  const railPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 8), mats.brass);
  railPostL.position.set(-1.9, 1.44, -0.45);
  const railPostR = railPostL.clone();
  railPostR.position.x = -0.5;
  const railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.48, 8), mats.brass);
  railBar.rotation.z = Math.PI / 2;
  railBar.position.set(-1.2, 1.9, -0.45);
  group.add(railPostL, railPostR, railBar);
  for (let i = 0; i < 3; i++) {
    const hung = buildKraftBag(mats);
    hung.scale.setScalar(0.82);
    hung.position.set(-1.62 + i * 0.42, 1.54, -0.45);
    group.add(hung);
  }

  // Dynamic kraft bags (bread/puff parcels)
  const bagSlots: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const bag = buildKraftBag(mats);
    const col = i % 3;
    const row = Math.floor(i / 3);
    bag.position.set(-1.65 + col * 0.46, 0.995, -0.05 + row * 0.38);
    bag.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.08;
    bag.visible = false;
    bagSlots.push(bag);
    group.add(bag);
  }

  // Dynamic ribboned cake boxes + lace-trimmed pastry boxes
  const boxSlots: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const box = buildRibbonCakeBox(mats);
    const row = Math.floor(i / 2);
    const col = i % 2;
    box.position.set(0.15 + col * 0.65, 0.995 + row * 0.38, 0.05);
    box.rotation.y = (i % 2) * 0.12 - 0.05;
    box.visible = false;
    boxSlots.push(box);
    group.add(box);
  }
  // Lace-trimmed pastry box stack on far right end
  for (let i = 0; i < 2; i++) {
    const lBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.4), mats.cakeBoxCream);
    lBox.position.set(1.58, 1.09 + i * 0.2, 0.12);
    const lTrim = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.03, 0.43), mats.frostingPink);
    lTrim.position.set(1.58, 1.17 + i * 0.2, 0.12);
    const lWin = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.22), mats.counterGlass);
    lWin.position.set(1.58, 1.185 + i * 0.2, 0.12);
    group.add(lBox, lTrim, lWin);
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
  setFestivalTexture: (tex: THREE.CanvasTexture | null) => void;
} {
  const group = new THREE.Group();
  const poleMat = mats.darkSteel;
  const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.6, 10), poleMat);
  poleL.position.set(-2.0, 2.3, 0);
  const poleR = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.6, 10), poleMat);
  poleR.position.set(2.0, 2.3, 0);

  const frameMesh = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.9, 0.24), mats.brass);
  frameMesh.position.set(0, 4.2, 0);

  let baseMap = createRoadsideHoardingTexture(maxAnisotropy, 0);
  let festivalMap: THREE.CanvasTexture | null = null;
  let currentLevel = 0;

  const boardMat = new THREE.MeshStandardMaterial({
    map: baseMap,
    emissive: 0xffd27a,
    emissiveMap: baseMap,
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

  const applyActiveTexture = () => {
    const active = festivalMap ?? baseMap;
    boardMat.map = active;
    boardMat.emissiveMap = active;
    boardMat.emissive.setHex(festivalMap ? 0xffffff : 0xffd27a);
    boardMat.emissiveIntensity = (festivalMap ? 0.34 : 0.22) + currentLevel * 0.12;
    boardMat.needsUpdate = true;
  };

  const setLevel = (level: number) => {
    currentLevel = level;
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
    baseMap.dispose();
    baseMap = createRoadsideHoardingTexture(maxAnisotropy, level);
    applyActiveTexture();
  };

  const setFestivalTexture = (tex: THREE.CanvasTexture | null) => {
    festivalMap = tex;
    applyActiveTexture();
  };

  return { group, boardMesh, poleL, poleR, frameMesh, spotLightBar, setLevel, setFestivalTexture };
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
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), mats.brass);
  finial.position.y = 4.14;
  const armTop = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.06, 0.06), mats.brass);
  armTop.position.set(0.57, 3.85, 0);
  const armBot = armTop.clone();
  armBot.position.y = 1.45;

  // Hinged top pivot so the vinyl flex gently sways in the breeze
  const clothPivot = new THREE.Group();
  clothPivot.position.set(0.55, 3.82, 0);
  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 2.34),
    new THREE.MeshStandardMaterial({
      map: texture,
      bumpMap: mats.vinylBump,
      bumpScale: 0.016,
      roughness: 0.34,
      metalness: 0.08,
      envMapIntensity: 1.25,
      side: THREE.DoubleSide,
    }),
  );
  cloth.position.y = -1.17;
  clothPivot.add(cloth);

  // Brass corner eyelets + subtle mounting ropes
  const eyeletGeo = new THREE.TorusGeometry(0.036, 0.012, 6, 10);
  const ropeMat = new THREE.MeshBasicMaterial({ color: 0xd9c7a6 });
  const ropeGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.12, 4);
  for (const ex of [-0.44, 0.44]) {
    for (const ey of [-0.06, -2.28]) {
      const ring = new THREE.Mesh(eyeletGeo, mats.brass);
      ring.position.set(ex, ey, 0.01);
      clothPivot.add(ring);
    }
    const rTop = new THREE.Mesh(ropeGeo, ropeMat);
    rTop.position.set(ex, 0.01, 0);
    const rBot = new THREE.Mesh(ropeGeo, ropeMat);
    rBot.position.set(ex, -2.35, 0);
    clothPivot.add(rTop, rBot);
  }

  group.userData.swayPivot = clothPivot;
  group.add(base, pole, finial, armTop, armBot, clothPivot);
  group.rotation.y = sideFacingAngle;
  setShadow(group);
  return group;
}

export interface ArticulatedPersonRig {
  group: THREE.Group;
  head: THREE.Group;
  torso: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
}

const SKIN_TONES = [0xf0c9a5, 0xe2b086, 0xcf9468, 0xb57a4f, 0xe8bc98];

export function buildLowPolyPerson(
  shirtColor: number,
  pantsColor: number,
  hairColor: number,
  isTraveler = false,
  variant = 0,
): ArticulatedPersonRig {
  const group = new THREE.Group();
  const skinColor = SKIN_TONES[Math.abs(variant) % SKIN_TONES.length];
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.68 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.84 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.86 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x262220, roughness: 0.62 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1e1612 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xf4eee2, roughness: 0.72 });

  // Articulated leg pivots at hip (y = 0.78)
  const makeLeg = (sx: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(sx, 0.78, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.074, 0.36, 10), pantsMat);
    thigh.position.y = -0.18;
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.06, 0.34, 10), pantsMat);
    calf.position.y = -0.52;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), shoeMat);
    shoe.position.set(0, -0.73, 0.04);
    pivot.add(thigh, calf, shoe);
    return pivot;
  };
  const legL = makeLeg(-0.11);
  const legR = makeLeg(0.11);

  // Pelvis / belt band
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.17, 0.16, 12), pantsMat);
  pelvis.scale.set(1.15, 1, 0.78);
  pelvis.position.y = 0.82;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 12), shoeMat);
  belt.scale.set(1.16, 1, 0.8);
  belt.position.y = 0.88;

  // Torso group with shoulders, collar & subtle breathing pivot
  const torso = new THREE.Group();
  torso.position.y = 0.9;
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.17, 0.48, 12), shirtMat);
  chest.scale.set(1.16, 1, 0.76);
  chest.position.y = 0.24;
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.34, 6, 10), shirtMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 0.44;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.06, 12), collarMat);
  collar.position.y = 0.49;
  torso.add(chest, shoulders, collar);

  // Subtle jacket/vest trim on some variants for customer variety
  if (Math.abs(variant) % 3 === 1 && !isTraveler) {
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.035, 7, 14),
      new THREE.MeshStandardMaterial({ color: 0xc97f26, roughness: 0.86 }),
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.set(0, 0.48, 0.01);
    torso.add(scarf);
  }

  // Articulated arm pivots at shoulder
  const makeArm = (sx: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(sx, 0.43, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.27, 8), shirtMat);
    upper.position.y = -0.13;
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.042, 0.24, 8), skinMat);
    fore.position.set(0, -0.36, 0.02);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), skinMat);
    hand.position.set(0, -0.5, 0.03);
    pivot.add(upper, fore, hand);
    return pivot;
  };
  const armL = makeArm(-0.27);
  const armR = makeArm(0.27);
  torso.add(armL, armR);

  // Neck + Articulated Head pivot (turns toward orders / player!)
  const head = new THREE.Group();
  head.position.y = 0.56;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.075, 0.12, 10), skinMat);
  neck.position.y = 0.02;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), skinMat);
  skull.scale.set(0.96, 1.08, 1.02);
  skull.position.y = 0.18;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.06, 6), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.16, 0.16);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeMat);
  eyeL.position.set(-0.052, 0.2, 0.145);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.052;
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), skinMat);
  earL.position.set(-0.155, 0.17, 0);
  const earR = earL.clone();
  earR.position.x = 0.155;

  // Varied hair silhouettes
  const hairStyle = Math.abs(variant) % 4;
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.168, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat,
  );
  hairCap.scale.set(0.98, 1.06, 1.05);
  hairCap.position.y = 0.2;
  head.add(neck, skull, nose, eyeL, eyeR, earL, earR, hairCap);
  if (hairStyle === 1) {
    // Low bun
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), hairMat);
    bun.position.set(0, 0.18, -0.17);
    head.add(bun);
  } else if (hairStyle === 2) {
    // Shoulder-length bob sides
    const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.185, 0.22, 12, 1, true, Math.PI * 0.65, Math.PI * 1.7), hairMat);
    bob.position.set(0, 0.13, -0.02);
    head.add(bob);
  } else if (hairStyle === 3 && isTraveler) {
    // Baseball visor cap
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.024, 0.16), pantsMat);
    visor.position.set(0, 0.26, 0.17);
    visor.rotation.x = 0.14;
    head.add(visor);
  }
  torso.add(head);

  group.add(legL, legR, pelvis, belt, torso);

  if (isTraveler) {
    const packMat = new THREE.MeshStandardMaterial({ color: 0x3b5949, roughness: 0.84 });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.18), packMat);
    pack.position.set(0, 0.26, -0.2);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.12, 0.2), new THREE.MeshStandardMaterial({ color: 0x2d4438, roughness: 0.84 }));
    flap.position.set(0, 0.44, -0.2);
    const bedroll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0xd99b38, roughness: 0.82 }),
    );
    bedroll.rotation.z = Math.PI / 2;
    bedroll.position.set(0, 0.52, -0.2);
    torso.add(pack, flap, bedroll);
  }

  setShadow(group, true, false);
  return { group, head, torso, legL, legR, armL, armR };
}

export interface ManagerRig extends ArticulatedPersonRig {
  pelvis: THREE.Object3D;
  applyAppearance: (appearance: ManagerAppearance) => void;
}

export function buildManagerCharacter(
  mats: MaterialLibrary,
  initial: ManagerAppearance = DEFAULT_MANAGER_APPEARANCE,
): ManagerRig {
  const group = new THREE.Group();

  // Contact shadow disc at world Y = 0.07 (character stands at 0.04)
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), mats.shadowPlane);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfa97e, roughness: 0.62 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x3b2217, roughness: 0.58, metalness: 0.08 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xfff6e8, roughness: 0.72 });
  const apronMat = new THREE.MeshStandardMaterial({ color: 0xd48d28, roughness: 0.64 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.78 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x452616, roughness: 0.42, metalness: 0.12 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x241914, roughness: 0.76 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1b1410 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x241c18, roughness: 0.3, metalness: 0.7 });

  const makeLeg = (sx: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(sx, 0.8, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.078, 0.37, 10), pantsMat);
    thigh.position.y = -0.185;
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.06, 0.35, 10), pantsMat);
    calf.position.y = -0.53;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.1, 0.25), shoeMat);
    shoe.position.set(0, -0.75, 0.045);
    pivot.add(thigh, calf, shoe);
    return pivot;
  };
  const legL = makeLeg(-0.115);
  const legR = makeLeg(0.115);

  const pelvis = new THREE.Group();
  pelvis.position.y = 0.84;
  const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.175, 0.16, 12), pantsMat);
  pelvisMesh.scale.set(1.16, 1, 0.78);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.186, 0.186, 0.055, 12), shoeMat);
  belt.scale.set(1.16, 1, 0.8);
  belt.position.y = 0.06;
  pelvis.add(pelvisMesh, belt);

  // Tailored torso with golden apron tied in the back (looks crisp from back follow camera!)
  const torso = new THREE.Group();
  torso.position.y = 0.92;
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.5, 12), vestMat);
  chest.scale.set(1.16, 1, 0.78);
  chest.position.y = 0.25;
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.094, 0.36, 6, 10), vestMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 0.45;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.07, 12), shirtMat);
  collar.position.y = 0.51;

  // Festive kurta lower hem (visible only when outfit === 'festive_kurta')
  const kurtaHem = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.34, 12), vestMat);
  kurtaHem.scale.set(1.14, 1, 0.82);
  kurtaHem.position.y = -0.14;
  const kurtaTrim = new THREE.Mesh(new THREE.TorusGeometry(0.232, 0.016, 6, 18), mats.brass);
  kurtaTrim.rotation.x = Math.PI / 2;
  kurtaTrim.scale.set(1.14, 0.82, 1);
  kurtaTrim.position.y = -0.3;
  kurtaHem.add(kurtaTrim);
  kurtaHem.visible = false;

  // Chef double-breasted brass button rows (visible only when outfit === 'chef_coat')
  const coatButtons = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    for (const bx of [-0.065, 0.065]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), mats.brass);
      btn.position.set(bx, 0.18 + i * 0.1, 0.165);
      coatButtons.add(btn);
    }
  }
  coatButtons.visible = false;

  // Front crisp waist apron + neck tie accent
  const apronFront = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.05), apronMat);
  apronFront.position.set(0, 0.02, 0.155);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.025), mats.brass);
  tie.position.set(0, 0.36, 0.172);

  // Back sash & bow knot + subtle gold bakery emblem on back of torso (hero back silhouette!)
  const sashBand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.32), apronMat);
  sashBand.position.set(0, 0.06, 0);
  const bowL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.065, 0.04), apronMat);
  bowL.position.set(-0.08, 0.06, -0.175);
  bowL.rotation.z = 0.22;
  const bowR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.065, 0.04), apronMat);
  bowR.position.set(0.08, 0.06, -0.175);
  bowR.rotation.z = -0.22;
  const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 0.025), apronMat);
  tailL.position.set(-0.045, -0.08, -0.175);
  tailL.rotation.z = 0.14;
  const tailR = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 0.025), apronMat);
  tailR.position.set(0.045, -0.08, -0.175);
  tailR.rotation.z = -0.14;
  const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 12), mats.brass);
  emblem.rotation.x = Math.PI / 2;
  emblem.position.set(0, 0.31, -0.172);
  torso.add(chest, shoulders, collar, kurtaHem, coatButtons, apronFront, tie, sashBand, bowL, bowR, tailL, tailR, emblem);

  // Rolled-sleeve arms
  const makeArm = (sx: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(sx, 0.44, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.24, 8), shirtMat);
    sleeve.position.y = -0.11;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.062, 0.045, 8), vestMat);
    cuff.position.y = -0.23;
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.24, 8), skinMat);
    fore.position.set(0, -0.35, 0.02);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), skinMat);
    hand.position.set(0, -0.49, 0.03);
    pivot.add(sleeve, cuff, fore, hand);
    return pivot;
  };
  const armL = makeArm(-0.285);
  const armR = makeArm(0.285);
  torso.add(armL, armR);

  // Head with customizable hair styles, headwear & glasses
  const head = new THREE.Group();
  head.position.y = 0.58;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.078, 0.12, 10), skinMat);
  neck.position.y = 0.02;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), skinMat);
  skull.scale.set(0.96, 1.08, 1.02);
  skull.position.y = 0.19;
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), skinMat);
  earL.position.set(-0.158, 0.18, 0);
  const earR = earL.clone();
  earR.position.x = 0.158;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.06, 6), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.17, 0.165);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeMat);
  eyeL.position.set(-0.052, 0.21, 0.148);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.052;

  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.176, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat,
  );
  hairBack.rotation.x = -0.26;
  hairBack.position.set(0, 0.215, -0.01);

  const hairParted = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.14), hairMat);
  hairParted.position.set(-0.02, 0.305, 0.08);
  hairParted.rotation.z = -0.18;
  const hairBun = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), hairMat);
  hairBun.position.set(0, 0.24, -0.185);

  // Glasses group
  const glassesGroup = new THREE.Group();
  const lensGeo = new THREE.TorusGeometry(0.042, 0.008, 6, 14);
  const gL = new THREE.Mesh(lensGeo, frameMat);
  gL.position.set(-0.054, 0.21, 0.158);
  const gR = new THREE.Mesh(lensGeo, frameMat);
  gR.position.set(0.054, 0.21, 0.158);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.01, 0.01), frameMat);
  bridge.position.set(0, 0.215, 0.16);
  glassesGroup.add(gL, gR, bridge);
  glassesGroup.visible = false;

  // Headwear Option 1: Manager Flat Cap
  const flatCapGroup = new THREE.Group();
  const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.182, 0.075, 14), vestMat);
  capCrown.position.set(0, 0.305, 0.005);
  const capRim = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.018, 14), mats.brass);
  capRim.position.set(0, 0.272, 0.005);
  const flatVisor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.14), vestMat);
  flatVisor.position.set(0, 0.27, 0.165);
  flatVisor.rotation.x = 0.14;
  flatCapGroup.add(capCrown, capRim, flatVisor);

  // Headwear Option 2: Tall Chef Toque
  const toqueGroup = new THREE.Group();
  const toqueBand = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.172, 0.12, 14), shirtMat);
  toqueBand.position.set(0, 0.32, 0);
  const toquePuff = new THREE.Mesh(new THREE.SphereGeometry(0.185, 12, 10), shirtMat);
  toquePuff.scale.set(1.05, 0.85, 1.05);
  toquePuff.position.set(0, 0.44, 0);
  const toqueTrim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 6, 16), apronMat);
  toqueTrim.rotation.x = Math.PI / 2;
  toqueTrim.position.set(0, 0.275, 0);
  toqueGroup.add(toqueBand, toquePuff, toqueTrim);

  // Headwear Option 3: Service Visor
  const visorGroup = new THREE.Group();
  const visorBand = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.055, 14, 1, true), apronMat);
  visorBand.position.set(0, 0.275, 0);
  const visorBrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.15), apronMat);
  visorBrim.position.set(0, 0.268, 0.17);
  visorBrim.rotation.x = 0.18;
  visorGroup.add(visorBand, visorBrim);

  head.add(
    neck,
    skull,
    earL,
    earR,
    nose,
    eyeL,
    eyeR,
    hairBack,
    hairParted,
    hairBun,
    glassesGroup,
    flatCapGroup,
    toqueGroup,
    visorGroup,
  );
  torso.add(head);
  group.add(legL, legR, pelvis, torso);

  const applyAppearance = (appearance: ManagerAppearance): void => {
    skinMat.color.set(appearance.skinTone);
    apronMat.color.set(appearance.apronColor);
    hairMat.color.set(appearance.hairColor);
    shoeMat.color.set(appearance.shoeColor);

    if (appearance.outfit === 'suit') {
      vestMat.color.setHex(0x3b2217);
      shirtMat.color.setHex(0xfff6e8);
      pantsMat.color.setHex(0x262930);
      tie.visible = true;
      coatButtons.visible = false;
      kurtaHem.visible = false;
      emblem.visible = true;
    } else if (appearance.outfit === 'chef_coat') {
      vestMat.color.setHex(0xf7f5f0);
      shirtMat.color.setHex(0xf7f5f0);
      pantsMat.color.setHex(0x2d3038);
      tie.visible = false;
      coatButtons.visible = true;
      kurtaHem.visible = false;
      emblem.visible = false;
    } else if (appearance.outfit === 'casual') {
      vestMat.color.setHex(0x3b6884);
      shirtMat.color.setHex(0x4c7c96);
      pantsMat.color.setHex(0x3c3631);
      tie.visible = false;
      coatButtons.visible = false;
      kurtaHem.visible = false;
      emblem.visible = false;
    } else {
      // festive_kurta
      vestMat.color.setHex(0x9e3b24);
      shirtMat.color.setHex(0xb84c2e);
      pantsMat.color.setHex(0xf0e6d2);
      tie.visible = false;
      coatButtons.visible = true;
      kurtaHem.visible = true;
      emblem.visible = true;
    }

    flatCapGroup.visible = appearance.headwear === 'flat_cap';
    toqueGroup.visible = appearance.headwear === 'chef_toque';
    visorGroup.visible = appearance.headwear === 'visor';

    hairParted.visible = appearance.hairStyle === 'parted' && appearance.headwear !== 'chef_toque';
    hairBun.visible = appearance.hairStyle === 'bun';
    glassesGroup.visible = appearance.glasses;
  };

  applyAppearance(initial);
  setShadow(group, true, false);
  return { group, head, torso, pelvis, legL, legR, armL, armR, applyAppearance };
}

export type VehicleKind = 'car' | 'suv' | 'van' | 'scooter';

export interface VehicleRig {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  tailMat: THREE.MeshStandardMaterial;
  headlightCones: THREE.Mesh[];
}

export function buildVehicle(
  kind: VehicleKind,
  color: number,
  mats: MaterialLibrary,
  maxAnisotropy = 2,
): VehicleRig {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.24,
    metalness: 0.55,
    envMapIntensity: 1.35,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.9 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x24282e, roughness: 0.5, metalness: 0.45 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1f3242,
    roughness: 0.08,
    metalness: 0.72,
    envMapIntensity: 1.8,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff5cc,
    emissive: 0xffe49c,
    emissiveIntensity: 0.85,
    roughness: 0.15,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xb8241c,
    emissive: 0xd92e22,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xf0eadb, roughness: 0.6 });
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xffe8a8,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const wheels: THREE.Object3D[] = [];
  const headlightCones: THREE.Mesh[] = [];

  const addWheel = (wx: number, wy: number, wz: number, r: number, width: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, width, 16), tireMat);
    tire.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.58, r * 0.58, width + 0.02, 10), mats.stainless);
    rim.rotation.x = Math.PI / 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(r * 1.05, 0.04, width + 0.03), trimMat);
    pivot.add(tire, rim, spoke);
    g.add(pivot);
    wheels.push(pivot);
  };

  const addHeadlightCone = (hx: number, hy: number, hz: number) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 5.2, 12, 1, true), coneMat);
    cone.rotation.z = Math.PI / 2;
    cone.position.set(hx + 2.6, hy - 0.12, hz);
    g.add(cone);
    headlightCones.push(cone);
  };

  if (kind === 'car' || kind === 'suv') {
    const isSuv = kind === 'suv';
    const len = isSuv ? 4.15 : 3.85;
    const w = isSuv ? 1.82 : 1.72;
    const chassisH = isSuv ? 0.72 : 0.58;
    const wheelR = isSuv ? 0.38 : 0.33;

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(len, chassisH, w), bodyMat);
    chassis.position.y = wheelR + chassisH * 0.42;
    const bumperF = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, w + 0.04), trimMat);
    bumperF.position.set(len / 2 + 0.02, wheelR + 0.08, 0);
    const bumperR = bumperF.clone();
    bumperR.position.x = -len / 2 - 0.02;
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, w * 0.46), trimMat);
    grille.position.set(len / 2 + 0.03, wheelR + 0.38, 0);

    // Sculpted cabin with angled windshield & rear glass
    const cabLen = isSuv ? 2.65 : 1.98;
    const cabH = isSuv ? 0.72 : 0.56;
    const cabX = isSuv ? -0.35 : -0.18;
    const cabY = chassis.position.y + chassisH / 2 + cabH / 2 - 0.04;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(cabLen, cabH, w - 0.18), bodyMat);
    cabin.position.set(cabX, cabY, 0);

    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(cabLen - 0.24, cabH * 0.68, w - 0.14), glassMat);
    sideWin.position.set(cabX, cabY + 0.04, 0);

    const frontWindshield = new THREE.Mesh(new THREE.BoxGeometry(0.06, cabH * 0.88, w - 0.26), glassMat);
    frontWindshield.position.set(cabX + cabLen / 2 + 0.12, cabY - 0.02, 0);
    frontWindshield.rotation.z = isSuv ? 0.32 : 0.48;

    const rearWindshield = new THREE.Mesh(new THREE.BoxGeometry(0.06, cabH * 0.84, w - 0.28), glassMat);
    rearWindshield.position.set(cabX - cabLen / 2 - (isSuv ? 0.03 : 0.12), cabY - 0.02, 0);
    rearWindshield.rotation.z = isSuv ? -0.14 : -0.45;

    // Side mirrors
    for (const side of [-1, 1]) {
      const mirrorArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.16), trimMat);
      mirrorArm.position.set(cabX + cabLen / 2 - 0.05, cabY - 0.16, side * (w / 2 + 0.04));
      const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.12), bodyMat);
      mirrorCap.position.set(cabX + cabLen / 2 - 0.07, cabY - 0.16, side * (w / 2 + 0.12));
      g.add(mirrorArm, mirrorCap);
    }

    if (isSuv) {
      for (const side of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(cabLen - 0.4, 0.06, 0.06), mats.stainless);
        rail.position.set(cabX, cabY + cabH / 2 + 0.04, side * (w / 2 - 0.26));
        g.add(rail);
      }
    }

    for (const wx of [-len * 0.32, len * 0.32]) {
      addWheel(wx, wheelR, w / 2 - 0.04, wheelR, 0.24);
      addWheel(wx, wheelR, -w / 2 + 0.04, wheelR, 0.24);
    }

    for (const side of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.18, 0.32), headlightMat);
      hl.position.set(len / 2 + 0.01, chassis.position.y + 0.06, side * (w / 2 - 0.28));
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 0.34), tailMat);
      tl.position.set(-len / 2 - 0.01, chassis.position.y + 0.08, side * (w / 2 - 0.28));
      g.add(hl, tl);
      addHeadlightCone(len / 2 + 0.05, chassis.position.y + 0.04, side * (w / 2 - 0.28));
    }
    const plateF = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.42), plateMat);
    plateF.position.set(len / 2 + 0.12, wheelR + 0.08, 0);
    const plateR = plateF.clone();
    plateR.position.x = -len / 2 - 0.12;

    g.add(chassis, bumperF, bumperR, grille, cabin, sideWin, frontWindshield, rearWindshield, plateF, plateR);
  } else if (kind === 'van') {
    const wheelR = 0.36;
    const vanBodyMat = new THREE.MeshStandardMaterial({ color: 0xf7f1e5, roughness: 0.34, metalness: 0.18 });
    const decalTex = createDeliveryVanDecalTexture(maxAnisotropy);
    const decalMat = new THREE.MeshStandardMaterial({ map: decalTex, roughness: 0.42, metalness: 0.08 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.56, 1.9), vanBodyMat);
    chassis.position.y = wheelR + 0.3;
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.56, 1.88), vanBodyMat);
    cargo.position.set(-0.7, wheelR + 1.24, 0);
    const decalL = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.24), decalMat);
    decalL.position.set(-0.7, wheelR + 1.26, 0.945);
    const decalR = decalL.clone();
    decalR.rotation.y = Math.PI;
    decalR.position.z = -0.945;

    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.18, 1.84), vanBodyMat);
    cab.position.set(1.56, wheelR + 1.05, 0);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 1.66), glassMat);
    windshield.position.set(2.2, wheelR + 1.2, 0);
    windshield.rotation.z = 0.24;
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 1.88), glassMat);
    sideGlass.position.set(1.62, wheelR + 1.2, 0);
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 1.94), trimMat);
    bumper.position.set(2.32, wheelR + 0.1, 0);
    const bumperR = bumper.clone();
    bumperR.position.x = -2.32;

    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.14), trimMat);
      m.position.set(2.0, wheelR + 1.06, side * 1.03);
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.3), headlightMat);
      hl.position.set(2.32, wheelR + 0.38, side * 0.65);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.22), tailMat);
      tl.position.set(-2.32, wheelR + 0.58, side * 0.74);
      g.add(m, hl, tl);
      addHeadlightCone(2.36, wheelR + 0.36, side * 0.65);
    }
    for (const wx of [-1.45, 1.48]) {
      addWheel(wx, wheelR, 0.92, wheelR, 0.26);
      addWheel(wx, wheelR, -0.92, wheelR, 0.26);
    }
    g.add(chassis, cargo, decalL, decalR, cab, windshield, sideGlass, bumper, bumperR);
  } else {
    // Detailed step-through commuter / delivery scooter + rider + mirrors + cargo box
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.2, 0.48), bodyMat);
    deck.position.y = 0.42;
    const front = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.82, 0.48), bodyMat);
    front.position.set(0.56, 0.74, 0);
    front.rotation.z = 0.18;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.42), glassMat);
    visor.position.set(0.52, 1.24, 0);
    visor.rotation.z = 0.22;
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.76, 8), mats.stainless);
    handlebar.rotation.x = Math.PI / 2;
    handlebar.position.set(0.46, 1.12, 0);
    for (const side of [-1, 1]) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6), trimMat);
      stalk.position.set(0.46, 1.21, side * 0.35);
      const mir = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.12), trimMat);
      mir.position.set(0.46, 1.3, side * 0.38);
      g.add(stalk, mir);
    }
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 10), headlightMat);
    hl.rotation.z = Math.PI / 2;
    hl.position.set(0.7, 0.94, 0);
    addHeadlightCone(0.74, 0.92, 0);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.2), tailMat);
    tl.position.set(-0.75, 0.66, 0);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.38), mats.darkWood);
    seat.position.set(-0.22, 0.68, 0);
    const delivBox = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.38, 0.42), new THREE.MeshStandardMaterial({ color: 0xc97f26, roughness: 0.45 }));
    delivBox.position.set(-0.72, 0.96, 0);

    addWheel(-0.56, 0.24, 0, 0.24, 0.16);
    addWheel(0.56, 0.24, 0, 0.24, 0.16);

    const rider = buildLowPolyPerson(0xe8a846, 0x2c3c4f, 0x2a1f1b, false, 1);
    rider.group.scale.setScalar(0.84);
    rider.group.position.set(-0.14, 0.36, 0);
    rider.group.rotation.y = Math.PI / 2;
    rider.legL.rotation.x = -0.85;
    rider.legR.rotation.x = -0.85;
    rider.armL.rotation.x = -0.85;
    rider.armR.rotation.x = -0.85;
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.22, metalness: 0.18 }),
    );
    helmet.position.set(-0.14, 1.72, 0);
    const helmVisor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.28), glassMat);
    helmVisor.position.set(0.02, 1.72, 0);
    g.add(deck, front, visor, handlebar, hl, tl, seat, delivBox, rider.group, helmet, helmVisor);
  }
  // Smooth grounded contact shadow disc sized per vehicle type (prevents floating look)
  const shW = kind === 'van' ? 4.8 : kind === 'suv' ? 4.6 : kind === 'car' ? 4.4 : 2.1;
  const shD = kind === 'van' || kind === 'suv' || kind === 'car' ? 2.25 : 0.95;
  addShadow(g, shW, shD, mats.shadowPlane, 0.048);

  setShadow(g, true, false);
  return { group: g, wheels, tailMat, headlightCones };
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

function createLocalSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4a3120';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#d6be96';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, c.width - 10, c.height - 10);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8eedc';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('LOCAL BAKERY', 256, 36);
  ctx.fillStyle = '#e6cca0';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('BUNS · PUFFS · TEA', 256, 70);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(2, maxAnisotropy);
  return tex;
}

export function buildBakeryShell(mats: MaterialLibrary, maxAnisotropy: number): {
  group: THREE.Group;
  dividerWallGroup: THREE.Group;
  exhaustHoodGroup: THREE.Group;
  travelerBayGroup: THREE.Group;
  rooftopSignGroup: THREE.Group;
  bannersGroup: THREE.Group;
  localEntryTex: THREE.CanvasTexture;
  goldenEntryTex: THREE.CanvasTexture;
  hatchShutter: THREE.Group;
  staffDoorPivot: THREE.Group;
  shelfBreadSlots: THREE.Group[];
  shelfCakeSlots: THREE.Group[];
  windowBell: THREE.Mesh;
  roadsideHoarding: ReturnType<typeof buildRoadsideHoarding>;
  mainSignMat: THREE.MeshStandardMaterial;
  canopyMat: THREE.MeshStandardMaterial;
  entrySignMat: THREE.MeshStandardMaterial;
  bulbMat: THREE.MeshBasicMaterial;
  streetConeMat: THREE.MeshBasicMaterial;
  swayBanners: THREE.Object3D[];
  eastExpansionDoorBarrier: THREE.Group;
} {
  const group = new THREE.Group();

  // LAYER 0 (y = 0.00): Expansive continuous lawn terrain supporting infinite eastward plots
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), mats.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(220, 0.0, 0);
  ground.receiveShadow = true;
  group.add(ground);

  // LAYER 1 (y = 0.02): Paved two-lane highway strip extending eastward cleanly alongside infinite plots
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1200, 9.0), mats.roadAsphalt);
  road.rotation.x = -Math.PI / 2;
  road.position.set(420, 0.02, 17.1);
  road.receiveShadow = true;
  group.add(road);

  // Concrete sidewalks (top strictly at y = 0.028 — zero coplanar overlap with road 0.02 or floor 0.04!)
  const sidewalkLeft = new THREE.Mesh(new THREE.BoxGeometry(24.0, 0.028, 3.6), mats.sidewalk);
  sidewalkLeft.position.set(-34.0, 0.014, 10.8);
  sidewalkLeft.receiveShadow = true;
  const sidewalkMid = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.028, 3.6), mats.sidewalk);
  sidewalkMid.position.set(-11.0, 0.014, 10.8);
  sidewalkMid.receiveShadow = true;
  const sidewalkRight = new THREE.Mesh(new THREE.BoxGeometry(820.0, 0.028, 3.6), mats.sidewalk);
  sidewalkRight.position.set(413.2, 0.014, 10.8);
  sidewalkRight.receiveShadow = true;
  // Slightly raised entry apron ramp (X: 0..3.2, top = 0.032)
  const entryRamp = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.032, 3.6), mats.sidewalk);
  entryRamp.position.set(1.6, 0.016, 10.8);
  entryRamp.receiveShadow = true;
  const sidewalkFar = new THREE.Mesh(new THREE.BoxGeometry(920, 0.028, 2.8), mats.sidewalk);
  sidewalkFar.position.set(380, 0.014, 23.0);
  sidewalkFar.receiveShadow = true;
  group.add(sidewalkLeft, sidewalkMid, sidewalkRight, entryRamp, sidewalkFar);

  // LAYER 3 (y = 0.06): Decals, crosswalks & floor runners with polygonOffset to eliminate Z-fighting
  const lineMat = new THREE.MeshBasicMaterial({
    color: 0xf0eadb,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const zebraGeo = new THREE.PlaneGeometry(2.8, 0.42);
  const zebraCount = 9;
  const zebraInst = new THREE.InstancedMesh(zebraGeo, lineMat, zebraCount);
  const zDummy = new THREE.Object3D();
  for (let i = 0; i < zebraCount; i++) {
    zDummy.position.set(1.6, 0.06, 13.2 + i * 0.96);
    zDummy.rotation.set(-Math.PI / 2, 0, 0);
    zDummy.scale.setScalar(1);
    zDummy.updateMatrix();
    zebraInst.setMatrixAt(i, zDummy.matrix);
  }
  zebraInst.instanceMatrix.needsUpdate = true;
  group.add(zebraInst);

  // Curb shoulder border along parking bay
  const curbLineL = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 0.14), lineMat);
  curbLineL.rotation.x = -Math.PI / 2;
  curbLineL.position.set(-16.2, 0.06, 12.52);
  group.add(curbLineL);

  // Traveler Parking Bay asphalt pad (strictly above sidewalk top 0.028, below bay stripes 0.06)
  const bayMat = new THREE.MeshStandardMaterial({
    color: 0x454952,
    roughness: 0.92,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const parkBayL = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 3.1), bayMat);
  parkBayL.rotation.x = -Math.PI / 2;
  parkBayL.position.set(-16.2, 0.045, 11.0);
  group.add(parkBayL);
  for (let i = 0; i <= 4; i++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 2.6), lineMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(-21.2 + i * 2.5, 0.06, 11.0);
    group.add(stripe);
  }
  // Parked SUV & scooters inside the parking bay using upgraded VehicleRig
  const parkedCar = buildVehicle('suv', 0x3b6c8d, mats);
  parkedCar.group.position.set(-19.9, 0.05, 11.0);
  parkedCar.group.rotation.y = Math.PI * 0.5;
  parkedCar.group.scale.setScalar(0.84);
  const parkedScooter1 = buildVehicle('scooter', 0xd9843b, mats);
  parkedScooter1.group.position.set(-15.0, 0.05, 11.1);
  parkedScooter1.group.rotation.y = Math.PI * 0.52;
  const parkedScooter2 = buildVehicle('scooter', 0xb34338, mats);
  parkedScooter2.group.position.set(-12.7, 0.05, 11.1);
  parkedScooter2.group.rotation.y = Math.PI * 0.48;
  group.add(parkedCar.group, parkedScooter1.group, parkedScooter2.group);

  // Building foundation curb slab (top strictly at y = 0.032 — NEVER coplanar with bakery floor at 0.04!)
  const slab = new THREE.Mesh(new THREE.BoxGeometry(38.6, 0.032, 24.6), mats.darkWood);
  slab.position.set(0, 0.016, -3.0);
  slab.receiveShadow = true;
  group.add(slab);

  // Adjust floor tile repeats for crisp unstretched scale
  if (mats.kitchenFloor.map) mats.kitchenFloor.map.repeat.set(10, 3.6);
  if (mats.kitchenFloor.roughnessMap) mats.kitchenFloor.roughnessMap.repeat.set(10, 3.6);
  if (mats.woodFloor.map) mats.woodFloor.map.repeat.set(9, 3.4);
  if (mats.woodFloor.roughnessMap) mats.woodFloor.roughnessMap.repeat.set(9, 3.4);
  if (mats.subwayTile.map) mats.subwayTile.map.repeat.set(14, 2.2);
  if (mats.subwayTile.roughnessMap) mats.subwayTile.roughnessMap.repeat.set(14, 2.2);
  if (mats.subwayTile.bumpMap) mats.subwayTile.bumpMap.repeat.set(14, 2.2);

  // LAYER 2 (y = 0.04): Enlarged Closed Kitchen Floor (Z -15.0 to -2.5)
  const kitchenFloor = new THREE.Mesh(new THREE.PlaneGeometry(38.0, 12.5), mats.kitchenFloor);
  kitchenFloor.rotation.x = -Math.PI / 2;
  kitchenFloor.position.set(0, 0.04, -8.75);
  kitchenFloor.receiveShadow = true;
  group.add(kitchenFloor);

  // LAYER 2 (y = 0.04): Enlarged Front Shop & Dining Hall Floor (Z -2.5 to +9.0)
  const frontFloor = new THREE.Mesh(new THREE.PlaneGeometry(38.0, 11.5), mats.woodFloor);
  frontFloor.rotation.x = -Math.PI / 2;
  frontFloor.position.set(0, 0.04, 3.25);
  frontFloor.receiveShadow = true;
  group.add(frontFloor);

  // Back wall (Z = -15.0)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(38.4, 4.6, 0.44), mats.creamPlaster);
  backWall.position.set(0, 2.3, -15.0);
  backWall.receiveShadow = true;
  const backSubway = new THREE.Mesh(new THREE.PlaneGeometry(37.6, 3.4), mats.subwayTile);
  backSubway.position.set(0, 1.75, -14.76);
  group.add(backWall, backSubway);

  // Side walls (taller along kitchen back, cutaway lower along front shop for diorama visibility)
  const leftWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.6, 12.6), mats.creamPlaster);
  leftWallBack.position.set(-19.0, 2.3, -8.75);
  const leftWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.2, 11.6), mats.creamPlaster);
  leftWallFront.position.set(-19.0, 1.1, 3.25);
  const rightWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.6, 12.6), mats.creamPlaster);
  rightWallBack.position.set(19.0, 2.3, -8.75);
  // Split front East wall so Z = 1.55..4.95 forms a clean open expansion archway when Plot #6+ unlocks
  const rightWallFrontA = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.0, 4.1), mats.creamPlaster);
  rightWallFrontA.position.set(19.0, 1.0, -0.5);
  const rightWallFrontB = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.0, 4.1), mats.creamPlaster);
  rightWallFrontB.position.set(19.0, 1.0, 7.0);
  const eastArchPostA = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.2, 0.24), mats.darkWood);
  eastArchPostA.position.set(19.0, 1.1, 1.55);
  const eastArchPostB = eastArchPostA.clone();
  eastArchPostB.position.z = 4.95;
  const eastArchTop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 3.64), mats.darkWood);
  eastArchTop.position.set(19.0, 2.28, 3.25);

  const eastExpansionDoorBarrier = new THREE.Group();
  const eastBarrierWall = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.95, 3.4), mats.creamPlaster);
  eastBarrierWall.position.set(19.0, 0.98, 3.25);
  const eastBarrierWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 3.3), mats.oiledWood);
  eastBarrierWainscot.position.set(19.0, 0.36, 3.25);
  eastExpansionDoorBarrier.add(eastBarrierWall, eastBarrierWainscot);

  group.add(
    leftWallBack,
    leftWallFront,
    rightWallBack,
    rightWallFrontA,
    rightWallFrontB,
    eastArchPostA,
    eastArchPostB,
    eastArchTop,
    eastExpansionDoorBarrier,
  );

  // Tall SOLID INTERIOR DIVIDING WALL (Z = -2.5) — customers outside/front CANNOT see into kitchen!
  // Includes pass-through hatch (X: -1.8..+1.8) and swinging staff-only doorway (X: +5.4..+7.0)
  const divLeft = new THREE.Mesh(new THREE.BoxGeometry(17.2, 4.2, 0.42), mats.creamPlaster);
  divLeft.position.set(-10.4, 2.1, -2.5);
  const divRightA = new THREE.Mesh(new THREE.BoxGeometry(3.6, 4.2, 0.42), mats.creamPlaster);
  divRightA.position.set(3.6, 2.1, -2.5);
  const divRightTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.85, 0.42), mats.creamPlaster);
  divRightTop.position.set(6.2, 3.275, -2.5);
  const divRightB = new THREE.Mesh(new THREE.BoxGeometry(12.0, 4.2, 0.42), mats.creamPlaster);
  divRightB.position.set(13.0, 2.1, -2.5);
  const divBottom = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.18, 0.42), mats.creamPlaster);
  divBottom.position.set(0, 0.59, -2.5);
  const divTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.9, 0.42), mats.creamPlaster);
  divTop.position.set(0, 3.25, -2.5);

  // White glazed subway tile on the kitchen-facing side of dividing wall
  const divTileL = new THREE.Mesh(new THREE.PlaneGeometry(16.8, 2.9), mats.subwayTile);
  divTileL.rotation.y = Math.PI;
  divTileL.position.set(-10.4, 1.5, -2.72);
  const divTileRA = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.9), mats.subwayTile);
  divTileRA.rotation.y = Math.PI;
  divTileRA.position.set(3.6, 1.5, -2.72);
  const divTileRB = new THREE.Mesh(new THREE.PlaneGeometry(11.8, 2.9), mats.subwayTile);
  divTileRB.rotation.y = Math.PI;
  divTileRB.position.set(13.0, 1.5, -2.72);

  // Warm wood wainscoting on customer-facing side of dividing wall
  const wainscotL = new THREE.Mesh(new THREE.BoxGeometry(16.8, 1.05, 0.06), mats.oiledWood);
  wainscotL.position.set(-10.4, 0.525, -2.26);
  const wainscotRA = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 0.06), mats.oiledWood);
  wainscotRA.position.set(3.6, 0.525, -2.26);
  const wainscotRB = new THREE.Mesh(new THREE.BoxGeometry(11.8, 1.05, 0.06), mats.oiledWood);
  wainscotRB.position.set(13.0, 0.525, -2.26);
  const wainscotCapL = new THREE.Mesh(new THREE.BoxGeometry(16.85, 0.08, 0.12), mats.brass);
  wainscotCapL.position.set(-10.4, 1.08, -2.24);
  const wainscotCapRA = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.08, 0.12), mats.brass);
  wainscotCapRA.position.set(3.6, 1.08, -2.24);
  const wainscotCapRB = new THREE.Mesh(new THREE.BoxGeometry(11.85, 0.08, 0.12), mats.brass);
  wainscotCapRB.position.set(13.0, 1.08, -2.24);

  // Solid Swinging Staff Kitchen Door (hinged at X = 5.4, Z = -2.5)
  const doorFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.38, 0.48), mats.darkWood);
  doorFrameL.position.set(5.42, 1.19, -2.5);
  const doorFrameR = doorFrameL.clone();
  doorFrameR.position.x = 6.98;
  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.12, 0.48), mats.darkWood);
  doorFrameTop.position.set(6.2, 2.37, -2.5);

  const staffDoorPivot = new THREE.Group();
  staffDoorPivot.position.set(5.46, 0.04, -2.5);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.28, 0.08), mats.darkWood);
  doorLeaf.position.set(0.74, 1.14, 0);
  const doorInset = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.88, 0.095), mats.warmWood);
  doorInset.position.set(0.74, 1.12, 0);
  const pushPlateF = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.02), mats.brass);
  pushPlateF.position.set(1.24, 1.08, 0.055);
  const pushPlateB = pushPlateF.clone();
  pushPlateB.position.z = -0.055;
  // Opaque frosted porthole rim keeps kitchen fully private while looking authentic
  const portRim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 8, 18), mats.brass);
  portRim.position.set(0.74, 1.62, 0.048);
  const portRimB = portRim.clone();
  portRimB.position.z = -0.048;
  const portFrosted = new THREE.Mesh(
    new THREE.CircleGeometry(0.17, 16),
    new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.92, metalness: 0.05 }),
  );
  portFrosted.position.set(0.74, 1.62, 0.049);
  const portFrostedB = portFrosted.clone();
  portFrostedB.rotation.y = Math.PI;
  portFrostedB.position.z = -0.049;
  // Brass "STAFF ONLY · KITCHEN" sign plaque
  const doorSignMat = new THREE.MeshStandardMaterial({
    map: createStaffDoorSignTexture(maxAnisotropy),
    roughness: 0.35,
    metalness: 0.15,
  });
  const doorSignF = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.28), doorSignMat);
  doorSignF.position.set(0.74, 1.98, 0.056);
  const doorSignB = doorSignF.clone();
  doorSignB.rotation.y = Math.PI;
  doorSignB.position.z = -0.056;
  staffDoorPivot.add(doorLeaf, doorInset, pushPlateF, pushPlateB, portRim, portRimB, portFrosted, portFrostedB, doorSignF, doorSignB);

  // Daily menu chalkboards on front dividing wall
  const chalkMat = new THREE.MeshStandardMaterial({ map: createChalkboardTexture(maxAnisotropy), roughness: 0.7 });
  const chalkBoard1 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 0.08), chalkMat);
  chalkBoard1.position.set(11.4, 2.55, -2.24);
  const chalkBoard2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 0.08), chalkMat);
  chalkBoard2.position.set(-11.4, 2.55, -2.24);

  const divTrim = new THREE.Mesh(new THREE.BoxGeometry(38.4, 0.14, 0.52), mats.darkWood);
  divTrim.position.set(0, 4.24, -2.5);

  const dividerWallGroup = new THREE.Group();
  dividerWallGroup.name = 'Stage2DividerWall';
  dividerWallGroup.add(
    divLeft,
    divRightA,
    divRightTop,
    divRightB,
    divBottom,
    divTop,
    divTileL,
    divTileRA,
    divTileRB,
    wainscotL,
    wainscotRA,
    wainscotRB,
    wainscotCapL,
    wainscotCapRA,
    wainscotCapRB,
    doorFrameL,
    doorFrameR,
    doorFrameTop,
    staffDoorPivot,
    chalkBoard1,
    chalkBoard2,
    divTrim,
  );

  // Central Pass-Through Hatch frame, wide stainless shelf & closed hinged wooden shutter
  const hatchShelf = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.1, 1.55), mats.stainless);
  hatchShelf.position.set(0, 1.18, -2.5);
  const hatchFrameTop = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.14, 0.5), mats.darkWood);
  hatchFrameTop.position.set(0, 2.34, -2.5);
  const hatchFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.16, 0.5), mats.darkWood);
  hatchFrameL.position.set(-1.9, 1.76, -2.5);
  const hatchFrameR = hatchFrameL.clone();
  hatchFrameR.position.x = 1.9;

  const hatchShutter = new THREE.Group();
  hatchShutter.position.set(0, 2.3, -2.42);
  const shutterPanel = new THREE.Mesh(new THREE.BoxGeometry(3.66, 1.08, 0.07), mats.oiledWood);
  shutterPanel.position.y = -0.54;
  const shutterHandle = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.09), mats.brass);
  shutterHandle.position.set(0, -0.9, 0.07);
  hatchShutter.add(shutterPanel, shutterHandle);
  dividerWallGroup.add(hatchShelf, hatchFrameTop, hatchFrameL, hatchFrameR, hatchShutter);

  // Pass-through shelf visible items
  const shelfBreadSlots: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const b = buildBreadLoaf(mats);
    b.scale.setScalar(0.98);
    b.position.set(-1.25 + i * 0.52, 1.23, -2.5 + (i % 2) * 0.12);
    b.visible = false;
    shelfBreadSlots.push(b);
    dividerWallGroup.add(b);
  }
  const shelfCakeSlots: THREE.Group[] = [];
  for (let i = 0; i < 2; i++) {
    const c = buildStageCake(mats, i);
    c.group.scale.setScalar(0.8);
    c.group.position.set(0.65 + i * 0.68, 1.23, -2.44);
    c.group.visible = false;
    shelfCakeSlots.push(c.group);
    dividerWallGroup.add(c.group);
  }
  group.add(dividerWallGroup);

  // Commercial Stainless Exhaust Hood with vertical ducting over ovens (Stage 2+)
  const exhaustHoodGroup = new THREE.Group();
  exhaustHoodGroup.name = 'Stage2ExhaustHood';
  const hood = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.65, 2.2), mats.stainless);
  hood.position.set(-1.7, 3.65, -12.6);
  const ductL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.8, 12), mats.stainless);
  ductL.position.set(-3.8, 4.75, -12.6);
  const ductR = ductL.clone();
  ductR.position.x = 0.4;
  exhaustHoodGroup.add(hood, ductL, ductR);
  group.add(exhaustHoodGroup);

  // Flour & Sugar sacks stacked near mixer corner
  for (let i = 0; i < 6; i++) {
    const sack = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.38, 0.5),
      i % 2 === 0 ? mats.creamPlaster : mats.kraftPaper,
    );
    const layer = Math.floor(i / 3);
    const idx = i % 3;
    sack.position.set(-17.4, 0.25 + layer * 0.36, -12.6 + idx * 0.58);
    sack.rotation.y = (i % 2) * 0.16 - 0.08;
    group.add(sack);
  }

  // Front facade (Z = +9.0): Roadside Traveler Ordering Window (left) + cutaway glass + open entrance
  const frontWallLeft = new THREE.Mesh(new THREE.BoxGeometry(4.0, 3.0, 0.38), mats.creamPlaster);
  frontWallLeft.position.set(-17.0, 1.5, 9.0);
  const windowCounter = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.08, 0.48), mats.creamPlaster);
  windowCounter.position.set(-12.0, 0.54, 9.0);
  const windowLedge = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.11, 0.96), mats.marble);
  windowLedge.position.set(-12.0, 1.12, 9.18);
  const windowPillarR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.0, 0.4), mats.creamPlaster);
  windowPillarR.position.set(-8.8, 1.5, 9.0);
  const windowLintel = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.46, 0.42), mats.creamPlaster);
  windowLintel.position.set(-12.0, 2.8, 9.0);

  const awning = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.1, 1.9), mats.awningStripe);
  awning.position.set(-12.0, 2.95, 9.88);
  awning.rotation.x = 0.3;
  const windowBell = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.brass,
  );
  windowBell.position.set(-9.8, 1.18, 9.42);

  // Low front display glass wall & brass entrance posts (keeps interior crystal clear!)
  const lowCurbL = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.46, 0.3), mats.oiledWood);
  lowCurbL.position.set(-4.4, 0.23, 9.0);
  const lowGlassL = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.9, 0.06), mats.counterGlass);
  lowGlassL.position.set(-4.4, 0.9, 9.0);

  const entryPostL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.0, 0.28), mats.darkWood);
  entryPostL.position.set(0.0, 1.0, 9.0);
  const entryPostR = entryPostL.clone();
  entryPostR.position.x = 3.2;

  const lowCurbR = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.46, 0.3), mats.oiledWood);
  lowCurbR.position.set(11.1, 0.23, 9.0);
  const lowGlassR = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.9, 0.06), mats.counterGlass);
  lowGlassR.position.set(11.1, 0.9, 9.0);

  const travelerBayGroup = new THREE.Group();
  travelerBayGroup.name = 'Stage4TravelerBay';
  travelerBayGroup.add(awning, windowBell);

  group.add(
    frontWallLeft,
    windowCounter,
    windowLedge,
    windowPillarR,
    windowLintel,
    lowCurbL,
    lowGlassL,
    entryPostL,
    entryPostR,
    lowCurbR,
    lowGlassR,
  );

  // ── PROMINENT SCALED EXTERIOR 3D ADVERTISEMENTS & FLEXES ──
  // 1. Giant Illuminated "GOLDEN BAKERY" Rooftop Signboard crowning back parapet (Stage 5+)
  const rooftopSignGroup = new THREE.Group();
  rooftopSignGroup.name = 'Stage5RooftopSign';
  const sharedMainSignTex = createMainSignTexture(maxAnisotropy);
  const localEntryTex = createLocalSignTexture(maxAnisotropy);
  const mainSignFrame = new THREE.Mesh(new THREE.BoxGeometry(28.6, 4.4, 0.48), mats.brass);
  mainSignFrame.position.set(0, 6.75, -14.95);
  const mainSignMat = new THREE.MeshStandardMaterial({
    map: sharedMainSignTex,
    bumpMap: mats.vinylBump,
    bumpScale: 0.015,
    emissive: 0xffc85c,
    emissiveIntensity: 0.42,
    roughness: 0.32,
  });
  const mainSignFace = new THREE.Mesh(new THREE.PlaneGeometry(27.8, 3.95), mainSignMat);
  mainSignFace.position.set(0, 6.75, -14.68);
  rooftopSignGroup.add(mainSignFrame, mainSignFace);

  // Batch all 36 marquee bulbs into 1 InstancedMesh draw call
  const bulbGeo = new THREE.SphereGeometry(0.14, 7, 7);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe9a6 });
  const marqueeBulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, 36);
  const dummy = new THREE.Object3D();
  let bi = 0;
  for (let i = 0; i < 18; i++) {
    const bx = -13.6 + i * 1.6;
    dummy.position.set(bx, 8.95, -14.6);
    dummy.scale.setScalar(1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    marqueeBulbs.setMatrixAt(bi++, dummy.matrix);
    dummy.position.set(bx, 4.55, -14.6);
    dummy.updateMatrix();
    marqueeBulbs.setMatrixAt(bi++, dummy.matrix);
  }
  marqueeBulbs.instanceMatrix.needsUpdate = true;
  rooftopSignGroup.add(marqueeBulbs);
  group.add(rooftopSignGroup);

  // 2. Front Traveler Window Illuminated Canopy Flex (Stage 4+)
  const canopyFrame = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.35, 0.24), mats.darkSteel);
  canopyFrame.position.set(-12.0, 3.72, 9.1);
  const canopyMat = new THREE.MeshStandardMaterial({
    map: createCanopySignTexture(maxAnisotropy),
    bumpMap: mats.vinylBump,
    bumpScale: 0.015,
    emissive: 0xffb34d,
    emissiveIntensity: 0.34,
    roughness: 0.34,
  });
  const canopyFace = new THREE.Mesh(new THREE.PlaneGeometry(7.32, 1.12), canopyMat);
  canopyFace.position.set(-12.0, 3.72, 9.24);
  travelerBayGroup.add(canopyFrame, canopyFace);
  group.add(travelerBayGroup);

  // 2b. Compact Front Entrance Arch Signboard (swaps between plain local board & Golden Bakery)
  const entryLintel = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.68, 0.26), mats.darkWood);
  entryLintel.position.set(1.6, 2.24, 9.0);
  const entrySignMat = new THREE.MeshStandardMaterial({
    map: sharedMainSignTex,
    bumpMap: mats.vinylBump,
    bumpScale: 0.015,
    emissive: 0xffc85c,
    emissiveIntensity: 0.32,
    roughness: 0.32,
  });
  const entrySignFace = new THREE.Mesh(new THREE.PlaneGeometry(3.26, 0.52), entrySignMat);
  entrySignFace.position.set(1.6, 2.24, 9.14);
  group.add(entryLintel, entrySignFace);

  // 3. Vertical Roadside Flex Banners (Stage 5+)
  const bannersGroup = new THREE.Group();
  bannersGroup.name = 'Stage5VerticalBanners';
  const banner1 = buildVerticalBanner(
    mats,
    createVerticalBannerTexture(maxAnisotropy, 'FRESH HOT', 'BREAD &', 'PUFFS', '#7d281c', '#45140e', '#f4c55b'),
    0.2,
  );
  banner1.position.set(-20.4, 0.06, 9.6);
  const banner2 = buildVerticalBanner(
    mats,
    createVerticalBannerTexture(maxAnisotropy, 'CUSTOM', 'BIRTHDAY', 'CAKES', '#4d2230', '#2b1019', '#f6c970'),
    0,
  );
  banner2.position.set(-7.6, 0.06, 10.6);
  const banner3 = buildVerticalBanner(
    mats,
    createVerticalBannerTexture(maxAnisotropy, 'TRAVELER', 'QUICK', 'BITE', '#2a4a39', '#16281f', '#f4c55b'),
    -0.12,
  );
  banner3.position.set(18.6, 0.06, 10.6);
  bannersGroup.add(banner1, banner2, banner3);
  group.add(bannersGroup);
  const swayBanners: THREE.Object3D[] = [
    banner1.userData.swayPivot,
    banner2.userData.swayPivot,
    banner3.userData.swayPivot,
  ].filter(Boolean);

  // Baked-style ambient occlusion seam strips along interior wall-floor junctions (y = 0.056, depthWrite: false)
  const aoMat = new THREE.MeshBasicMaterial({
    map: mats.aoEdgeTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const addAoStrip = (target: THREE.Group, w: number, d: number, x: number, z: number, rotY = 0) => {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(w, d), aoMat);
    strip.rotation.x = -Math.PI / 2;
    strip.rotation.z = rotY;
    strip.position.set(x, 0.056, z);
    target.add(strip);
  };
  addAoStrip(group, 31.2, 0.85, 0, -14.25, 0); // back kitchen wall seam
  addAoStrip(dividerWallGroup, 20.6, 0.72, -5.2, -2.92, Math.PI); // divider wall kitchen side
  addAoStrip(dividerWallGroup, 20.6, 0.72, -5.2, -2.08, 0); // divider wall front side
  addAoStrip(dividerWallGroup, 8.4, 0.72, 11.4, -2.08, 0);
  addAoStrip(group, 23.2, 0.78, -15.35, -3.0, Math.PI / 2); // left wall seam
  addAoStrip(group, 23.2, 0.78, 15.35, -3.0, -Math.PI / 2); // right wall seam

  // Soft angled morning sunlight shafts entering through front storefront windows
  const sunShaftMat = new THREE.MeshBasicMaterial({
    map: mats.lightConeTex,
    color: 0xffe8b0,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  for (const sx of [-6.0, 1.6, 9.6]) {
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6.4), sunShaftMat);
    shaft.position.set(sx, 2.25, 6.6);
    shaft.rotation.set(-0.58, 0, -0.14);
    group.add(shaft);
  }

  // 4. Giant Upgradeable Roadside Flex Hoarding beside highway
  const roadsideHoarding = buildRoadsideHoarding(mats, maxAnisotropy);
  roadsideHoarding.group.position.set(22.8, 0.02, 11.4);
  roadsideHoarding.group.rotation.y = -0.35;
  roadsideHoarding.group.scale.setScalar(1.22);
  group.add(roadsideHoarding.group);

  // Batched highway center dashes (1 InstancedMesh at strictly y = 0.06 with polygonOffset)
  const dashCount = 26;
  const dashGeo = new THREE.PlaneGeometry(2.6, 0.16);
  const dashMat = new THREE.MeshBasicMaterial({
    color: 0xf4ebd6,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const dashMesh = new THREE.InstancedMesh(dashGeo, dashMat, dashCount);
  for (let i = 0; i < dashCount; i++) {
    dummy.position.set(-62 + i * 5.0, 0.06, 17.1);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    dashMesh.setMatrixAt(i, dummy.matrix);
  }
  dashMesh.instanceMatrix.needsUpdate = true;
  group.add(dashMesh);

  // Layered instanced outdoor framing trees (4 foliage puffs per tree + per-instance tint!)
  const treeCoords: Array<[number, number, number]> = [
    [-25.0, -8.5, 1.55],
    [-24.0, 2.2, 1.28],
    [-26.5, 24.5, 1.52],
    [-14.5, 25.4, 1.18],
    [-7.5, 25.0, 1.32],
    [10.0, 25.2, 1.38],
    [25.5, -9.0, 1.48],
    [28.5, 2.5, 1.25],
    [27.0, 24.8, 1.48],
    [-33.0, -18.0, 1.65],
    [35.0, -19.5, 1.58],
    [0.0, 26.5, 1.22],
  ];
  const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.28, 2.1, 8), mats.darkWood, treeCoords.length);
  const foliageGeo = new THREE.DodecahedronGeometry(1.0, 1);
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 });
  const foliageInst = new THREE.InstancedMesh(foliageGeo, foliageMat, treeCoords.length * 4);
  const leafPalette = [0x3d6d34, 0x4f7d41, 0x628e48, 0x739c52];
  let fi = 0;
  treeCoords.forEach(([tx, tz, ts], ti) => {
    dummy.position.set(tx, 1.05 * ts, tz);
    dummy.rotation.set(0, ti * 0.45, 0);
    dummy.scale.setScalar(ts);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(ti, dummy.matrix);

    const puffs: Array<[number, number, number, number]> = [
      [0, 2.4, 0, 1.22],
      [0.62, 2.75, 0.36, 0.88],
      [-0.58, 2.58, -0.34, 0.84],
      [0.12, 3.2, -0.15, 0.78],
    ];
    puffs.forEach(([ox, oy, oz, r], pi) => {
      dummy.position.set(tx + ox * ts, oy * ts, tz + oz * ts);
      dummy.rotation.set(pi * 0.6, ti * 0.8, 0);
      dummy.scale.set(r * ts, r * ts * 0.86, r * ts);
      dummy.updateMatrix();
      foliageInst.setMatrixAt(fi, dummy.matrix);
      foliageInst.setColorAt(fi, new THREE.Color(leafPalette[(ti + pi) % leafPalette.length]));
      fi++;
    });
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  foliageInst.instanceMatrix.needsUpdate = true;
  if (foliageInst.instanceColor) foliageInst.instanceColor.needsUpdate = true;
  group.add(trunkInst, foliageInst);

  // Distant Town / Building Silhouettes beyond horizon hills for spatial depth
  const cityGeo = new THREE.BoxGeometry(1, 1, 1);
  const cityMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, metalness: 0.05 });
  const citySpecs: Array<[number, number, number, number, number, number]> = [
    [-70, -48, 8, 12, 7, 0xb8b2a6],
    [-58, -50, 10, 17, 8, 0xa8a49c],
    [-44, -52, 7, 10, 7, 0xc0b4a2],
    [-18, -58, 11, 14, 9, 0xaba7a0],
    [4, -60, 12, 18, 9, 0x9ea2a6],
    [28, -56, 9, 13, 8, 0xb6afa4],
    [44, -52, 11, 16, 8, 0xa4a3a0],
    [66, -46, 9, 11, 8, 0xb9ae9f],
    [-62, 46, 12, 9, 9, 0xb2aa9f],
    [-32, 48, 14, 12, 10, 0xa6a39e],
    [12, 49, 12, 10, 9, 0xb5aba0],
    [42, 47, 15, 13, 10, 0xa3a5a8],
  ];
  const cityInst = new THREE.InstancedMesh(cityGeo, cityMat, citySpecs.length);
  citySpecs.forEach(([cx, cz, cw, ch, cd, hex], i) => {
    dummy.position.set(cx, ch * 0.5 - 0.1, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(cw, ch, cd);
    dummy.updateMatrix();
    cityInst.setMatrixAt(i, dummy.matrix);
    cityInst.setColorAt(i, new THREE.Color(hex));
  });
  cityInst.instanceMatrix.needsUpdate = true;
  if (cityInst.instanceColor) cityInst.instanceColor.needsUpdate = true;
  group.add(cityInst);

  // Batched front sidewalk flower planters (2 InstancedMeshes)
  const planterXs = [-6.0, -0.5, 3.8, 10.5, 15.8];
  const potInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.48, 0.56), mats.terracotta, planterXs.length);
  const bushInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.36, 0),
    new THREE.MeshStandardMaterial({ color: 0x4b7740, roughness: 0.88 }),
    planterXs.length,
  );
  planterXs.forEach((px, i) => {
    dummy.position.set(px, 0.28, 9.65);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    potInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 0.68, 9.65);
    dummy.scale.set(1.2, 0.8, 0.9);
    dummy.updateMatrix();
    bushInst.setMatrixAt(i, dummy.matrix);
  });
  potInst.instanceMatrix.needsUpdate = true;
  bushInst.instanceMatrix.needsUpdate = true;
  group.add(potInst, bushInst);

  // Batched tall boulevard streetlights + additive dusk/night downward glow cones
  const lampXs = [-24.0, -8.0, 8.0, 24.0];
  const postInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 7), mats.darkSteel, lampXs.length);
  const armInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.08, 1.1), mats.darkSteel, lampXs.length);
  const globeInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 8, 8), bulbMat, lampXs.length);
  const streetConeMat = new THREE.MeshBasicMaterial({
    color: 0xffdd94,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const coneInst = new THREE.InstancedMesh(new THREE.ConeGeometry(2.6, 4.9, 14, 1, true), streetConeMat, lampXs.length);
  lampXs.forEach((lx, i) => {
    dummy.position.set(lx, 2.6, 22.4);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    postInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lx, 5.1, 21.85);
    dummy.updateMatrix();
    armInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lx, 4.98, 21.3);
    dummy.updateMatrix();
    globeInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lx, 2.52, 21.3);
    dummy.updateMatrix();
    coneInst.setMatrixAt(i, dummy.matrix);
  });
  postInst.instanceMatrix.needsUpdate = true;
  armInst.instanceMatrix.needsUpdate = true;
  globeInst.instanceMatrix.needsUpdate = true;
  coneInst.instanceMatrix.needsUpdate = true;
  group.add(postInst, armInst, globeInst, coneInst);

  setShadow(group, false, true);
  return {
    group,
    dividerWallGroup,
    exhaustHoodGroup,
    travelerBayGroup,
    rooftopSignGroup,
    bannersGroup,
    localEntryTex,
    goldenEntryTex: sharedMainSignTex,
    hatchShutter,
    staffDoorPivot,
    shelfBreadSlots,
    shelfCakeSlots,
    windowBell,
    roadsideHoarding,
    mainSignMat,
    canopyMat,
    entrySignMat,
    bulbMat,
    streetConeMat,
    swayBanners,
    eastExpansionDoorBarrier,
  };
}
