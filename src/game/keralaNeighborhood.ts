import * as THREE from 'three';
import { MaterialLibrary } from './models';
import { createRoofTileMaps, createStoneDadoTexture } from './exteriorTextures';

export interface NeighborhoodCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface KeralaNeighborhoodResult {
  group: THREE.Group;
  colliders: NeighborhoodCollider[];
  /** Shared dusk lamp cone material so day/night cycle can gently illuminate new streetlights */
  extraConeMat: THREE.MeshBasicMaterial;
}

/** Deterministic PRNG so boulders, palms & yard beds sit reproducibly across sessions */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Builds a low, broad, naturally faceted Kerala granite/laterite boulder geometry */
function createKeralaRockGeometry(seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1.0, 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const rng = mulberry32(seed);
  const p1 = rng() * Math.PI * 2;
  const p2 = rng() * Math.PI * 2;
  const p3 = rng() * Math.PI * 2;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Low natural Kerala outcrop silhouette: broad base, softly flattened crest
    const ridge =
      0.86 +
      0.16 * Math.sin(v.x * 2.4 + p1) +
      0.12 * Math.cos(v.z * 2.7 + p2) +
      0.08 * Math.sin((v.x + v.z) * 3.5 + p3);
    v.x *= ridge * 1.18;
    v.z *= ridge * 1.05;
    if (v.y < 0) {
      // Flat anchored underside so boulders rest firmly inside terrain
      v.y *= 0.36;
    } else {
      v.y *= 0.62 * (0.9 + 0.14 * Math.cos(v.x * 2.1 - v.z * 1.8));
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Builds a curved tapered palm frond blade geometry extending along +Z with gentle natural droop */
function createPalmFrondGeometry(): THREE.BufferGeometry {
  const segs = 6;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const len = 3.25;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = t * len;
    // Arch rises slightly off crown then droops gracefully downward
    const y = Math.sin(t * Math.PI * 0.85) * 0.55 - t * t * 1.38;
    // Tapered leaflet width: narrow stem, broad mid-blade, pointed tip
    const halfW = Math.sin(Math.pow(t, 0.65) * Math.PI) * 0.52 * (1 - t * 0.12);
    const vDrop = halfW * 0.24; // slight V-fold profile along central rachis

    positions.push(-halfW, y - vDrop, z); // left wing
    positions.push(0, y, z); // center spine
    positions.push(halfW, y - vDrop, z); // right wing

    uvs.push(0, t, 0.5, t, 1, t);

    if (i < segs) {
      const row = i * 3;
      const next = (i + 1) * 3;
      indices.push(row, next, row + 1, row + 1, next, next + 1);
      indices.push(row + 1, next + 1, row + 2, row + 2, next + 1, next + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Builds a curved ringed Kerala coconut palm trunk leaning gently along +Z */
function createCurvedPalmTrunkGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.18, 2.1, 0.24),
    new THREE.Vector3(0.32, 4.4, 0.62),
    new THREE.Vector3(0.24, 6.7, 1.02),
  ]);
  const tubSegs = 10;
  const radSegs = 6;
  const geo = new THREE.TubeGeometry(curve, tubSegs, 0.22, radSegs, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubSegs; i++) {
    const t = i / tubSegs;
    curve.getPointAt(t, center);
    // Natural wide root flare at bottom tapering gently to slender crown neck + subtle leaf-scar rings
    const taper = THREE.MathUtils.lerp(1.38, 0.62, Math.pow(t, 0.65));
    const ring = 1 + (i % 2 === 0 ? 0.06 : -0.03);
    for (let j = 0; j <= radSegs; j++) {
      const idx = i * (radSegs + 1) + j;
      v.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(taper * ring).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/** Helper: hipped Kerala terracotta roof mesh with outward CCW normals */
function createHippedRoofGeo(
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
  ridgeHalf: number,
  eaveY: number,
  ridgeY: number,
  tileScale = 12,
): THREE.BufferGeometry {
  const midX = (minX + maxX) / 2;
  const midZ = (minZ + maxZ) / 2;
  const rL: [number, number, number] = [midX - ridgeHalf, ridgeY, midZ];
  const rR: [number, number, number] = [midX + ridgeHalf, ridgeY, midZ];
  const bl: [number, number, number] = [minX, eaveY, minZ];
  const br: [number, number, number] = [maxX, eaveY, minZ];
  const fl: [number, number, number] = [minX, eaveY, maxZ];
  const fr: [number, number, number] = [maxX, eaveY, maxZ];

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

  const wRep = (maxX - minX) / tileScale;
  const rInset = (midX - ridgeHalf - minX) / (maxX - minX);
  // Front slope (+Z)
  addTri(fl, fr, rR, [0, 0], [wRep, 0], [(1 - rInset) * wRep, 0.8]);
  addTri(fl, rR, rL, [0, 0], [(1 - rInset) * wRep, 0.8], [rInset * wRep, 0.8]);
  // Back slope (-Z)
  addTri(br, bl, rL, [0, 0], [wRep, 0], [(1 - rInset) * wRep, 0.8]);
  addTri(br, rL, rR, [0, 0], [(1 - rInset) * wRep, 0.8], [rInset * wRep, 0.8]);
  // West hip (-X)
  addTri(bl, fl, rL, [0, 0], [0.85, 0], [0.425, 0.72]);
  // East hip (+X)
  addTri(fr, br, rR, [0, 0], [0.85, 0], [0.425, 0.72]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/** Procedural interlock paver tile CanvasTexture for the house yard walkway */
function createWalkwayPaverTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9c9284';
  ctx.fillRect(0, 0, 256, 256);

  const cols = 4;
  const rows = 4;
  const cw = 256 / cols;
  const ch = 256 / rows;
  const palette = ['#b6a591', '#a58c79', '#c1b29f', '#9a8372'];
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      ctx.fillStyle = palette[(r * 3 + col + 4) % palette.length];
      ctx.fillRect(col * cw + off + 3, r * ch + 3, cw - 6, ch - 6);
      ctx.strokeStyle = 'rgba(72,62,54,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(col * cw + off + 3, r * ch + 3, cw - 6, ch - 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

/** Polished Athangudi / Red-Oxide veranda floor texture */
function createRedOxideTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#8b3a2e';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle decorative cream inlay border diamond tiles
  ctx.strokeStyle = 'rgba(242, 224, 192, 0.25)';
  ctx.lineWidth = 3;
  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      ctx.strokeRect(x + 2, y + 2, 60, 60);
      ctx.fillStyle = 'rgba(255, 225, 195, 0.06)';
      ctx.fillRect(x + 12, y + 12, 40, 40);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

/** Subtle carved teak panel door texture */
function createTeakDoorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4e2d1b';
  ctx.fillRect(0, 0, 256, 384);

  // Double door center split
  ctx.fillStyle = '#2d180d';
  ctx.fillRect(126, 0, 4, 384);

  // 4 raised carved panels per leaf
  for (const lx of [16, 144]) {
    for (const [py, ph] of [
      [24, 108],
      [148, 108],
      [272, 86],
    ] as Array<[number, number]>) {
      ctx.fillStyle = '#623a23';
      ctx.fillRect(lx, py, 96, ph);
      ctx.strokeStyle = '#381e10';
      ctx.lineWidth = 4;
      ctx.strokeRect(lx + 4, py + 4, 88, ph - 8);
      ctx.strokeStyle = 'rgba(218, 168, 76, 0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(lx + 10, py + 10, 76, ph - 20);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

export function buildKeralaNeighborhood(
  mats: MaterialLibrary,
  maxAnisotropy: number,
): KeralaNeighborhoodResult {
  const group = new THREE.Group();
  group.name = 'KeralaNeighborhoodPhase1';
  const colliders: NeighborhoodCollider[] = [];
  const dummy = new THREE.Object3D();

  // Shared materials for Phase 1 neighborhood
  const roofMaps = createRoofTileMaps(maxAnisotropy);
  const houseRoofMat = new THREE.MeshStandardMaterial({
    map: roofMaps.map,
    bumpMap: roofMaps.bumpMap,
    bumpScale: 0.055,
    roughnessMap: roofMaps.roughnessMap,
    roughness: 0.88,
    metalness: 0.04,
  });
  const ridgeCapMat = new THREE.MeshStandardMaterial({ color: 0x7b2d1b, roughness: 0.74, metalness: 0.05 });
  const lateriteMat = new THREE.MeshStandardMaterial({
    map: createStoneDadoTexture(maxAnisotropy, 4, 1),
    color: 0xc27b60,
    roughness: 0.9,
    metalness: 0.04,
  });
  const houseWallMat = new THREE.MeshStandardMaterial({ color: 0xf6eedf, roughness: 0.86, metalness: 0.02 });
  const houseTrimMat = new THREE.MeshStandardMaterial({ color: 0x4b3120, roughness: 0.68, metalness: 0.06 });
  const stoneCapMat = new THREE.MeshStandardMaterial({ color: 0x524b43, roughness: 0.82, metalness: 0.06 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x202326, roughness: 0.42, metalness: 0.8 });
  const redOxideMat = new THREE.MeshStandardMaterial({
    map: createRedOxideTexture(maxAnisotropy),
    roughness: 0.34,
    metalness: 0.08,
  });
  const teakDoorMat = new THREE.MeshStandardMaterial({
    map: createTeakDoorTexture(maxAnisotropy),
    roughness: 0.55,
    metalness: 0.08,
  });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe49c });
  const extraConeMat = new THREE.MeshBasicMaterial({
    color: 0xffdd94,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // ── 1. GOOD KERALA ROAD UPGRADE (Edge Lines, Drainage Curbs, Grates & Streetlights) ──
  const roadGroup = new THREE.Group();
  roadGroup.name = 'KeralaRoadUpgrade';

  // Crisp painted solid edge lines along both sides of asphalt road (Z: 12.6..21.6)
  const edgeLineMat = new THREE.MeshBasicMaterial({
    color: 0xf4ecda,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const edgeLineN = new THREE.Mesh(new THREE.PlaneGeometry(180, 0.16), edgeLineMat);
  edgeLineN.rotation.x = -Math.PI / 2;
  edgeLineN.position.set(0, 0.056, 12.98);
  const edgeLineS = edgeLineN.clone();
  edgeLineS.position.z = 21.22;
  // Subtle golden amber center double shoulder lines framing the existing white dashes
  const amberLineMat = new THREE.MeshBasicMaterial({
    color: 0xe6b54c,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const centerN = new THREE.Mesh(new THREE.PlaneGeometry(180, 0.08), amberLineMat);
  centerN.rotation.x = -Math.PI / 2;
  centerN.position.set(0, 0.054, 16.92);
  const centerS = centerN.clone();
  centerS.position.z = 17.28;
  roadGroup.add(edgeLineN, edgeLineS, centerN, centerS);

  // Dark concrete drainage gutter strips tucked tightly against north & south road edges
  const drainMat = new THREE.MeshStandardMaterial({
    color: 0x383c42,
    roughness: 0.94,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const drainN = new THREE.Mesh(new THREE.PlaneGeometry(160, 0.34), drainMat);
  drainN.rotation.x = -Math.PI / 2;
  drainN.position.set(0, 0.032, 12.76);
  const drainS = drainN.clone();
  drainS.position.z = 21.44;
  roadGroup.add(drainN, drainS);

  // Instanced cast-iron stormwater drain grates along both gutters (1 draw call)
  const gratePositions: Array<[number, number]> = [];
  for (let gx = -46; gx <= 46; gx += 12) {
    if (Math.abs(gx - 1.6) < 4.0) continue; // Keep zebra crossing clear
    gratePositions.push([gx, 12.76], [gx, 21.44]);
  }
  const grateGeo = new THREE.BoxGeometry(0.95, 0.015, 0.3);
  const grateMat = new THREE.MeshStandardMaterial({ color: 0x26292d, roughness: 0.52, metalness: 0.65 });
  const grateInst = new THREE.InstancedMesh(grateGeo, grateMat, gratePositions.length);
  gratePositions.forEach(([gx, gz], i) => {
    dummy.position.set(gx, 0.039, gz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    grateInst.setMatrixAt(i, dummy.matrix);
  });
  grateInst.instanceMatrix.needsUpdate = true;
  roadGroup.add(grateInst);

  // Instanced concrete Kerala roadside curbs along the SOUTH road edge (skipping zebra crossing / house apron X: -0.6..3.8)
  // Painted alternating warm-white & charcoal Kerala highway curb rhythm
  const southCurbXs: number[] = [];
  for (let cx = -50; cx <= 50; cx += 1.5) {
    if (cx > -0.7 && cx < 3.9) continue; // Smooth flat crossing apron for house walkway!
    southCurbXs.push(cx);
  }
  const curbGeo = new THREE.BoxGeometry(1.44, 0.16, 0.28);
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 });
  const curbInst = new THREE.InstancedMesh(curbGeo, curbMat, southCurbXs.length);
  const colWhite = new THREE.Color(0xdfd7c8);
  const colDark = new THREE.Color(0x3a3a3d);
  southCurbXs.forEach((cx, i) => {
    dummy.position.set(cx, 0.08, 21.66);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    curbInst.setMatrixAt(i, dummy.matrix);
    curbInst.setColorAt(i, i % 2 === 0 ? colWhite : colDark);
  });
  curbInst.instanceMatrix.needsUpdate = true;
  if (curbInst.instanceColor) curbInst.instanceColor.needsUpdate = true;
  roadGroup.add(curbInst);

  // Additional matching streetlights extending along North outer flanks & further South road edges
  // (Complements existing 4 South lamps at [-24, -8, 8, 24] in models.ts without duplicating them)
  const extraLamps: Array<[number, number, number]> = [
    [-40.0, 22.4, 1],
    [40.0, 22.4, 1],
    [-25.5, 12.15, -1],
    [25.5, 12.15, -1],
    [-9.4, 12.18, -1],
    [12.6, 12.18, -1],
  ];
  const lPostInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.08, 0.11, 5.2, 7),
    mats.darkSteel,
    extraLamps.length,
  );
  const lArmInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.08, 1.1), mats.darkSteel, extraLamps.length);
  const lBulbInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 8, 8), lampGlowMat, extraLamps.length);
  const lConeInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(2.5, 4.9, 12, 1, true),
    extraConeMat,
    extraLamps.length,
  );
  extraLamps.forEach(([lx, lz, faceRoadDir], i) => {
    dummy.position.set(lx, 2.6, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    lPostInst.setMatrixAt(i, dummy.matrix);

    const armZ = lz - faceRoadDir * 0.55;
    dummy.position.set(lx, 5.1, armZ);
    dummy.updateMatrix();
    lArmInst.setMatrixAt(i, dummy.matrix);

    const bulbZ = lz - faceRoadDir * 1.1;
    dummy.position.set(lx, 4.98, bulbZ);
    dummy.updateMatrix();
    lBulbInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lx, 2.52, bulbZ);
    dummy.updateMatrix();
    lConeInst.setMatrixAt(i, dummy.matrix);
  });
  lPostInst.instanceMatrix.needsUpdate = true;
  lArmInst.instanceMatrix.needsUpdate = true;
  lBulbInst.instanceMatrix.needsUpdate = true;
  lConeInst.instanceMatrix.needsUpdate = true;
  roadGroup.add(lPostInst, lArmInst, lBulbInst, lConeInst);

  group.add(roadGroup);

  // ── 2. PLAYER'S COZY KERALA-STYLE HOUSE ACROSS THE ROAD (Centered at X = 1.6) ──
  const houseGroup = new THREE.Group();
  houseGroup.name = 'PlayerKeralaHouse';
  const HX = 1.6; // Directly across zebra crossing from Golden Bakery doorway!
  const houseYardZ0 = 24.95; // Front compound wall line
  const houseYardZ1 = 39.8; // Back compound wall line
  const houseMinX = HX - 10.6; // -9.0
  const houseMaxX = HX + 10.6; // +12.2

  // Cozy manicured grass yard plinth (strictly at y = 0.032 so zero Z-fighting with ground y = 0)
  const yardLawn = new THREE.Mesh(
    new THREE.BoxGeometry(houseMaxX - houseMinX, 0.032, houseYardZ1 - houseYardZ0),
    new THREE.MeshStandardMaterial({ color: 0x5c8945, roughness: 0.94 }),
  );
  yardLawn.position.set(HX, 0.016, (houseYardZ0 + houseYardZ1) / 2);
  yardLawn.receiveShadow = true;
  houseGroup.add(yardLawn);

  // Paved interlock stone walkway leading straight from zebra crossing (24.4) through open gate (25.0) to sit-out steps (29.2)
  const paverTex = createWalkwayPaverTexture(maxAnisotropy);
  const walkway = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 5.2),
    new THREE.MeshStandardMaterial({
      map: paverTex,
      roughness: 0.86,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  walkway.rotation.x = -Math.PI / 2;
  walkway.position.set(HX, 0.044, 26.8);
  walkway.receiveShadow = true;
  houseGroup.add(walkway);

  // House Compound Wall (cream masonry + laterite dado + stone coping) with OPEN front gate (X: -0.2..+3.4)
  const cwH = 1.18;
  const cwT = 0.3;
  const addYardWall = (x: number, z: number, len: number, alongX: boolean) => {
    const w = alongX ? len : cwT;
    const d = alongX ? cwT : len;
    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.44, d + 0.04), lateriteMat);
    base.position.set(x, 0.22, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, cwH - 0.44, d), houseWallMat);
    body.position.set(x, 0.44 + (cwH - 0.44) / 2, z);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.1, d + 0.1), stoneCapMat);
    cap.position.set(x, cwH + 0.05, z);
    houseGroup.add(base, body, cap);
  };
  const addYardPillar = (x: number, z: number, h = 1.95, hasLamp = true) => {
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.56), lateriteMat);
    pBase.position.set(x, 0.21, z);
    const pShaft = new THREE.Mesh(new THREE.BoxGeometry(0.46, h - 0.5, 0.46), houseWallMat);
    pShaft.position.set(x, 0.42 + (h - 0.5) / 2, z);
    const pCap = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.6), stoneCapMat);
    pCap.position.set(x, h - 0.02, z);
    houseGroup.add(pBase, pShaft, pCap);
    if (hasLamp) {
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.12, 8), mats.brass);
      neck.position.set(x, h + 0.09, z);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), lampGlowMat);
      globe.position.set(x, h + 0.25, z);
      houseGroup.add(neck, globe);
    }
  };

  // Front wall segments flanking open gate (X: -0.2..+3.4 -> 3.6m wide clear entrance!)
  addYardWall(-4.6, houseYardZ0, 8.8, true); // -9.0 .. -0.2
  addYardWall(7.8, houseYardZ0, 8.8, true); // +3.4 .. +12.2
  // Side & back compound walls
  addYardWall(houseMinX, (houseYardZ0 + houseYardZ1) / 2, houseYardZ1 - houseYardZ0, false);
  addYardWall(houseMaxX, (houseYardZ0 + houseYardZ1) / 2, houseYardZ1 - houseYardZ0, false);
  addYardWall(HX, houseYardZ1, houseMaxX - houseMinX, true);

  // Front gate pillars + corner pillars
  addYardPillar(-0.2, houseYardZ0, 2.25, true);
  addYardPillar(3.4, houseYardZ0, 2.25, true);
  addYardPillar(houseMinX, houseYardZ0, 1.85, true);
  addYardPillar(houseMaxX, houseYardZ0, 1.85, true);
  addYardPillar(houseMinX, houseYardZ1, 1.75, false);
  addYardPillar(houseMaxX, houseYardZ1, 1.75, false);

  // Two decorative wrought-iron & gold Kerala house gate leaves swung OPEN inward (+Z)
  const makeHouseGateLeaf = (hingeX: number, openAngle: number, dir: 1 | -1) => {
    const pivot = new THREE.Group();
    pivot.position.set(hingeX, 0, houseYardZ0);
    const leafW = 1.62;
    const top = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.06, 0.06), ironMat);
    top.position.set(dir * (leafW / 2), 1.48, 0);
    const bot = top.clone();
    bot.position.y = 0.22;
    const mid = top.clone();
    mid.position.y = 0.85;
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.32, 0.06), ironMat);
    side.position.set(dir * leafW, 0.85, 0);
    const ornament = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.024, 6, 12), mats.brass);
    ornament.position.set(dir * (leafW * 0.52), 1.15, 0);
    pivot.add(top, bot, mid, side, ornament);
    for (let i = 1; i <= 5; i++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.28, 5), ironMat);
      bar.position.set(dir * (i * (leafW / 6)), 0.85, 0);
      const spear = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.1, 5), mats.brass);
      spear.position.set(dir * (i * (leafW / 6)), 1.55, 0);
      pivot.add(bar, spear);
    }
    pivot.rotation.y = openAngle;
    return pivot;
  };
  houseGroup.add(makeHouseGateLeaf(-0.02, -1.32, 1), makeHouseGateLeaf(3.22, 1.32, -1));

  // House compound wall colliders (leaving gate gap X: -0.2..+3.4 completely open)
  colliders.push(
    { minX: houseMinX - 0.2, maxX: -0.2, minZ: houseYardZ0 - 0.22, maxZ: houseYardZ0 + 0.22 },
    { minX: 3.4, maxX: houseMaxX + 0.2, minZ: houseYardZ0 - 0.22, maxZ: houseYardZ0 + 0.22 },
    { minX: houseMinX - 0.22, maxX: houseMinX + 0.22, minZ: houseYardZ0, maxZ: houseYardZ1 },
    { minX: houseMaxX - 0.22, maxX: houseMaxX + 0.22, minZ: houseYardZ0, maxZ: houseYardZ1 },
    { minX: houseMinX, maxX: houseMaxX, minZ: houseYardZ1 - 0.22, maxZ: houseYardZ1 + 0.22 },
  );

  // Small yard features: Tulasi Thara plinth & flowering garden beds flanking walkway
  const tharaBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.26, 1.15), lateriteMat);
  tharaBase.position.set(HX + 4.4, 0.13, 27.6);
  const tharaBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.68, 0.76), houseWallMat);
  tharaBody.position.set(HX + 4.4, 0.6, 27.6);
  const tharaTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.92), houseTrimMat);
  tharaTop.position.set(HX + 4.4, 0.98, 27.6);
  const tulasiPlant = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.32, 0),
    new THREE.MeshStandardMaterial({ color: 0x3f7b3a, roughness: 0.85 }),
  );
  tulasiPlant.position.set(HX + 4.4, 1.28, 27.6);
  houseGroup.add(tharaBase, tharaBody, tharaTop, tulasiPlant);

  const bedBushGeo = new THREE.DodecahedronGeometry(0.38, 0);
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xc94957, roughness: 0.82 });
  const leafBushMat = new THREE.MeshStandardMaterial({ color: 0x3f6e33, roughness: 0.88 });
  for (const bx of [-6.4, -4.6, -2.8, 6.2, 8.0, 9.8]) {
    const shrub = new THREE.Mesh(bedBushGeo, leafBushMat);
    shrub.position.set(bx, 0.34, 26.2);
    shrub.scale.set(1.15, 0.82, 0.95);
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), flowerMat);
    bloom.position.set(bx + 0.12, 0.62, 26.1);
    houseGroup.add(shrub, bloom);
  }

  // Main Kerala House Structure (facing North toward Golden Bakery: front is at -Z = 29.0..31.0!)
  const bodyW = 13.6;
  const bodyD = 7.4;
  const bodyZ = 34.7; // Main wall Z: 31.0 .. 38.4
  const plinthH = 0.5;
  const wallH = 3.55;

  // Raised laterite plinth foundation
  const housePlinth = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.4, plinthH, bodyD + 0.4), lateriteMat);
  housePlinth.position.set(HX, plinthH / 2, bodyZ);
  housePlinth.receiveShadow = true;
  houseGroup.add(housePlinth);

  // Front Sit-Out Veranda (വരാന്ത) extending toward the road (Z: 29.0 .. 31.1)
  const sitW = 11.4;
  const sitD = 2.15;
  const sitZ = 30.05;
  const sitPlinth = new THREE.Mesh(new THREE.BoxGeometry(sitW, plinthH, sitD), lateriteMat);
  sitPlinth.position.set(HX, plinthH / 2, sitZ);
  sitPlinth.receiveShadow = true;
  const sitFloor = new THREE.Mesh(new THREE.PlaneGeometry(sitW - 0.16, sitD - 0.12), redOxideMat);
  sitFloor.rotation.x = -Math.PI / 2;
  sitFloor.position.set(HX, plinthH + 0.015, sitZ);
  sitFloor.receiveShadow = true;
  houseGroup.add(sitPlinth, sitFloor);

  // 3 Wide Front Steps leading from yard walkway (Z = 28.0) up onto sit-out (Z = 29.0)
  for (let s = 0; s < 3; s++) {
    const stepH = (plinthH / 3) * (s + 1);
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.2 - s * 0.1, plinthH / 3, 0.36), stoneCapMat);
    step.position.set(HX, stepH - plinthH / 6, 28.25 + s * 0.32);
    step.receiveShadow = true;
    houseGroup.add(step);
  }

  // Carved wooden veranda pillars + traditional Charupadi slatted sit-out bench railings
  for (const px of [-4.8, -1.6, 1.6, 4.8]) {
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.36), stoneCapMat);
    pBase.position.set(HX + px, plinthH + 0.16, 29.22);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.12, 2.55, 8), houseTrimMat);
    shaft.position.set(HX + px, plinthH + 1.56, 29.22);
    const pCap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.34), houseTrimMat);
    pCap.position.set(HX + px, plinthH + 2.86, 29.22);
    houseGroup.add(pBase, shaft, pCap);
  }
  // Overhead veranda lintel beam
  const vBeam = new THREE.Mesh(new THREE.BoxGeometry(sitW - 0.1, 0.22, 0.28), houseTrimMat);
  vBeam.position.set(HX, plinthH + 2.98, 29.22);
  houseGroup.add(vBeam);

  // Left & Right Charupadi built-in veranda bench rails
  for (const side of [-1, 1]) {
    const bx = HX + side * 3.2;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.1, 0.62), mats.warmWood);
    seat.position.set(bx, plinthH + 0.44, 29.45);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.56, 0.08), houseTrimMat);
    back.position.set(bx, plinthH + 0.74, 29.18);
    back.rotation.x = 0.22;
    houseGroup.add(seat, back);
  }
  // Cozy hanging brass lamp centered under sit-out roof
  const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.55, 6), mats.brass);
  lampCord.position.set(HX, plinthH + 2.66, 29.95);
  const lampBody = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 8), mats.brass);
  lampBody.position.set(HX, plinthH + 2.34, 29.95);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), lampGlowMat);
  lampBulb.position.set(HX, plinthH + 2.24, 29.95);
  houseGroup.add(lampCord, lampBody, lampBulb);

  // Main House Body Walls (opaque ivory plaster + dark teak cornice + stone dado band)
  const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(bodyW, wallH, bodyD), houseWallMat);
  bodyMesh.position.set(HX, plinthH + wallH / 2, bodyZ);
  bodyMesh.receiveShadow = true;
  const dadoBand = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.1, 0.68, bodyD + 0.1), lateriteMat);
  dadoBand.position.set(HX, plinthH + 0.34, bodyZ);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.24, 0.22, bodyD + 0.24), houseTrimMat);
  cornice.position.set(HX, plinthH + wallH - 0.08, bodyZ);
  houseGroup.add(bodyMesh, dadoBand, cornice);

  // House body collider (sit-out stays freely walkable!)
  colliders.push({
    minX: HX - bodyW / 2 - 0.15,
    maxX: HX + bodyW / 2 + 0.15,
    minZ: bodyZ - bodyD / 2 - 0.15,
    maxZ: bodyZ + bodyD / 2 + 0.15,
  });

  // Grand double carved teak front door facing road (-Z side at Z = 31.0)
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.96, 2.36, 0.16), houseTrimMat);
  doorFrame.position.set(HX, plinthH + 1.18, 30.98);
  const doorLeaf = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 2.18), teakDoorMat);
  doorLeaf.rotation.y = Math.PI;
  doorLeaf.position.set(HX, plinthH + 1.1, 30.88);
  const knockerL = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.015, 6, 12), mats.brass);
  knockerL.position.set(HX - 0.18, plinthH + 1.12, 30.85);
  const knockerR = knockerL.clone();
  knockerR.position.x = HX + 0.18;
  houseGroup.add(doorFrame, doorLeaf, knockerL, knockerR);

  // Warm porch brass sconces flanking the front door
  for (const sx of [-1.32, 1.32]) {
    const bp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.08), houseTrimMat);
    bp.position.set(HX + sx, plinthH + 1.72, 30.96);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), lampGlowMat);
    gl.position.set(HX + sx, plinthH + 1.74, 30.84);
    houseGroup.add(bp, gl);
  }

  // Shuttered traditional Kerala windows with terracotta sloped chajja sunshades (front + sides)
  const winGlassMat = new THREE.MeshStandardMaterial({
    color: 0x26323c,
    roughness: 0.25,
    metalness: 0.45,
    emissive: 0xffc66e,
    emissiveIntensity: 0.22,
  });
  const addWindow = (x: number, y: number, z: number, rotY: number) => {
    const wg = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.36, 0.14), houseTrimMat);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.1, 0.16), winGlassMat);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.12, 0.18), houseTrimMat);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.06, 0.18), houseTrimMat);
    const chajja = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.1, 0.56), ridgeCapMat);
    chajja.position.set(0, 0.82, 0.24);
    chajja.rotation.x = 0.3;
    wg.add(frame, pane, mullionV, mullionH, chajja);
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;
    houseGroup.add(wg);
  };
  addWindow(HX - 4.1, plinthH + 1.65, 30.98, Math.PI);
  addWindow(HX + 4.1, plinthH + 1.65, 30.98, Math.PI);
  addWindow(HX - 6.8, plinthH + 1.65, 34.7, -Math.PI / 2);
  addWindow(HX + 6.8, plinthH + 1.65, 34.7, Math.PI / 2);

  // Double-Tiered Authentic Kerala Pitched Terracotta Tiled Roof!
  // Upper main hipped roof
  const mainRoofGeo = createHippedRoofGeo(
    HX - bodyW / 2 - 1.25,
    HX + bodyW / 2 + 1.25,
    bodyZ - bodyD / 2 - 1.25,
    bodyZ + bodyD / 2 + 1.25,
    3.6,
    plinthH + wallH - 0.14,
    plinthH + wallH + 3.05,
    10,
  );
  const mainRoof = new THREE.Mesh(mainRoofGeo, houseRoofMat);
  mainRoof.receiveShadow = true;
  houseGroup.add(mainRoof);

  // Upper terracotta ridge cap + traditional Kerala brass end finials
  const mainRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 7.4, 8), ridgeCapMat);
  mainRidge.rotation.z = Math.PI / 2;
  mainRidge.position.set(HX, plinthH + wallH + 3.1, bodyZ);
  houseGroup.add(mainRidge);
  for (const s of [-1, 1]) {
    const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.24, 8), mats.brass);
    fBase.position.set(HX + s * 3.6, plinthH + wallH + 3.24, bodyZ);
    const fTip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 8), mats.brass);
    fTip.position.set(HX + s * 3.6, plinthH + wallH + 3.52, bodyZ);
    houseGroup.add(fBase, fTip);
  }

  // Lower projecting veranda pitched skirt roof resting cleanly on the lintel beam & meeting main roof eave
  const porchRoofGeo = new THREE.PlaneGeometry(sitW + 1.5, 3.05);
  const porchRoof = new THREE.Mesh(porchRoofGeo, houseRoofMat);
  porchRoof.rotation.x = -Math.PI / 2 - 0.18;
  porchRoof.position.set(HX, plinthH + 3.18, 29.75);
  const porchRoofUnderside = new THREE.Mesh(
    porchRoofGeo,
    new THREE.MeshStandardMaterial({ color: 0x5c3c27, roughness: 0.9 }),
  );
  porchRoofUnderside.rotation.x = Math.PI / 2 - 0.18;
  porchRoofUnderside.position.set(HX, plinthH + 3.15, 29.75);
  houseGroup.add(porchRoof, porchRoofUnderside);

  // Subtle green Kerala hillock slope tucked naturally behind the house yard (Z: 40.5..62)
  const slopeGeo = new THREE.SphereGeometry(22, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.45);
  const slopeMat = new THREE.MeshStandardMaterial({ color: 0x4b7438, roughness: 0.96 });
  const backSlope = new THREE.Mesh(slopeGeo, slopeMat);
  backSlope.position.set(HX + 2.0, -3.1, 56.0);
  backSlope.scale.set(1.55, 0.36, 0.8);
  backSlope.receiveShadow = true;
  houseGroup.add(backSlope);

  group.add(houseGroup);

  // ── 3. ROADSIDE & NEIGHBORHOOD COCONUT PALMS (InstancedMesh, smooth mobile FPS) ──
  const palmSpecs: Array<[number, number, number, number]> = [
    // North roadside flanking Golden Bakery (well outside building & clear of golden sign)
    [-26.5, 11.2, 1.05, 0.8],
    [-33.5, 11.4, 0.95, 1.4],
    [29.5, 11.3, 1.08, -1.1],
    [37.0, 11.1, 0.96, -0.5],
    [45.0, 11.4, 1.1, -1.8],
    // South roadside framing the house gate without blocking crossing or view
    [-11.8, 23.6, 1.06, 0.35],
    [-18.0, 23.8, 0.94, 1.9],
    [-33.0, 24.0, 1.1, 2.4],
    [14.2, 23.6, 1.02, -0.45],
    [29.0, 23.8, 0.98, -2.0],
    [37.5, 24.1, 1.08, -1.2],
    // Framing the cozy Kerala house yard & rear slope
    [-10.8, 30.8, 1.0, 1.1],
    [13.8, 31.2, 1.05, -0.9],
    [-6.2, 41.2, 1.15, 0.4],
    [2.2, 42.4, 1.08, 2.7],
    [10.2, 41.8, 1.12, -1.5],
    [-23.8, -16.5, 1.1, 0.6],
    [24.8, -17.0, 1.04, -2.2],
  ];

  const trunkGeo = createCurvedPalmTrunkGeometry();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7a6550, roughness: 0.94 });
  const palmTrunks = new THREE.InstancedMesh(trunkGeo, trunkMat, palmSpecs.length);

  const frondGeo = createPalmFrondGeometry();
  const frondMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const frondsPerPalm = 8;
  const palmFronds = new THREE.InstancedMesh(frondGeo, frondMat, palmSpecs.length * frondsPerPalm);

  const nutGeo = new THREE.SphereGeometry(0.16, 6, 6);
  const nutMat = new THREE.MeshStandardMaterial({ color: 0x6b8e36, roughness: 0.65 });
  const nutsPerPalm = 3;
  const palmNuts = new THREE.InstancedMesh(nutGeo, nutMat, palmSpecs.length * nutsPerPalm);

  const frondPalette = [0x3c7a2e, 0x4b8a34, 0x5d983a, 0x356e28];
  const crownTopLocal = new THREE.Vector3(0.24, 6.65, 1.02);
  const tmpPos = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpEuler = new THREE.Euler();

  let fi = 0;
  let ni = 0;
  palmSpecs.forEach(([px, pz, scale, yaw], ti) => {
    // Trunk
    dummy.position.set(px, 0, pz);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    palmTrunks.setMatrixAt(ti, dummy.matrix);

    // Crown world position after trunk yaw + scale
    tmpEuler.set(0, yaw, 0);
    tmpQuat.setFromEuler(tmpEuler);
    tmpPos.copy(crownTopLocal).multiplyScalar(scale).applyQuaternion(tmpQuat);
    tmpPos.x += px;
    tmpPos.z += pz;

    for (let k = 0; k < frondsPerPalm; k++) {
      const fYaw = yaw + (k / frondsPerPalm) * Math.PI * 2 + (ti % 3) * 0.14;
      const pitch = -0.18 + (k % 2) * 0.24;
      dummy.position.copy(tmpPos);
      dummy.rotation.set(pitch, fYaw, 0, 'YXZ');
      dummy.scale.set(scale * (0.9 + (k % 2) * 0.15), scale, scale * (0.92 + (k % 3) * 0.08));
      dummy.updateMatrix();
      palmFronds.setMatrixAt(fi, dummy.matrix);
      palmFronds.setColorAt(fi, new THREE.Color(frondPalette[(ti + k) % frondPalette.length]));
      fi++;
    }

    for (let c = 0; c < nutsPerPalm; c++) {
      const ang = yaw + (c / nutsPerPalm) * Math.PI * 2;
      dummy.position.set(
        tmpPos.x + Math.cos(ang) * 0.2 * scale,
        tmpPos.y - 0.24 * scale,
        tmpPos.z + Math.sin(ang) * 0.2 * scale,
      );
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      palmNuts.setMatrixAt(ni++, dummy.matrix);
    }
  });
  palmTrunks.instanceMatrix.needsUpdate = true;
  palmFronds.instanceMatrix.needsUpdate = true;
  if (palmFronds.instanceColor) palmFronds.instanceColor.needsUpdate = true;
  palmNuts.instanceMatrix.needsUpdate = true;
  group.add(palmTrunks, palmFronds, palmNuts);

  // ── 4. NATURAL KERALA ROCKY OUTCROPS (പാറകൾ) ──
  // Placed along outer plot edges, near compound walls & up the green slope behind the house/road.
  // Strictly clear of road (Z: 12.2..22.0), zebra crossing (X: -0.6..3.8), house gate, drive-thru & bakery doors!
  const rockClusters: Array<{ x: number; z: number; y?: number; s: number; solid?: boolean }> = [
    // Near bakery outer East & West compound wall edges
    { x: -24.2, z: 7.4, s: 1.35, solid: true },
    { x: -25.4, z: -2.2, s: 1.65 },
    { x: -24.8, z: -13.5, s: 1.85 },
    { x: 24.4, z: 7.6, s: 1.3, solid: true },
    { x: 25.2, z: -3.5, s: 1.75 },
    { x: 24.8, z: -14.8, s: 1.9 },
    // Along outer bakery North rear compound perimeter
    { x: -13.5, z: -20.2, s: 1.7 },
    { x: 0.8, z: -20.6, s: 1.95 },
    { x: 14.5, z: -20.0, s: 1.6 },
    // Framing house yard compound wall outside edges (never blocking gate X: -0.2..3.4!)
    { x: -10.8, z: 26.2, s: 1.15, solid: true },
    { x: -11.4, z: 36.2, s: 1.45 },
    { x: 14.1, z: 26.4, s: 1.18, solid: true },
    { x: 14.6, z: 35.8, s: 1.55 },
    // Slightly up the gentle green slope behind the house & roadside flanks
    { x: -8.8, z: 43.2, y: 0.25, s: 2.3 },
    { x: -1.4, z: 45.6, y: 0.55, s: 2.8 },
    { x: 8.6, z: 44.2, y: 0.38, s: 2.45 },
    { x: 17.5, z: 46.8, y: 0.72, s: 2.95 },
    { x: -19.5, z: 44.5, y: 0.42, s: 2.5 },
    // Far roadside outer shoulders (well off road & sidewalks)
    { x: -35.5, z: 25.8, s: 1.7 },
    { x: 34.5, z: 26.0, s: 1.85 },
  ];

  const rockGeoA = createKeralaRockGeometry(101);
  const rockGeoB = createKeralaRockGeometry(207);
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.94,
    metalness: 0.04,
    flatShading: true,
  });
  const rockPalette = [0x6e6a64, 0x7c756b, 0x5c5b57, 0x877363, 0x62675a]; // Granite grey, warm laterite & faint moss tint

  const rng = mulberry32(7731);
  // 1 hero rock + 2 smaller companion boulders per cluster
  const totalRocksA = rockClusters.length * 2;
  const totalRocksB = rockClusters.length;
  const instA = new THREE.InstancedMesh(rockGeoA, rockMat, totalRocksA);
  const instB = new THREE.InstancedMesh(rockGeoB, rockMat, totalRocksB);
  let ai = 0;
  let bi = 0;

  rockClusters.forEach((cl, ci) => {
    const baseY = cl.y ?? 0;
    // Hero grounded boulder
    dummy.position.set(cl.x, baseY + cl.s * 0.14, cl.z);
    dummy.rotation.set((rng() - 0.5) * 0.16, rng() * Math.PI * 2, (rng() - 0.5) * 0.14);
    dummy.scale.set(cl.s * (0.95 + rng() * 0.25), cl.s * (0.55 + rng() * 0.18), cl.s * (0.85 + rng() * 0.22));
    dummy.updateMatrix();
    instA.setMatrixAt(ai, dummy.matrix);
    instA.setColorAt(ai, new THREE.Color(rockPalette[ci % rockPalette.length]));
    ai++;

    // Companion low rock A
    const offA = cl.s * 0.85;
    const angA = rng() * Math.PI * 2;
    const scA = cl.s * (0.48 + rng() * 0.22);
    dummy.position.set(cl.x + Math.cos(angA) * offA, baseY + scA * 0.12, cl.z + Math.sin(angA) * offA);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    dummy.scale.set(scA * 1.15, scA * 0.52, scA * 0.95);
    dummy.updateMatrix();
    instA.setMatrixAt(ai, dummy.matrix);
    instA.setColorAt(ai, new THREE.Color(rockPalette[(ci + 2) % rockPalette.length]));
    ai++;

    // Companion angular outcrop B
    const offB = cl.s * 0.72;
    const angB = angA + 2.1 + rng() * 0.9;
    const scB = cl.s * (0.55 + rng() * 0.24);
    dummy.position.set(cl.x + Math.cos(angB) * offB, baseY + scB * 0.12, cl.z + Math.sin(angB) * offB);
    dummy.rotation.set((rng() - 0.5) * 0.14, rng() * Math.PI * 2, 0);
    dummy.scale.set(scB * 1.25, scB * 0.58, scB * 0.88);
    dummy.updateMatrix();
    instB.setMatrixAt(bi, dummy.matrix);
    instB.setColorAt(bi, new THREE.Color(rockPalette[(ci + 1) % rockPalette.length]));
    bi++;

    if (cl.solid) {
      const r = cl.s * 0.95;
      colliders.push({
        minX: cl.x - r,
        maxX: cl.x + r,
        minZ: cl.z - r * 0.85,
        maxZ: cl.z + r * 0.85,
      });
    }
  });
  instA.instanceMatrix.needsUpdate = true;
  if (instA.instanceColor) instA.instanceColor.needsUpdate = true;
  instB.instanceMatrix.needsUpdate = true;
  if (instB.instanceColor) instB.instanceColor.needsUpdate = true;
  group.add(instA, instB);

  return { group, colliders, extraConeMat };
}
