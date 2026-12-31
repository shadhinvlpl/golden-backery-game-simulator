import * as THREE from 'three';
import { FestivalThemeId } from '../types/game';
import {
  createFestivalHoardingTexture,
  createFestivalOfferBoardTexture,
  createFestivalRoofBannerTexture,
  createPookalamDecalTexture,
  createRangoliDecalTexture,
} from './festivalTextures';

export interface FestivalSignTargets {
  mainSignMat: THREE.MeshStandardMaterial;
  entrySignMat: THREE.MeshStandardMaterial;
  setHoardingFestivalTexture: (tex: THREE.CanvasTexture | null) => void;
}

export interface FestivalDecorController {
  root: THREE.Group;
  setTheme: (theme: FestivalThemeId) => void;
  update: (elapsed: number) => void;
  dispose: () => void;
}

type ActiveFestival = Exclude<FestivalThemeId, 'regular'>;

const ACTIVE_THEMES: ActiveFestival[] = [
  'new_year',
  'christmas',
  'onam',
  'eid',
  'vishu',
  'diwali',
];

function makeFairyLightString(
  points: THREE.Vector3[],
  bulbCount: number,
  colors: number[],
  glowMat: THREE.MeshBasicMaterial,
  wireMat: THREE.MeshBasicMaterial,
  bulbGeo: THREE.SphereGeometry,
): { group: THREE.Group; mesh: THREE.InstancedMesh } {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points);
  const wireGeo = new THREE.TubeGeometry(curve, 24, 0.02, 5, false);
  const wire = new THREE.Mesh(wireGeo, wireMat);
  group.add(wire);

  const mesh = new THREE.InstancedMesh(bulbGeo, glowMat, bulbCount);
  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();
  for (let i = 0; i < bulbCount; i++) {
    const t = bulbCount === 1 ? 0.5 : i / (bulbCount - 1);
    const p = curve.getPoint(t);
    dummy.position.set(p.x, p.y - 0.1, p.z);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    tmpColor.setHex(colors[i % colors.length]);
    mesh.setColorAt(i, tmpColor);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  group.add(mesh);
  return { group, mesh };
}

function makeFloorDecal(tex: THREE.CanvasTexture, x: number, z: number, diameter: number): THREE.Mesh {
  const geo = new THREE.CircleGeometry(diameter / 2, 32);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    roughness: 0.9,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  // Strictly above bakery floor (0.04) and welcome mat (0.062) to prevent any Z-fighting
  mesh.position.set(x, 0.066, z);
  mesh.renderOrder = 2;
  return mesh;
}

function makeOfferBoardStand(
  tex: THREE.CanvasTexture,
  frameColor: number,
  x: number,
  z: number,
  rotY: number,
): THREE.Group {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.45, metalness: 0.3 });
  const legGeo = new THREE.CylinderGeometry(0.04, 0.045, 2.3, 6);
  const legL = new THREE.Mesh(legGeo, frameMat);
  legL.position.set(-0.62, 1.15, 0);
  const legR = legL.clone();
  legR.position.x = 0.62;
  const foot = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.56), frameMat);
  foot.position.y = 0.04;
  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.72, 0.08), frameMat);
  boardBack.position.set(0, 1.56, 0);
  const faceMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.25,
    roughness: 0.36,
  });
  const faceF = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.58), faceMat);
  faceF.position.set(0, 1.56, 0.048);
  const faceB = faceF.clone();
  faceB.rotation.y = Math.PI;
  faceB.position.z = -0.048;
  g.add(foot, legL, legR, boardBack, faceF, faceB);
  g.position.set(x, 0.02, z);
  g.rotation.y = rotY;
  return g;
}

function makeBuntingArc(
  startX: number,
  endX: number,
  y: number,
  z: number,
  sag: number,
  count: number,
  colors: number[],
  flagGeo: THREE.ConeGeometry,
  flagMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const g = new THREE.Group();
  const mesh = new THREE.InstancedMesh(flagGeo, flagMat, count);
  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = THREE.MathUtils.lerp(startX, endX, t);
    const dy = -4 * sag * t * (1 - t);
    dummy.position.set(x, y + dy - 0.16, z);
    dummy.rotation.set(0, 0, Math.PI);
    dummy.scale.set(1, 1, 0.25);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    tmpColor.setHex(colors[i % colors.length]);
    mesh.setColorAt(i, tmpColor);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  g.add(mesh);
  return g;
}

function makeBrassLamp(
  x: number,
  y: number,
  z: number,
  brassMat: THREE.MeshStandardMaterial,
  flameMat: THREE.MeshBasicMaterial,
): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.08, 12), brassMat);
  base.position.y = 0.04;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.85, 8), brassMat);
  stem.position.y = 0.46;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.11, 0.12, 12), brassMat);
  bowl.position.y = 0.9;
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 8), brassMat);
  finial.position.y = 1.06;
  g.add(base, stem, bowl, finial);

  const flameGeo = new THREE.ConeGeometry(0.055, 0.16, 6);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const f = new THREE.Mesh(flameGeo, flameMat);
    f.position.set(Math.cos(a) * 0.18, 1.02, Math.sin(a) * 0.18);
    g.add(f);
  }
  g.position.set(x, y, z);
  return g;
}

function makeHangingLantern(
  x: number,
  y: number,
  z: number,
  frameMat: THREE.MeshStandardMaterial,
  glowMat: THREE.MeshBasicMaterial,
  starShape = false,
): THREE.Group {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 5), frameMat);
  cord.position.y = 0.21;
  g.add(cord);

  if (starShape) {
    const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), glowMat);
    s1.scale.set(1, 1, 0.45);
    s1.position.y = -0.14;
    const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), frameMat);
    s2.rotation.z = Math.PI / 4;
    s2.scale.set(1, 1, 0.28);
    s2.position.y = -0.14;
    g.add(s1, s2);
  } else {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.32, 6), glowMat);
    body.position.y = -0.16;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 6), frameMat);
    cap.position.y = 0.04;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.08, 0.08, 6), frameMat);
    base.position.y = -0.34;
    g.add(body, cap, base);
  }
  g.position.set(x, y, z);
  return g;
}

export function buildFestivalDecorController(
  maxAnisotropy: number,
  signTargets?: FestivalSignTargets,
): FestivalDecorController {
  const root = new THREE.Group();
  root.name = 'FestivalDecorRoot';

  const groups: Record<ActiveFestival, THREE.Group> = {
    new_year: new THREE.Group(),
    christmas: new THREE.Group(),
    onam: new THREE.Group(),
    eid: new THREE.Group(),
    vishu: new THREE.Group(),
    diwali: new THREE.Group(),
  };

  // Remember original base sign textures so switching back to 'regular' restores them cleanly
  const baseMainMap = signTargets?.mainSignMat.map ?? null;
  const baseMainEmissiveMap = signTargets?.mainSignMat.emissiveMap ?? null;
  const baseMainEmissiveHex = signTargets?.mainSignMat.emissive.getHex() ?? 0xffc85c;
  const baseEntryMap = signTargets?.entrySignMat.map ?? null;
  const baseEntryEmissiveMap = signTargets?.entrySignMat.emissiveMap ?? null;
  const baseEntryEmissiveHex = signTargets?.entrySignMat.emissive.getHex() ?? 0xffc85c;

  // Shared reusable lightweight materials & geometries across all themes (zero rebuilds on switch)
  const warmGlowMat = new THREE.MeshBasicMaterial({ color: 0xffdf7a });
  const festiveWhiteGlowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const amberFlameMat = new THREE.MeshBasicMaterial({ color: 0xffb840 });
  const fanousGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe49c });
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x241d17 });
  const sharedBulbGeo = new THREE.SphereGeometry(0.095, 7, 7);
  const sharedFlagGeo = new THREE.ConeGeometry(0.22, 0.42, 3);
  const sharedFlagMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, side: THREE.DoubleSide });
  const sharedBrassMat = new THREE.MeshStandardMaterial({ color: 0xd9a230, roughness: 0.28, metalness: 0.78 });
  const starFrameMat = new THREE.MeshStandardMaterial({ color: 0xc9963e, roughness: 0.35, metalness: 0.65 });
  const eidFrameMat = new THREE.MeshStandardMaterial({ color: 0x0e6e4a, roughness: 0.35, metalness: 0.65 });

  // Cache rooftop, roadside hoarding, & offer board textures once per theme
  const roofTextures = {} as Record<ActiveFestival, THREE.CanvasTexture>;
  const hoardingTextures = {} as Record<ActiveFestival, THREE.CanvasTexture>;
  const offerTextures = {} as Record<ActiveFestival, THREE.CanvasTexture>;
  const swayNodes: Array<{ obj: THREE.Object3D; baseZ: number; phase: number }> = [];

  for (const theme of ACTIVE_THEMES) {
    roofTextures[theme] = createFestivalRoofBannerTexture(theme, maxAnisotropy);
    hoardingTextures[theme] = createFestivalHoardingTexture(theme, maxAnisotropy);
    offerTextures[theme] = createFestivalOfferBoardTexture(theme, maxAnisotropy);

    // Two prominent exterior offer flex boards flanking the entrance (clear of doorway 0.1..3.1)
    const frameHex =
      theme === 'eid'
        ? 0x0f5c41
        : theme === 'christmas'
          ? 0x801a20
          : theme === 'diwali'
            ? 0x6e1a28
            : theme === 'onam'
              ? 0xc98a18
              : 0x2a1f16;
    groups[theme].add(
      makeOfferBoardStand(offerTextures[theme], frameHex, -1.55, 9.65, 0.16),
      makeOfferBoardStand(offerTextures[theme], frameHex, 4.75, 9.65, -0.16),
    );
    groups[theme].visible = false;
    root.add(groups[theme]);
  }

  // ── 1. NEW YEAR (Gold & Black Flexes, Exterior + Interior Fairy Lights, Balloons, Confetti) ──
  {
    const g = groups.new_year;
    // Exterior facade fairy lights
    g.add(
      makeFairyLightString(
        [
          new THREE.Vector3(-15.5, 3.45, 9.35),
          new THREE.Vector3(-10.5, 2.95, 9.55),
          new THREE.Vector3(-4.5, 3.35, 9.35),
          new THREE.Vector3(1.6, 2.85, 9.45),
          new THREE.Vector3(7.6, 3.35, 9.35),
          new THREE.Vector3(13.8, 3.05, 9.35),
        ],
        40,
        [0xffdc6b, 0xffffff, 0xffb833, 0xffe9a6],
        festiveWhiteGlowMat,
        wireMat,
        sharedBulbGeo,
      ).group,
    );
    // Interior divider-wall fairy lights (clearly visible while managing inside!)
    g.add(
      makeFairyLightString(
        [
          new THREE.Vector3(-14.6, 4.08, -2.14),
          new THREE.Vector3(-9.2, 3.74, -2.1),
          new THREE.Vector3(-4.0, 4.08, -2.14),
          new THREE.Vector3(1.6, 3.76, -2.1),
          new THREE.Vector3(7.6, 4.08, -2.14),
          new THREE.Vector3(14.2, 3.78, -2.1),
        ],
        36,
        [0xffdc6b, 0xffffff, 0xffb833, 0xffe9a6],
        festiveWhiteGlowMat,
        wireMat,
        sharedBulbGeo,
      ).group,
    );

    // Entrance + interior balloon clusters (1 InstancedMesh draw call)
    const balloonSpecs = [
      // Exterior entrance
      { x: -0.15, y: 1.95, z: 9.45, c: 0xf2c14e },
      { x: -0.42, y: 2.25, z: 9.55, c: 0x1e1c1a },
      { x: -0.18, y: 2.52, z: 9.4, c: 0xffe599 },
      { x: 3.35, y: 1.95, z: 9.45, c: 0xf2c14e },
      { x: 3.62, y: 2.25, z: 9.55, c: 0x1e1c1a },
      { x: 3.38, y: 2.52, z: 9.4, c: 0xffe599 },
      // Interior flanking divider wall behind cake display & cash counter
      { x: -6.95, y: 2.05, z: -1.78, c: 0xf2c14e },
      { x: -7.22, y: 2.38, z: -1.74, c: 0x1e1c1a },
      { x: -6.72, y: 2.62, z: -1.8, c: 0xffe599 },
      { x: 4.88, y: 2.08, z: -1.78, c: 0xf2c14e },
      { x: 5.14, y: 2.4, z: -1.74, c: 0x1e1c1a },
      { x: 4.68, y: 2.64, z: -1.8, c: 0xffe599 },
    ];
    const bGeo = new THREE.SphereGeometry(0.24, 12, 10);
    const bMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.45 });
    const bInst = new THREE.InstancedMesh(bGeo, bMat, balloonSpecs.length);
    const strGeo = new THREE.CylinderGeometry(0.01, 0.01, 1.5, 4);
    const strMat = new THREE.MeshBasicMaterial({ color: 0xe6d3a5 });
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    balloonSpecs.forEach((b, i) => {
      dummy.position.set(b.x, b.y, b.z);
      dummy.scale.set(0.92, 1.12, 0.92);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      bInst.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(b.c);
      bInst.setColorAt(i, tmpCol);
      const s = new THREE.Mesh(strGeo, strMat);
      s.position.set(b.x, b.y - 0.85, b.z);
      g.add(s);
    });
    bInst.instanceMatrix.needsUpdate = true;
    if (bInst.instanceColor) bInst.instanceColor.needsUpdate = true;
    g.add(bInst);
    swayNodes.push({ obj: bInst, baseZ: 0, phase: 0.4 });

    // Subtle confetti diamond flecks on entrance apron AND interior walkway (y = 0.068, polygonOffset)
    const cGeo = new THREE.PlaneGeometry(0.11, 0.07);
    const cMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const confCount = 96;
    const confMesh = new THREE.InstancedMesh(cGeo, cMat, confCount);
    const confPalette = [0xffd85c, 0xfff5d6, 0x3b332b, 0xf2a541];
    for (let i = 0; i < confCount; i++) {
      const indoor = i >= 48;
      const idx = indoor ? i - 48 : i;
      const rx = indoor ? -2.2 + ((idx * 67) % 100) / 12.5 : 0.2 + ((idx * 73) % 100) / 34;
      const rz = indoor ? 3.8 + ((idx * 43) % 100) / 29 : 6.2 + ((idx * 41) % 100) / 28;
      dummy.position.set(rx, 0.068, rz);
      dummy.rotation.set(-Math.PI / 2, 0, (i * 0.9) % Math.PI);
      dummy.scale.setScalar(0.8 + (i % 3) * 0.2);
      dummy.updateMatrix();
      confMesh.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(confPalette[i % confPalette.length]);
      confMesh.setColorAt(i, tmpCol);
    }
    confMesh.instanceMatrix.needsUpdate = true;
    if (confMesh.instanceColor) confMesh.instanceColor.needsUpdate = true;
    confMesh.renderOrder = 2;
    g.add(confMesh);
  }

  // ── 2. CHRISTMAS (Red/Green Garlands, Christmas Tree beside Cake Display, Star Lanterns) ──
  {
    const g = groups.christmas;
    g.add(
      makeBuntingArc(-15.4, -8.6, 2.75, 10.65, 0.35, 14, [0xb82226, 0x1d6b38, 0xf5cf62], sharedFlagGeo, sharedFlagMat),
      makeBuntingArc(-0.4, 3.6, 2.65, 9.3, 0.22, 10, [0xb82226, 0x1d6b38, 0xf5cf62], sharedFlagGeo, sharedFlagMat),
      makeBuntingArc(-14.6, 14.2, 4.08, -2.14, 0.38, 28, [0xb82226, 0x1d6b38, 0xf5cf62], sharedFlagGeo, sharedFlagMat),
    );
    // Exterior + interior star lanterns
    for (const [lx, ly, lz] of [
      [-13.8, 2.78, 10.5],
      [-10.2, 2.78, 10.5],
      [0.4, 2.78, 9.38],
      [2.8, 2.78, 9.38],
      [-8.0, 3.68, -2.06],
      [-3.2, 3.68, -2.06],
      [3.2, 3.68, -2.06],
      [8.2, 3.68, -2.06],
    ]) {
      const lantern = makeHangingLantern(lx, ly, lz, starFrameMat, warmGlowMat, true);
      g.add(lantern);
      swayNodes.push({ obj: lantern, baseZ: 0, phase: lx });
    }
    // Decorated Christmas Tree beside the cake display (x = -6.75, z = 1.85)
    const tree = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x1b5c30, roughness: 0.85 });
    const potMat = new THREE.MeshStandardMaterial({ color: 0x9c2824, roughness: 0.65 });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.25, 0.38, 12), potMat);
    pot.position.y = 0.19;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.42, 8), trunkMat);
    trunk.position.y = 0.52;
    const t1 = new THREE.Mesh(new THREE.ConeGeometry(0.82, 0.98, 10), pineMat);
    t1.position.y = 1.08;
    const t2 = new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.84, 10), pineMat);
    t2.position.y = 1.62;
    const t3 = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.72, 10), pineMat);
    t3.position.y = 2.08;
    const topper = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), warmGlowMat);
    topper.position.y = 2.52;
    tree.add(pot, trunk, t1, t2, t3, topper);

    const baubleGeo = new THREE.SphereGeometry(0.065, 7, 7);
    const baubleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.5 });
    const baubleMesh = new THREE.InstancedMesh(baubleGeo, baubleMat, 18);
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    for (let i = 0; i < 18; i++) {
      const layer = i % 3;
      const rad = layer === 0 ? 0.62 : layer === 1 ? 0.45 : 0.28;
      const y = layer === 0 ? 0.94 : layer === 1 ? 1.48 : 1.98;
      const a = (i / 18) * Math.PI * 6;
      dummy.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      baubleMesh.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(i % 2 === 0 ? 0xe63946 : 0xffd24d);
      baubleMesh.setColorAt(i, tmpCol);
    }
    baubleMesh.instanceMatrix.needsUpdate = true;
    if (baubleMesh.instanceColor) baubleMesh.instanceColor.needsUpdate = true;
    tree.add(baubleMesh);
    tree.position.set(-6.75, 0.04, 1.85);
    g.add(tree);
  }

  // ── 3. ONAM (Exterior & Interior Pookalam decals, Kasavu Bunting, Brass Lamps) ──
  {
    const g = groups.onam;
    const pookalamTex = createPookalamDecalTexture(maxAnisotropy);
    g.add(
      makeFloorDecal(pookalamTex, 1.6, 7.1, 2.35), // Exterior entrance walkway
      makeFloorDecal(pookalamTex, 1.6, 4.9, 2.6), // Prominent interior welcome hall Pookalam
      makeBuntingArc(-15.4, -8.6, 2.75, 10.65, 0.35, 14, [0xfff8e6, 0xd9a226], sharedFlagGeo, sharedFlagMat),
      makeBuntingArc(-0.4, 3.6, 2.65, 9.3, 0.22, 10, [0xfff8e6, 0xd9a226], sharedFlagGeo, sharedFlagMat),
      makeBuntingArc(-14.6, 14.2, 4.08, -2.14, 0.38, 28, [0xfff8e6, 0xd9a226], sharedFlagGeo, sharedFlagMat),
      makeBrassLamp(-0.05, 0.02, 9.3, sharedBrassMat, amberFlameMat),
      makeBrassLamp(3.25, 0.02, 9.3, sharedBrassMat, amberFlameMat),
      makeBrassLamp(-7.3, 0.04, -1.72, sharedBrassMat, amberFlameMat),
      makeBrassLamp(4.95, 0.04, -1.72, sharedBrassMat, amberFlameMat),
    );
  }

  // ── 4. EID / PERUNNAL (Emerald & Gold Bunting, Fanous Lanterns, Crescent & Star) ──
  {
    const g = groups.eid;
    g.add(
      makeBuntingArc(-15.4, -8.6, 2.75, 10.65, 0.35, 14, [0x0f754f, 0xf2c852], sharedFlagGeo, sharedFlagMat),
      makeBuntingArc(-0.4, 3.6, 2.65, 9.3, 0.22, 10, [0x0f754f, 0xf2c852], sharedFlagGeo, sharedFlagMat),
      makeBuntingArc(-14.6, 14.2, 4.08, -2.14, 0.38, 28, [0x0f754f, 0xf2c852], sharedFlagGeo, sharedFlagMat),
    );
    for (const [lx, ly, lz] of [
      [-13.6, 2.72, 10.4],
      [-10.4, 2.72, 10.4],
      [0.35, 2.72, 9.36],
      [2.85, 2.72, 9.36],
      [-8.0, 3.64, -2.06],
      [-3.2, 3.64, -2.06],
      [3.2, 3.64, -2.06],
      [8.2, 3.64, -2.06],
    ]) {
      const fanous = makeHangingLantern(lx, ly, lz, eidFrameMat, fanousGlowMat, false);
      g.add(fanous);
      swayNodes.push({ obj: fanous, baseZ: 0, phase: lx + 1.2 });
    }
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd75e,
      emissive: 0xffb732,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.72,
    });
    const addCrescent = (cx: number, cy: number, cz: number) => {
      const moon = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 8, 22, Math.PI * 1.48), goldMat);
      moon.position.set(cx, cy, cz);
      moon.rotation.z = Math.PI * 0.42;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), warmGlowMat);
      star.position.set(cx + 0.28, cy + 0.12, cz + 0.02);
      g.add(moon, star);
    };
    addCrescent(1.6, 3.18, 9.18); // Exterior entrance arch
    addCrescent(0, 3.35, -2.14); // Interior above pass-through hatch
  }

  // ── 5. VISHU (Golden Yellow Konna Garlands, Brass Nilavilakku Lamps) ──
  {
    const g = groups.vishu;
    const kGeo = new THREE.SphereGeometry(0.14, 7, 7);
    const kMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 });
    const count = 60;
    const konnaInst = new THREE.InstancedMesh(kGeo, kMat, count);
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    for (let i = 0; i < count; i++) {
      let x = 0;
      let yBase = 2.66;
      let z = 9.32;
      if (i < 18) {
        x = THREE.MathUtils.lerp(-0.2, 3.4, i / 17);
      } else if (i < 34) {
        x = THREE.MathUtils.lerp(-15.0, -9.0, (i - 18) / 15);
        yBase = 2.8;
        z = 10.6;
      } else {
        // Interior divider wall konna garland
        x = THREE.MathUtils.lerp(-14.6, 14.2, (i - 34) / 25);
        yBase = 4.02;
        z = -2.12;
      }
      const drop = 0.28 + Math.sin(i * 0.9) * 0.14;
      dummy.position.set(x, yBase - drop * 0.5, z);
      dummy.scale.set(1, 1.35, 1);
      dummy.updateMatrix();
      konnaInst.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(i % 2 === 0 ? 0xffd72e : 0xf5b316);
      konnaInst.setColorAt(i, tmpCol);
    }
    konnaInst.instanceMatrix.needsUpdate = true;
    if (konnaInst.instanceColor) konnaInst.instanceColor.needsUpdate = true;
    g.add(
      konnaInst,
      makeBrassLamp(-0.05, 0.02, 9.3, sharedBrassMat, amberFlameMat),
      makeBrassLamp(3.25, 0.02, 9.3, sharedBrassMat, amberFlameMat),
      makeBrassLamp(-7.3, 0.04, -1.72, sharedBrassMat, amberFlameMat),
      makeBrassLamp(4.95, 0.04, -1.72, sharedBrassMat, amberFlameMat),
    );
  }

  // ── 6. DIWALI (Exterior & Interior Rangoli, Glowing Diya Rows, Golden Fairy Lights) ──
  {
    const g = groups.diwali;
    const rangoliTex = createRangoliDecalTexture(maxAnisotropy);
    g.add(
      makeFloorDecal(rangoliTex, 1.6, 7.1, 2.35), // Exterior entrance
      makeFloorDecal(rangoliTex, 1.6, 4.9, 2.6), // Interior welcome hall
      makeFairyLightString(
        [
          new THREE.Vector3(-15.5, 3.45, 9.35),
          new THREE.Vector3(-9.5, 2.95, 9.55),
          new THREE.Vector3(-3.5, 3.35, 9.35),
          new THREE.Vector3(1.6, 2.85, 9.45),
          new THREE.Vector3(8.5, 3.35, 9.35),
          new THREE.Vector3(14.5, 3.05, 9.35),
        ],
        40,
        [0xffcf40, 0xff9a1f, 0xffe88c],
        warmGlowMat,
        wireMat,
        sharedBulbGeo,
      ).group,
      makeFairyLightString(
        [
          new THREE.Vector3(-14.6, 4.08, -2.14),
          new THREE.Vector3(-9.2, 3.72, -2.1),
          new THREE.Vector3(-4.0, 4.08, -2.14),
          new THREE.Vector3(1.6, 3.72, -2.1),
          new THREE.Vector3(7.6, 4.08, -2.14),
          new THREE.Vector3(14.2, 3.76, -2.1),
        ],
        36,
        [0xffcf40, 0xff9a1f, 0xffe88c],
        warmGlowMat,
        wireMat,
        sharedBulbGeo,
      ).group,
    );

    // Instanced rows of terracotta diyas outside facade + along interior divider plinth
    const diyaCoords: Array<[number, number]> = [];
    for (let i = 0; i < 13; i++) diyaCoords.push([-14.8 + i * 1.15, 9.32]);
    for (let i = 0; i < 13; i++) diyaCoords.push([3.55 + i * 1.05, 9.32]);
    for (let i = 0; i < 10; i++) diyaCoords.push([-14.0 + i * 1.25, -2.02]);
    for (let i = 0; i < 4; i++) diyaCoords.push([2.7 + i * 0.8, -2.02]);

    const bowlGeo = new THREE.CylinderGeometry(0.11, 0.065, 0.07, 8);
    const bowlMat = new THREE.MeshStandardMaterial({ color: 0xb85324, roughness: 0.8 });
    const bowls = new THREE.InstancedMesh(bowlGeo, bowlMat, diyaCoords.length);
    const flames = new THREE.InstancedMesh(new THREE.ConeGeometry(0.042, 0.13, 6), amberFlameMat, diyaCoords.length);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < diyaCoords.length; i++) {
      const [dx, dz] = diyaCoords[i];
      dummy.position.set(dx, 0.075, dz);
      dummy.scale.setScalar(1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      bowls.setMatrixAt(i, dummy.matrix);
      dummy.position.set(dx, 0.16, dz);
      dummy.updateMatrix();
      flames.setMatrixAt(i, dummy.matrix);
    }
    bowls.instanceMatrix.needsUpdate = true;
    flames.instanceMatrix.needsUpdate = true;
    g.add(bowls, flames);
  }

  let currentTheme: FestivalThemeId = 'regular';

  const setTheme = (theme: FestivalThemeId) => {
    currentTheme = theme;
    for (const t of ACTIVE_THEMES) {
      groups[t].visible = t === theme;
    }

    // Directly swap the live 3D rooftop signboard, front entrance arch, & highway hoarding
    if (signTargets) {
      if (theme === 'regular') {
        signTargets.mainSignMat.map = baseMainMap;
        signTargets.mainSignMat.emissiveMap = baseMainEmissiveMap;
        signTargets.mainSignMat.emissive.setHex(baseMainEmissiveHex);
        signTargets.mainSignMat.needsUpdate = true;

        signTargets.entrySignMat.map = baseEntryMap;
        signTargets.entrySignMat.emissiveMap = baseEntryEmissiveMap;
        signTargets.entrySignMat.emissive.setHex(baseEntryEmissiveHex);
        signTargets.entrySignMat.needsUpdate = true;

        signTargets.setHoardingFestivalTexture(null);
      } else {
        const roofTex = roofTextures[theme];
        signTargets.mainSignMat.map = roofTex;
        signTargets.mainSignMat.emissiveMap = roofTex;
        signTargets.mainSignMat.emissive.setHex(0xffffff);
        signTargets.mainSignMat.needsUpdate = true;

        signTargets.entrySignMat.map = roofTex;
        signTargets.entrySignMat.emissiveMap = roofTex;
        signTargets.entrySignMat.emissive.setHex(0xffffff);
        signTargets.entrySignMat.needsUpdate = true;

        signTargets.setHoardingFestivalTexture(hoardingTextures[theme]);
      }
    }
  };

  const update = (elapsed: number) => {
    if (currentTheme === 'regular') return;
    const twinkle = 0.88 + Math.sin(elapsed * 3.8) * 0.12;
    warmGlowMat.color.setRGB(1.0 * twinkle, 0.87 * twinkle, 0.48 * twinkle);
    amberFlameMat.color.setRGB(1.0, 0.68 + Math.sin(elapsed * 7.5) * 0.08, 0.24);
    for (let i = 0; i < swayNodes.length; i++) {
      const s = swayNodes[i];
      if (!s.obj.parent?.visible) continue;
      s.obj.rotation.z = s.baseZ + Math.sin(elapsed * 1.6 + s.phase) * 0.04;
    }
  };

  const dispose = () => {
    for (const t of ACTIVE_THEMES) {
      roofTextures[t].dispose();
      hoardingTextures[t].dispose();
      offerTextures[t].dispose();
    }
  };

  return { root, setTheme, update, dispose };
}
