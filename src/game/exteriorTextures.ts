import * as THREE from 'three';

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

function finalizeTex(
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
  tex.anisotropy = Math.max(1, Math.min(4, maxAnisotropy));
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

function drawWheatEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 36);
  ctx.lineTo(0, -30);
  ctx.stroke();
  for (const y of [-18, -6, 6, 18]) {
    ctx.beginPath();
    ctx.ellipse(-10, y, 8, 4.4, -0.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(10, y, 8, 4.4, 0.58, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(0, -30, 5, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStarBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  pts: number,
  color: string,
): void {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < pts * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / pts - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/** Kerala / Mangalore terracotta clay roof tiles (color + linear bump & roughness maps) */
export function createRoofTileMaps(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const rng = mulberry32(2027);
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const bc = document.createElement('canvas');
  bc.width = size;
  bc.height = size;
  const bctx = bc.getContext('2d')!;

  const rc = document.createElement('canvas');
  rc.width = size;
  rc.height = size;
  const rctx = rc.getContext('2d')!;

  ctx.fillStyle = '#5d2618';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = 'rgb(70,70,70)';
  bctx.fillRect(0, 0, size, size);
  rctx.fillStyle = 'rgb(215,215,215)';
  rctx.fillRect(0, 0, size, size);

  const cols = 8;
  const rows = 8;
  const tw = size / cols;
  const th = size / rows;
  const palette = ['#a84127', '#b5492c', '#983820', '#bd5232', '#8f331d', '#b04528'];

  for (let r = 0; r < rows; r++) {
    const offsetX = (r % 2) * (tw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * tw + offsetX;
      const y = r * th;
      const baseHex = palette[Math.floor(rng() * palette.length)];

      // Curved barrel-tile horizontal shading
      const tg = ctx.createLinearGradient(x, y, x + tw, y);
      tg.addColorStop(0, '#5a1f12');
      tg.addColorStop(0.28, baseHex);
      tg.addColorStop(0.55, '#c95c39');
      tg.addColorStop(0.84, baseHex);
      tg.addColorStop(1, '#4c1a0f');
      ctx.fillStyle = tg;
      ctx.fillRect(x + 1, y, tw - 2, th);

      // Subtle overlapping eave shadow at bottom of each course
      const sg = ctx.createLinearGradient(x, y + th - 14, x, y + th);
      sg.addColorStop(0, 'rgba(30,8,4,0)');
      sg.addColorStop(1, 'rgba(26,6,3,0.62)');
      ctx.fillStyle = sg;
      ctx.fillRect(x, y + th - 14, tw, 14);

      // Subtle terracotta weathering speckle
      for (let s = 0; s < 5; s++) {
        ctx.fillStyle = rng() > 0.5 ? 'rgba(255,205,165,0.08)' : 'rgba(40,12,6,0.12)';
        ctx.fillRect(x + rng() * tw, y + rng() * th, 3 + rng() * 5, 2 + rng() * 4);
      }

      // Curved lip arc highlight
      ctx.fillStyle = 'rgba(235, 142, 92, 0.24)';
      ctx.beginPath();
      ctx.arc(x + tw * 0.5, y + th - 3, tw * 0.34, Math.PI, 0);
      ctx.fill();

      // Bump channel: rounded ridge along each barrel tile
      const bg = bctx.createLinearGradient(x, y, x + tw, y);
      bg.addColorStop(0, 'rgb(40,40,40)');
      bg.addColorStop(0.5, 'rgb(235,235,235)');
      bg.addColorStop(1, 'rgb(40,40,40)');
      bctx.fillStyle = bg;
      bctx.fillRect(x + 1, y, tw - 2, th - 4);
      bctx.fillStyle = 'rgb(25,25,25)';
      bctx.fillRect(x, y + th - 4, tw, 4);

      // Roughness variation (matte baked clay with slight sheen on crest)
      const rv = 158 + Math.floor(rng() * 42);
      rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rctx.fillRect(x + 2, y + 2, tw - 4, th - 6);
    }
  }

  return {
    map: finalizeTex(c, maxAnisotropy, 9, 4, true),
    bumpMap: finalizeTex(bc, maxAnisotropy, 9, 4, false),
    roughnessMap: finalizeTex(rc, maxAnisotropy, 9, 4, false),
  };
}

/** Dressed granite / warm laterite stone plinth texture for solid exterior dado & compound wall */
export function createStoneDadoTexture(maxAnisotropy: number, repeatX = 8, repeatY = 1): THREE.CanvasTexture {
  const rng = mulberry32(7711);
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#473d35';
  ctx.fillRect(0, 0, w, h);

  const rows = 4;
  const cols = 6;
  const bw = w / cols;
  const bh = h / rows;
  const stones = ['#6e6053', '#7a6b5c', '#63564b', '#847463', '#5c4f45'];

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (bw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * bw + off + 3;
      const y = r * bh + 3;
      ctx.fillStyle = stones[Math.floor(rng() * stones.length)];
      ctx.fillRect(x, y, bw - 6, bh - 6);
      // Top bevel highlight + bottom shadow
      ctx.fillStyle = 'rgba(255,244,225,0.14)';
      ctx.fillRect(x, y, bw - 6, 4);
      ctx.fillStyle = 'rgba(20,14,10,0.22)';
      ctx.fillRect(x, y + bh - 10, bw - 6, 4);
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = rng() > 0.5 ? 'rgba(255,248,235,0.06)' : 'rgba(24,18,14,0.09)';
        ctx.fillRect(x + rng() * (bw - 12), y + rng() * (bh - 12), 4 + rng() * 6, 3 + rng() * 4);
      }
    }
  }
  return finalizeTex(c, maxAnisotropy, repeatX, repeatY, true);
}

/** Rich luminous golden signboard texture for "GOLDEN BAKERY" main & side branding */
export function createGoldenBrandSignTexture(
  maxAnisotropy: number,
  subtitle = 'FRESH HOT CAKES  ·  PUFFS  ·  SNACKS  ·  TEA',
  width = 1280,
  height = 280,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;

  // Rich brushed golden metallic gradient background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#f3c143');
  bg.addColorStop(0.28, '#ffe285');
  bg.addColorStop(0.54, '#e6ab2a');
  bg.addColorStop(0.78, '#ffdc73');
  bg.addColorStop(1, '#c88615');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Warm central radial spotlight glow
  const rad = ctx.createRadialGradient(width / 2, height * 0.45, 30, width / 2, height * 0.5, width * 0.48);
  rad.addColorStop(0, 'rgba(255, 252, 232, 0.52)');
  rad.addColorStop(1, 'rgba(255, 224, 120, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, width, height);

  // Subtle metallic brushed horizontal shimmer lines
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  for (let y = 0; y < height; y += 6) {
    ctx.fillRect(0, y, width, 1.5);
  }

  // Ornate royal maroon & dark espresso double border
  ctx.strokeStyle = '#4f1b10';
  ctx.lineWidth = Math.max(8, Math.round(height * 0.048));
  ctx.strokeRect(12, 12, width - 24, height - 24);
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, width - 52, height - 52);

  // Corner decorative rivets
  for (const [cx, cy] of [
    [38, 38],
    [width - 38, 38],
    [38, height - 38],
    [width - 38, height - 38],
  ]) {
    ctx.fillStyle = '#5c1d10';
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0a8';
    ctx.beginPath();
    ctx.arc(cx - 1.5, cy - 1.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wheat emblems flanking brand headline
  const embScale = height / 195;
  drawWheatEmblem(ctx, width * 0.095, height * 0.5, embScale, '#5c1e11');
  drawWheatEmblem(ctx, width * 0.905, height * 0.5, embScale, '#5c1e11');

  // Prominent headline: "GOLDEN BAKERY"
  const titleSize = Math.round(Math.min(height * 0.42, width * 0.092));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${titleSize}px Georgia, "Times New Roman", serif`;
  ctx.fillStyle = 'rgba(255, 248, 210, 0.72)';
  ctx.fillText('GOLDEN BAKERY', width / 2, height * 0.44 + 3);
  ctx.fillStyle = '#3d150c';
  ctx.fillText('GOLDEN BAKERY', width / 2, height * 0.44);

  // Rich maroon ribbon holding subtitle
  const barW = Math.min(width * 0.76, width - 190);
  const barH = Math.round(height * 0.19);
  const barY = Math.round(height * 0.69);
  ctx.fillStyle = '#4f1b10';
  ctx.fillRect((width - barW) / 2, barY, barW, barH);
  ctx.strokeStyle = '#ffdf7a';
  ctx.lineWidth = 2;
  ctx.strokeRect((width - barW) / 2 + 3, barY + 3, barW - 6, barH - 6);

  ctx.fillStyle = '#ffe9a3';
  const subSize = Math.max(15, Math.round(barH * 0.48));
  ctx.font = `700 ${subSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(subtitle, width / 2, barY + barH / 2 + 1);

  return finalizeTex(c, maxAnisotropy);
}

/** Golden sign header for side Drive-Thru / Parcel Takeaway window */
export function createDriveThruSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 176;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, c.width, 0);
  grad.addColorStop(0, '#c88416');
  grad.addColorStop(0.5, '#ffdf78');
  grad.addColorStop(1, '#c88416');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = '#4b1a0f';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#3c130a';
  ctx.font = '800 50px Georgia, serif';
  ctx.fillText('PARCEL & DRIVE-THRU', c.width / 2, 68);

  ctx.fillStyle = '#4b1a0f';
  ctx.fillRect(114, 108, 540, 40);
  ctx.fillStyle = '#ffeaa1';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('HOT PUFFS · CAKES · EXPRESS TAKEAWAY', c.width / 2, 128);
  return finalizeTex(c, maxAnisotropy);
}

/** Entrance gate arch plaque */
export function createGateArchTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 180;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, c.width, 0);
  grad.addColorStop(0, '#3a150e');
  grad.addColorStop(0.5, '#592014');
  grad.addColorStop(1, '#3a150e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = '#f5cb5c';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  drawStarBurst(ctx, 84, 90, 24, 10, 8, '#ffd96b');
  drawStarBurst(ctx, c.width - 84, 90, 24, 10, 8, '#ffd96b');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe07c';
  ctx.font = '800 66px Georgia, serif';
  ctx.fillText('GOLDEN BAKERY', c.width / 2, 74);
  ctx.fillStyle = '#fff0c7';
  ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('WELCOME · FRESHLY BAKED EVERY HOUR', c.width / 2, 132);
  return finalizeTex(c, maxAnisotropy);
}

export type FoodPosterKind = 'cakes' | 'puffs' | 'snacks' | 'tea';

/** Rich, appetizing, framed bakery food photo-style poster CanvasTexture */
export function createFoodPosterTexture(kind: FoodPosterKind, maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 640;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const theme: Record<FoodPosterKind, { bgTop: string; bgBot: string; bokeh: string; badge: string; title: string; sub: string; price: string }> = {
    cakes: {
      bgTop: '#3e1a24',
      bgBot: '#1d0b11',
      bokeh: 'rgba(255, 198, 128, 0.22)',
      badge: 'SIGNATURE',
      title: 'FRESH CAKES',
      sub: 'Truffle · Red Velvet · Custom',
      price: 'FROM ₹265',
    },
    puffs: {
      bgTop: '#4e2712',
      bgBot: '#241006',
      bokeh: 'rgba(255, 210, 120, 0.24)',
      badge: 'HOT & FLAKY',
      title: 'GOLDEN PUFFS',
      sub: 'Egg · Veg · Chicken · Masala',
      price: 'HOT ₹65',
    },
    snacks: {
      bgTop: '#362316',
      bgBot: '#1b1109',
      bokeh: 'rgba(255, 186, 98, 0.22)',
      badge: 'BAKERY FRESH',
      title: 'CRISPY SNACKS',
      sub: 'Samosa · Donuts · Croissants',
      price: 'FROM ₹55',
    },
    tea: {
      bgTop: '#263428',
      bgBot: '#121912',
      bokeh: 'rgba(255, 224, 152, 0.2)',
      badge: 'BREW BAR',
      title: 'CHAI & COFFEE',
      sub: 'Masala Tea · Cold Coffee',
      price: 'FROM ₹45',
    },
  };
  const t = theme[kind];

  // Rich studio backdrop gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, t.bgTop);
  grad.addColorStop(0.62, t.bgBot);
  grad.addColorStop(1, '#120906');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Warm studio bokeh lights behind food hero
  const bokehSpecs = [
    [90, 170, 56],
    [418, 152, 68],
    [256, 230, 118],
    [130, 320, 42],
    [390, 304, 48],
  ];
  for (const [bx, by, br] of bokehSpecs) {
    const bg = ctx.createRadialGradient(bx, by, 4, bx, by, br);
    bg.addColorStop(0, t.bokeh);
    bg.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft wooden tabletop surface
  const tableGrad = ctx.createLinearGradient(0, 360, 0, 490);
  tableGrad.addColorStop(0, '#5e3820');
  tableGrad.addColorStop(0.35, '#422514');
  tableGrad.addColorStop(1, '#261409');
  ctx.fillStyle = tableGrad;
  ctx.fillRect(0, 365, w, 110);

  // Hero food illustration
  if (kind === 'cakes') {
    // Contact shadow & marble cake stand
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(256, 428, 148, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8dfd2';
    ctx.beginPath();
    ctx.ellipse(256, 412, 138, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff9f0';
    ctx.beginPath();
    ctx.ellipse(256, 405, 132, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    // Lower tier chocolate sponge + cream
    const chocoG = ctx.createLinearGradient(148, 270, 364, 270);
    chocoG.addColorStop(0, '#361910');
    chocoG.addColorStop(0.42, '#5c2e1c');
    chocoG.addColorStop(1, '#2c120b');
    ctx.fillStyle = chocoG;
    ctx.fillRect(148, 290, 216, 112);
    ctx.beginPath();
    ctx.ellipse(256, 290, 108, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pink strawberry cream layer
    ctx.fillStyle = '#f28fa8';
    ctx.fillRect(148, 342, 216, 18);
    // Glossy dark ganache drip
    ctx.fillStyle = '#240f09';
    for (let i = 0; i < 7; i++) {
      const dx = 160 + i * 32;
      const dh = 24 + (i % 3) * 18;
      ctx.beginPath();
      ctx.roundRect(dx - 9, 286, 18, dh, 9);
      ctx.fill();
    }
    // Upper tier cream cake
    ctx.fillStyle = '#fff3e0';
    ctx.fillRect(190, 200, 132, 92);
    ctx.beginPath();
    ctx.ellipse(256, 200, 66, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Piped rosettes & glossy cherries
    for (let i = 0; i < 5; i++) {
      const rx = 204 + i * 26;
      ctx.fillStyle = '#fffaf2';
      ctx.beginPath();
      ctx.arc(rx, 196, 11, 0, Math.PI * 2);
      ctx.fill();
      if (i % 2 === 0) {
        ctx.fillStyle = '#c81f37';
        ctx.beginPath();
        ctx.arc(rx, 182, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.arc(rx - 3, 179, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Gold cake topper sparkle
    drawStarBurst(ctx, 256, 146, 20, 8, 5, '#ffd85e');
    ctx.fillStyle = '#ffd85e';
    ctx.fillRect(254, 158, 4, 30);
  } else if (kind === 'puffs') {
    // Wooden serving platter
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(256, 424, 164, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9c6434';
    ctx.beginPath();
    ctx.ellipse(256, 408, 160, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b97b45';
    ctx.beginPath();
    ctx.ellipse(256, 401, 152, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3 Golden flaky layered Kerala puffs
    const drawPuff = (px: number, py: number, s: number, rot: number) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.scale(s, s);
      // Flaky puff base shadow
      ctx.fillStyle = '#6b320e';
      ctx.beginPath();
      ctx.moveTo(-78, 32);
      ctx.lineTo(78, 32);
      ctx.lineTo(62, -16);
      ctx.lineTo(-62, -16);
      ctx.closePath();
      ctx.fill();
      // Flaky layers
      const colors = ['#b35d1e', '#d6822d', '#e8a243', '#f2bd5c'];
      colors.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.roundRect(-72 + i * 5, 16 - i * 16, 144 - i * 10, 22, 8);
        ctx.fill();
      });
      // Glossy egg-wash top dome
      const topG = ctx.createRadialGradient(-10, -34, 6, 0, -24, 62);
      topG.addColorStop(0, '#ffe08a');
      topG.addColorStop(0.55, '#d47c24');
      topG.addColorStop(1, '#8c4110');
      ctx.fillStyle = topG;
      ctx.beginPath();
      ctx.ellipse(0, -28, 60, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sesame / spice flecks
      ctx.fillStyle = '#fff3cf';
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.ellipse(-34 + i * 10, -28 + ((i % 3) - 1) * 7, 3, 1.8, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    drawPuff(180, 355, 0.85, -0.1);
    drawPuff(332, 350, 0.86, 0.08);
    drawPuff(256, 294, 0.96, 0.02);

    // Small red ketchup dip cup
    ctx.fillStyle = '#fff5ea';
    ctx.beginPath();
    ctx.roundRect(352, 360, 58, 42, 8);
    ctx.fill();
    ctx.fillStyle = '#c92a22';
    ctx.beginPath();
    ctx.ellipse(381, 364, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'snacks') {
    // Ceramic platter
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(256, 424, 166, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2ece1';
    ctx.beginPath();
    ctx.ellipse(256, 405, 160, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    // Golden triangular samosa pair (left)
    for (const [sx, sy, rot] of [
      [172, 336, -0.14],
      [212, 356, 0.16],
    ]) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      const sg = ctx.createLinearGradient(-44, 24, 44, -44);
      sg.addColorStop(0, '#a65718');
      sg.addColorStop(0.55, '#e8a238');
      sg.addColorStop(1, '#ffd470');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(-48, 36);
      ctx.lineTo(48, 36);
      ctx.lineTo(4, -52);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Glazed pink-frosted donut with colorful sprinkles (right front)
    ctx.fillStyle = '#c97c36';
    ctx.beginPath();
    ctx.ellipse(326, 360, 62, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f07198';
    ctx.beginPath();
    ctx.ellipse(326, 349, 58, 27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2ece1';
    ctx.beginPath();
    ctx.ellipse(326, 349, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    const spr = ['#ffe066', '#ffffff', '#6ed4f5', '#ff9f43'];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ctx.fillStyle = spr[i % spr.length];
      ctx.beginPath();
      ctx.arc(326 + Math.cos(a) * 38, 349 + Math.sin(a) * 16, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Buttery golden croissant (top center)
    const cg = ctx.createRadialGradient(256, 252, 10, 256, 260, 82);
    cg.addColorStop(0, '#ffe082');
    cg.addColorStop(0.65, '#cf7a24');
    cg.addColorStop(1, '#8c4212');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(256, 290, 74, Math.PI * 1.12, Math.PI * 1.88);
    ctx.lineTo(310, 286);
    ctx.arc(256, 304, 44, Math.PI * 1.9, Math.PI * 1.1, true);
    ctx.closePath();
    ctx.fill();
  } else {
    // Saucer + ceramic cup of steaming masala chai
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(246, 424, 146, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4eee2';
    ctx.beginPath();
    ctx.ellipse(246, 405, 134, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Handle
    ctx.strokeStyle = '#f4eee2';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(318, 336, 34, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    // Cup body
    const cupG = ctx.createLinearGradient(166, 260, 326, 260);
    cupG.addColorStop(0, '#d8cbb8');
    cupG.addColorStop(0.45, '#fffaf0');
    cupG.addColorStop(1, '#c4b49e');
    ctx.fillStyle = cupG;
    ctx.beginPath();
    ctx.roundRect(166, 262, 160, 144, [8, 8, 64, 64]);
    ctx.fill();
    // Golden band around cup
    ctx.fillStyle = '#c8922f';
    ctx.fillRect(168, 298, 156, 10);
    // Warm milky masala chai liquid surface
    const teaG = ctx.createRadialGradient(246, 264, 10, 246, 264, 76);
    teaG.addColorStop(0, '#e8b36b');
    teaG.addColorStop(0.6, '#b86d2a');
    teaG.addColorStop(1, '#7a3f14');
    ctx.fillStyle = teaG;
    ctx.beginPath();
    ctx.ellipse(246, 266, 74, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    // Delicate curling steam wisps
    ctx.strokeStyle = 'rgba(255, 248, 232, 0.56)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    for (const sx of [214, 248, 282]) {
      ctx.beginPath();
      ctx.moveTo(sx, 238);
      ctx.bezierCurveTo(sx - 18, 204, sx + 18, 178, sx - 6, 142);
      ctx.stroke();
    }
    // Crisp golden bakery biscuits on side of saucer
    ctx.fillStyle = '#d48d3c';
    ctx.beginPath();
    ctx.ellipse(134, 396, 36, 15, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e5a452';
    ctx.beginPath();
    ctx.ellipse(146, 386, 36, 15, -0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glossy soft vignette frame highlight
  ctx.strokeStyle = '#e5b84b';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.strokeStyle = '#fff2c2';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Top badge ribbon
  ctx.fillStyle = '#e9b942';
  ctx.beginPath();
  ctx.roundRect(146, 44, 220, 42, 6);
  ctx.fill();
  ctx.fillStyle = '#3b150c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(t.badge, w / 2, 65);

  // Bottom typography band
  const bandG = ctx.createLinearGradient(0, 468, 0, h - 18);
  bandG.addColorStop(0, '#44190f');
  bandG.addColorStop(1, '#260d07');
  ctx.fillStyle = bandG;
  ctx.fillRect(24, 468, w - 48, h - 492);
  ctx.strokeStyle = '#e5b84b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(46, 468);
  ctx.lineTo(w - 46, 468);
  ctx.stroke();

  ctx.fillStyle = '#ffe07a';
  ctx.font = '800 46px Georgia, serif';
  ctx.fillText(t.title, w / 2, 514);
  ctx.fillStyle = '#f8e9cb';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(t.sub, w / 2, 556);
  ctx.fillStyle = '#e9b942';
  ctx.beginPath();
  ctx.roundRect(166, 578, 180, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#2d1109';
  ctx.font = '800 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(t.price, w / 2, 596);

  return finalizeTex(c, maxAnisotropy);
}
