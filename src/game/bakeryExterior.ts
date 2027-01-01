import * as THREE from 'three';
import { MaterialLibrary } from './models';
import {
  createDriveThruSignTexture,
  createFoodPosterTexture,
  createGoldenBrandSignTexture,
  createRoofTileMaps,
  createStoneDadoTexture,
  FoodPosterKind,
} from './exteriorTextures';

export interface BakeryExteriorResult {
  group: THREE.Group;
  mainSignMat: THREE.MeshStandardMaterial;
  entrySignMat: THREE.MeshStandardMaterial;
  bulbMat: THREE.MeshBasicMaterial;
  sconceBulbMat: THREE.MeshBasicMaterial;
  fairyBulbMat: THREE.MeshBasicMaterial;
}

function buildWallSconce(
  brassMat: THREE.MeshStandardMaterial,
  darkSteel: THREE.MeshStandardMaterial,
  bulbMat: THREE.MeshBasicMaterial,
  glowMat: THREE.MeshBasicMaterial,
): THREE.Group {
  const g = new THREE.Group();
  const backplate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.06), darkSteel);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.22), brassMat);
  arm.position.set(0, 0.05, 0.12);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.12, 8), brassMat);
  cap.position.set(0, 0.16, 0.22);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), bulbMat);
  globe.position.set(0, 0.02, 0.22);
  const baseFin = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.08, 6), brassMat);
  baseFin.rotation.x = Math.PI;
  baseFin.position.set(0, -0.1, 0.22);
  // Subtle warm emissive halo disc resting close to wall
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), glowMat);
  halo.position.set(0, 0.0, 0.036);
  g.add(backplate, arm, cap, globe, baseFin, halo);
  return g;
}

function buildFramedPoster(
  tex: THREE.CanvasTexture,
  w: number,
  h: number,
  frameMat: THREE.MeshStandardMaterial,
  brassMat: THREE.MeshStandardMaterial,
  bulbMat: THREE.MeshBasicMaterial,
): THREE.Group {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, h + 0.24, 0.09), frameMat);
  const innerTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.1), brassMat);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({
      map: tex,
      emissive: 0xffd78a,
      emissiveMap: tex,
      emissiveIntensity: 0.2,
      roughness: 0.28,
      metalness: 0.06,
    }),
  );
  face.position.z = 0.056;

  // Compact brass gallery picture lamp centered over poster
  const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.34), brassMat);
  lampArm.position.set(0, h / 2 + 0.2, 0.16);
  const lampHood = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, w * 0.52, 8), brassMat);
  lampHood.rotation.z = Math.PI / 2;
  lampHood.position.set(0, h / 2 + 0.2, 0.32);
  const lampStrip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.46, 0.025, 0.05), bulbMat);
  lampStrip.position.set(0, h / 2 + 0.15, 0.32);

  g.add(outer, innerTrim, face, lampArm, lampHood, lampStrip);
  return g;
}

function buildGooseneckLight(
  darkSteel: THREE.MeshStandardMaterial,
  brassMat: THREE.MeshStandardMaterial,
  bulbMat: THREE.MeshBasicMaterial,
): THREE.Group {
  const g = new THREE.Group();
  const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 8), darkSteel);
  mount.rotation.x = Math.PI / 2;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.72), darkSteel);
  arm.position.set(0, 0.06, 0.36);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.2, 10), brassMat);
  shade.position.set(0, -0.02, 0.68);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), bulbMat);
  bulb.position.set(0, -0.1, 0.68);
  g.add(mount, arm, shade, bulb);
  return g;
}

function createHippedRoofGeometry(
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
  ridgeHalfLen: number,
  eaveY: number,
  ridgeY: number,
): THREE.BufferGeometry {
  const midZ = (minZ + maxZ) / 2;
  const midX = (minX + maxX) / 2;
  const rL: [number, number, number] = [midX - ridgeHalfLen, ridgeY, midZ];
  const rR: [number, number, number] = [midX + ridgeHalfLen, ridgeY, midZ];
  const bl: [number, number, number] = [minX, eaveY, minZ]; // NW
  const br: [number, number, number] = [maxX, eaveY, minZ]; // NE
  const fl: [number, number, number] = [minX, eaveY, maxZ]; // SW
  const fr: [number, number, number] = [maxX, eaveY, maxZ]; // SE

  const positions: number[] = [];
  const uvs: number[] = [];

  const addTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    uva: [number, number],
    uvb: [number, number],
    uvc: [number, number],
  ) => {
    positions.push(...a, ...b, ...c);
    uvs.push(...uva, ...uvb, ...uvc);
  };

  // Front slope (+Z & +Y)
  const frontW = (maxX - minX) / 40;
  const rInset = (midX - ridgeHalfLen - minX) / (maxX - minX);
  addTri(fl, fr, rR, [0, 0], [frontW, 0], [(1 - rInset) * frontW, 1]);
  addTri(fl, rR, rL, [0, 0], [(1 - rInset) * frontW, 1], [rInset * frontW, 1]);

  // Back slope (-Z & +Y)
  addTri(br, bl, rL, [0, 0], [frontW, 0], [(1 - rInset) * frontW, 1]);
  addTri(br, rL, rR, [0, 0], [(1 - rInset) * frontW, 1], [rInset * frontW, 1]);

  // West hip end (-X & +Y)
  addTri(bl, fl, rL, [0, 0], [0.65, 0], [0.325, 0.72]);

  // East hip end (+X & +Y)
  addTri(fr, br, rR, [0, 0], [0.65, 0], [0.325, 0.72]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function makeSolidWallSegment(
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  yBottom: number,
  plasterMat: THREE.MeshStandardMaterial,
  dadoMat: THREE.MeshStandardMaterial,
  capMat: THREE.MeshStandardMaterial,
  corniceMat: THREE.MeshStandardMaterial,
  brassMat: THREE.MeshStandardMaterial,
  includeDado = true,
  includeCornice = true,
): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plasterMat);
  body.position.set(x, yBottom + h / 2, z);
  body.receiveShadow = true;
  g.add(body);

  if (includeDado && yBottom <= 0.1) {
    const dadoH = Math.min(1.06, h);
    const dado = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, dadoH, d + 0.08), dadoMat);
    dado.position.set(x, dadoH / 2, z);
    dado.receiveShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.09, d + 0.14), capMat);
    cap.position.set(x, dadoH + 0.03, z);
    g.add(dado, cap);
  }
  if (includeCornice && yBottom + h >= 4.7) {
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.22, d + 0.16), corniceMat);
    cornice.position.set(x, yBottom + h - 0.1, z);
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(w + 0.19, 0.06, d + 0.19), brassMat);
    goldBand.position.set(x, yBottom + h - 0.24, z);
    g.add(cornice, goldBand);
  }
  return g;
}

export function buildBakeryExterior(
  mats: MaterialLibrary,
  maxAnisotropy: number,
  sharedBulbMat: THREE.MeshBasicMaterial,
): BakeryExteriorResult {
  const group = new THREE.Group();
  group.name = 'GoldenBakerySolidExterior';

  const WALL_H = 4.9;
  const WALL_T = 0.5;
  const EAVE_Y = 4.74;
  const RIDGE_Y = 8.65;

  // Shared exterior materials
  const roofMaps = createRoofTileMaps(maxAnisotropy);
  const roofTileMat = new THREE.MeshStandardMaterial({
    map: roofMaps.map,
    bumpMap: roofMaps.bumpMap,
    bumpScale: 0.06,
    roughnessMap: roofMaps.roughnessMap,
    roughness: 0.92,
    metalness: 0.04,
  });
  const ridgeCapMat = new THREE.MeshStandardMaterial({
    color: 0x7a2b19,
    roughness: 0.72,
    metalness: 0.06,
  });
  const dadoMat = new THREE.MeshStandardMaterial({
    map: createStoneDadoTexture(maxAnisotropy, 6, 1),
    roughness: 0.88,
    metalness: 0.06,
  });
  const compoundDadoMat = new THREE.MeshStandardMaterial({
    map: createStoneDadoTexture(maxAnisotropy, 5, 1),
    roughness: 0.88,
    metalness: 0.06,
  });
  const stoneCapMat = new THREE.MeshStandardMaterial({
    color: 0x4b443d,
    roughness: 0.78,
    metalness: 0.08,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1e2124,
    roughness: 0.42,
    metalness: 0.82,
  });
  const extPlasterMat = mats.creamPlaster;
  const corniceMat = mats.darkWood;
  const brassMat = mats.brass;

  const sconceBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe49c });
  const sconceGlowMat = new THREE.MeshBasicMaterial({
    color: 0xffc864,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const fairyBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe08a });

  // ── 1. FULLY ENCLOSED SOLID OPAQUE EXTERIOR WALLS (4.9m tall, thick masonry) ──
  // Front facade (Z = +9.0): solid except Traveler Window (X: -14.8..-9.2, Y: 1.08..2.48) and Main Door (X: 0.1..3.1, Y: 0..2.50)
  // Left corner to traveler window
  group.add(
    makeSolidWallSegment(-17.02, 9.0, 4.44, WALL_T, WALL_H, 0, extPlasterMat, dadoMat, stoneCapMat, corniceMat, brassMat),
    // Under & above compact front traveler/parcel window
    makeSolidWallSegment(-12.0, 9.0, 5.64, WALL_T, 1.08, 0, extPlasterMat, dadoMat, stoneCapMat, corniceMat, brassMat, true, false),
    makeSolidWallSegment(-12.0, 9.0, 5.64, WALL_T, WALL_H - 2.48, 2.48, extPlasterMat, dadoMat, stoneCapMat, corniceMat, brassMat, false, true),
    // Solid opaque wall hiding cake display & parcel interior from road (X: -9.2..+0.1)
    makeSolidWallSegment(-4.55, 9.0, 9.3, WALL_T, WALL_H, 0, extPlasterMat, dadoMat, stoneCapMat, corniceMat, brassMat),
    // Above main entrance doorway (X: 0.1..3.1, Y: 2.50..4.90)
    makeSolidWallSegment(1.6, 9.0, 3.04, WALL_T, WALL_H - 2.5, 2.5, extPlasterMat, dadoMat, stoneCapMat, corniceMat, brassMat, false, true),
    // Solid opaque wall hiding cash counter & entire dining hall from road (X: +3.1..+19.24)
    makeSolidWallSegment(11.17, 9.0, 16.14, WALL_T, WALL_H, 0, extPlasterMat, dadoMat, stoneCapMat, corniceMat, brassMat),
  );

  // Traveler window teak casing & marble sill shelf (compact, neat exterior look)
  const twTop = new THREE.Mesh(new THREE.BoxGeometry(5.88, 0.18, WALL_T + 0.14), corniceMat);
  twTop.position.set(-12.0, 2.5, 9.0);
  const twL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.48, WALL_T + 0.14), corniceMat);
  twL.position.set(-14.84, 1.78, 9.0);
  const twR = twL.clone();
  twR.position.x = -9.16;
  const twSill = new THREE.Mesh(new THREE.BoxGeometry(6.16, 0.12, 1.0), mats.marble);
  twSill.position.set(-12.0, 1.08, 9.18);
  // Subtle interior frosted/warm blind behind upper half of traveler window to keep kitchen/hall private
  const twDivider = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.08, 0.08), mats.brass);
  twDivider.position.set(-12.0, 2.02, 9.06);
  const twUpperBlind = new THREE.Mesh(
    new THREE.PlaneGeometry(5.52, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xf4e3be, roughness: 0.9, side: THREE.DoubleSide }),
  );
  twUpperBlind.position.set(-12.0, 2.24, 9.02);
  // Decorative side shutters flanking traveler window
  for (const sx of [-15.22, -8.78]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.38, 0.08), mats.terracotta);
    sh.position.set(sx, 1.8, 9.28);
    const shTrim = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.1), brassMat);
    shTrim.position.set(sx, 2.48, 9.28);
    group.add(sh, shTrim);
  }
  group.add(twTop, twL, twR, twSill, twDivider, twUpperBlind);

  // Main entrance grand double-pilaster teak & brass doorway portal (X: 0.1..3.1)
  const epL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.7, 0.68), corniceMat);
  epL.position.set(0.0, 1.35, 9.06);
  const epR = epL.clone();
  epR.position.x = 3.2;
  const epBaseL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.78), stoneCapMat);
  epBaseL.position.set(0.0, 0.21, 9.06);
  const epBaseR = epBaseL.clone();
  epBaseR.position.x = 3.2;
  const epTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.74), brassMat);
  epTrimL.position.set(0.0, 2.68, 9.06);
  const epTrimR = epTrimL.clone();
  epTrimR.position.x = 3.2;
  const epLintel = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.22, 0.76), corniceMat);
  epLintel.position.set(1.6, 2.62, 9.08);
  // Overhead entrance rain canopy / portico projecting outward cleanly
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.18, 1.48), ridgeCapMat);
  porticoRoof.position.set(1.6, 2.86, 9.86);
  porticoRoof.rotation.x = 0.22;
  const porticoTrim = new THREE.Mesh(new THREE.BoxGeometry(4.66, 0.08, 0.1), brassMat);
  porticoTrim.position.set(1.6, 2.7, 10.58);
  group.add(epL, epR, epBaseL, epBaseR, epTrimL, epTrimR, epLintel, porticoRoof, porticoTrim);

  // Back wall (North, Z = -15.0): full solid 4.9m wall
  group.add(
    makeSolidWallSegment(0, -15.0, 38.48, WALL_T, WALL_H, 0, extPlasterMat, dadoMat, stoneCapMat, corniceMat, brassMat),
  );
  // Neat rear service door visual frame on back exterior (opaque steel door)
  const backDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.38, 0.14), corniceMat);
  backDoorFrame.position.set(11.5, 1.19, -15.26);
  const backDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.22, 0.08), mats.darkSteel);
  backDoorLeaf.position.set(11.5, 1.11, -15.32);
  const backDoorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.08), brassMat);
  backDoorHandle.position.set(11.0, 1.05, -15.38);
  group.add(backDoorFrame, backDoorLeaf, backDoorHandle);

  // East wall (Right, X = +19.0): completely solid opaque 4.9m wall along full depth Z: -15.0..+9.0
  group.add(
    makeSolidWallSegment(19.0, -3.0, WALL_T, 24.48, WALL_H, 0, extPlasterMat, dadoMat, stoneCapMat, corniceMat, brassMat),
  );

  // West wall (Left, X = -19.0): solid opaque 4.9m wall WITH a compact Drive-Thru / Parcel Takeaway Window (Z: 1.4..4.4, Y: 1.08..2.42)
  group.add(
    // Back segment Z: -15.24..1.4 (len 16.64, center -6.92)
    makeSolidWallSegment(-19.0, -6.92, WALL_T, 16.64, WALL_H, 0, extPlasterMat, dadoMat, stoneCapMat, corniceMat, brassMat),
    // Front segment Z: 4.4..9.24 (len 4.84, center 6.82)
    makeSolidWallSegment(-19.0, 6.82, WALL_T, 4.84, WALL_H, 0, extPlasterMat, dadoMat, stoneCapMat, corniceMat, brassMat),
    // Below parcel window Z: 1.4..4.4 (len 3.04, center 2.9, h 1.08)
    makeSolidWallSegment(-19.0, 2.9, WALL_T, 3.04, 1.08, 0, extPlasterMat, dadoMat, stoneCapMat, corniceMat, brassMat, true, false),
    // Above parcel window Z: 1.4..4.4 (len 3.04, center 2.9, y 2.42..4.9)
    makeSolidWallSegment(-19.0, 2.9, WALL_T, 3.04, WALL_H - 2.42, 2.42, extPlasterMat, dadoMat, stoneCapMat, corniceMat, brassMat, false, true),
  );

  // Side Drive-Thru / Parcel Takeaway Window architectural assembly (on West wall at X = -19.0, Z = 2.9)
  const parcelWinGroup = new THREE.Group();
  parcelWinGroup.position.set(-19.0, 0, 2.9);
  const pwFrameT = new THREE.Mesh(new THREE.BoxGeometry(WALL_T + 0.16, 0.18, 3.24), corniceMat);
  pwFrameT.position.y = 2.44;
  const pwFrameL = new THREE.Mesh(new THREE.BoxGeometry(WALL_T + 0.16, 1.46, 0.18), corniceMat);
  pwFrameL.position.set(0, 1.75, -1.52);
  const pwFrameR = pwFrameL.clone();
  pwFrameR.position.z = 1.52;
  // Projecting marble serving counter ledge facing outside (-X)
  const pwLedge = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.12, 3.44), mats.marble);
  pwLedge.position.set(-0.34, 1.08, 0);
  const pwCorbelL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.14), corniceMat);
  pwCorbelL.position.set(-0.46, 0.86, -1.25);
  const pwCorbelR = pwCorbelL.clone();
  pwCorbelR.position.z = 1.25;
  // Order bell on ledge
  const pwBell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), brassMat);
  pwBell.position.set(-0.62, 1.14, 0.9);
  // Warm glowing recessed opaque service backing so interior stays private from drive-thru lane
  const pwBack = new THREE.Mesh(
    new THREE.PlaneGeometry(2.88, 1.28),
    new THREE.MeshStandardMaterial({
      color: 0xf4dca8,
      emissive: 0xffb347,
      emissiveIntensity: 0.24,
      roughness: 0.86,
      side: THREE.DoubleSide,
    }),
  );
  pwBack.rotation.y = -Math.PI / 2;
  pwBack.position.set(0.06, 1.75, 0);
  // Partially raised dark wood rolling shutter slat top accent
  const pwShutter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 2.86), mats.oiledWood);
  pwShutter.position.set(-0.22, 2.22, 0);
  // Striped overhanging rain awning
  const pwAwning = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.1, 3.85), mats.awningStripe);
  pwAwning.position.set(-0.88, 2.74, 0);
  pwAwning.rotation.z = 0.28;
  // Golden "PARCEL & DRIVE-THRU" signboard above awning
  const dtTex = createDriveThruSignTexture(maxAnisotropy);
  const dtFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.92, 3.76), corniceMat);
  dtFrame.position.set(-0.34, 3.55, 0);
  const dtFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.56, 0.78),
    new THREE.MeshStandardMaterial({
      map: dtTex,
      emissive: 0xffd26a,
      emissiveMap: dtTex,
      emissiveIntensity: 0.3,
      roughness: 0.3,
    }),
  );
  dtFace.rotation.y = -Math.PI / 2;
  dtFace.position.set(-0.44, 3.55, 0);
  parcelWinGroup.add(pwFrameT, pwFrameL, pwFrameR, pwLedge, pwCorbelL, pwCorbelR, pwBell, pwBack, pwShutter, pwAwning, dtFrame, dtFace);
  group.add(parcelWinGroup);

  // Exterior corner & wall pilasters for rich architectural relief (all 4 facades)
  const addPilaster = (x: number, z: number, sx: number, sz: number) => {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(sx, WALL_H - 0.12, sz), mats.warmWood);
    shaft.position.set(x, (WALL_H - 0.12) / 2, z);
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(sx + 0.12, 1.12, sz + 0.12), stoneCapMat);
    pBase.position.set(x, 0.56, z);
    const pCap = new THREE.Mesh(new THREE.BoxGeometry(sx + 0.14, 0.18, sz + 0.14), brassMat);
    pCap.position.set(x, WALL_H - 0.34, z);
    group.add(shaft, pBase, pCap);
  };
  // Four sturdy building corners
  for (const cx of [-19.12, 19.12]) {
    for (const cz of [-15.12, 9.12]) {
      addPilaster(cx, cz, 0.58, 0.58);
    }
  }
  // Front facade pilasters
  for (const fx of [-8.6, -3.2, 6.2, 12.6]) {
    addPilaster(fx, 9.22, 0.42, 0.24);
  }
  // Side pilasters
  for (const sz of [-10.0, -3.0, 5.5]) {
    addPilaster(19.22, sz, 0.24, 0.42);
    if (sz !== 5.5) addPilaster(-19.22, sz, 0.24, 0.42);
  }
  // Back pilasters
  for (const bx of [-12.0, -4.0, 4.0, 12.0]) {
    addPilaster(bx, -15.22, 0.42, 0.24);
  }

  // ── 2. COMPLETE SOLID PITCHED / TERRACOTTA TILED ROOF ──
  const roofGroup = new THREE.Group();
  roofGroup.name = 'SolidTiledRoof';
  const roofMinX = -20.1;
  const roofMaxX = 20.1;
  const roofMinZ = -16.1;
  const roofMaxZ = 10.1;
  const ridgeHalf = 11.8;

  const hipGeo = createHippedRoofGeometry(roofMinX, roofMaxX, roofMinZ, roofMaxZ, ridgeHalf, EAVE_Y, RIDGE_Y);
  const hipRoof = new THREE.Mesh(hipGeo, roofTileMat);
  hipRoof.receiveShadow = true;
  roofGroup.add(hipRoof);

  // Interior flat ceiling soffit slab (keeps sky completely sealed inside, sits above fans at y = 4.45)
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.9, side: THREE.DoubleSide });
  const ceilingSlab = new THREE.Mesh(new THREE.PlaneGeometry(40.1, 26.1), ceilingMat);
  ceilingSlab.rotation.x = Math.PI / 2;
  ceilingSlab.position.set(0, EAVE_Y - 0.02, -3.0);
  roofGroup.add(ceilingSlab);

  // Subtle decorative dark-teak ceiling beams visible indoors
  for (const bz of [-11.0, -6.5, -2.5, 1.5, 5.5]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(37.6, 0.2, 0.28), corniceMat);
    beam.position.set(0, EAVE_Y - 0.12, bz);
    roofGroup.add(beam);
  }

  // Perimeter wooden fascia board & rain gutters at eave height
  const fasciaF = new THREE.Mesh(new THREE.BoxGeometry(40.3, 0.28, 0.16), corniceMat);
  fasciaF.position.set(0, EAVE_Y - 0.06, roofMaxZ);
  const fasciaB = fasciaF.clone();
  fasciaB.position.z = roofMinZ;
  const fasciaL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 26.3), corniceMat);
  fasciaL.position.set(roofMinX, EAVE_Y - 0.06, -3.0);
  const fasciaR = fasciaL.clone();
  fasciaR.position.x = roofMaxX;
  roofGroup.add(fasciaF, fasciaB, fasciaL, fasciaR);

  // Exposed wooden rafter tails along front & back eaves (1 InstancedMesh draw call)
  const rafterGeo = new THREE.BoxGeometry(0.12, 0.14, 0.56);
  const rafterCount = 32;
  const rafterInst = new THREE.InstancedMesh(rafterGeo, corniceMat, rafterCount * 2);
  const dummy = new THREE.Object3D();
  let ri = 0;
  for (let i = 0; i < rafterCount; i++) {
    const rx = -19.2 + i * (38.4 / (rafterCount - 1));
    dummy.position.set(rx, EAVE_Y - 0.16, roofMaxZ - 0.28);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    rafterInst.setMatrixAt(ri++, dummy.matrix);
    dummy.position.set(rx, EAVE_Y - 0.16, roofMinZ + 0.28);
    dummy.updateMatrix();
    rafterInst.setMatrixAt(ri++, dummy.matrix);
  }
  rafterInst.instanceMatrix.needsUpdate = true;
  roofGroup.add(rafterInst);

  // Terracotta ridge beam cap + brass finials at both ridge ends
  const ridgeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, ridgeHalf * 2 + 0.2, 8), ridgeCapMat);
  ridgeCap.rotation.z = Math.PI / 2;
  ridgeCap.position.set(0, RIDGE_Y + 0.06, -3.0);
  roofGroup.add(ridgeCap);
  for (const side of [-1, 1]) {
    const finBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.28, 10), brassMat);
    finBase.position.set(side * ridgeHalf, RIDGE_Y + 0.22, -3.0);
    const finBall = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), brassMat);
    finBall.position.set(side * ridgeHalf, RIDGE_Y + 0.48, -3.0);
    const finTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 8), brassMat);
    finTip.position.set(side * ridgeHalf, RIDGE_Y + 0.72, -3.0);
    roofGroup.add(finBase, finBall, finTip);
  }

  // Diagonal hip ridge caps joining corners to ridge ends
  const hipEnds: Array<[THREE.Vector3, THREE.Vector3]> = [
    [new THREE.Vector3(roofMinX, EAVE_Y, roofMaxZ), new THREE.Vector3(-ridgeHalf, RIDGE_Y, -3.0)],
    [new THREE.Vector3(roofMaxX, EAVE_Y, roofMaxZ), new THREE.Vector3(ridgeHalf, RIDGE_Y, -3.0)],
    [new THREE.Vector3(roofMinX, EAVE_Y, roofMinZ), new THREE.Vector3(-ridgeHalf, RIDGE_Y, -3.0)],
    [new THREE.Vector3(roofMaxX, EAVE_Y, roofMinZ), new THREE.Vector3(ridgeHalf, RIDGE_Y, -3.0)],
  ];
  for (const [p1, p2] of hipEnds) {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const hipCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, len, 6), ridgeCapMat);
    hipCap.position.copy(p1).addScaledVector(dir, 0.5);
    hipCap.position.y += 0.05;
    hipCap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    roofGroup.add(hipCap);
  }

  // Stainless chimney roof flashing extensions over oven exhaust ducts (-3.8, 0.4, z=-12.6)
  for (const ex of [-3.8, 0.4]) {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 2.35, 12), mats.stainless);
    stack.position.set(ex, 6.25, -12.6);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.32, 12), mats.darkSteel);
    cap.position.set(ex, 7.62, -12.6);
    roofGroup.add(stack, cap);
  }
  group.add(roofGroup);

  // ── 3. PROMINENT GOLDEN "GOLDEN BAKERY" SIGNBOARDS & WARM LIGHTING ──
  const goldHeroTex = createGoldenBrandSignTexture(
    maxAnisotropy,
    'FRESH HOT CAKES  ·  PUFFS  ·  SNACKS  ·  TEA',
    1280,
    280,
  );
  const goldCompactTex = createGoldenBrandSignTexture(
    maxAnisotropy,
    'FRESHLY BAKED EVERY HOUR',
    1024,
    220,
  );

  // Main illuminated golden signboard crowning the FRONT roofline (clearly visible from road!)
  const mainSignMat = new THREE.MeshStandardMaterial({
    map: goldHeroTex,
    bumpMap: mats.vinylBump,
    bumpScale: 0.014,
    emissive: 0xffc852,
    emissiveMap: goldHeroTex,
    emissiveIntensity: 0.36,
    roughness: 0.28,
    metalness: 0.14,
  });
  const heroSignGroup = new THREE.Group();
  heroSignGroup.position.set(1.6, 5.98, 9.65);
  // Steel roof mounting struts grounding sign squarely onto the roof structure
  for (const sx of [-6.8, -2.2, 2.2, 6.8]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.5, 0.18), mats.darkSteel);
    strut.position.set(sx, -0.5, -0.34);
    heroSignGroup.add(strut);
  }
  const heroBack = new THREE.Mesh(new THREE.BoxGeometry(17.8, 3.16, 0.36), corniceMat);
  const heroBrassTrim = new THREE.Mesh(new THREE.BoxGeometry(18.04, 3.36, 0.24), brassMat);
  heroBrassTrim.position.z = -0.05;
  const heroFace = new THREE.Mesh(new THREE.PlaneGeometry(17.2, 2.84), mainSignMat);
  heroFace.position.z = 0.2;
  heroSignGroup.add(heroBrassTrim, heroBack, heroFace);

  // Warm gooseneck spotlights lighting the hero golden signboard
  for (const lx of [-6.4, -2.15, 2.15, 6.4]) {
    const lamp = buildGooseneckLight(mats.darkSteel, brassMat, sconceBulbMat);
    lamp.position.set(lx, 1.72, 0.18);
    heroSignGroup.add(lamp);
  }
  // 28 Glowing marquee perimeter bulbs around hero golden signboard
  const mBulbGeo = new THREE.SphereGeometry(0.1, 6, 6);
  const mBulbInst = new THREE.InstancedMesh(mBulbGeo, sharedBulbMat, 28);
  let mbi = 0;
  for (let i = 0; i < 14; i++) {
    const bx = -8.2 + i * (16.4 / 13);
    dummy.position.set(bx, 1.56, 0.28);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    mBulbInst.setMatrixAt(mbi++, dummy.matrix);
    dummy.position.set(bx, -1.56, 0.28);
    dummy.updateMatrix();
    mBulbInst.setMatrixAt(mbi++, dummy.matrix);
  }
  mBulbInst.instanceMatrix.needsUpdate = true;
  heroSignGroup.add(mBulbInst);
  group.add(heroSignGroup);

  // Front entrance arch golden signboard (swaps dynamically with festival theme via entrySignMat)
  const entrySignMat = new THREE.MeshStandardMaterial({
    map: goldCompactTex,
    bumpMap: mats.vinylBump,
    bumpScale: 0.012,
    emissive: 0xffc852,
    emissiveMap: goldCompactTex,
    emissiveIntensity: 0.34,
    roughness: 0.28,
    metalness: 0.12,
  });
  const entryBoardFrame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.92, 0.22), corniceMat);
  entryBoardFrame.position.set(1.6, 3.55, 9.26);
  const entryBoardFace = new THREE.Mesh(new THREE.PlaneGeometry(3.96, 0.74), entrySignMat);
  entryBoardFace.position.set(1.6, 3.55, 9.39);
  group.add(entryBoardFrame, entryBoardFace);

  // Secondary rich golden "GOLDEN BAKERY" boards on West, East, and Back walls
  const addSideBrandBoard = (x: number, y: number, z: number, rotY: number, w: number, h: number) => {
    const bg = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, h + 0.26, 0.16), corniceMat);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({
        map: goldCompactTex,
        emissive: 0xffc852,
        emissiveMap: goldCompactTex,
        emissiveIntensity: 0.26,
        roughness: 0.28,
        metalness: 0.12,
      }),
    );
    face.position.z = 0.092;
    bg.add(frame, face);
    for (const lx of [-w * 0.28, w * 0.28]) {
      const l = buildGooseneckLight(mats.darkSteel, brassMat, sconceBulbMat);
      l.scale.setScalar(0.8);
      l.position.set(lx, h / 2 + 0.22, 0.06);
      bg.add(l);
    }
    bg.position.set(x, y, z);
    bg.rotation.y = rotY;
    group.add(bg);
  };
  addSideBrandBoard(19.28, 3.45, -2.5, Math.PI / 2, 7.6, 1.5); // East wall
  addSideBrandBoard(-19.28, 3.45, -5.8, -Math.PI / 2, 7.2, 1.45); // West wall
  addSideBrandBoard(0.0, 3.45, -15.28, Math.PI, 8.6, 1.65); // Back wall

  // ── 4. FRAMED FOOD / BAKERY PHOTO POSTERS (Cakes, Puffs, Snacks, Tea) ──
  const posterTex: Record<FoodPosterKind, THREE.CanvasTexture> = {
    cakes: createFoodPosterTexture('cakes', maxAnisotropy),
    puffs: createFoodPosterTexture('puffs', maxAnisotropy),
    snacks: createFoodPosterTexture('snacks', maxAnisotropy),
    tea: createFoodPosterTexture('tea', maxAnisotropy),
  };

  const addPoster = (kind: FoodPosterKind, x: number, y: number, z: number, rotY: number, w = 1.95, h = 2.44) => {
    const p = buildFramedPoster(posterTex[kind], w, h, corniceMat, brassMat, sconceBulbMat);
    p.position.set(x, y, z);
    p.rotation.y = rotY;
    group.add(p);
  };

  // Front facade framed food posters (neatly spaced between pilasters, clear of door/window/speaker!)
  addPoster('puffs', -17.0, 2.55, 9.28, 0, 1.85, 2.3);
  addPoster('cakes', -5.9, 2.6, 9.28, 0, 2.1, 2.58);
  addPoster('snacks', 9.4, 2.6, 9.28, 0, 2.1, 2.58);
  addPoster('tea', 15.8, 2.6, 9.28, 0, 2.1, 2.58);

  // Side walls framed food posters
  addPoster('cakes', 19.28, 2.55, 4.1, Math.PI / 2, 1.95, 2.42);
  addPoster('puffs', 19.28, 2.55, -8.2, Math.PI / 2, 1.95, 2.42);
  addPoster('snacks', -19.28, 2.55, 6.85, -Math.PI / 2, 1.85, 2.3);
  addPoster('tea', -19.28, 2.55, -12.6, -Math.PI / 2, 1.95, 2.42);

  // Back wall posters flanking rear service area
  addPoster('puffs', -7.8, 2.55, -15.28, Math.PI, 1.95, 2.42);
  addPoster('cakes', 7.8, 2.55, -15.28, Math.PI, 1.95, 2.42);

  // Warm brass exterior wall sconces flanking entrance, windows & pilasters
  const sconceSpecs: Array<[number, number, number, number]> = [
    [-0.55, 2.25, 9.28, 0],
    [3.75, 2.25, 9.28, 0],
    [-8.6, 2.55, 9.35, 0],
    [-3.2, 2.55, 9.35, 0],
    [6.2, 2.55, 9.35, 0],
    [12.6, 2.55, 9.35, 0],
    [19.32, 2.45, -10.0, Math.PI / 2],
    [19.32, 2.45, 5.5, Math.PI / 2],
    [-19.32, 2.35, 0.8, -Math.PI / 2],
    [-19.32, 2.35, 5.0, -Math.PI / 2],
  ];
  for (const [sx, sy, sz, rotY] of sconceSpecs) {
    const sc = buildWallSconce(brassMat, mats.darkSteel, sconceBulbMat, sconceGlowMat);
    sc.position.set(sx, sy, sz);
    sc.rotation.y = rotY;
    group.add(sc);
  }

  // ── 5. ALWAYS-ON CELEBRATORY ROOFLINE FAIRY LIGHTS & PENNANT ACCENTS ──
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x221b14 });
  const fairyPoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 44; i++) {
    const t = i / 44;
    const x = THREE.MathUtils.lerp(-19.9, 19.9, t);
    const swag = -Math.abs(Math.sin(t * Math.PI * 10)) * 0.28;
    fairyPoints.push(new THREE.Vector3(x, EAVE_Y - 0.14 + swag, roofMaxZ + 0.08));
  }
  const fairyCurve = new THREE.CatmullRomCurve3(fairyPoints);
  const fairyWire = new THREE.Mesh(new THREE.TubeGeometry(fairyCurve, 64, 0.018, 4, false), wireMat);
  group.add(fairyWire);

  const fairyCount = 56;
  const fairyInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.068, 6, 6), fairyBulbMat, fairyCount);
  const fairyColors = [0xffe07a, 0xfff3c4, 0xffb84d, 0xffe89c];
  for (let i = 0; i < fairyCount; i++) {
    const p = fairyCurve.getPoint(i / (fairyCount - 1));
    dummy.position.set(p.x, p.y - 0.06, p.z);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    fairyInst.setMatrixAt(i, dummy.matrix);
    fairyInst.setColorAt(i, new THREE.Color(fairyColors[i % fairyColors.length]));
  }
  fairyInst.instanceMatrix.needsUpdate = true;
  if (fairyInst.instanceColor) fairyInst.instanceColor.needsUpdate = true;
  group.add(fairyInst);

  // Subtle decorative colored celebration bunting draped neatly along lower facade frieze
  const buntFlagGeo = new THREE.ConeGeometry(0.18, 0.34, 3);
  const buntFlagMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, side: THREE.DoubleSide });
  const buntCount = 46;
  const buntInst = new THREE.InstancedMesh(buntFlagGeo, buntFlagMat, buntCount);
  const buntPalette = [0xf2b93c, 0xc8372d, 0xfff2d2, 0x1e7a52, 0xe87b24];
  for (let i = 0; i < buntCount; i++) {
    const t = i / (buntCount - 1);
    const x = THREE.MathUtils.lerp(-18.6, 18.6, t);
    const sag = -Math.abs(Math.sin(t * Math.PI * 8)) * 0.24;
    dummy.position.set(x, 4.46 + sag, 9.38);
    dummy.rotation.set(0, 0, Math.PI);
    dummy.scale.set(1, 1, 0.22);
    dummy.updateMatrix();
    buntInst.setMatrixAt(i, dummy.matrix);
    buntInst.setColorAt(i, new THREE.Color(buntPalette[i % buntPalette.length]));
  }
  buntInst.instanceMatrix.needsUpdate = true;
  if (buntInst.instanceColor) buntInst.instanceColor.needsUpdate = true;
  group.add(buntInst);

  // ── 6. COMPOUND BOUNDARY WALLS & LAMP PILLARS (No gate, clean open walkway) ──
  const compoundGroup = new THREE.Group();
  compoundGroup.name = 'CompoundBoundaryWall';
  const CW_H = 1.24; // plaster lower wall height
  const CW_T = 0.34;
  const CW_MIN_X = -22.5;
  const CW_MAX_X = 22.5;
  const CW_MIN_Z = -18.2;
  const CW_FRONT_Z = 11.55;

  const addCompoundSegment = (x: number, z: number, len: number, alongX: boolean) => {
    const w = alongX ? len : CW_T;
    const d = alongX ? CW_T : len;
    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.42, d + 0.04), compoundDadoMat);
    base.position.set(x, 0.21, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, CW_H - 0.42, d), extPlasterMat);
    body.position.set(x, 0.42 + (CW_H - 0.42) / 2, z);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.1, d + 0.1), stoneCapMat);
    cap.position.set(x, CW_H + 0.04, z);
    // Decorative black wrought-iron top railing bars
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(alongX ? len : 0.06, 0.05, alongX ? 0.06 : len), ironMat);
    topRail.position.set(x, CW_H + 0.56, z);
    const midRail = topRail.clone();
    midRail.position.y = CW_H + 0.22;
    compoundGroup.add(base, body, cap, topRail, midRail);

    const picketCount = Math.max(2, Math.floor(len / 0.42));
    for (let i = 0; i <= picketCount; i++) {
      const f = i / picketCount - 0.5;
      const px = alongX ? x + f * len : x;
      const pz = alongX ? z : z + f * len;
      const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 5), ironMat);
      picket.position.set(px, CW_H + 0.34, pz);
      compoundGroup.add(picket);
    }
  };

  const addCompoundPillar = (x: number, z: number, height = 2.08, hasLamp = true) => {
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.62), stoneCapMat);
    pBase.position.set(x, 0.18, z);
    const pShaft = new THREE.Mesh(new THREE.BoxGeometry(0.5, height - 0.44, 0.5), extPlasterMat);
    pShaft.position.set(x, 0.36 + (height - 0.44) / 2, z);
    const pCap = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.66), stoneCapMat);
    pCap.position.set(x, height - 0.02, z);
    compoundGroup.add(pBase, pShaft, pCap);
    if (hasLamp) {
      const lNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.14, 8), brassMat);
      lNeck.position.set(x, height + 0.11, z);
      const lGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), sconceBulbMat);
      lGlobe.position.set(x, height + 0.28, z);
      compoundGroup.add(lNeck, lGlobe);
    }
  };

  // Back compound wall (North, Z = -18.2, continuous)
  addCompoundSegment(0, CW_MIN_Z, CW_MAX_X - CW_MIN_X, true);
  for (let x = CW_MIN_X; x <= CW_MAX_X; x += 7.5) {
    addCompoundPillar(x, CW_MIN_Z, 2.05, Math.abs(x) % 15 === 0);
  }

  // West compound wall (Z: -18.2..9.0 — leaves Z: 9.0..11.55 open as sidewalk/drive-thru portal!)
  addCompoundSegment(CW_MIN_X, -4.6, 27.2, false);
  for (const z of [-12.0, -5.5, 1.5, 8.9]) {
    addCompoundPillar(CW_MIN_X, z, 2.08, z === 8.9 || z === -5.5);
  }

  // East compound wall (Z: -18.2..9.0 — leaves Z: 9.0..11.55 open as pedestrian sidewalk portal!)
  addCompoundSegment(CW_MAX_X, -4.6, 27.2, false);
  for (const z of [-12.0, -5.5, 1.5, 8.9]) {
    addCompoundPillar(CW_MAX_X, z, 2.08, z === 8.9 || z === -5.5);
  }

  // Front compound wall segments (Z = +11.55):
  // • Wide open Drive-Thru / Traveler Bay opening: X: -22.5 .. -9.2 (keeps parking SUV, scooters & travelers 100% clear!)
  // • Solid compound wall left of walkway: X: -9.2 .. -0.6 (len 8.6, center -4.9)
  // • Clean open walkway gap (no gate): X: -0.6 .. +3.8 (4.4m wide)
  // • Solid compound wall right of walkway: X: +3.8 .. +22.5 (len 18.7, center 13.15)
  addCompoundSegment(-4.9, CW_FRONT_Z, 8.6, true);
  addCompoundPillar(-9.2, CW_FRONT_Z, 2.08, true);
  addCompoundPillar(-4.9, CW_FRONT_Z, 2.08, false);

  addCompoundSegment(13.15, CW_FRONT_Z, 18.7, true);
  addCompoundPillar(9.6, CW_FRONT_Z, 2.08, true);
  addCompoundPillar(16.0, CW_FRONT_Z, 2.08, false);
  addCompoundPillar(CW_MAX_X, CW_FRONT_Z, 2.08, true);
  addCompoundPillar(CW_MIN_X, CW_FRONT_Z, 2.08, true);

  // Subtle paved drive-thru lane apron outside West parcel window
  const dtApron = new THREE.Mesh(
    new THREE.PlaneGeometry(3.3, 12.2),
    new THREE.MeshStandardMaterial({
      color: 0x454952,
      roughness: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  dtApron.rotation.x = -Math.PI / 2;
  dtApron.position.set(-20.8, 0.036, 4.2);
  compoundGroup.add(dtApron);
  const dtLineMat = new THREE.MeshBasicMaterial({
    color: 0xf4c852,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  for (let i = 0; i < 4; i++) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 1.4), dtLineMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(-20.8, 0.044, -0.4 + i * 2.8);
    compoundGroup.add(dash);
  }

  // Neat flat masonry wall end-caps flanking the open walkway (no gate, no arch, no iron leaves)
  for (const ex of [-0.6, 3.8]) {
    const endCap = new THREE.Mesh(new THREE.BoxGeometry(0.46, CW_H + 0.08, 0.46), stoneCapMat);
    endCap.position.set(ex, (CW_H + 0.08) / 2, CW_FRONT_Z);
    const endTop = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.54), stoneCapMat);
    endTop.position.set(ex, CW_H + 0.1, CW_FRONT_Z);
    compoundGroup.add(endCap, endTop);
  }

  // Low manicured hedge border tucked along interior of front compound wall
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x3b6e35, roughness: 0.9 });
  const hedgeSpecs: Array<[number, number, number]> = [
    [-4.9, 10.95, 7.2],
    [13.15, 10.95, 16.5],
  ];
  for (const [hx, hz, hw] of hedgeSpecs) {
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(hw, 0.56, 0.52), hedgeMat);
    hedge.position.set(hx, 0.28, hz);
    compoundGroup.add(hedge);
  }

  group.add(compoundGroup);

  return {
    group,
    mainSignMat,
    entrySignMat,
    bulbMat: sharedBulbMat,
    sconceBulbMat,
    fairyBulbMat,
  };
}
