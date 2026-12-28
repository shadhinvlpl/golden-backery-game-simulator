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
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3f434a';
  ctx.fillRect(0, 0, 512, 256);

  // Aggregate noise speckles
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 256;
    const v = 50 + Math.floor(Math.random() * 36);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Shoulder lines
  ctx.fillStyle = '#e5e0d5';
  ctx.fillRect(0, 14, 512, 6);
  ctx.fillRect(0, 236, 512, 6);

  // Center dashed yellow line
  ctx.fillStyle = '#ecc258';
  ctx.fillRect(40, 123, 180, 10);
  ctx.fillRect(290, 123, 180, 10);

  return finalizeTexture(c, maxAnisotropy, 10, 1);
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

export function createOrderBubbleTexture(
  kind: 'bread' | 'cake' | 'parcel' | 'pay' | 'clear',
  label: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 128);

  // Speech bubble pill
  const x = 14;
  const y = 10;
  const w = 228;
  const h = 84;
  const r = 24;

  const accentMap = {
    bread: '#d98a2b',
    cake: '#c94f6e',
    parcel: '#8b5e34',
    pay: '#2e7d4a',
    clear: '#3f6c8a',
  };
  const accent = accentMap[kind];

  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(148, y + h);
  ctx.lineTo(128, 118);
  ctx.lineTo(108, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Simple crisp geometric icon on left
  ctx.save();
  ctx.translate(64, 52);
  if (kind === 'bread') {
    ctx.fillStyle = '#c87e2b';
    ctx.beginPath();
    ctx.ellipse(0, 4, 24, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7e4914';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, -6);
    ctx.lineTo(-4, 6);
    ctx.moveTo(4, -6);
    ctx.lineTo(10, 6);
    ctx.stroke();
  } else if (kind === 'cake') {
    ctx.fillStyle = '#f3d7b3';
    ctx.fillRect(-18, -2, 36, 18);
    ctx.fillStyle = '#f7a6b9';
    ctx.fillRect(-20, -10, 40, 12);
    ctx.fillStyle = '#d12f4f';
    ctx.beginPath();
    ctx.arc(0, -16, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'parcel') {
    ctx.fillStyle = '#b98852';
    ctx.fillRect(-15, -10, 30, 28);
    ctx.strokeStyle = '#6f4a23';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -10, 9, Math.PI, 0);
    ctx.stroke();
  } else if (kind === 'pay') {
    ctx.fillStyle = '#2e7d4a';
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffaf0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 28px Arial, sans-serif';
    ctx.fillText('₹', 0, 2);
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

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2c1811';
  ctx.font = '700 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(label, 102, 54);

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
