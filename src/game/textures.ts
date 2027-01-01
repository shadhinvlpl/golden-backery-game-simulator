import * as THREE from 'three';

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = maxAnisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function drawWheatEmblem(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, color: string): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';

  // Stem
  ctx.beginPath();
  ctx.moveTo(0, 38);
  ctx.quadraticCurveTo(0, 0, 0, -34);
  ctx.stroke();

  // Grains
  const pairs = [
    [-16, -2],
    [-2, -8],
    [12, -14],
    [24, -20],
  ];
  for (const [y, _unused] of pairs) {
    void _unused;
    ctx.beginPath();
    ctx.ellipse(-10, y, 8, 4.5, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(10, y, 8, 4.5, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tip grain
  ctx.beginPath();
  ctx.ellipse(0, -32, 5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createMainSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 280;
  const ctx = c.getContext('2d')!;

  // Rich espresso-burgundy vertical gradient
  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#4a201b');
  grad.addColorStop(0.5, '#331612');
  grad.addColorStop(1, '#220e0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle warm radial glow behind text
  const rad = ctx.createRadialGradient(c.width / 2, c.height / 2, 40, c.width / 2, c.height / 2, 540);
  rad.addColorStop(0, 'rgba(246, 198, 92, 0.24)');
  rad.addColorStop(1, 'rgba(246, 198, 92, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Double gold frame
  ctx.strokeStyle = '#f2c15a';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, c.width - 28, c.height - 28);
  ctx.strokeStyle = '#c8922f';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, c.width - 56, c.height - 56);

  // Corner diamonds
  const corners = [
    [40, 40],
    [c.width - 40, 40],
    [40, c.height - 40],
    [c.width - 40, c.height - 40],
  ];
  ctx.fillStyle = '#f5cc6c';
  for (const [x, y] of corners) {
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wheat emblems flanking title
  drawWheatEmblem(ctx, 130, 140, 1.45, '#f2c15a');
  drawWheatEmblem(ctx, c.width - 130, 140, 1.45, '#f2c15a');

  // Main title
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 108px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText('GOLDEN BAKERY', c.width / 2 + 3, 126 + 4);
  ctx.fillStyle = '#ffd670';
  ctx.fillText('GOLDEN BAKERY', c.width / 2, 126);

  // Subtle printed vinyl flex weave + micro-sheen
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let y = 0; y < c.height; y += 6) {
    ctx.fillRect(0, y, c.width, 1);
  }
  for (let x = 0; x < c.width; x += 6) {
    ctx.fillRect(x, 0, 1, c.height);
  }
  // Metallic brass edge grommets along vinyl perimeter
  ctx.fillStyle = '#c89b44';
  for (let x = 36; x <= c.width - 36; x += 120) {
    ctx.beginPath();
    ctx.arc(x, 8, 3.2, 0, Math.PI * 2);
    ctx.arc(x, c.height - 8, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Subtitle
  ctx.font = '600 30px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillStyle = '#f7e6c4';
  ctx.fillText('FRESH HOT BREAD & PUFFS   ·   CUSTOM CAKES   ·   TRAVELER QUICK BITE', c.width / 2, 212);

  return finalizeTexture(c, maxAnisotropy);
}

export function createCanopySignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 220;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, '#8f3021');
  grad.addColorStop(1, '#611d14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = '#f5c75d';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 66px Georgia, serif';
  ctx.fillStyle = '#ffe08a';
  ctx.fillText('TRAVELER QUICK BITE', c.width / 2, 88);

  ctx.font = '600 34px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillStyle = '#fff3d9';
  ctx.fillText('HOT PUFFS · BUNS · EXPRESS TAKEAWAY', c.width / 2, 158);

  return finalizeTexture(c, maxAnisotropy);
}

export function createVerticalBannerTexture(
  maxAnisotropy: number,
  heading: string,
  line1: string,
  line2: string,
  bgTop: string,
  bgBottom: string,
  accent: string,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 896;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, c.width - 28, c.height - 28);

  // Header brand ribbon
  ctx.fillStyle = accent;
  ctx.fillRect(28, 42, c.width - 56, 62);
  ctx.fillStyle = '#2b1610';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('GOLDEN BAKERY', c.width / 2, 74);

  // Decorative emblem circle
  ctx.fillStyle = 'rgba(255, 232, 179, 0.14)';
  ctx.beginPath();
  ctx.arc(c.width / 2, 230, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();
  drawWheatEmblem(ctx, c.width / 2, 230, 1.45, accent);

  // Main copy (wrapped nicely)
  ctx.fillStyle = '#fff6e4';
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText(heading, c.width / 2, 415);

  ctx.fillStyle = accent;
  ctx.font = '700 42px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(line1, c.width / 2, 515);

  ctx.fillStyle = '#f8e6c8';
  ctx.font = '700 42px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(line2, c.width / 2, 585);

  // Divider bar
  ctx.fillStyle = accent;
  ctx.fillRect(66, 665, c.width - 132, 6);

  ctx.fillStyle = '#fff0cf';
  ctx.font = '600 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('BAKED FRESH', c.width / 2, 730);
  ctx.fillText('EVERY HOUR', c.width / 2, 772);

  return finalizeTexture(c, maxAnisotropy);
}

export function createRoadsideHoardingTexture(
  maxAnisotropy: number,
  level: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
  if (level >= 2) {
    grad.addColorStop(0, '#5a1e16');
    grad.addColorStop(0.5, '#3b1510');
    grad.addColorStop(1, '#260d09');
  } else {
    grad.addColorStop(0, '#3e2118');
    grad.addColorStop(1, '#24120c');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Warm gold glow strip
  const glow = ctx.createRadialGradient(512, 210, 40, 512, 210, 480);
  glow.addColorStop(0, level >= 1 ? 'rgba(255, 200, 82, 0.34)' : 'rgba(255, 190, 80, 0.16)');
  glow.addColorStop(1, 'rgba(255, 190, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = level >= 1 ? '#ffd05e' : '#dfa944';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, c.width - 36, c.height - 36);
  ctx.strokeStyle = '#9c6c22';
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, c.width - 68, c.height - 68);

  // Tag header
  ctx.fillStyle = '#f2c15a';
  ctx.fillRect(262, 54, 500, 56);
  ctx.fillStyle = '#2d150f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 30px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(level >= 2 ? 'PREMIUM HIGHWAY STOP' : 'JUST AHEAD · STOP BY', 512, 82);

  // Title
  ctx.font = '700 102px Georgia, serif';
  ctx.fillStyle = '#ffd978';
  ctx.fillText('GOLDEN BAKERY', 512, 205);

  // Features
  ctx.font = '700 44px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillStyle = '#fff3d9';
  ctx.fillText('Fresh Hot Bread & Puffs', 512, 310);

  ctx.font = '600 36px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillStyle = '#f3cb74';
  ctx.fillText('Custom Birthday Cakes  ·  Traveler Quick Bite', 512, 382);

  // Arrow footer
  ctx.font = '700 32px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText('← DRIVE-UP & DINE-IN OPEN', 512, 444);

  return finalizeTexture(c, maxAnisotropy);
}

export function createChalkboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#252a27';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#9e6d3e';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, c.width - 14, c.height - 14);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7d37e';
  ctx.font = '700 36px Georgia, serif';
  ctx.fillText('DAILY MENU', 256, 62);

  ctx.strokeStyle = 'rgba(255,244,220,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 82);
  ctx.lineTo(432, 82);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2ece1';
  ctx.font = '500 24px "Plus Jakarta Sans", Arial, sans-serif';
  const rows = [
    ['Hot Bread & Puffs', '₹75'],
    ['Traveler Quick Bite', '₹125'],
    ['Takeaway Parcel', '₹110'],
    ['Artisan Layer Cake', '₹265'],
    ['Dine-In Combo', '₹215'],
  ];
  rows.forEach(([name, price], i) => {
    const y = 128 + i * 38;
    ctx.fillText(name, 52, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd573';
    ctx.fillText(price, 460, y);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f2ece1';
  });

  return finalizeTexture(c, maxAnisotropy);
}

export function createKitchenTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const step = 64;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const even = (x + y) % 2 === 0;
      ctx.fillStyle = even ? '#e6e2da' : '#b7b9b5';
      ctx.fillRect(x * step, y * step, step, step);
      // Slight tonal variation
      ctx.fillStyle = even ? 'rgba(255,255,255,0.18)' : 'rgba(40,45,42,0.08)';
      ctx.fillRect(x * step + 4, y * step + 4, step - 8, step - 8);
      // Grout line
      ctx.strokeStyle = '#92918b';
      ctx.lineWidth = 2;
      ctx.strokeRect(x * step, y * step, step, step);
    }
  }
  return finalizeTexture(c, maxAnisotropy, 6, 2.2);
}

export function createSubwayTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d4d0c7';
  ctx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const rh = 256 / rows;
  const cw = 64;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw / 2);
    for (let x = -cw; x < 256 + cw; x += cw) {
      ctx.fillStyle = (r + x / cw) % 3 === 0 ? '#f6f3ec' : '#efeae0';
      ctx.fillRect(x + off + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }
  return finalizeTexture(c, maxAnisotropy, 8, 2);
}

export function createWoodFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#b9824e';
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 32;
  const tones = ['#c9925a', '#bc854f', '#b27a44', '#c28a54', '#a8713e'];
  for (let row = 0; row < 512 / plankH; row++) {
    const offset = (row % 2) * 85;
    for (let x = -128; x < 512 + 128; x += 170) {
      const tone = tones[(row * 3 + Math.abs(Math.floor(x / 170))) % tones.length];
      ctx.fillStyle = tone;
      ctx.fillRect(x + offset, row * plankH, 168, plankH - 1.5);
      // Wood grain streaks
      ctx.strokeStyle = 'rgba(72, 42, 18, 0.14)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 3; g++) {
        ctx.beginPath();
        const gy = row * plankH + 6 + g * 8 + (row % 3);
        ctx.moveTo(x + offset, gy);
        ctx.bezierCurveTo(
          x + offset + 55,
          gy + 2,
          x + offset + 115,
          gy - 2,
          x + offset + 168,
          gy + 1,
        );
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(65, 38, 16, 0.35)';
      ctx.strokeRect(x + offset, row * plankH, 170, plankH);
    }
  }
  return finalizeTexture(c, maxAnisotropy, 5, 2.2);
}

export function createPlasterTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f3eadb';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 4 + Math.random() * 14;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(220, 204, 180, 0.14)' : 'rgba(255, 252, 245, 0.18)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(c, maxAnisotropy, 4, 1.5);
}

export function createAwningStripeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const stripes = 8;
  const sw = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#9e3626' : '#f6ebd4';
    ctx.fillRect(i * sw, 0, sw, 256);
  }
  // Subtle warm edge shadow
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(0,0,0,0.08)');
  grad.addColorStop(0.85, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return finalizeTexture(c, maxAnisotropy, 3, 1);
}

export function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3b3f46';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt aggregate noise
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 46 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // White edge shoulders
  ctx.fillStyle = '#ece6d9';
  ctx.fillRect(0, 18, 512, 10);
  ctx.fillRect(0, 484, 512, 10);

  // Double amber center divider line
  ctx.fillStyle = '#ecc258';
  ctx.fillRect(0, 244, 512, 8);
  ctx.fillRect(0, 260, 512, 8);

  // Outer lane dashed separators
  ctx.fillStyle = '#e8e2d5';
  ctx.fillRect(40, 128, 160, 8);
  ctx.fillRect(310, 128, 160, 8);
  ctx.fillRect(40, 376, 160, 8);
  ctx.fillRect(310, 376, 160, 8);

  // Subtle tire-track darkening for lived-in asphalt realism
  const track = ctx.createLinearGradient(0, 60, 0, 220);
  track.addColorStop(0, 'rgba(0,0,0,0)');
  track.addColorStop(0.5, 'rgba(10,12,16,0.16)');
  track.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = track;
  ctx.fillRect(0, 60, 512, 160);
  ctx.fillRect(0, 292, 512, 160);

  return finalizeTexture(c, maxAnisotropy, 12, 1);
}

/** Deterministic PRNG for clean repeatable procedural PBR maps */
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

/** Brushed stainless steel linear roughness + bump maps */
export function createBrushedMetalMaps(maxAnisotropy: number): {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const rng = mulberry32(1047);
  const rc = document.createElement('canvas');
  rc.width = 256;
  rc.height = 256;
  const rctx = rc.getContext('2d')!;
  rctx.fillStyle = 'rgb(72,72,72)';
  rctx.fillRect(0, 0, 256, 256);

  const bc = document.createElement('canvas');
  bc.width = 256;
  bc.height = 256;
  const bctx = bc.getContext('2d')!;
  bctx.fillStyle = 'rgb(128,128,128)';
  bctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y++) {
    const streak = 52 + Math.floor(rng() * 58);
    rctx.fillStyle = `rgb(${streak},${streak},${streak})`;
    rctx.fillRect(0, y, 256, 1);
    const bv = 104 + Math.floor(rng() * 48);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(0, y, 256, 1);
    // Occasional micro scratch
    if (rng() < 0.2) {
      const sx = rng() * 200;
      const sw = 24 + rng() * 64;
      rctx.fillStyle = 'rgba(135,135,135,0.35)';
      rctx.fillRect(sx, y, sw, 1);
    }
  }
  return {
    roughnessMap: finalizeTexture(rc, maxAnisotropy, 2, 2, false),
    bumpMap: finalizeTexture(bc, maxAnisotropy, 2, 2, false),
  };
}

/** Glazed ceramic subway tile roughness + bump maps (glossy tiles, matte grout) */
export function createSubwayTileMaps(maxAnisotropy: number): {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const rc = document.createElement('canvas');
  rc.width = 256;
  rc.height = 256;
  const rctx = rc.getContext('2d')!;
  const bc = document.createElement('canvas');
  bc.width = 256;
  bc.height = 256;
  const bctx = bc.getContext('2d')!;

  // Grout: matte roughness & recessed bump
  rctx.fillStyle = 'rgb(218,218,218)';
  rctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = 'rgb(40,40,40)';
  bctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const rh = 256 / rows;
  const cw = 64;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw / 2);
    for (let x = -cw; x < 256 + cw; x += cw) {
      const rv = 42 + ((r * 7 + Math.abs(Math.floor(x / cw)) * 11) % 24);
      rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rctx.fillRect(x + off + 2, r * rh + 2, cw - 4, rh - 4);
      bctx.fillStyle = 'rgb(225,225,225)';
      bctx.fillRect(x + off + 3, r * rh + 3, cw - 6, rh - 6);
    }
  }
  return {
    roughnessMap: finalizeTexture(rc, maxAnisotropy, 14, 2.2, false),
    bumpMap: finalizeTexture(bc, maxAnisotropy, 14, 2.2, false),
  };
}

/** Rich warm oiled walnut/oak tabletop texture + paired roughness/bump maps */
export function createOiledWoodMaps(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const rng = mulberry32(8821);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const rc = document.createElement('canvas');
  rc.width = 512;
  rc.height = 512;
  const rctx = rc.getContext('2d')!;
  const bc = document.createElement('canvas');
  bc.width = 512;
  bc.height = 512;
  const bctx = bc.getContext('2d')!;

  ctx.fillStyle = '#9c6638';
  ctx.fillRect(0, 0, 512, 512);
  rctx.fillStyle = 'rgb(112,112,112)';
  rctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = 'rgb(138,138,138)';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * 512;
    const tone = Math.floor(rng() * 32) - 16;
    ctx.strokeStyle = `rgba(${86 + tone},${48 + Math.round(tone * 0.6)},${22 + Math.round(tone * 0.4)},${0.18 + rng() * 0.22})`;
    ctx.lineWidth = 1.5 + rng() * 3;
    const wave = 4 + rng() * 10;
    const phase = rng() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + Math.sin(phase) * wave, 340, y - Math.cos(phase) * wave, 512, y);
    ctx.stroke();

    const rv = 78 + Math.floor(rng() * 58);
    rctx.strokeStyle = `rgb(${rv},${rv},${rv})`;
    rctx.lineWidth = 2;
    rctx.beginPath();
    rctx.moveTo(0, y);
    rctx.bezierCurveTo(170, y + Math.sin(phase) * wave, 340, y - Math.cos(phase) * wave, 512, y);
    rctx.stroke();

    const bv = 112 + Math.floor(rng() * 44);
    bctx.strokeStyle = `rgb(${bv},${bv},${bv})`;
    bctx.lineWidth = 1.6;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.bezierCurveTo(170, y + Math.sin(phase) * wave, 340, y - Math.cos(phase) * wave, 512, y);
    bctx.stroke();
  }
  // Subtle plank seams
  for (let py = 0; py < 512; py += 128) {
    ctx.fillStyle = 'rgba(42,22,10,0.35)';
    ctx.fillRect(0, py, 512, 2);
    rctx.fillStyle = 'rgb(200,200,200)';
    rctx.fillRect(0, py, 512, 2);
    bctx.fillStyle = 'rgb(60,60,60)';
    bctx.fillRect(0, py, 512, 2);
  }
  return {
    map: finalizeTexture(c, maxAnisotropy, 1, 1, true),
    roughnessMap: finalizeTexture(rc, maxAnisotropy, 1, 1, false),
    bumpMap: finalizeTexture(bc, maxAnisotropy, 1, 1, false),
  };
}

/** Roughness map for wood plank floor & kitchen floor tiles */
export function createFloorRoughnessMap(maxAnisotropy: number, isKitchen: boolean): THREE.CanvasTexture {
  const rng = mulberry32(isKitchen ? 311 : 709);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  if (isKitchen) {
    ctx.fillStyle = 'rgb(96,96,96)';
    ctx.fillRect(0, 0, 256, 256);
    const step = 64;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const rv = (x + y) % 2 === 0 ? 74 : 94;
        ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
        ctx.fillRect(x * step + 3, y * step + 3, step - 6, step - 6);
        ctx.strokeStyle = 'rgb(215,215,215)';
        ctx.lineWidth = 3;
        ctx.strokeRect(x * step, y * step, step, step);
      }
    }
    return finalizeTexture(c, maxAnisotropy, 10, 3.6, false);
  }
  ctx.fillStyle = 'rgb(122,122,122)';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 64; i++) {
    const rv = 92 + Math.floor(rng() * 68);
    ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
    ctx.fillRect(0, i * 4, 256, 3);
  }
  return finalizeTexture(c, maxAnisotropy, 9, 3.4, false);
}

/** Staff-Only signage plaque on the swinging private kitchen door */
export function createStaffDoorSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#331914';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#e8b954';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 172);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd978';
  ctx.font = '700 48px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('KITCHEN · STAFF', 256, 78);
  ctx.fillStyle = '#f5e4c3';
  ctx.font = '600 26px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('AUTHORIZED BAKERS ONLY', 256, 134);
  return finalizeTexture(c, maxAnisotropy);
}

/** Subtle printed vinyl flex bump map for illuminated Golden Bakery signboards */
export function createVinylFlexBumpMap(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgb(128,128,128)';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgb(142,142,142)' : 'rgb(116,116,116)';
    ctx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 4) {
    ctx.fillStyle = 'rgba(150,150,150,0.35)';
    ctx.fillRect(x, 0, 1, 256);
  }
  return finalizeTexture(c, maxAnisotropy, 6, 1.5, false);
}

/** Subtle roughness variation map for exterior asphalt */
export function createAsphaltRoughnessMap(maxAnisotropy: number): THREE.CanvasTexture {
  const rng = mulberry32(4409);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgb(208,208,208)';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const v = 165 + Math.floor(rng() * 82);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(rng() * 256, rng() * 256, 3, 3);
  }
  return finalizeTexture(c, maxAnisotropy, 12, 1, false);
}

/** Golden Bakery delivery van side decal */
export function createDeliveryVanDecalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#faf3e4';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#8f3021';
  ctx.fillRect(0, 0, 512, 28);
  ctx.fillRect(0, 214, 512, 42);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#3b1812';
  ctx.font = '700 48px Georgia, serif';
  ctx.fillText('GOLDEN BAKERY', 256, 98);
  ctx.fillStyle = '#b86c20';
  ctx.font = '600 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('FRESH EXPRESS DELIVERY', 256, 158);
  ctx.fillStyle = '#ffe08a';
  ctx.font = '600 20px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('BREAD · CAKES · PASTRIES', 256, 235);
  return finalizeTexture(c, maxAnisotropy);
}

export function createLaceDoilyTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  // Scalloped white lace rim
  ctx.fillStyle = '#fffdf8';
  const cx = 128;
  const cy = 128;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 104, cy + Math.sin(a) * 104, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 104, 0, Math.PI * 2);
  ctx.fill();

  // Subtle perforated eyelet pattern
  ctx.fillStyle = 'rgba(210, 198, 178, 0.5)';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 98, cy + Math.sin(a) * 98, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(218, 204, 184, 0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 82, 0, Math.PI * 2);
  ctx.stroke();

  return finalizeTexture(c, maxAnisotropy);
}

export function createVisiCoolerHeaderTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, c.width, 0);
  grad.addColorStop(0, '#0f5c8a');
  grad.addColorStop(0.5, '#1987b8');
  grad.addColorStop(1, '#0f5c8a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = '#9fe2ff';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 44px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('CHILLED DRINKS', 256, 52);
  ctx.font = '600 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillStyle = '#d6f4ff';
  ctx.fillText('SODA · JUICE · WATER   ₹45', 256, 94);
  return finalizeTexture(c, maxAnisotropy);
}

export function createSoftShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, 'rgba(28, 18, 12, 0.5)');
  grad.addColorStop(0.55, 'rgba(28, 18, 12, 0.2)');
  grad.addColorStop(1, 'rgba(28, 18, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSteamSpriteTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 250, 240, 0.85)');
  grad.addColorStop(0.5, 'rgba(255, 244, 224, 0.35)');
  grad.addColorStop(1, 'rgba(255, 244, 224, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export type OrderBubbleKind =
  | 'bread'
  | 'cake'
  | 'parcel'
  | 'pay'
  | 'clear'
  | 'drink'
  | 'impatient'
  | 'happy';

export function createOrderBubbleTexture(
  kind: OrderBubbleKind,
  label: string,
  maxAnisotropy: number,
  speechText?: string,
): THREE.CanvasTexture {
  const hasSpeech = Boolean(speechText);
  const c = document.createElement('canvas');
  c.width = hasSpeech ? 384 : 256;
  c.height = hasSpeech ? 136 : 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  // Speech bubble pill
  const x = 12;
  const y = 8;
  const w = c.width - 24;
  const h = hasSpeech ? 94 : 84;
  const r = 24;

  const accentMap: Record<OrderBubbleKind, string> = {
    bread: '#d98a2b',
    cake: '#c94f6e',
    parcel: '#8b5e34',
    pay: '#2e7d4a',
    clear: '#3f6c8a',
    drink: '#1484b5',
    impatient: '#d64538',
    happy: '#2e8b57',
  };
  const accent = accentMap[kind];

  ctx.fillStyle = kind === 'impatient' ? '#fff3ef' : kind === 'happy' ? '#f2fff5' : '#fffaf0';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  const tailX = Math.round(c.width / 2);
  ctx.lineTo(tailX + 18, y + h);
  ctx.lineTo(tailX, y + h + 24);
  ctx.lineTo(tailX - 18, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Simple crisp geometric icon on left
  ctx.save();
  ctx.translate(hasSpeech ? 52 : 64, hasSpeech ? 55 : 52);
  if (kind === 'bread') {
    ctx.fillStyle = '#c87e2b';
    ctx.beginPath();
    ctx.ellipse(0, 4, 22, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7e4914';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-9, -6);
    ctx.lineTo(-4, 6);
    ctx.moveTo(4, -6);
    ctx.lineTo(9, 6);
    ctx.stroke();
  } else if (kind === 'cake') {
    ctx.fillStyle = '#f3d7b3';
    ctx.fillRect(-16, -2, 32, 16);
    ctx.fillStyle = '#f7a6b9';
    ctx.fillRect(-18, -10, 36, 11);
    ctx.fillStyle = '#d12f4f';
    ctx.beginPath();
    ctx.arc(0, -15, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'parcel') {
    ctx.fillStyle = '#b98852';
    ctx.fillRect(-14, -9, 28, 25);
    ctx.strokeStyle = '#6f4a23';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -9, 8, Math.PI, 0);
    ctx.stroke();
  } else if (kind === 'pay') {
    ctx.fillStyle = '#2e7d4a';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffaf0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 26px Arial, sans-serif';
    ctx.fillText('₹', 0, 2);
  } else if (kind === 'drink') {
    ctx.fillStyle = '#1484b5';
    ctx.fillRect(-9, -9, 18, 28);
    ctx.fillStyle = '#7ad4f7';
    ctx.fillRect(-9, -2, 18, 9);
    ctx.fillStyle = '#0d4d6e';
    ctx.fillRect(-5, -18, 10, 9);
  } else if (kind === 'impatient') {
    ctx.fillStyle = '#d64538';
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffaf0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 26px Arial, sans-serif';
    ctx.fillText('!', 0, 1);
  } else if (kind === 'happy') {
    ctx.fillStyle = '#2e8b57';
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fffaf0';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, 1);
    ctx.lineTo(-2, 7);
    ctx.lineTo(9, -6);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#3f6c8a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 4, 20, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#b9d6e8';
    ctx.beginPath();
    ctx.ellipse(0, 4, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (hasSpeech && speechText) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    if (label) {
      ctx.fillStyle = accent;
      ctx.font = '700 18px "JetBrains Mono", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(label, 86, 30);
    }
    ctx.fillStyle = '#2c1811';
    ctx.font = '700 20px "Noto Sans Malayalam", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(speechText, 86, label ? 64 : 55, c.width - 106);
  } else {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2c1811';
    ctx.font = '700 28px "Plus Jakarta Sans", Arial, sans-serif';
    ctx.fillText(label, 102, 54);
  }

  return finalizeTexture(c, maxAnisotropy);
}

export function createProgressBarCanvas(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 44;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, texture };
}

export function drawProgressBar(
  ctx: CanvasRenderingContext2D,
  texture: THREE.CanvasTexture,
  ratio: number,
  color: string,
  bgColor = 'rgba(34, 20, 14, 0.88)',
): void {
  const clamped = Math.max(0, Math.min(1, ratio));
  ctx.clearRect(0, 0, 256, 44);

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(4, 4, 248, 36, 18);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,235,195,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(4, 4, 248, 36, 18);
  ctx.stroke();

  if (clamped > 0.01) {
    ctx.fillStyle = color;
    const fillW = Math.max(20, Math.round(234 * clamped));
    ctx.beginPath();
    ctx.roundRect(11, 11, fillW, 22, 11);
    ctx.fill();
  }
  texture.needsUpdate = true;
}

export function createSkyGradientTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#78aad4');
  grad.addColorStop(0.45, '#b8d3e3');
  grad.addColorStop(0.76, '#f4dec0');
  grad.addColorStop(1, '#e8cfa9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRivalSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, '#1e2748');
  grad.addColorStop(0.5, '#2b1e3f');
  grad.addColorStop(1, '#1a2038');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = '#d9b066';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, c.width - 28, c.height - 28);
  ctx.strokeStyle = 'rgba(232, 92, 114, 0.75)';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, c.width - 56, c.height - 56);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe29c';
  ctx.font = '700 88px Georgia, serif';
  ctx.fillText('ROYAL OVEN', c.width / 2, 116);

  ctx.fillStyle = '#f2c7cf';
  ctx.font = '600 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('BAKERY & PASTRY  ·  COMPETITOR', c.width / 2, 192);

  return finalizeTexture(c, maxAnisotropy);
}

export function createRivalAwningTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const stripes = 8;
  const sw = c.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#6e2438' : '#efe7de';
    ctx.fillRect(i * sw, 0, sw, c.height);
  }
  const tex = finalizeTexture(c, maxAnisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

/** Veined warm ivory Carrara marble map + glossy roughness map for bakery counters */
export function createMarbleMaps(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f5efe6';
  ctx.fillRect(0, 0, size, size);

  // Subtle warm clouded mottling
  for (let i = 0; i < 40; i++) {
    const x = ((i * 67) % size);
    const y = ((i * 113) % size);
    const r = 18 + (i % 5) * 10;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(218, 206, 192, 0.24)' : 'rgba(255, 252, 246, 0.3)');
    grad.addColorStop(1, 'rgba(245, 239, 230, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Organic diagonal marble veins
  ctx.lineCap = 'round';
  for (let v = 0; v < 9; v++) {
    ctx.beginPath();
    let vx = (v * 34) % size;
    let vy = 0;
    ctx.moveTo(vx, vy);
    for (let s = 1; s <= 10; s++) {
      vy = (s / 10) * size;
      vx += Math.sin(s * 1.3 + v * 2.1) * 18 + 8;
      ctx.lineTo(vx % size, vy);
    }
    ctx.strokeStyle = v % 3 === 0 ? 'rgba(138, 124, 110, 0.36)' : 'rgba(176, 162, 146, 0.22)';
    ctx.lineWidth = v % 3 === 0 ? 2.4 : 1.1;
    ctx.stroke();
  }

  // Roughness map (polished marble with faint vein roughness variation)
  const rc = document.createElement('canvas');
  rc.width = size;
  rc.height = size;
  const rctx = rc.getContext('2d')!;
  rctx.fillStyle = '#383838';
  rctx.fillRect(0, 0, size, size);
  rctx.strokeStyle = '#5c5c5c';
  rctx.lineWidth = 2;
  for (let v = 0; v < 9; v++) {
    rctx.beginPath();
    let vx = (v * 34) % size;
    rctx.moveTo(vx, 0);
    for (let s = 1; s <= 10; s++) {
      vx += Math.sin(s * 1.3 + v * 2.1) * 18 + 8;
      rctx.lineTo(vx % size, (s / 10) * size);
    }
    rctx.stroke();
  }

  const map = finalizeTexture(c, maxAnisotropy);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1);

  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 1);
  return { map, roughnessMap };
}

/** Glossy swirled piping ridges bump map for cakes & cupcakes */
export function createFrostingBumpMap(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 8) {
    const grad = ctx.createLinearGradient(0, y, 0, y + 8);
    grad.addColorStop(0, '#5a5a5a');
    grad.addColorStop(0.5, '#d8d8d8');
    grad.addColorStop(1, '#5a5a5a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, size, 8);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = Math.min(2, maxAnisotropy);
  return tex;
}

/** Faint cool condensation droplets & misty sheen for the Cold-Drinks Fridge glass door */
export function createCondensationTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  // Soft cool mist near edges and bottom
  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, 'rgba(215, 244, 255, 0.22)');
  grad.addColorStop(0.42, 'rgba(215, 244, 255, 0.04)');
  grad.addColorStop(0.84, 'rgba(205, 240, 255, 0.14)');
  grad.addColorStop(1, 'rgba(195, 236, 255, 0.34)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Diagonal glass reflection glint
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.lineTo(74, 0);
  ctx.lineTo(18, c.height);
  ctx.lineTo(-10, c.height);
  ctx.closePath();
  ctx.fill();

  // Tiny condensation droplets along lower & side panes
  for (let i = 0; i < 64; i++) {
    const x = (i * 47 + 13) % c.width;
    const band = i % 3 === 0 ? c.height * 0.72 : i % 3 === 1 ? 18 : 20;
    const y = i % 3 === 0 ? band + ((i * 29) % 98) : ((i * 61) % c.height);
    const r = 1.1 + (i % 4) * 0.65;
    ctx.fillStyle = 'rgba(240, 252, 255, 0.42)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(c, maxAnisotropy);
}

/** Soft linear alpha fade used for warm pendant light cones & front window sun shafts */
export function createLightConeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, 'rgba(255, 240, 195, 0.48)');
  grad.addColorStop(0.55, 'rgba(255, 232, 175, 0.16)');
  grad.addColorStop(1, 'rgba(255, 224, 155, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Baked-style soft ambient occlusion gradient strip for wall-floor seams */
export function createAoEdgeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, 'rgba(28, 18, 12, 0.34)');
  grad.addColorStop(0.45, 'rgba(28, 18, 12, 0.12)');
  grad.addColorStop(1, 'rgba(28, 18, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
