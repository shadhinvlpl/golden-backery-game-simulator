import * as THREE from 'three';
import { MaterialLibrary } from './models';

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
  /** Hanging wooden swing pivot for subtle gentle breeze motion */
  swingPivot?: THREE.Group;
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

/** Procedural warm beige/taupe concrete interlock paver CanvasTexture matching video driveway */
function createInterlockDrivewayTexture(
  maxAnisotropy: number,
  repX = 12,
  repY = 9,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  // Fine sand grout seams
  ctx.fillStyle = '#7e7366';
  ctx.fillRect(0, 0, 256, 256);

  const cols = 4;
  const rows = 8;
  const cw = 256 / cols;
  const ch = 256 / rows;
  const palette = ['#b7a896', '#c5b7a5', '#a99988', '#baa995', '#a29587', '#c1b5a7'];
  const rng = mulberry32(4211);

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const px = col * cw + off;
      const py = r * ch;
      ctx.fillStyle = palette[(r * 3 + col + 8) % palette.length];
      ctx.fillRect(px + 2, py + 2, cw - 4, ch - 4);
      // Slight stone grain mottling
      for (let g = 0; g < 6; g++) {
        ctx.fillStyle = rng() > 0.5 ? 'rgba(255,248,236,0.08)' : 'rgba(62,54,46,0.09)';
        ctx.fillRect(px + 3 + rng() * (cw - 12), py + 3 + rng() * (ch - 8), 6, 4);
      }
      ctx.strokeStyle = 'rgba(255,250,242,0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 2.5, py + 2.5, cw - 5, ch - 5);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, repY);
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

/** Cool beige/grey slate rectangular patio paver texture under the wooden swing */
function createSlatePatioTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#6c665f';
  ctx.fillRect(0, 0, 256, 256);
  const colors = ['#9b9389', '#8f877d', '#a59e95', '#877f76'];
  for (let r = 0; r < 4; r++) {
    const off = (r % 2) * 32;
    for (let col = -1; col <= 4; col++) {
      ctx.fillStyle = colors[(r * 2 + col + 4) % colors.length];
      ctx.fillRect(col * 64 + off + 2, r * 64 + 2, 60, 60);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.5);
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

/** Soft baked dappled tree-leaf shadow overlay for the interlock driveway (zero GPU shadow cost!) */
function createDappledShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);
  const rng = mulberry32(9903);
  for (let i = 0; i < 65; i++) {
    const x = 28 + rng() * 200;
    const y = 28 + rng() * 200;
    const distEdge = Math.hypot(x - 128, y - 128) / 128;
    if (distEdge > 0.92) continue;
    const rx = 12 + rng() * 26;
    const ry = 7 + rng() * 14;
    const alpha = (1 - distEdge * 0.65) * (0.08 + rng() * 0.14);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rng() * Math.PI);
    ctx.fillStyle = `rgba(22, 24, 30, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Dark charcoal granite tile texture for sit-out veranda floor */
function createGraniteFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#25272b';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      ctx.fillStyle = (x + y) % 128 === 0 ? '#31343a' : '#2a2d32';
      ctx.fillRect(x + 2, y + 2, 60, 60);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1.5);
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

/** Warm honey-teak carved double front door with slatted glass panes matching video */
function createHoneyTeakDoorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9b6434';
  ctx.fillRect(0, 0, 256, 384);
  // Subtle wood grain streaks
  ctx.fillStyle = 'rgba(74, 42, 18, 0.16)';
  for (let gx = 0; gx < 256; gx += 11) {
    ctx.fillRect(gx, 0, 3, 384);
  }
  // Double leaf center seam
  ctx.fillStyle = '#4e2e15';
  ctx.fillRect(126, 0, 4, 384);
  // Upper dark-tinted louvered panes + lower carved teak panels
  for (const lx of [18, 144]) {
    ctx.fillStyle = '#2d373d';
    ctx.fillRect(lx + 10, 26, 74, 154);
    ctx.strokeStyle = '#6f431f';
    ctx.lineWidth = 6;
    ctx.strokeRect(lx + 10, 26, 74, 154);
    ctx.fillStyle = '#b47b47';
    for (let gy = 56; gy < 176; gy += 32) {
      ctx.fillRect(lx + 10, gy, 74, 6);
    }
    ctx.fillStyle = '#b07842';
    ctx.fillRect(lx + 10, 204, 74, 148);
    ctx.strokeStyle = '#613818';
    ctx.lineWidth = 4;
    ctx.strokeRect(lx + 10, 204, 74, 148);
    ctx.strokeRect(lx + 22, 218, 50, 120);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

/** Crisp white horizontal ribbed/grooved accent wall cladding inside sit-out */
function createWhiteGroovedWallTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f3f1ec';
  ctx.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 16) {
    ctx.fillStyle = 'rgba(130, 124, 116, 0.22)';
    ctx.fillRect(0, y, 128, 3);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fillRect(0, y + 3, 128, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

/** Dark maroon-brown or charcoal pillar stripe texture with crisp white recessed bands */
function createStripedPillarTexture(
  baseHex: string,
  stripeHex: string,
  bands: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 256);
  ctx.fillStyle = stripeHex;
  const step = 256 / bands;
  for (let i = 1; i < bands; i++) {
    ctx.fillRect(0, Math.round(i * step - 3), 128, 6);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

/** Authentic Kerala white registration plate texture */
function createKeralaPlateTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f2f3f5';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#1f2328';
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, 250, 58);
  ctx.fillStyle = '#193b88';
  ctx.fillRect(6, 6, 22, 52);
  ctx.fillStyle = '#14171a';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 140, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Stacked multi-tone natural ledger stone cladding albedo + linear bumpMap matching photo gate pillars */
function createLedgerStoneMaps(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const b = document.createElement('canvas');
  b.width = 256;
  b.height = 256;
  const bctx = b.getContext('2d')!;

  ctx.fillStyle = '#2d2b28';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#1f1f1f';
  bctx.fillRect(0, 0, 256, 256);

  const palette = ['#7b766d', '#988875', '#585c60', '#a99a86', '#4a4743', '#847463', '#6b6f6c'];
  const rng = mulberry32(5521);
  let y = 0;
  let row = 0;
  while (y < 256) {
    const h = 11 + Math.floor(rng() * 12);
    let x = row % 2 === 0 ? 0 : -18;
    while (x < 256) {
      const w = 32 + Math.floor(rng() * 44);
      const col = palette[Math.floor(rng() * palette.length)];
      ctx.fillStyle = col;
      ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
      // Natural mineral grain highlight
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255,248,236,0.12)' : 'rgba(22,20,18,0.16)';
      ctx.fillRect(x + 2, y + 2, w - 4, Math.max(2, h * 0.35));
      const bumpTone = 140 + Math.floor(rng() * 105);
      bctx.fillStyle = `rgb(${bumpTone},${bumpTone},${bumpTone})`;
      bctx.fillRect(x + 1, y + 1, w - 2, h - 2);
      x += w;
    }
    y += h;
    row++;
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return { map, bumpMap };
}

/** Textured warm sand/cream pebble stucco for upper gate pillar shafts matching photo */
function createPebbleStuccoMaps(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const b = document.createElement('canvas');
  b.width = 256;
  b.height = 256;
  const bctx = b.getContext('2d')!;

  ctx.fillStyle = '#d8d0be';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);

  const rng = mulberry32(8123);
  for (let i = 0; i < 3600; i++) {
    const px = rng() * 256;
    const py = rng() * 256;
    const sz = 1.2 + rng() * 2.1;
    const shade = rng();
    ctx.fillStyle = shade > 0.6 ? '#ebe5d5' : shade > 0.25 ? '#c4baa6' : '#9f9684';
    ctx.fillRect(px, py, sz, sz);
    const bv = Math.floor(85 + shade * 155);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(px, py, sz, sz);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/** Glossy black granite name board plaque with gold double border & serif lettering ("Shafeeq's House") */
function createHouseNameBoardTexture(line1: string, line2: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  // Rich glossy black granite base with subtle micro-flecks
  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, '#1e2022');
  grad.addColorStop(0.5, '#121315');
  grad.addColorStop(1, '#1a1b1d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  // Subtle gold double inset border + corner screw studs
  ctx.strokeStyle = '#d4b35f';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 280);
  ctx.strokeStyle = '#9c7e38';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, 452, 260);
  for (const [sx, sy] of [
    [38, 38],
    [474, 38],
    [38, 282],
    [474, 282],
  ] as Array<[number, number]>) {
    ctx.fillStyle = '#e2c574';
    ctx.beginPath();
    ctx.arc(sx, sy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle diagonal glass highlight sheen
  ctx.fillStyle = 'rgba(255, 250, 235, 0.05)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(290, 0);
  ctx.lineTo(120, 320);
  ctx.lineTo(0, 320);
  ctx.closePath();
  ctx.fill();

  // Elegant italic serif gold lettering matching photo
  ctx.fillStyle = '#e5c670';
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 6;
  ctx.font = 'italic bold 72px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(line1, 256, 128);
  ctx.fillText(line2, 256, 212);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Rich horizontal honey/reddish-brown teak wood slat grain texture for gate & balcony railing */
function createTeakSlatTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9a5428';
  ctx.fillRect(0, 0, 256, 128);
  const rng = mulberry32(3149);
  for (let y = 0; y < 128; y += 3) {
    ctx.fillStyle =
      rng() > 0.5 ? `rgba(62, 28, 10, ${(0.08 + rng() * 0.16).toFixed(2)})` : 'rgba(220, 148, 88, 0.1)';
    ctx.fillRect(0, y, 256, 2 + rng() * 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

/** Cream/beige compound wall panel with 3 crisp horizontal recessed groove lines matching photo */
function createGroovedCompoundWallTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#dfd8c8';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle stucco grain
  const rng = mulberry32(607);
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,252,244,0.12)' : 'rgba(110,102,88,0.08)';
    ctx.fillRect(rng() * 256, rng() * 256, 4, 4);
  }
  // 3 recessed horizontal architectural grooves
  for (const gy of [64, 128, 192]) {
    ctx.fillStyle = 'rgba(72, 65, 56, 0.42)';
    ctx.fillRect(0, gy, 256, 5);
    ctx.fillStyle = 'rgba(255, 252, 246, 0.55)';
    ctx.fillRect(0, gy + 5, 256, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

/** Honey-teak multi-pane wooden double window with arched top muntins & reflective dark glass */
function createCarvedTeakWindowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  // Rich teak outer frame
  ctx.fillStyle = '#9c6230';
  ctx.fillRect(0, 0, 256, 320);

  // 3 vertical casement bays matching photo!
  const panes = [18, 94, 170];
  for (const px of panes) {
    // Dark recessed interior glass pane
    ctx.fillStyle = '#252f35';
    ctx.fillRect(px, 24, 66, 268);
    // Subtle sky/foliage glass reflection sheen
    const rGrad = ctx.createLinearGradient(px, 24, px + 66, 292);
    rGrad.addColorStop(0, 'rgba(180,200,210,0.16)');
    rGrad.addColorStop(0.5, 'rgba(40,48,54,0.05)');
    rGrad.addColorStop(1, 'rgba(220,190,140,0.1)');
    ctx.fillStyle = rGrad;
    ctx.fillRect(px, 24, 66, 268);

    // Inner teak wooden mullions & delicate grid bars
    ctx.strokeStyle = '#aa6e38';
    ctx.lineWidth = 7;
    ctx.strokeRect(px + 2, 26, 62, 264);
    ctx.fillStyle = '#aa6e38';
    for (const gy of [90, 156, 222]) {
      ctx.fillRect(px, gy, 66, 6);
    }
    ctx.fillRect(px + 30, 24, 6, 268);
  }
  // Subtle wood top cornice arch highlight
  ctx.strokeStyle = '#6f421c';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 14, 236, 292);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

/** Realistic weathered cream concrete fascia texture for the carport cutout pergola */
function createWeatheredConcreteTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ece9e1';
  ctx.fillRect(0, 0, 256, 128);
  const rng = mulberry32(991);
  // Natural Kerala monsoon rain streaking along top/bottom parapet edges
  for (let i = 0; i < 60; i++) {
    const x = rng() * 256;
    const h = 18 + rng() * 68;
    ctx.fillStyle = `rgba(68, 66, 60, ${(0.08 + rng() * 0.16).toFixed(2)})`;
    ctx.fillRect(x, 0, 2 + rng() * 7, h);
    ctx.fillRect(x + 3, 128 - h * 0.5, 3 + rng() * 6, h * 0.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  return tex;
}

/** Authentic Kerala PWD green roadside place signboard CanvasTexture with white rounded border & Malayalam text */
function createKeralaPlaceBoardTexture(placeName: string, maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  const draw = () => {
    // Classic Kerala PWD emerald reflective highway green
    const grad = ctx.createLinearGradient(0, 0, 0, c.height);
    grad.addColorStop(0, '#0f7a44');
    grad.addColorStop(1, '#095a31');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);

    // Subtle reflective micro-grain sheen
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    ctx.fillRect(0, 0, c.width, c.height * 0.44);

    // Crisp rounded white PWD border inset
    const pad = 18;
    const r = 24;
    const w = c.width - pad * 2;
    const h = c.height - pad * 2;
    ctx.strokeStyle = '#f5f7f5';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(pad + r, pad);
    ctx.lineTo(pad + w - r, pad);
    ctx.quadraticCurveTo(pad + w, pad, pad + w, pad + r);
    ctx.lineTo(pad + w, pad + h - r);
    ctx.quadraticCurveTo(pad + w, pad + h, pad + w - r, pad + h);
    ctx.lineTo(pad + r, pad + h);
    ctx.quadraticCurveTo(pad, pad + h, pad, pad + h - r);
    ctx.lineTo(pad, pad + r);
    ctx.quadraticCurveTo(pad, pad, pad + r, pad);
    ctx.closePath();
    ctx.stroke();

    // Crisp Malayalam locality name centered inside border
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 4;
    ctx.font = '700 92px "Noto Sans Malayalam", "Nirmala UI", "Manjari", "Rachana", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(placeName, c.width / 2, c.height / 2 + 6);
    ctx.shadowBlur = 0;
  };

  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));

  // Re-draw cleanly once Noto Sans Malayalam finishes loading on first visit
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

/** Lightweight 3D Kerala PWD green roadside place signboard on two galvanized support posts */
function buildKeralaPlaceSignboard(placeName: string, maxAnisotropy: number): THREE.Group {
  const sg = new THREE.Group();
  sg.name = 'KeralaPlaceSignboard';

  const postMat = new THREE.MeshStandardMaterial({ color: 0xb4bac0, roughness: 0.42, metalness: 0.72 });
  const bandWhiteMat = new THREE.MeshStandardMaterial({ color: 0xedeff0, roughness: 0.5 });
  const bandBlackMat = new THREE.MeshStandardMaterial({ color: 0x202326, roughness: 0.6 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x767a7d, roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x0b522e, roughness: 0.55, metalness: 0.25 });
  const boardTex = createKeralaPlaceBoardTexture(placeName, maxAnisotropy);
  const faceMat = new THREE.MeshStandardMaterial({
    map: boardTex,
    roughness: 0.34,
    metalness: 0.14,
    emissive: 0x07341b,
    emissiveIntensity: 0.18,
  });

  // Two galvanized metal support posts grounded on small concrete footings
  for (const px of [-0.74, 0.74]) {
    const footing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.24), plinthMat);
    footing.position.set(px, 0.08, 0);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 2.55, 8), postMat);
    post.position.set(px, 1.32, 0);
    // Subtle Kerala PWD black/white reflective warning bands near road level
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.16, 8), bandWhiteMat);
    b1.position.set(px, 0.42, 0);
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.16, 8), bandBlackMat);
    b2.position.set(px, 0.58, 0);
    const b3 = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.16, 8), bandWhiteMat);
    b3.position.set(px, 0.74, 0);
    sg.add(footing, post, b1, b2, b3);
  }

  // Painted metal signboard plate (double-sided so ചെറുമുക്ക് reads cleanly from both road directions!)
  const plate = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.12, 0.06), rimMat);
  plate.position.set(0, 2.18, 0.03);
  const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 1.08), faceMat);
  frontFace.position.set(0, 2.18, 0.063);
  const backFace = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 1.08), faceMat);
  backFace.rotation.y = Math.PI;
  backFace.position.set(0, 2.18, -0.003);

  sg.add(plate, frontFace, backFace);
  return sg;
}

/** Soft radial ground contact shadow ellipse texture for car, bicycle & swing */
function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(14, 16, 20, 0.56)');
  grad.addColorStop(0.55, 'rgba(14, 16, 20, 0.28)');
  grad.addColorStop(1, 'rgba(14, 16, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Composite dark metallic hatchback car inspired by the video carport */
function buildParkedHatchback(shadowTex: THREE.CanvasTexture): THREE.Group {
  const car = new THREE.Group();
  car.name = 'ParkedHatchback';

  // Extruded hatchback side silhouette along X (length 3.82m), height along Y, extruded across Z (width 1.64m)
  const shape = new THREE.Shape();
  shape.moveTo(-1.88, 0.34); // front bumper bottom
  shape.lineTo(-1.92, 0.68); // front grille nose
  shape.lineTo(-1.58, 0.88); // hood front
  shape.lineTo(-0.88, 0.96); // base of windshield
  shape.lineTo(-0.12, 1.46); // roof front
  shape.lineTo(1.22, 1.46); // roof rear spoiler line
  shape.lineTo(1.76, 0.98); // rear hatch slope
  shape.lineTo(1.86, 0.72); // rear bumper lip
  shape.lineTo(1.82, 0.34); // rear bumper bottom
  shape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.56,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  bodyGeo.translate(0, 0, -0.78);
  bodyGeo.rotateY(-Math.PI / 2); // +X rear -> +Z? Wait: rotateY(-PI/2) maps +X to +Z, -X to -Z!

  const bodyPaint = new THREE.MeshPhysicalMaterial({
    color: 0x1e2830,
    metalness: 0.68,
    roughness: 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.09,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x14171a, roughness: 0.68, metalness: 0.2 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x151e26,
    roughness: 0.12,
    metalness: 0.85,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd2d8, roughness: 0.22, metalness: 0.92 });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xc8282d,
    emissive: 0x551010,
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: 0.3,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xe6edf4,
    emissive: 0xfff0c8,
    emissiveIntensity: 0.2,
    roughness: 0.18,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x181a1c, roughness: 0.92 });

  const bodyMesh = new THREE.Mesh(bodyGeo, bodyPaint);
  // Orient so REAR hatch faces -Z (toward gate & road, matching video 00:00!)
  // After rotateY(-PI/2), +X (rear hatch) -> +Z. Rotate by PI around Y so rear hatch faces -Z!
  const carPivot = new THREE.Group();
  carPivot.rotation.y = Math.PI;
  carPivot.add(bodyMesh);

  // Dark tinted front & rear windshields + side window greenhouse
  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.42, 0.06), glassMat);
  rearGlass.position.set(0, 1.24, 1.54);
  rearGlass.rotation.x = -0.78;
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.56, 0.06), glassMat);
  frontGlass.position.set(0, 1.2, -0.52);
  frontGlass.rotation.x = 0.98;
  const sideWinL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 1.62), glassMat);
  sideWinL.position.set(-0.82, 1.2, 0.5);
  const sideWinR = sideWinL.clone();
  sideWinR.position.x = 0.82;
  carPivot.add(rearGlass, frontGlass, sideWinL, sideWinR);

  // Rear hatch chrome badge bar, wiper, Kerala number plate, red tail lights & headlights
  const rearBar = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.045, 0.04), chromeMat);
  rearBar.position.set(0, 0.94, 1.88);
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 12), chromeMat);
  badge.rotation.x = Math.PI / 2;
  badge.position.set(0, 0.94, 1.89);
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.13),
    new THREE.MeshBasicMaterial({ map: createKeralaPlateTexture('KL 07 CJ 4092') }),
  );
  plate.position.set(0, 0.72, 1.93);
  const rearWiper = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.03), trimMat);
  rearWiper.position.set(-0.14, 1.12, 1.72);
  rearWiper.rotation.z = 0.12;
  const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.12), tailMat);
  tailL.position.set(-0.62, 0.92, 1.83);
  const tailR = tailL.clone();
  tailR.position.x = 0.62;
  const headL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.15, 0.1), headMat);
  headL.position.set(-0.58, 0.78, -1.88);
  const headR = headL.clone();
  headR.position.x = 0.58;
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 0.08), trimMat);
  grille.position.set(0, 0.62, -1.91);
  // Roof shark-fin antenna + wing mirrors
  const antenna = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 4), bodyPaint);
  antenna.position.set(0, 1.56, 0.95);
  const mirrorL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.14), bodyPaint);
  mirrorL.position.set(-0.92, 0.98, -0.58);
  const mirrorR = mirrorL.clone();
  mirrorR.position.x = 0.92;
  carPivot.add(rearBar, badge, plate, rearWiper, tailL, tailR, headL, headR, grille, antenna, mirrorL, mirrorR);

  // 4 grounded wheels with alloy rims
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.24, 10);
  rimGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [
    [-0.82, -1.22],
    [0.82, -1.22],
    [-0.82, 1.2],
    [0.82, 1.2],
  ] as Array<[number, number]>) {
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.position.set(wx, 0.32, wz);
    const rim = new THREE.Mesh(rimGeo, chromeMat);
    rim.position.set(wx, 0.32, wz);
    carPivot.add(tire, rim);
  }

  // Soft baked contact shadow plane
  const sh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.55, 4.45),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.72 }),
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.012;
  car.add(sh, carPivot);
  return car;
}

/** Composite parked blue & black bicycle leaning beside the carport pillar */
function buildParkedBicycle(shadowTex: THREE.CanvasTexture): THREE.Group {
  const bike = new THREE.Group();
  bike.name = 'ParkedBicycle';

  const frameBlue = new THREE.MeshStandardMaterial({ color: 0x2674a8, roughness: 0.35, metalness: 0.55 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1d2024, roughness: 0.45, metalness: 0.72 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x181a1c, roughness: 0.92 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xc2c7cc, roughness: 0.25, metalness: 0.9 });

  const makeWheel = (wx: number) => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 7, 18), rubber);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.014, 6, 16), frameBlue);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.06, 8), chrome);
    hub.rotation.x = Math.PI / 2;
    wg.add(tire, rim, hub);
    for (let s = 0; s < 4; s++) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.58, 4), chrome);
      sp.rotation.z = (s * Math.PI) / 4;
      wg.add(sp);
    }
    wg.position.set(wx, 0.34, 0);
    return wg;
  };

  const addTube = (a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) => {
    const d = new THREE.Vector3().subVectors(b, a);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), mat);
    tube.position.copy(a).addScaledVector(d, 0.5);
    tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return tube;
  };

  const rearAxle = new THREE.Vector3(-0.52, 0.34, 0);
  const frontAxle = new THREE.Vector3(0.52, 0.34, 0);
  const bb = new THREE.Vector3(-0.1, 0.34, 0);
  const seatTop = new THREE.Vector3(-0.24, 0.82, 0);
  const headBot = new THREE.Vector3(0.36, 0.68, 0);
  const headTop = new THREE.Vector3(0.3, 0.88, 0);

  const frameGroup = new THREE.Group();
  frameGroup.rotation.x = 0.14; // natural lean on kickstand
  frameGroup.add(
    makeWheel(-0.52),
    makeWheel(0.52),
    addTube(rearAxle, bb, 0.015, frameBlue),
    addTube(rearAxle, seatTop, 0.014, frameBlue),
    addTube(bb, seatTop, 0.018, frameBlue),
    addTube(bb, headBot, 0.02, frameBlue),
    addTube(seatTop, headTop, 0.018, frameBlue),
    addTube(headBot, frontAxle, 0.016, frameBlue),
    addTube(headBot, headTop, 0.022, darkMetal),
  );
  // Saddle + handlebar + grips + kickstand
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.12), rubber);
  saddle.position.set(-0.27, 0.89, 0);
  const post = addTube(seatTop, new THREE.Vector3(-0.26, 0.88, 0), 0.012, darkMetal);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.56, 6), darkMetal);
  bar.rotation.x = Math.PI / 2;
  bar.position.set(0.3, 0.94, 0);
  const stem = addTube(headTop, new THREE.Vector3(0.3, 0.94, 0), 0.014, darkMetal);
  const stand = addTube(new THREE.Vector3(-0.1, 0.34, -0.02), new THREE.Vector3(-0.18, 0.02, -0.22), 0.01, darkMetal);
  frameGroup.add(saddle, post, bar, stem, stand);

  const sh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.65),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.55 }),
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.012;
  bike.add(sh, frameGroup);
  return bike;
}

/** Composite modern steel & walnut wooden porch swing (jhoola) with bright green cushion matching video 00:02 */
function buildWoodenSwing(shadowTex: THREE.CanvasTexture): {
  group: THREE.Group;
  pivot: THREE.Group;
} {
  const g = new THREE.Group();
  g.name = 'WoodenYardSwing';

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x202226, roughness: 0.44, metalness: 0.78 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x4b3526, roughness: 0.6, metalness: 0.06 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0x2c8a47, roughness: 0.88, metalness: 0.02 });
  const pipingMat = new THREE.MeshStandardMaterial({ color: 0x206834, roughness: 0.92 });

  // Rectangular steel frame legs (2.15m wide x 1.25m deep x 2.08m tall)
  const w = 2.12;
  const d = 1.22;
  const h = 2.05;
  for (const sx of [-w / 2, w / 2]) {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.065, h, 0.065), steelMat);
    legF.position.set(sx, h / 2, -d / 2 + 0.14);
    legF.rotation.x = 0.1;
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.065, h, 0.065), steelMat);
    legB.position.set(sx, h / 2, d / 2 - 0.14);
    legB.rotation.x = -0.1;
    const footRail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.065, d), steelMat);
    footRail.position.set(sx, 0.032, 0);
    // Decorative side wooden slatted trellis panel matching video
    for (let s = 0; s < 3; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.55, 0.05), walnutMat);
      slat.position.set(sx, 1.56, -0.26 + s * 0.26);
      g.add(slat);
    }
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, d * 0.82), steelMat);
    sideBeam.position.set(sx, h - 0.02, 0);
    g.add(legF, legB, footRail, sideBeam);
  }
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 0.08, 0.08), steelMat);
  topBar.position.set(0, h, 0);
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.26, 0.06, 1.05), walnutMat);
  topTrim.position.set(0, h + 0.06, 0);
  // Small wooden top side rails visible on frame edges
  g.add(topBar, topTrim);

  // Pivoting hanging wooden bench + emerald green cushion
  const pivot = new THREE.Group();
  pivot.position.set(0, h - 0.02, 0);

  const drop = 1.46;
  const benchW = 1.66;
  for (const cx of [-benchW / 2 + 0.05, benchW / 2 - 0.05]) {
    for (const cz of [-0.26, 0.26]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, drop, 6), steelMat);
      rod.position.set(cx, -drop / 2, cz);
      pivot.add(rod);
    }
  }
  const seatDeck = new THREE.Mesh(new THREE.BoxGeometry(benchW, 0.09, 0.66), walnutMat);
  seatDeck.position.set(0, -drop, 0);
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(benchW, 0.56, 0.06), walnutMat);
  backrest.position.set(0, -drop + 0.3, 0.31);
  backrest.rotation.x = 0.14;
  // Wooden armrests
  for (const ax of [-benchW / 2 + 0.04, benchW / 2 - 0.04]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.64), walnutMat);
    arm.position.set(ax, -drop + 0.28, 0.01);
    const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.055), walnutMat);
    armPost.position.set(ax, -drop + 0.14, -0.26);
    pivot.add(arm, armPost);
  }
  // Plush bright green quilted mattress cushion
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(benchW - 0.12, 0.1, 0.58), cushionMat);
  cushion.position.set(0, -drop + 0.09, -0.02);
  const seam = new THREE.Mesh(new THREE.BoxGeometry(benchW - 0.1, 0.02, 0.6), pipingMat);
  seam.position.set(0, -drop + 0.09, -0.02);
  pivot.add(seatDeck, backrest, cushion, seam);

  const sh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 1.85),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.58 }),
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.012;

  g.add(sh, pivot);
  return { group: g, pivot };
}

export function buildKeralaNeighborhood(
  mats: MaterialLibrary,
  maxAnisotropy: number,
): KeralaNeighborhoodResult {
  const group = new THREE.Group();
  group.name = 'KeralaNeighborhoodPhase1';
  const colliders: NeighborhoodCollider[] = [];
  const dummy = new THREE.Object3D();

  // Shared realistic PBR materials matching the uploaded house photo
  const creamWallMat = new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.88, metalness: 0.02 });
  const mauveWallMat = new THREE.MeshStandardMaterial({ color: 0x8d7273, roughness: 0.84, metalness: 0.02 });
  const whiteTrimMat = new THREE.MeshStandardMaterial({ color: 0xf7f6f2, roughness: 0.78, metalness: 0.03 });
  const maroonTrimMat = new THREE.MeshStandardMaterial({ color: 0x4b3134, roughness: 0.64, metalness: 0.06 });
  const taupePilasterMat = new THREE.MeshStandardMaterial({ color: 0x9b867d, roughness: 0.84, metalness: 0.02 });
  const maroonPillarMat = new THREE.MeshStandardMaterial({
    map: createStripedPillarTexture('#4a2f32', '#f1efe9', 6, maxAnisotropy),
    roughness: 0.62,
    metalness: 0.06,
  });
  const charcoalPillarBaseMat = new THREE.MeshStandardMaterial({
    map: createStripedPillarTexture('#222428', '#e6e4df', 7, maxAnisotropy),
    roughness: 0.42,
    metalness: 0.16,
  });
  const ledgerMaps = createLedgerStoneMaps(maxAnisotropy);
  const ledgerStoneMat = new THREE.MeshStandardMaterial({
    map: ledgerMaps.map,
    bumpMap: ledgerMaps.bumpMap,
    bumpScale: 0.08,
    roughness: 0.86,
    metalness: 0.05,
  });
  const stuccoMaps = createPebbleStuccoMaps(maxAnisotropy);
  const pebbleStuccoMat = new THREE.MeshStandardMaterial({
    map: stuccoMaps.map,
    bumpMap: stuccoMaps.bumpMap,
    bumpScale: 0.04,
    roughness: 0.92,
    metalness: 0.02,
  });
  const groovedWallPanelMat = new THREE.MeshStandardMaterial({
    map: createGroovedCompoundWallTexture(maxAnisotropy),
    roughness: 0.86,
    metalness: 0.02,
  });
  const weatheredConcreteMat = new THREE.MeshStandardMaterial({
    map: createWeatheredConcreteTexture(maxAnisotropy),
    roughness: 0.88,
    metalness: 0.02,
  });
  const stoneCapMat = new THREE.MeshStandardMaterial({ color: 0x3b3d40, roughness: 0.78, metalness: 0.08 });
  const steelGateMat = new THREE.MeshStandardMaterial({ color: 0x3b4147, roughness: 0.44, metalness: 0.68 });
  const darkFrameMat = new THREE.MeshStandardMaterial({ color: 0x25282c, roughness: 0.46, metalness: 0.48 });
  const teakSlatMat = new THREE.MeshStandardMaterial({
    map: createTeakSlatTexture(maxAnisotropy),
    roughness: 0.56,
    metalness: 0.06,
  });
  const carvedWinMat = new THREE.MeshStandardMaterial({
    map: createCarvedTeakWindowTexture(maxAnisotropy),
    roughness: 0.44,
    metalness: 0.14,
  });
  const graniteFloorMat = new THREE.MeshStandardMaterial({
    map: createGraniteFloorTexture(maxAnisotropy),
    roughness: 0.28,
    metalness: 0.12,
  });
  const darkGraniteWallMat = new THREE.MeshStandardMaterial({
    color: 0x352c26,
    roughness: 0.34,
    metalness: 0.16,
  });
  const teakDoorMat = new THREE.MeshStandardMaterial({
    map: createHoneyTeakDoorTexture(maxAnisotropy),
    roughness: 0.52,
    metalness: 0.06,
  });
  const teakWoodMat = new THREE.MeshStandardMaterial({ color: 0x9b6232, roughness: 0.58, metalness: 0.05 });
  const groovedWhiteMat = new THREE.MeshStandardMaterial({
    map: createWhiteGroovedWallTexture(maxAnisotropy),
    roughness: 0.8,
  });
  const nameBoardMat = new THREE.MeshStandardMaterial({
    map: createHouseNameBoardTexture("Shafeeq's", 'House'),
    roughness: 0.22,
    metalness: 0.28,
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

  // Classic Kerala PWD green roadside place signboard ("ചെറുമുക്ക്") set further down the road
  // clear of both Golden Bakery & Shafeeq's House, angled toward incoming traffic & players
  const placeSign = buildKeralaPlaceSignboard('ചെറുമുക്ക്', maxAnisotropy);
  placeSign.position.set(32.0, 0, 22.9);
  placeSign.rotation.y = Math.PI + 0.45;
  roadGroup.add(placeSign);
  colliders.push({ minX: 30.8, maxX: 33.2, minZ: 22.5, maxZ: 23.3 });

  group.add(roadGroup);

  // ── 2. PLAYER'S REALISTIC MODERN KERALA HOME ("SHAFEEQ'S HOUSE") ──
  // Matches reference photo: stacked-stone gate pillars with black & gold "Shafeeq's House" plaque,
  // two-tone steel + teak sliding gates, grooved compound wall with top steel railings,
  // left two-story mauve-framed bay with ribbed white panels & honey-teak windows,
  // right covered carport with weathered pergola parapet, parked hatchback & bicycle, upper balcony & wooden swing.
  const houseGroup = new THREE.Group();
  houseGroup.name = 'PlayerKeralaHouse';
  const HX = 1.6; // Aligned across the road zebra crossing from Golden Bakery doorway
  const yardZ0 = 26.2; // Front compound wall line
  const yardZ1 = 50.8; // Back compound wall line
  const yardMinX = -9.6;
  const yardMaxX = 12.8;
  const yardW = yardMaxX - yardMinX; // 22.4m wide
  const yardD = yardZ1 - yardZ0; // 24.6m deep

  const shadowTex = createContactShadowTexture();
  const dappledTex = createDappledShadowTexture();

  // Spacious warm beige/taupe interlock-paved courtyard & driveway (y = 0.036, zero Z-fighting)
  const interlockMat = new THREE.MeshStandardMaterial({
    map: createInterlockDrivewayTexture(maxAnisotropy, 11, 12),
    roughness: 0.88,
    metalness: 0.02,
  });
  const yardSlab = new THREE.Mesh(new THREE.BoxGeometry(yardW, 0.04, yardD), interlockMat);
  yardSlab.position.set(HX, 0.02, (yardZ0 + yardZ1) / 2);
  yardSlab.receiveShadow = true;
  houseGroup.add(yardSlab);

  // Paved interlock driveway apron connecting road edge straight through the gate
  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(8.2, 4.5),
    new THREE.MeshStandardMaterial({
      map: createInterlockDrivewayTexture(maxAnisotropy, 4, 2.2),
      roughness: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(HX, 0.042, 24.05);
  apron.receiveShadow = true;
  houseGroup.add(apron);

  // Baked dappled leafy tree shadows across the interlock driveway & yard (zero GPU cost)
  const dappledMat = new THREE.MeshBasicMaterial({
    map: dappledTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  for (const [sx, sz, sw, sd, rot] of [
    [-2.4, 30.8, 11.2, 7.8, 0.25],
    [6.6, 30.2, 8.8, 6.8, -0.5],
    [1.6, 33.6, 7.8, 5.2, 0.7],
    [1.6, 26.8, 6.6, 3.8, -0.15],
  ] as Array<[number, number, number, number, number]>) {
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(sw, sd), dappledMat);
    patch.rotation.x = -Math.PI / 2;
    patch.rotation.z = rot;
    patch.position.set(sx, 0.046, sz);
    houseGroup.add(patch);
  }

  // Front compound wall matching photo: charcoal base, grooved cream panels, taupe pilasters & 4 steel top bars
  const addFrontCompoundSection = (xStart: number, xEnd: number, z: number) => {
    const totalLen = xEnd - xStart;
    const bays = Math.max(2, Math.round(totalLen / 2.65));
    const bayW = totalLen / bays;
    for (let i = 0; i < bays; i++) {
      const cx = xStart + (i + 0.5) * bayW;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.36, 0.3), stoneCapMat);
      plinth.position.set(cx, 0.18, z);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.18, 0.96, 0.24), groovedWallPanelMat);
      panel.position.set(cx, 0.84, z);
      const panelCap = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.08, 0.3), whiteTrimMat);
      panelCap.position.set(cx, 1.36, z);
      houseGroup.add(plinth, panel, panelCap);
      // 4 crisp dark-grey horizontal steel railing bars above the wall
      for (let r = 0; r < 4; r++) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.055, 0.05), steelGateMat);
        rail.position.set(cx, 1.49 + r * 0.135, z);
        houseGroup.add(rail);
      }
    }
    // Intermediate slim taupe pilasters between bays
    for (let i = 1; i < bays; i++) {
      const px = xStart + i * bayW;
      const pBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.98, 0.34), taupePilasterMat);
      pBody.position.set(px, 0.99, z);
      const pCap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.4), whiteTrimMat);
      pCap.position.set(px, 2.02, z);
      houseGroup.add(pBody, pCap);
    }
  };
  const addSideCompoundWall = (x: number, z: number, len: number, alongX: boolean) => {
    const w = alongX ? len : 0.28;
    const d = alongX ? 0.28 : len;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.34, d + 0.04), stoneCapMat);
    plinth.position.set(x, 0.17, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, 1.18, d), groovedWallPanelMat);
    body.position.set(x, 0.93, z);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.09, d + 0.1), stoneCapMat);
    cap.position.set(x, 1.56, z);
    houseGroup.add(plinth, body, cap);
  };

  // Hero gate pillar matching photo: stacked natural ledger stone bottom, maroon bands, pebble-stucco top & square lamp
  const addPhotoGatePillar = (x: number, z: number, hasNameBoard: boolean) => {
    const pg = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.34, 0.84), stoneCapMat);
    base.position.y = 0.17;
    const botBand = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.86), maroonTrimMat);
    botBand.position.y = 0.39;
    const stoneClad = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.92, 0.8), ledgerStoneMat);
    stoneClad.position.y = 0.9;
    const midBand = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.1, 0.88), maroonTrimMat);
    midBand.position.y = 1.41;
    const topShaft = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.82, 0.76), pebbleStuccoMat);
    topShaft.position.y = 1.87;
    const capCream = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.1, 0.92), whiteTrimMat);
    capCream.position.y = 2.33;
    const capMaroon = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.09, 0.98), maroonTrimMat);
    capMaroon.position.y = 2.42;
    // Modern square pedestal gate lamp
    const lampBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.24), darkFrameMat);
    lampBase.position.y = 2.495;
    const lampGlass = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.18), lampGlowMat);
    lampGlass.position.y = 2.62;
    const lampHood = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.28), darkFrameMat);
    lampHood.position.y = 2.74;
    pg.add(base, botBand, stoneClad, midBand, topShaft, capCream, capMaroon, lampBase, lampGlass, lampHood);

    // "Shafeeq's House" black & gold granite name board mounted prominently on road-facing (-Z) pillar wall!
    if (hasNameBoard) {
      const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.37, 0.04), darkFrameMat);
      plaqueFrame.position.set(0, 1.88, -0.39);
      const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.34), nameBoardMat);
      plaqueFace.rotation.y = Math.PI;
      plaqueFace.position.set(0, 1.88, -0.415);
      pg.add(plaqueFrame, plaqueFace);
    }

    pg.position.set(x, 0, z);
    houseGroup.add(pg);
  };

  // Front wall wings flanking wide 6.0m gate bay (pillars at X = -1.7 & X = +4.9)
  addFrontCompoundSection(yardMinX + 0.15, -2.05, yardZ0);
  addFrontCompoundSection(5.25, yardMaxX - 0.15, yardZ0);
  // Side & back compound walls
  addSideCompoundWall(yardMinX, (yardZ0 + yardZ1) / 2, yardD, false);
  addSideCompoundWall(yardMaxX, (yardZ0 + yardZ1) / 2, yardD, false);
  addSideCompoundWall(HX, yardZ1, yardW, true);

  // West gate pillar (RIGHT side when looking from road!) carries the "Shafeeq's House" name board
  addPhotoGatePillar(-1.7, yardZ0, true);
  addPhotoGatePillar(4.9, yardZ0, false);

  // Corner end pilasters
  for (const [cx, cz] of [
    [yardMinX, yardZ0],
    [yardMaxX, yardZ0],
    [yardMinX, yardZ1],
    [yardMaxX, yardZ1],
  ] as Array<[number, number]>) {
    const cp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.08, 0.46), taupePilasterMat);
    cp.position.set(cx, 1.04, cz);
    const cCap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.56), whiteTrimMat);
    cCap.position.set(cx, 2.12, cz);
    houseGroup.add(cp, cCap);
  }

  // Two-Tone Steel & Horizontal Teak-Slat Gate Leaves matching photo (angled cleanly open so center stays wide & walkable!)
  const makeTwoToneGateLeaf = (width: number, height: number, slatsOnOuter: 'left' | 'right') => {
    const leaf = new THREE.Group();
    const outerW = width * 0.62;
    const innerW = width * 0.38;
    const sign = slatsOnOuter === 'left' ? -1 : 1; // outer direction from leaf center

    // Heavy dark slate-steel perimeter frame
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, 0.08), steelGateMat);
    topBar.position.y = height;
    const botBar = topBar.clone();
    botBar.position.y = 0.16;
    const edgeL = new THREE.Mesh(new THREE.BoxGeometry(0.09, height - 0.06, 0.08), steelGateMat);
    edgeL.position.set(-width / 2 + 0.045, height / 2 + 0.08, 0);
    const edgeR = edgeL.clone();
    edgeR.position.x = width / 2 - 0.045;
    const midStile = new THREE.Mesh(new THREE.BoxGeometry(0.08, height - 0.14, 0.08), steelGateMat);
    midStile.position.set(sign * (width / 2 - outerW), height / 2 + 0.08, 0);
    leaf.add(topBar, botBar, edgeL, edgeR, midStile);

    // Rich horizontal honey/reddish-brown teak wood planks on the outer section
    const plankCount = 8;
    const plankX = sign * (width / 2 - outerW / 2);
    for (let i = 0; i < plankCount; i++) {
      const py = 0.3 + i * ((height - 0.42) / (plankCount - 1));
      const plank = new THREE.Mesh(new THREE.BoxGeometry(outerW - 0.08, 0.125, 0.045), teakSlatMat);
      plank.position.set(plankX, py, 0);
      leaf.add(plank);
    }

    // Crisp vertical dark steel louver bars on the inner meeting edge
    const innerStart = -sign * (width / 2 - 0.1);
    const barCount = 6;
    for (let i = 0; i < barCount; i++) {
      const bx = innerStart + sign * (i * ((innerW - 0.16) / (barCount - 1)));
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.032, height - 0.22, 0.04), steelGateMat);
      vBar.position.set(bx, height / 2 + 0.08, 0);
      leaf.add(vBar);
    }

    // Small caster wheel & dark steel pull handle
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 8), darkFrameMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(-sign * (width / 2 - 0.2), 0.08, 0);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.26, 0.08), darkFrameMat);
    handle.position.set(-sign * (width / 2 - 0.18), 1.02, -0.05);
    leaf.add(wheel, handle);
    return leaf;
  };

  // Left leaf (from road = East pillar) & Right leaf (West pillar) resting open along the gateway track
  const gateLeafEast = makeTwoToneGateLeaf(1.72, 1.78, 'right');
  gateLeafEast.position.set(3.64, 0, yardZ0 + 0.12);
  gateLeafEast.rotation.y = -0.18;
  const gateLeafWest = makeTwoToneGateLeaf(1.72, 1.78, 'left');
  gateLeafWest.position.set(-0.44, 0, yardZ0 + 0.12);
  gateLeafWest.rotation.y = 0.18;
  houseGroup.add(gateLeafEast, gateLeafWest);

  // Yard compound wall colliders (center X: +0.4 .. +2.8 completely clear walkway!)
  colliders.push(
    { minX: yardMinX - 0.2, maxX: 0.38, minZ: yardZ0 - 0.26, maxZ: yardZ0 + 0.32 },
    { minX: 2.82, maxX: yardMaxX + 0.2, minZ: yardZ0 - 0.26, maxZ: yardZ0 + 0.32 },
    { minX: yardMinX - 0.22, maxX: yardMinX + 0.22, minZ: yardZ0, maxZ: yardZ1 },
    { minX: yardMaxX - 0.22, maxX: yardMaxX + 0.22, minZ: yardZ0, maxZ: yardZ1 },
    { minX: yardMinX, maxX: yardMaxX, minZ: yardZ1 - 0.22, maxZ: yardZ1 + 0.22 },
  );

  // Helper: Dark brown/maroon front pillar with white grooves + charcoal white-striped plinth base
  const addHeroPillar = (px: number, pz: number, roofY: number) => {
    const baseH = 0.92;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, baseH, 0.56), charcoalPillarBaseMat);
    base.position.set(px, baseH / 2 + 0.04, pz);
    const baseCap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.62), whiteTrimMat);
    baseCap.position.set(px, baseH + 0.07, pz);
    const shaftH = roofY - (baseH + 0.1);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.42, shaftH, 0.42), maroonPillarMat);
    shaft.position.set(px, baseH + 0.1 + shaftH / 2, pz);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.5), whiteTrimMat);
    neck.position.set(px, roofY - 0.04, pz);
    houseGroup.add(base, baseCap, shaft, neck);
  };

  // Helper: Realistic weathered concrete pergola / slotted cutout parapet beam matching photo carport
  const addPergolaParapet = (x0: number, z0: number, len: number, yBase: number, alongX: boolean) => {
    const pg = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(alongX ? len : 0.24, 0.22, alongX ? 0.24 : len),
      weatheredConcreteMat,
    );
    beam.position.y = 0.11;
    pg.add(beam);
    const count = Math.max(4, Math.floor(len / 0.58));
    const step = len / count;
    const ribGeo = new THREE.BoxGeometry(alongX ? 0.18 : 0.28, 0.26, alongX ? 0.28 : 0.18);
    for (let i = 0; i <= count; i++) {
      const off = -len / 2 + i * step;
      const rib = new THREE.Mesh(ribGeo, weatheredConcreteMat);
      rib.position.set(alongX ? off : 0, 0.32, alongX ? 0 : off);
      pg.add(rib);
    }
    const topLedge = new THREE.Mesh(
      new THREE.BoxGeometry(alongX ? len + 0.08 : 0.3, 0.08, alongX ? 0.3 : len + 0.08),
      weatheredConcreteMat,
    );
    topLedge.position.y = 0.46;
    pg.add(topLedge);
    pg.position.set(x0, yBase, z0);
    houseGroup.add(pg);
  };

  // Helper: Dark-framed horizontal louvered window with crisp white outer trim (side walls)
  const winGlassMat = new THREE.MeshStandardMaterial({
    color: 0x202a32,
    roughness: 0.2,
    metalness: 0.65,
    emissive: 0xffd280,
    emissiveIntensity: 0.14,
  });
  const addSideWindow = (x: number, y: number, z: number, w: number, h: number, rotY: number) => {
    const wg = new THREE.Group();
    const whiteSurround = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, h + 0.22, 0.14), whiteTrimMat);
    const darkFrame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.18), darkFrameMat);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(w - 0.14, h - 0.14, 0.2), winGlassMat);
    wg.add(whiteSurround, darkFrame, pane);
    for (let i = 1; i < 4; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.03, 0.23), whiteTrimMat);
      bar.position.y = -h / 2 + (h / 4) * i;
      wg.add(bar);
    }
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;
    houseGroup.add(wg);
  };

  // ── 2A. MAIN HOUSE CORE BODY (Pushed back: X: -6.4 .. +9.2, Z: 39.4 .. 47.4) ──
  const bodyW = 15.6;
  const bodyD = 8.0;
  const bodyZ = 43.4;
  const bodyCenterX = 1.4;
  const plinthH = 0.48;
  const groundWallH = 3.55;
  const roofBottomY = 3.45;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.28, plinthH, bodyD + 0.28), stoneCapMat);
  plinth.position.set(bodyCenterX, plinthH / 2 + 0.02, bodyZ);
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(bodyW, groundWallH, bodyD), creamWallMat);
  mainBody.position.set(bodyCenterX, plinthH + groundWallH / 2, bodyZ);
  mainBody.receiveShadow = true;
  const mainCornice = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.3, 0.22, bodyD + 0.3), whiteTrimMat);
  mainCornice.position.set(bodyCenterX, plinthH + groundWallH, bodyZ);
  houseGroup.add(plinth, mainBody, mainCornice);

  // Dark granite accent wall lining the sheltered front porch/sit-out interior (photo dark wall beside door!)
  const porchBackClad = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.3), darkGraniteWallMat);
  porchBackClad.rotation.y = Math.PI;
  porchBackClad.position.set(0.0, plinthH + 1.65, 39.35);
  houseGroup.add(porchBackClad);

  // Main house body solid collider
  colliders.push({
    minX: bodyCenterX - bodyW / 2 - 0.12,
    maxX: bodyCenterX + bodyW / 2 + 0.12,
    minZ: bodyZ - bodyD / 2 - 0.12,
    maxZ: bodyZ + bodyD / 2 + 0.12,
  });

  // ── 2B. TALL TWO-STORY MAUVE & MAROON FEATURE BAY (LEFT side from road = East, X: +3.8 .. +8.4) ──
  const bayX = 6.1;
  const bayW = 4.6;
  const bayBaseY = plinthH;

  // Solid projecting dark plinth beneath bay
  const bayPlinth = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.24, plinthH, 1.4), stoneCapMat);
  bayPlinth.position.set(bayX, plinthH / 2 + 0.02, 38.9);
  houseGroup.add(bayPlinth);

  // Flanking muted dusty-mauve / taupe-maroon vertical wing walls wrapping both floors (exact photo hue!)
  const bayEastWing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 7.1, 1.45), mauveWallMat);
  bayEastWing.position.set(bayX + 1.85, bayBaseY + 3.55, 38.85);
  const bayWestWing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 7.1, 1.45), mauveWallMat);
  bayWestWing.position.set(bayX - 1.85, bayBaseY + 3.55, 38.85);
  // Deep maroon recessed canopy hood slabs over lower & upper bay windows
  const lowerHood = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.08, 0.34, 1.56), maroonTrimMat);
  lowerHood.position.set(bayX, bayBaseY + 3.12, 38.82);
  const upperHood = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.08, 0.38, 1.58), maroonTrimMat);
  upperHood.position.set(bayX, bayBaseY + 6.95, 38.8);
  houseGroup.add(bayEastWing, bayWestWing, lowerHood, upperHood);

  // Lower & Upper white horizontal-ribbed accent spandrel panels (photo features exact ribbed boxes!)
  const lowRib = new THREE.Mesh(new THREE.BoxGeometry(2.78, 1.18, 0.2), groovedWhiteMat);
  lowRib.position.set(bayX, bayBaseY + 0.62, 39.25);
  const upRib = new THREE.Mesh(new THREE.BoxGeometry(2.78, 1.9, 0.24), groovedWhiteMat);
  upRib.position.set(bayX, bayBaseY + 4.24, 38.95);
  // Tiny dark rectangular vent cutout centered in upper ribbed panel (exact photo detail!)
  const ventCut = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.28), stoneCapMat);
  ventCut.position.set(bayX, bayBaseY + 4.22, 38.94);
  houseGroup.add(lowRib, upRib, ventCut);

  // Stunning tall honey-teak 3-bay grid windows recessed cleanly inside the mauve bay on BOTH floors
  const lowBayWin = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.72, 0.18), carvedWinMat);
  lowBayWin.position.set(bayX, bayBaseY + 2.06, 39.22);
  const upBayWin = new THREE.Mesh(new THREE.BoxGeometry(2.58, 2.0, 0.18), carvedWinMat);
  upBayWin.position.set(bayX, bayBaseY + 5.98, 38.98);
  houseGroup.add(lowBayWin, upBayWin);

  // Bold vertical mauve front facade face wrapping the upper corner to match the photo's tall mass
  const upperBayBack = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.1, 3.65, 7.6), creamWallMat);
  upperBayBack.position.set(bayX, bayBaseY + groundWallH + 1.82, 43.3);
  const upperBayTrim = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.7, 0.24, 8.2), whiteTrimMat);
  upperBayTrim.position.set(bayX, bayBaseY + groundWallH + 3.68, 43.1);
  // Small exterior vertical wall sconce beside the mauve corner wall (photo detail!)
  const wallSconce = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.12), darkFrameMat);
  wallSconce.position.set(3.55, bayBaseY + 6.0, 39.32);
  houseGroup.add(upperBayBack, upperBayTrim, wallSconce);

  // Bay solid front protrusion collider
  colliders.push({ minX: 3.7, maxX: 8.6, minZ: 38.1, maxZ: 39.5 });

  // ── 2C. COVERED CARPORT, PERGOLA PARAPET & SIT-OUT (RIGHT side from road = West, X: -6.2 .. +3.8) ──
  const carportSlab = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.3, 5.9), creamWallMat);
  carportSlab.position.set(-1.1, roofBottomY + 0.15, 36.45);
  carportSlab.receiveShadow = true;
  const carportCeiling = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.04, 5.5), whiteTrimMat);
  carportCeiling.position.set(-1.1, roofBottomY - 0.01, 36.45);
  houseGroup.add(carportSlab, carportCeiling);

  // Hero dark maroon/brown white-striped front pillars + charcoal striped plinth bases
  addHeroPillar(-5.9, 33.85, roofBottomY);
  addHeroPillar(-0.85, 33.85, roofBottomY);
  addHeroPillar(3.6, 33.85, roofBottomY);

  // Realistic weathered white concrete cutout/pergola parapet along carport roofline (exact photo detail!)
  addPergolaParapet(-1.1, 33.6, 10.1, roofBottomY + 0.28, true);
  addPergolaParapet(-6.12, 36.45, 5.8, roofBottomY + 0.28, false);

  // Parked dark metallic hatchback car facing IN (rear hatch + KL plate peeking behind gate!)
  const carRig = buildParkedHatchback(shadowTex);
  carRig.position.set(-3.45, 0.04, 36.45);
  houseGroup.add(carRig);
  colliders.push({ minX: -4.45, maxX: -2.45, minZ: 34.55, maxZ: 38.35 });

  // Parked blue & black bicycle right beside the center carport pillar
  const bikeRig = buildParkedBicycle(shadowTex);
  bikeRig.position.set(-1.58, 0.04, 35.2);
  bikeRig.rotation.y = Math.PI * 0.42;
  houseGroup.add(bikeRig);

  // Elevated dark charcoal granite sit-out veranda beside carport (X: -0.4 .. +3.8, Z: 35.8 .. 39.4)
  const sitPlinth = new THREE.Mesh(new THREE.BoxGeometry(4.2, plinthH, 3.6), stoneCapMat);
  sitPlinth.position.set(1.7, plinthH / 2 + 0.02, 37.6);
  const sitFloor = new THREE.Mesh(new THREE.PlaneGeometry(4.06, 3.46), graniteFloorMat);
  sitFloor.rotation.x = -Math.PI / 2;
  sitFloor.position.set(1.7, plinthH + 0.028, 37.6);
  sitFloor.receiveShadow = true;
  houseGroup.add(sitPlinth, sitFloor);

  // 3 Wide dark granite steps with crisp white horizontal edge strips
  for (let s = 0; s < 3; s++) {
    const stepH = plinthH / 3;
    const sy = stepH * (s + 1);
    const sz = 34.62 + s * 0.42;
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, stepH, 0.44), stoneCapMat);
    step.position.set(1.7, sy - stepH / 2 + 0.02, sz);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.032, 0.03), whiteTrimMat);
    strip.position.set(1.7, sy - 0.02, sz - 0.22);
    houseGroup.add(step, strip);
  }

  // Warm honey-teak carved double front door recessed inside dark granite sit-out wall
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.38, 0.16), teakWoodMat);
  doorFrame.position.set(1.7, plinthH + 1.19, 39.32);
  const doorLeaf = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 2.2), teakDoorMat);
  doorLeaf.rotation.y = Math.PI;
  doorLeaf.position.set(1.7, plinthH + 1.11, 39.22);
  houseGroup.add(doorFrame, doorLeaf);

  // Pale sage-green veranda chair
  const sageMat = new THREE.MeshStandardMaterial({ color: 0xb7c6b3, roughness: 0.56 });
  const chairG = new THREE.Group();
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.07, 0.5), sageMat);
  cSeat.position.y = 0.44;
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.46, 0.07), sageMat);
  cBack.position.set(0, 0.67, 0.22);
  cBack.rotation.x = 0.14;
  for (const [lx, lz] of [
    [-0.2, -0.19],
    [0.2, -0.19],
    [-0.2, 0.19],
    [0.2, 0.19],
  ] as Array<[number, number]>) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.44, 6), teakWoodMat);
    leg.position.set(lx, 0.22, lz);
    chairG.add(leg);
  }
  chairG.add(cSeat, cBack);
  chairG.position.set(3.05, plinthH + 0.02, 37.6);
  chairG.rotation.y = 0.4;
  houseGroup.add(chairG);

  // ── 2D. UPPER STORY BALCONY WITH WOOD-SLAT RAILING & FERN PLANTER (above carport, matching photo!) ──
  const upperWestBody = new THREE.Mesh(new THREE.BoxGeometry(9.8, 3.25, 6.2), creamWallMat);
  upperWestBody.position.set(-1.3, plinthH + groundWallH + 1.62, 43.9);
  const upperWestRoof = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.28, 7.6), whiteTrimMat);
  upperWestRoof.position.set(-1.3, plinthH + groundWallH + 3.3, 43.3);
  houseGroup.add(upperWestBody, upperWestRoof);

  // Recessed dark sliding balcony door & upper louvered side windows
  const balcDoor = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.25, 0.18), darkFrameMat);
  balcDoor.position.set(0.5, plinthH + groundWallH + 1.15, 40.76);
  const balcGlass = new THREE.Mesh(new THREE.BoxGeometry(1.88, 2.05, 0.2), winGlassMat);
  balcGlass.position.set(0.5, plinthH + groundWallH + 1.15, 40.75);
  houseGroup.add(balcDoor, balcGlass);
  addSideWindow(-6.4, plinthH + 1.85, 43.4, 2.1, 1.38, -Math.PI / 2);
  addSideWindow(9.2, plinthH + 1.85, 42.1, 1.9, 1.34, Math.PI / 2);
  addSideWindow(8.45, plinthH + groundWallH + 1.65, 43.6, 1.85, 1.3, Math.PI / 2);

  // Balcony slab + horizontal wood-slat railing matching photo right balcony!
  const balcRailZ = 37.8;
  const balcY = roofBottomY + 0.34;
  for (let s = 0; s < 5; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.095, 0.055), taupePilasterMat);
    slat.position.set(0.2, balcY + 0.2 + s * 0.19, balcRailZ);
    houseGroup.add(slat);
  }
  for (const bx of [-3.1, 0.2, 3.5]) {
    const bPost = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.02, 0.1), maroonTrimMat);
    bPost.position.set(bx, balcY + 0.51, balcRailZ);
    houseGroup.add(bPost);
  }
  // Terracotta planter pot + lush green fern perched cleanly inside upper balcony (exact photo detail!)
  const bPot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.34, 8), mats.terracotta);
  bPot.position.set(2.3, balcY + 0.95, balcRailZ + 0.32);
  const bFern = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.36, 0),
    new THREE.MeshStandardMaterial({ color: 0x3b7630, roughness: 0.84 }),
  );
  bFern.position.set(2.3, balcY + 1.28, balcRailZ + 0.32);
  bFern.scale.set(1.25, 0.85, 1.1);
  houseGroup.add(bPot, bFern);

  // Lightweight corrugated metal side utility shed roof extension on East wall
  const shedRoof = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.08, 6.6),
    new THREE.MeshStandardMaterial({ color: 0x7c8691, roughness: 0.56, metalness: 0.52 }),
  );
  shedRoof.position.set(10.22, 3.05, 43.5);
  shedRoof.rotation.z = -0.14;
  houseGroup.add(shedRoof);
  for (const sz of [40.5, 46.5]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.9, 0.1), darkFrameMat);
    post.position.set(11.15, 1.45, sz);
    houseGroup.add(post);
  }

  // ── 2E. WOODEN SWING (JHOOLA) WITH BRIGHT GREEN CUSHION ──
  const swingPad = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 3.4),
    new THREE.MeshStandardMaterial({
      map: createSlatePatioTexture(maxAnisotropy),
      roughness: 0.86,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  swingPad.rotation.x = -Math.PI / 2;
  swingPad.position.set(8.8, 0.044, 31.4);
  swingPad.receiveShadow = true;
  houseGroup.add(swingPad);

  const swingRig = buildWoodenSwing(shadowTex);
  swingRig.group.position.set(8.8, 0.042, 31.4);
  swingRig.group.rotation.y = -0.35;
  houseGroup.add(swingRig.group);
  colliders.push({ minX: 7.5, maxX: 10.1, minZ: 30.3, maxZ: 32.5 });

  // Lush Kerala banana leaf clumps & tropical corner shrubs peeking gracefully behind the compound wall railings!
  const bananaLeafGeo = createPalmFrondGeometry();
  const bananaMat = new THREE.MeshStandardMaterial({
    color: 0x4b8a31,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  for (const [bx, bz, s, yaw] of [
    [-7.8, 27.5, 0.72, 0.6],
    [-4.2, 27.3, 0.68, -0.4],
    [7.2, 27.3, 0.7, 0.3],
    [10.8, 27.4, 0.74, -0.9],
  ] as Array<[number, number, number, number]>) {
    for (let k = 0; k < 5; k++) {
      const leaf = new THREE.Mesh(bananaLeafGeo, bananaMat);
      leaf.position.set(bx, 1.35 * s, bz);
      leaf.rotation.set(-0.35, yaw + (k / 5) * Math.PI * 2, 0, 'YXZ');
      leaf.scale.set(s * 0.9, s * 0.85, s * 0.7);
      houseGroup.add(leaf);
    }
  }

  // Gentle green Kerala hillock slope tucked FAR behind the pushed-back compound wall
  const slopeGeo = new THREE.SphereGeometry(24, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.45);
  const slopeMat = new THREE.MeshStandardMaterial({ color: 0x4b7438, roughness: 0.96 });
  const backSlope = new THREE.Mesh(slopeGeo, slopeMat);
  backSlope.position.set(HX + 2.0, -3.5, 74.0);
  backSlope.scale.set(1.65, 0.36, 0.85);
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
    // Framing the modern Kerala house yard corners & behind the pushed-back back wall (Z: 52.5..55.5)
    [-11.2, 31.8, 1.04, 1.1],
    [-10.8, 43.2, 1.08, 0.5],
    [14.4, 32.0, 1.06, -0.9],
    [14.6, 44.0, 1.02, -1.3],
    [-6.2, 53.0, 1.16, 0.4],
    [2.4, 54.4, 1.1, 2.7],
    [10.6, 53.4, 1.12, -1.5],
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
    // Framing house yard compound wall outside edges (never blocking gate X: -1.6..+4.8!)
    { x: -11.4, z: 27.6, s: 1.15, solid: true },
    { x: -11.8, z: 46.8, s: 1.45 },
    { x: 14.5, z: 27.8, s: 1.18, solid: true },
    { x: 15.0, z: 47.2, s: 1.55 },
    // Up the gentle green slope behind the pushed-back compound wall (Z: 54..60)
    { x: -8.8, z: 55.2, y: 0.25, s: 2.3 },
    { x: -1.4, z: 57.6, y: 0.55, s: 2.8 },
    { x: 8.6, z: 56.2, y: 0.38, s: 2.45 },
    { x: 17.5, z: 58.8, y: 0.72, s: 2.95 },
    { x: -19.5, z: 54.5, y: 0.42, s: 2.5 },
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

  return { group, colliders, extraConeMat, swingPivot: swingRig.pivot };
}
