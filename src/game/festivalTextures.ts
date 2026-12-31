import * as THREE from 'three';
import { FestivalThemeId } from '../types/game';

function finalizeTexture(canvas: HTMLCanvasElement, maxAnisotropy: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  color: string,
): void {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawCrescent(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, bg: string): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + r * 0.36, cy - r * 0.14, r * 0.82, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.restore();
}

function drawDiyaIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number): void {
  ctx.save();
  // Glow halo
  const grad = ctx.createRadialGradient(cx, cy - s * 0.55, s * 0.1, cx, cy - s * 0.55, s * 1.15);
  grad.addColorStop(0, 'rgba(255, 224, 102, 0.85)');
  grad.addColorStop(1, 'rgba(255, 160, 40, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy - s * 0.55, s * 1.15, 0, Math.PI * 2);
  ctx.fill();
  // Terracotta bowl
  ctx.fillStyle = '#c85a22';
  ctx.beginPath();
  ctx.ellipse(cx, cy + s * 0.12, s * 0.78, s * 0.34, 0, 0, Math.PI);
  ctx.lineTo(cx - s * 0.78, cy + s * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e58e35';
  ctx.beginPath();
  ctx.ellipse(cx, cy + s * 0.12, s * 0.78, s * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Flame
  ctx.fillStyle = '#ff9914';
  ctx.beginPath();
  ctx.moveTo(cx, cy - s * 0.95);
  ctx.quadraticCurveTo(cx + s * 0.34, cy - s * 0.35, cx, cy + s * 0.08);
  ctx.quadraticCurveTo(cx - s * 0.34, cy - s * 0.35, cx, cy - s * 0.95);
  ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.moveTo(cx, cy - s * 0.62);
  ctx.quadraticCurveTo(cx + s * 0.16, cy - s * 0.25, cx, cy + s * 0.02);
  ctx.quadraticCurveTo(cx - s * 0.16, cy - s * 0.25, cx, cy - s * 0.62);
  ctx.fill();
  ctx.restore();
}

function drawCakeIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, frosting: string, base: string): void {
  ctx.save();
  // Plate
  ctx.fillStyle = '#f5e8d0';
  ctx.beginPath();
  ctx.ellipse(cx, cy + s * 0.62, s * 0.95, s * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lower tier
  ctx.fillStyle = base;
  ctx.fillRect(cx - s * 0.7, cy + s * 0.05, s * 1.4, s * 0.56);
  ctx.fillStyle = frosting;
  ctx.fillRect(cx - s * 0.72, cy + s * 0.02, s * 1.44, s * 0.18);
  // Upper tier
  ctx.fillStyle = base;
  ctx.fillRect(cx - s * 0.45, cy - s * 0.42, s * 0.9, s * 0.44);
  ctx.fillStyle = frosting;
  ctx.fillRect(cx - s * 0.47, cy - s * 0.46, s * 0.94, s * 0.16);
  // Candle + flame
  ctx.fillStyle = '#ffe599';
  ctx.fillRect(cx - s * 0.05, cy - s * 0.82, s * 0.1, s * 0.36);
  ctx.fillStyle = '#ff981a';
  ctx.beginPath();
  ctx.arc(cx, cy - s * 0.9, s * 0.085, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBalloonIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,232,175,0.75)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx, cy + r * 1.15);
  ctx.quadraticCurveTo(cx + r * 0.25, cy + r * 1.8, cx - r * 0.15, cy + r * 2.3);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.86, r * 1.08, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.28, cy - r * 0.34, r * 0.2, r * 0.36, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLampIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number): void {
  ctx.save();
  ctx.fillStyle = '#d49d2a';
  // Base + stem + top bowl
  ctx.beginPath();
  ctx.ellipse(cx, cy + s * 0.82, s * 0.45, s * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - s * 0.08, cy - s * 0.2, s * 0.16, s * 1.02);
  ctx.beginPath();
  ctx.ellipse(cx, cy - s * 0.2, s * 0.48, s * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Two side flames
  for (const dx of [-0.42, 0.42]) {
    ctx.fillStyle = '#ff9814';
    ctx.beginPath();
    ctx.moveTo(cx + s * dx, cy - s * 0.65);
    ctx.quadraticCurveTo(cx + s * (dx + 0.14), cy - s * 0.36, cx + s * dx, cy - s * 0.2);
    ctx.quadraticCurveTo(cx + s * (dx - 0.14), cy - s * 0.36, cx + s * dx, cy - s * 0.65);
    ctx.fill();
  }
  ctx.restore();
}

function drawFlowerCluster(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, center: string): void {
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r * 0.65, cy + Math.sin(a) * r * 0.65, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = center;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createFestivalRoofBannerTexture(
  theme: Exclude<FestivalThemeId, 'regular'>,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 192;
  const ctx = c.getContext('2d')!;

  const palettes: Record<
    Exclude<FestivalThemeId, 'regular'>,
    { bg1: string; bg2: string; border: string; title: string; sub: string; titleColor: string; subColor: string }
  > = {
    new_year: {
      bg1: '#14110f',
      bg2: '#2d2010',
      border: '#f3c653',
      title: 'HAPPY NEW YEAR',
      sub: 'GOLDEN BAKERY · SPECIAL CAKE OFFER 20% OFF',
      titleColor: '#ffe07d',
      subColor: '#fff4d6',
    },
    christmas: {
      bg1: '#7a171c',
      bg2: '#144d2d',
      border: '#f6d170',
      title: 'MERRY CHRISTMAS',
      sub: 'PLUM CAKE SPECIAL · GOLDEN BAKERY',
      titleColor: '#fff4d6',
      subColor: '#ffd97a',
    },
    onam: {
      bg1: '#fbf5e6',
      bg2: '#f3e5c0',
      border: '#c98e1e',
      title: 'HAPPY ONAM',
      sub: 'ONAM SADYA & PAYASAM SNACKS · GOLDEN BAKERY',
      titleColor: '#7a3f0e',
      subColor: '#3a662b',
    },
    eid: {
      bg1: '#0a4a33',
      bg2: '#11694a',
      border: '#f2ca5b',
      title: 'EID MUBARAK',
      sub: 'SPECIAL SWEETS & DATES CAKE · GOLDEN BAKERY',
      titleColor: '#ffe596',
      subColor: '#eafdf3',
    },
    vishu: {
      bg1: '#6e310c',
      bg2: '#a85a10',
      border: '#ffd64d',
      title: 'HAPPY VISHU',
      sub: 'VISHU SPECIAL SWEETS · GOLDEN BAKERY',
      titleColor: '#ffe875',
      subColor: '#fff5dc',
    },
    diwali: {
      bg1: '#541224',
      bg2: '#8a231c',
      border: '#ffcb47',
      title: 'HAPPY DIWALI',
      sub: 'GIFT BOX OFFERS · GOLDEN BAKERY',
      titleColor: '#ffe27a',
      subColor: '#fff1d1',
    },
  };

  const p = palettes[theme];
  const grad = ctx.createLinearGradient(0, 0, c.width, 0);
  grad.addColorStop(0, p.bg1);
  grad.addColorStop(0.5, p.bg2);
  grad.addColorStop(1, p.bg1);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Double border frame
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(20, 20, c.width - 40, c.height - 40);

  // Side decorative emblems
  if (theme === 'new_year') {
    drawStar(ctx, 88, 60, 24, 9, 5, '#ffd863');
    drawStar(ctx, 134, 128, 16, 6, 4, '#fff2c2');
    drawBalloonIcon(ctx, 934, 72, 26, '#f2c14e');
    drawBalloonIcon(ctx, 886, 86, 20, '#3a342c');
  } else if (theme === 'christmas') {
    drawStar(ctx, 92, 96, 34, 14, 5, '#ffd85c');
    drawStar(ctx, 932, 96, 34, 14, 5, '#ffd85c');
    drawCakeIcon(ctx, 152, 108, 32, '#fff8ed', '#6e3422');
    drawCakeIcon(ctx, 872, 108, 32, '#fff8ed', '#6e3422');
  } else if (theme === 'onam') {
    drawFlowerCluster(ctx, 92, 96, 34, '#e67e22', '#fff3c4');
    drawFlowerCluster(ctx, 932, 96, 34, '#e67e22', '#fff3c4');
    drawLampIcon(ctx, 158, 106, 34);
    drawLampIcon(ctx, 866, 106, 34);
  } else if (theme === 'eid') {
    drawCrescent(ctx, 96, 94, 34, '#ffd966', p.bg1);
    drawStar(ctx, 136, 70, 14, 5, 5, '#ffe899');
    drawCrescent(ctx, 922, 94, 34, '#ffd966', p.bg1);
    drawStar(ctx, 882, 70, 14, 5, 5, '#ffe899');
  } else if (theme === 'vishu') {
    drawFlowerCluster(ctx, 92, 92, 34, '#ffd83b', '#9c520d');
    drawFlowerCluster(ctx, 932, 92, 34, '#ffd83b', '#9c520d');
    drawLampIcon(ctx, 160, 104, 34);
    drawLampIcon(ctx, 864, 104, 34);
  } else if (theme === 'diwali') {
    drawDiyaIcon(ctx, 104, 118, 40);
    drawDiyaIcon(ctx, 920, 118, 40);
    drawStar(ctx, 174, 58, 16, 6, 8, '#ffe680');
    drawStar(ctx, 850, 58, 16, 6, 8, '#ffe680');
  }

  // Headline
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.titleColor;
  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText(p.title, c.width / 2, 78);

  // Subtitle
  ctx.fillStyle = p.subColor;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(p.sub, c.width / 2, 138);

  return finalizeTexture(c, maxAnisotropy);
}

export function createFestivalOfferBoardTexture(
  theme: Exclude<FestivalThemeId, 'regular'>,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d')!;

  const cfg: Record<
    Exclude<FestivalThemeId, 'regular'>,
    { bg1: string; bg2: string; accent: string; line1: string; line2: string; line3: string; badge: string; textDark?: boolean }
  > = {
    new_year: {
      bg1: '#15120f',
      bg2: '#35260e',
      accent: '#f5c64f',
      line1: 'NEW YEAR',
      line2: 'CAKE OFFER',
      line3: '20% OFF',
      badge: 'LIMITED TIME',
    },
    christmas: {
      bg1: '#80181f',
      bg2: '#134a2b',
      accent: '#ffd86b',
      line1: 'MERRY',
      line2: 'CHRISTMAS',
      line3: 'PLUM CAKE',
      badge: 'FRESH SPECIAL',
    },
    onam: {
      bg1: '#fbf5e6',
      bg2: '#efe0b8',
      accent: '#c98a18',
      line1: 'ONAM SADYA',
      line2: '& PAYASAM',
      line3: 'SNACKS',
      badge: 'FESTIVE FEAST',
      textDark: true,
    },
    eid: {
      bg1: '#0b4a33',
      bg2: '#136e4e',
      accent: '#f3cb5b',
      line1: 'EID MUBARAK',
      line2: 'SWEETS &',
      line3: 'DATES CAKE',
      badge: 'PERUNNAL SPECIAL',
    },
    vishu: {
      bg1: '#6e310c',
      bg2: '#a85a10',
      accent: '#ffe052',
      line1: 'VISHU',
      line2: 'SPECIAL',
      line3: 'SWEETS',
      badge: 'GOLDEN HARVEST',
    },
    diwali: {
      bg1: '#591325',
      bg2: '#94281b',
      accent: '#ffd04d',
      line1: 'HAPPY DIWALI',
      line2: 'GIFT BOX',
      line3: 'OFFERS',
      badge: 'FESTIVAL PACKS',
    },
  };

  const p = cfg[theme];
  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, p.bg1);
  grad.addColorStop(1, p.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, c.width - 56, c.height - 56);

  // Top badge
  ctx.fillStyle = p.accent;
  ctx.fillRect(96, 54, 320, 44);
  ctx.fillStyle = p.textDark ? '#fffaf0' : '#24140c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(p.badge, 256, 76);

  // Center illustration
  if (theme === 'new_year') {
    drawBalloonIcon(ctx, 130, 195, 34, '#f2c14e');
    drawBalloonIcon(ctx, 382, 185, 30, '#e8a238');
    drawCakeIcon(ctx, 256, 224, 62, '#ffe899', '#3b2416');
    drawStar(ctx, 190, 140, 16, 6, 5, '#ffe07a');
    drawStar(ctx, 330, 146, 14, 5, 4, '#fff1bf');
  } else if (theme === 'christmas') {
    drawStar(ctx, 256, 144, 24, 10, 5, '#ffe066');
    drawCakeIcon(ctx, 256, 232, 62, '#fff7ea', '#5e2c1b');
    drawFlowerCluster(ctx, 136, 196, 22, '#c82b2b', '#f7d55e');
    drawFlowerCluster(ctx, 376, 196, 22, '#2d8a4e', '#e63946');
  } else if (theme === 'onam') {
    drawFlowerCluster(ctx, 256, 210, 58, '#e67e22', '#fff3c4');
    drawLampIcon(ctx, 128, 224, 42);
    drawLampIcon(ctx, 384, 224, 42);
  } else if (theme === 'eid') {
    drawCrescent(ctx, 152, 178, 38, '#ffd966', p.bg1);
    drawStar(ctx, 198, 152, 14, 5, 5, '#ffea9c');
    drawCakeIcon(ctx, 286, 232, 58, '#f5dec2', '#6e3d1e');
  } else if (theme === 'vishu') {
    drawLampIcon(ctx, 256, 220, 60);
    drawFlowerCluster(ctx, 132, 186, 30, '#ffd83b', '#9c520d');
    drawFlowerCluster(ctx, 380, 186, 30, '#ffd83b', '#9c520d');
  } else if (theme === 'diwali') {
    drawDiyaIcon(ctx, 256, 242, 64);
    drawStar(ctx, 138, 158, 18, 6, 8, '#ffe275');
    drawStar(ctx, 374, 158, 18, 6, 8, '#ffe275');
  }

  // Headline text stack
  const mainInk = p.textDark ? '#542a0a' : '#fff8e8';
  ctx.fillStyle = mainInk;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(p.line1, 256, 392);
  ctx.fillText(p.line2, 256, 456);
  ctx.fillStyle = p.textDark ? '#2f6b22' : p.accent;
  ctx.font = 'bold 60px system-ui, sans-serif';
  ctx.fillText(p.line3, 256, 532);

  // Brand footer
  ctx.fillStyle = mainInk;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('GOLDEN BAKERY', 256, 594);

  return finalizeTexture(c, maxAnisotropy);
}

/** Transparent circular Kerala Onam Pookalam floral mandala decal */
export function createPookalamDecalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const cx = 256;
  const cy = 256;

  // Concentric floral rings
  const rings = [
    { r: 238, count: 24, color: '#2b6b28', petal: 24 }, // mango leaf rim
    { r: 214, count: 24, color: '#f57c16', petal: 24 }, // marigold orange
    { r: 178, count: 20, color: '#ffcb2b', petal: 22 }, // golden yellow
    { r: 142, count: 16, color: '#fff8e6', petal: 20 }, // white jasmine
    { r: 108, count: 16, color: '#c82b5a', petal: 18 }, // rose magenta
    { r: 72, count: 12, color: '#f5821f', petal: 16 },  // inner marigold
  ];

  for (const ring of rings) {
    ctx.fillStyle = ring.color;
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < ring.count; i++) {
      const a = (i / ring.count) * Math.PI * 2;
      const px = cx + Math.cos(a) * (ring.r - 12);
      const py = cy + Math.sin(a) * (ring.r - 12);
      ctx.beginPath();
      ctx.arc(px, py, ring.petal * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Geometric inner star
  drawStar(ctx, cx, cy, 62, 32, 12, '#ffd84d');
  drawStar(ctx, cx, cy, 38, 18, 8, '#7a1f36');
  ctx.fillStyle = '#fff5c2';
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, Math.PI * 2);
  ctx.fill();

  return finalizeTexture(c, maxAnisotropy);
}

/** Transparent colorful Diwali Rangoli lotus mandala decal */
export function createRangoliDecalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const cx = 256;
  const cy = 256;

  // Deep base circle
  ctx.fillStyle = '#5c1430';
  ctx.beginPath();
  ctx.arc(cx, cy, 232, 0, Math.PI * 2);
  ctx.fill();

  // Outer scalloped petals
  const colors = ['#f25c05', '#ffc81e', '#1fa4b8', '#e62e6b'];
  for (let layer = 0; layer < 4; layer++) {
    const r = 212 - layer * 42;
    const count = 16 - layer * 2;
    ctx.fillStyle = colors[layer];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + layer * 0.14;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(r * 0.28, -r * 0.85, 0, -r);
      ctx.quadraticCurveTo(-r * 0.28, -r * 0.85, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }

  // White rangoli dot border
  ctx.fillStyle = '#fff7e6';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 224, cy + Math.sin(a) * 224, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawStar(ctx, cx, cy, 52, 26, 8, '#ffe052');
  ctx.fillStyle = '#ff6a00';
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8c9';
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();

  return finalizeTexture(c, maxAnisotropy);
}

/** Crisp 2:1 banner artwork sized specifically for the roadside highway flex hoarding */
export function createFestivalHoardingTexture(
  theme: Exclude<FestivalThemeId, 'regular'>,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  const cfg: Record<
    Exclude<FestivalThemeId, 'regular'>,
    { bg1: string; bg2: string; border: string; title: string; offer: string; titleColor: string; offerColor: string; textDark?: boolean }
  > = {
    new_year: {
      bg1: '#14110f',
      bg2: '#332410',
      border: '#f5c64f',
      title: 'HAPPY NEW YEAR',
      offer: 'CAKE OFFER · 20% OFF',
      titleColor: '#ffe07d',
      offerColor: '#fff5d6',
    },
    christmas: {
      bg1: '#7d171c',
      bg2: '#134d2d',
      border: '#f6d170',
      title: 'MERRY CHRISTMAS',
      offer: 'PLUM CAKE SPECIAL',
      titleColor: '#fff4d6',
      offerColor: '#ffd97a',
    },
    onam: {
      bg1: '#fbf5e6',
      bg2: '#f0dfba',
      border: '#c98a18',
      title: 'HAPPY ONAM',
      offer: 'ONAM SADYA & SNACKS',
      titleColor: '#7a3f0e',
      offerColor: '#2f6b22',
      textDark: true,
    },
    eid: {
      bg1: '#0a4a33',
      bg2: '#136e4e',
      border: '#f2ca5b',
      title: 'EID MUBARAK',
      offer: 'SWEETS & DATES CAKE',
      titleColor: '#ffe596',
      offerColor: '#eafdf3',
    },
    vishu: {
      bg1: '#6e310c',
      bg2: '#a85a10',
      border: '#ffd64d',
      title: 'HAPPY VISHU',
      offer: 'FESTIVE SWEETS SPECIAL',
      titleColor: '#ffe875',
      offerColor: '#fff5dc',
    },
    diwali: {
      bg1: '#541224',
      bg2: '#8f241c',
      border: '#ffcb47',
      title: 'HAPPY DIWALI',
      offer: 'SWEET GIFT BOX OFFERS',
      titleColor: '#ffe27a',
      offerColor: '#fff1d1',
    },
  };

  const p = cfg[theme];
  const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, p.bg1);
  grad.addColorStop(0.55, p.bg2);
  grad.addColorStop(1, p.bg1);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = p.border;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, c.width - 52, c.height - 52);

  if (theme === 'new_year') {
    drawBalloonIcon(ctx, 84, 150, 30, '#f2c14e');
    drawBalloonIcon(ctx, 684, 150, 30, '#e8a238');
    drawStar(ctx, 134, 86, 18, 7, 5, '#ffe07a');
    drawStar(ctx, 634, 86, 18, 7, 5, '#fff1bf');
  } else if (theme === 'christmas') {
    drawStar(ctx, 84, 192, 34, 14, 5, '#ffd85c');
    drawStar(ctx, 684, 192, 34, 14, 5, '#ffd85c');
  } else if (theme === 'onam') {
    drawFlowerCluster(ctx, 84, 192, 34, '#e67e22', '#fff3c4');
    drawFlowerCluster(ctx, 684, 192, 34, '#e67e22', '#fff3c4');
  } else if (theme === 'eid') {
    drawCrescent(ctx, 86, 184, 34, '#ffd966', p.bg1);
    drawStar(ctx, 128, 152, 13, 5, 5, '#ffe899');
    drawCrescent(ctx, 682, 184, 34, '#ffd966', p.bg1);
    drawStar(ctx, 640, 152, 13, 5, 5, '#ffe899');
  } else if (theme === 'vishu') {
    drawLampIcon(ctx, 86, 198, 42);
    drawLampIcon(ctx, 682, 198, 42);
  } else if (theme === 'diwali') {
    drawDiyaIcon(ctx, 90, 210, 46);
    drawDiyaIcon(ctx, 678, 210, 46);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.textDark ? '#5c3110' : p.border;
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('GOLDEN BAKERY', c.width / 2, 84);

  ctx.fillStyle = p.titleColor;
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText(p.title, c.width / 2, 178);

  ctx.fillStyle = p.border;
  ctx.fillRect(148, 238, 472, 58);
  ctx.fillStyle = p.textDark ? '#fffaf0' : '#24140c';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText(p.offer, c.width / 2, 267);

  ctx.fillStyle = p.offerColor;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('FRESHLY BAKED · ORDER NOW', c.width / 2, 332);

  return finalizeTexture(c, maxAnisotropy);
}

