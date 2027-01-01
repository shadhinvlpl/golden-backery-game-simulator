import * as THREE from 'three';
import { MaterialLibrary, buildBreadLoaf, buildStageCake } from './models';
import {
  createLaceDoilyTexture,
  createRivalAwningTexture,
  createRivalSignTexture,
  createVisiCoolerHeaderTexture,
} from './textures';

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

function addShadow(parent: THREE.Object3D, w: number, d: number, mat: THREE.MeshBasicMaterial, y = 0.03): void {
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  s.rotation.x = -Math.PI / 2;
  s.position.y = y;
  parent.add(s);
}

// ── RECOGNIZABLE 3D BAKED GOODS ──

export function buildCroissant(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.048, 8, 12, Math.PI * 1.15), mats.breadCrust);
  arc.rotation.x = Math.PI / 2;
  arc.rotation.z = -0.25;
  arc.position.y = 0.045;
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), mats.sponge);
  center.scale.set(1.2, 0.72, 0.85);
  center.position.set(0, 0.055, -0.09);
  g.add(arc, center);
  return g;
}

export function buildBurgerBun(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.04, 12), mats.sponge);
  bot.position.y = 0.02;
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.breadCrust);
  top.scale.y = 0.72;
  top.position.y = 0.04;
  // Sesame seeds
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.3;
    const seed = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.008, 0.01), mats.frostingCream);
    seed.position.set(Math.cos(a) * 0.055, 0.11, Math.sin(a) * 0.055);
    g.add(seed);
  }
  g.add(bot, top);
  return g;
}

export function buildCupcake(mats: MaterialLibrary, frostMat: THREE.MeshStandardMaterial): THREE.Group {
  const g = new THREE.Group();
  const wrapper = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.056, 0.085, 10), mats.cakeBoxRibbon);
  wrapper.position.y = 0.042;
  const swirl1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), frostMat);
  swirl1.scale.y = 0.58;
  swirl1.position.y = 0.095;
  const swirl2 = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), mats.frostingCream);
  swirl2.position.y = 0.145;
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), mats.berryRed);
  cherry.position.y = 0.185;
  g.add(wrapper, swirl1, swirl2, cherry);
  return g;
}

export function buildSlicedBread(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const slice = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.19, 0.22), mats.sponge);
    slice.position.set(-0.09 + i * 0.06, 0.095, 0);
    const crust = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.04, 0.23), mats.breadCrust);
    crust.position.set(-0.09 + i * 0.06, 0.19, 0);
    g.add(slice, crust);
  }
  return g;
}

// ── EXPANDED SAVORIES, PASTRIES & SIGNATURE CAKES ──

export function buildSamosaPuff(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const pastry = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.14, 3), mats.breadCrust);
  pastry.position.y = 0.068;
  pastry.scale.set(1.2, 0.85, 1.0);
  pastry.rotation.z = 0.18;
  const edge = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 5, 3), mats.sponge);
  edge.rotation.x = Math.PI / 2;
  edge.position.y = 0.024;
  g.add(pastry, edge);
  return g;
}

export function buildGarlicBread(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const loaf = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.14), mats.breadCrust);
  loaf.position.y = 0.045;
  const butterMat = new THREE.MeshStandardMaterial({ color: 0xf0d66d, roughness: 0.35 });
  const herbMat = new THREE.MeshStandardMaterial({ color: 0x3b7a38, roughness: 0.72 });
  for (let i = 0; i < 3; i++) {
    const slice = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.018, 0.12), butterMat);
    slice.position.set(-0.085 + i * 0.085, 0.094, 0);
    const herb = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.012, 0.028), herbMat);
    herb.position.set(-0.085 + i * 0.085, 0.106, (i % 2 === 0 ? 1 : -1) * 0.02);
    g.add(slice, herb);
  }
  g.add(loaf);
  return g;
}

export function buildDonut(mats: MaterialLibrary, glazeMat: THREE.MeshStandardMaterial): THREE.Group {
  const g = new THREE.Group();
  const dough = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.036, 8, 16), mats.sponge);
  dough.rotation.x = Math.PI / 2;
  dough.position.y = 0.036;
  const glaze = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.034, 8, 16), glazeMat);
  glaze.rotation.x = Math.PI / 2;
  glaze.position.y = 0.048;
  glaze.scale.y = 0.92;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.008, 0.01), i % 2 === 0 ? mats.goldTopper : mats.frostingCream);
    sp.position.set(Math.cos(a) * 0.085, 0.082, Math.sin(a) * 0.085);
    sp.rotation.y = a;
    g.add(sp);
  }
  g.add(dough, glaze);
  return g;
}

export function buildMasalaBun(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.042, 12), mats.sponge);
  bot.position.y = 0.021;
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.breadCrust);
  top.scale.y = 0.78;
  top.position.y = 0.042;
  const herbMat = new THREE.MeshStandardMaterial({ color: 0x3f7a32, roughness: 0.7 });
  const chiliMat = new THREE.MeshStandardMaterial({ color: 0xb82e24, roughness: 0.6 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const fleck = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.009, 0.018), i % 2 === 0 ? herbMat : chiliMat);
    fleck.position.set(Math.cos(a) * 0.056, 0.118, Math.sin(a) * 0.056);
    g.add(fleck);
  }
  g.add(bot, top);
  return g;
}

export function buildChocolateTruffle(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.33, 0.24, 18), mats.frostingChoco);
  base.position.y = 0.12;
  const drip = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 8, 18), mats.frostingChoco);
  drip.rotation.x = Math.PI / 2;
  drip.position.y = 0.22;
  const curl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 8), mats.goldTopper);
  curl.position.y = 0.265;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), mats.frostingChoco);
    ball.position.set(Math.cos(a) * 0.21, 0.26, Math.sin(a) * 0.21);
    g.add(ball);
  }
  g.add(base, drip, curl);
  return g;
}

export function buildRedVelvetCake(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const velvetMat = new THREE.MeshStandardMaterial({ color: 0x9c202c, roughness: 0.72, envMapIntensity: 1.05 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.32, 0.24, 18), velvetMat);
  base.position.y = 0.12;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.045, 18), mats.frostingCream);
  crown.position.y = 0.24;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const swirl = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), mats.frostingCream);
    swirl.position.set(Math.cos(a) * 0.2, 0.28, Math.sin(a) * 0.2);
    const crumb = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.015, 0.025), velvetMat);
    crumb.position.set(Math.cos(a) * 0.1, 0.27, Math.sin(a) * 0.1);
    g.add(swirl, crumb);
  }
  g.add(base, crown);
  return g;
}

export function buildFruitTart(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.09, 14), mats.breadCrust);
  shell.position.y = 0.045;
  const custard = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.03, 14), mats.frostingCream);
  custard.position.y = 0.09;
  const kiwiMat = new THREE.MeshStandardMaterial({ color: 0x7ac246, roughness: 0.35 });
  const mangoMat = new THREE.MeshStandardMaterial({ color: 0xf2b538, roughness: 0.3 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const f = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 8, 6),
      i % 3 === 0 ? mats.berryRed : i % 3 === 1 ? kiwiMat : mangoMat,
    );
    f.scale.y = 0.6;
    f.position.set(Math.cos(a) * 0.12, 0.12, Math.sin(a) * 0.12);
    g.add(f);
  }
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), mats.berryRed);
  center.position.y = 0.13;
  g.add(shell, custard, center);
  return g;
}

export function buildTieredBirthdayCake(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.39, 0.22, 20), mats.frostingCream);
  tier1.position.y = 0.11;
  const rib1 = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.024, 8, 20), mats.frostingPink);
  rib1.rotation.x = Math.PI / 2;
  rib1.position.y = 0.04;

  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.19, 20), mats.frostingPink);
  tier2.position.y = 0.315;
  const rib2 = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.02, 8, 20), mats.goldTopper);
  rib2.rotation.x = Math.PI / 2;
  rib2.position.y = 0.23;

  // Cherries & pearls on top tier
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), mats.berryRed);
    ch.position.set(Math.cos(a) * 0.16, 0.43, Math.sin(a) * 0.16);
    g.add(ch);
  }
  const topperStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6), mats.goldTopper);
  topperStem.position.y = 0.49;
  const topperStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), mats.goldTopper);
  topperStar.position.y = 0.6;
  g.add(tier1, rib1, tier2, rib2, topperStem, topperStar);
  return g;
}

export function buildLacePastryBox(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.18, 0.38), mats.cakeBoxCream);
  base.position.y = 0.09;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.4), mats.frostingPink);
  lid.position.y = 0.19;
  // Clear top window
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.24), mats.counterGlass);
  win.position.y = 0.22;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.025, 0.42), mats.frostingCream);
  trim.position.y = 0.165;
  g.add(base, lid, win, trim);
  return g;
}

const _colorMatCache = new Map<number, THREE.MeshStandardMaterial>();
function getCachedColorMat(color: number, roughness = 0.65, metalness = 0.02): THREE.MeshStandardMaterial {
  const key = color * 100 + Math.round(roughness * 10);
  let mat = _colorMatCache.get(key);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    _colorMatCache.set(key, mat);
  }
  return mat;
}

let _sharedJarBodyGeo: THREE.CylinderGeometry | null = null;
let _sharedJarFillGeo: THREE.CylinderGeometry | null = null;
let _sharedJarLidGeo: THREE.CylinderGeometry | null = null;

export function clearExpansionCaches(): void {
  _colorMatCache.forEach((m) => m.dispose());
  _colorMatCache.clear();
  _sharedJarBodyGeo?.dispose();
  _sharedJarFillGeo?.dispose();
  _sharedJarLidGeo?.dispose();
  _sharedJarBodyGeo = null;
  _sharedJarFillGeo = null;
  _sharedJarLidGeo = null;
}

export function buildToppingsJar(mats: MaterialLibrary, fillColor: number): THREE.Group {
  if (!_sharedJarBodyGeo) _sharedJarBodyGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.18, 10);
  if (!_sharedJarFillGeo) _sharedJarFillGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.11, 8);
  if (!_sharedJarLidGeo) _sharedJarLidGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.035, 10);
  const g = new THREE.Group();
  const body = new THREE.Mesh(_sharedJarBodyGeo, mats.counterGlass);
  body.position.y = 0.09;
  const fill = new THREE.Mesh(_sharedJarFillGeo, getCachedColorMat(fillColor, 0.45));
  fill.position.y = 0.065;
  const lid = new THREE.Mesh(_sharedJarLidGeo, mats.brass);
  lid.position.y = 0.19;
  g.add(body, fill, lid);
  return g;
}

// ── NEW KITCHEN MACHINES & FURNISHINGS ──

export function buildDoughSheeter(mats: MaterialLibrary): {
  group: THREE.Group;
  rollerTop: THREE.Mesh;
  rollerBot: THREE.Mesh;
  doughSheet: THREE.Mesh;
} {
  const group = new THREE.Group();
  addShadow(group, 3.0, 1.5, mats.shadowPlane);

  const stand = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 0.96), mats.stainless);
  stand.position.y = 0.36;
  const beltMat = new THREE.MeshStandardMaterial({ color: 0xe6e1d5, roughness: 0.75 });
  const conveyor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.09, 0.88), beltMat);
  conveyor.position.y = 0.82;

  // Roller arch housing
  const archL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.14), mats.darkSteel);
  archL.position.set(0, 1.18, -0.48);
  const archR = archL.clone();
  archR.position.z = 0.48;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 1.12), mats.creamPlaster);
  cap.position.y = 1.54;

  // Dual chrome rollers
  const rollerTop = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.9, 14), mats.brass);
  rollerTop.rotation.x = Math.PI / 2;
  rollerTop.position.set(0, 1.06, 0);
  const rollerBot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.9, 14), mats.stainless);
  rollerBot.rotation.x = Math.PI / 2;
  rollerBot.position.set(0, 0.9, 0);

  // Handwheel lever
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 8), mats.darkSteel);
  lever.rotation.z = -0.5;
  lever.position.set(0.32, 1.38, 0.56);

  // Animated dough sheet moving back & forth through rollers
  const doughSheet = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.045, 0.62), mats.doughMat);
  doughSheet.position.set(-0.5, 0.89, 0);

  group.add(stand, conveyor, archL, archR, cap, rollerTop, rollerBot, lever, doughSheet);
  setShadow(group);
  return { group, rollerTop, rollerBot, doughSheet };
}

export function buildCoolingRack(mats: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  addShadow(group, 1.9, 1.3, mats.shadowPlane);

  for (const sx of [-0.74, 0.74]) {
    for (const sz of [-0.46, 0.46]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.25, 8), mats.stainless);
      post.position.set(sx, 1.15, sz);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 10), mats.darkSteel);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(sx, 0.055, sz);
      group.add(post, wheel);
    }
  }

  for (let tier = 0; tier < 5; tier++) {
    const y = 0.4 + tier * 0.42;
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.035, 0.86), mats.darkSteel);
    tray.position.y = y;
    group.add(tray);

    if (tier === 0) {
      for (const bx of [-0.42, 0.02, 0.44]) {
        const l = buildBreadLoaf(mats);
        l.scale.setScalar(0.72);
        l.position.set(bx, y + 0.02, 0);
        group.add(l);
      }
    } else if (tier === 1) {
      for (const bx of [-0.42, -0.05, 0.34]) {
        const cr = buildCroissant(mats);
        cr.position.set(bx, y + 0.02, 0.14);
        const cr2 = buildCroissant(mats);
        cr2.position.set(bx, y + 0.02, -0.18);
        group.add(cr, cr2);
      }
    } else if (tier === 2) {
      for (const bx of [-0.44, 0, 0.44]) {
        const bun = buildBurgerBun(mats);
        bun.position.set(bx, y + 0.02, 0.16);
        const bun2 = buildBurgerBun(mats);
        bun2.position.set(bx, y + 0.02, -0.16);
        group.add(bun, bun2);
      }
    } else if (tier === 3) {
      for (const bx of [-0.36, 0.36]) {
        const sl = buildSlicedBread(mats);
        sl.position.set(bx, y + 0.02, 0);
        group.add(sl);
      }
    } else {
      for (const bx of [-0.42, 0, 0.42]) {
        const cc = buildCupcake(mats, bx === 0 ? mats.frostingPink : mats.frostingChoco);
        cc.position.set(bx, y + 0.02, 0);
        group.add(cc);
      }
    }
  }
  setShadow(group);
  return group;
}

export function buildPrepIsland(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addShadow(g, 3.8, 1.8, mats.shadowPlane);
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 1.5), mats.stainless);
  top.position.y = 0.92;
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 1.32), mats.stainless);
  shelf.position.y = 0.28;
  for (const sx of [-1.52, 1.52]) {
    for (const sz of [-0.62, 0.62]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.9, 8), mats.stainless);
      leg.position.set(sx, 0.45, sz);
      g.add(leg);
    }
  }
  // Rolling pin, flour bowl, dough balls & bun trays on island
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.56, 10), mats.warmWood);
  pin.rotation.z = Math.PI / 2;
  pin.rotation.y = 0.28;
  pin.position.set(-0.9, 1.01, 0.22);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.18, 14), mats.stainless);
  bowl.position.set(0.0, 1.06, -0.2);
  const flour = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mats.frostingCream);
  flour.scale.y = 0.35;
  flour.position.set(0.0, 1.13, -0.2);
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.68), mats.darkSteel);
  sheet.position.set(1.0, 0.99, 0.1);
  for (const bx of [0.76, 1.02, 1.28]) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), mats.doughMat);
    d.scale.y = 0.65;
    d.position.set(bx, 1.04, 0.1);
    g.add(d);
  }
  g.add(top, shelf, pin, bowl, flour, sheet);
  setShadow(g);
  return g;
}

export function buildBlastChiller(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addShadow(g, 2.4, 1.5, mats.shadowPlane);
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.55, 1.28), mats.stainless);
  body.position.y = 1.275;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 1.32), mats.darkSteel);
  plinth.position.y = 0.08;
  const backGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.78, 1.95),
    new THREE.MeshStandardMaterial({ color: 0xe3f6ff, emissive: 0x6ecbff, emissiveIntensity: 0.65, roughness: 0.3 }),
  );
  backGlow.position.set(0, 1.25, 0.56);

  for (let i = 0; i < 3; i++) {
    const y = 0.65 + i * 0.62;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.04, 0.85), mats.stainless);
    shelf.position.set(0, y, 0.2);
    const cake = buildStageCake(mats, i);
    cake.group.scale.setScalar(0.85);
    cake.group.position.set(i % 2 === 0 ? -0.4 : 0.4, y + 0.02, 0.24);
    g.add(shelf, cake.group);
  }

  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.86, 2.02, 0.04), mats.counterGlass);
  glass.position.set(0, 1.25, 0.65);
  glass.renderOrder = 3;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), mats.brass);
  handle.position.set(0.84, 1.25, 0.7);
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.26, 1.32), mats.darkSteel);
  topCap.position.y = 2.48;
  const temp = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.11, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x0b2533, emissive: 0x58d8ff, emissiveIntensity: 0.85 }),
  );
  temp.position.set(0, 2.48, 0.67);

  g.add(body, plinth, backGlow, glass, handle, topCap, temp);
  setShadow(g);
  return g;
}

export function buildWallSpiceShelf(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  for (let r = 0; r < 2; r++) {
    const y = r * 0.68;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 0.42), mats.stainless);
    shelf.position.y = y;
    g.add(shelf);
    const colors = [0xc94f34, 0xe8b948, 0x523424, 0xf2ece0, 0x5f854d, 0xba6b86, 0xd9a13b];
    for (let i = 0; i < 6; i++) {
      const jar = buildToppingsJar(mats, colors[(i + r * 3) % colors.length]);
      jar.scale.setScalar(1.22);
      jar.position.set(-1.5 + i * 0.6, y + 0.03, 0);
      g.add(jar);
    }
  }
  return g;
}

// ── ARTICULATED NPC BAKER ──

export interface BakerRig {
  group: THREE.Group;
  head: THREE.Group;
  torso: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  heldTray: THREE.Group;
}

export interface StaffUniformMaterials {
  coat: THREE.MeshStandardMaterial;
  apron: THREE.MeshStandardMaterial;
  scarf: THREE.MeshStandardMaterial;
  pants: THREE.MeshStandardMaterial;
  cap: THREE.MeshStandardMaterial;
}

export function buildNpcBaker(
  mats: MaterialLibrary,
  accentColor = 0xc97f26,
  skinColor = 0xd9a77e,
  shirtColor = 0xf7f5f0,
  hatStyle: 'toque' | 'cap' | 'visor' = 'toque',
  sharedUniform?: StaffUniformMaterials,
): BakerRig {
  const group = new THREE.Group();
  // Grounded contact shadow disc (local y = 0.03 -> world y = 0.07 on 0.04 bakery floor)
  addShadow(group, 0.85, 0.85, mats.shadowPlane, 0.03);
  const whiteMat = sharedUniform ? sharedUniform.coat : getCachedColorMat(shirtColor, 0.72);
  const pantsMat = sharedUniform ? sharedUniform.pants : getCachedColorMat(0x2f333a, 0.82);
  const shoeMat = getCachedColorMat(0x1f1e1d, 0.55);
  const skinMat = getCachedColorMat(skinColor, 0.66);
  const hairMat = getCachedColorMat(0x2d211a, 0.78);
  const apronMat = sharedUniform ? sharedUniform.apron : getCachedColorMat(accentColor, 0.76);
  const scarfMat = sharedUniform ? sharedUniform.scarf : getCachedColorMat(accentColor, 0.68);
  const capMat = sharedUniform ? sharedUniform.cap : hatStyle === 'toque' ? whiteMat : apronMat;
  const btnMat = getCachedColorMat(0x292b30, 0.4);
  const eyeMat = getCachedColorMat(0x181513, 0.25);

  const makeLeg = (x: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.78, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.076, 0.36, 9), pantsMat);
    thigh.position.y = -0.18;
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.36, 9), pantsMat);
    calf.position.y = -0.52;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.24), shoeMat);
    shoe.position.set(0, -0.735, 0.045);
    pivot.add(thigh, calf, shoe);
    return pivot;
  };
  const legL = makeLeg(-0.115);
  const legR = makeLeg(0.115);

  // Pelvis / belt base
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.175, 0.18, 12), pantsMat);
  pelvis.position.y = 0.82;
  pelvis.scale.set(1.12, 1, 0.78);

  const torso = new THREE.Group();
  torso.position.y = 0.88;

  // Double-breasted chef jacket
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.195, 0.56, 12), whiteMat);
  chest.scale.set(1.16, 1, 0.72);
  chest.position.y = 0.29;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.135, 0.08, 10), whiteMat);
  collar.position.y = 0.58;
  // Neckerchief tied around collar
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.028, 7, 14), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.55;
  // Double-breasted buttons
  for (let r = 0; r < 3; r++) {
    for (const bx of [-0.06, 0.06]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), btnMat);
      btn.position.set(bx, 0.28 + r * 0.1, 0.155);
      torso.add(btn);
    }
  }
  // Distinct waist apron with front pocket & waist tie
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.62, 0.045), apronMat);
  apron.position.set(0, -0.02, 0.155);
  const apronBand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.31), apronMat);
  apronBand.position.set(0, 0.06, 0);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.02), whiteMat);
  pocket.position.set(0.08, -0.04, 0.18);

  const makeArm = (x: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.5, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.078, 8, 8), whiteMat);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.056, 0.26, 8), whiteMat);
    upper.position.y = -0.14;
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.046, 0.22, 8), skinMat);
    fore.position.y = -0.37;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.06, 0.045, 8), whiteMat);
    cuff.position.y = -0.26;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), skinMat);
    hand.position.y = -0.49;
    pivot.add(shoulder, upper, cuff, fore, hand);
    return pivot;
  };
  const armL = makeArm(-0.29);
  const armR = makeArm(0.29);

  // Articulated neck + head + facial features + tall pleated toque
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.072, 0.11, 8), skinMat);
  neck.position.y = 0.62;
  const head = new THREE.Group();
  head.position.y = 0.77;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), skinMat);
  skull.scale.set(0.95, 1.04, 0.96);
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.158, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  hairBack.rotation.x = -0.35;
  hairBack.position.set(0, 0.03, -0.02);
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), skinMat);
  earL.position.set(-0.145, 0, 0);
  const earR = earL.clone();
  earR.position.x = 0.145;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.06, 6), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.015, 0.155);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeMat);
  eyeL.position.set(-0.052, 0.028, 0.132);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.052;
  if (hatStyle === 'toque') {
    // Classic tall pleated chef toque
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.155, 0.17, 14), capMat);
    hatBand.position.y = 0.19;
    const hatPuff = new THREE.Mesh(new THREE.SphereGeometry(0.215, 14, 10), whiteMat);
    hatPuff.scale.set(1.06, 0.82, 1.06);
    hatPuff.position.y = 0.36;
    head.add(hatBand, hatPuff);
  } else if (hatStyle === 'cap') {
    // Service / Cashier cap in shared uniform accent color
    const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.172, 0.09, 12), capMat);
    capCrown.position.set(0, 0.145, 0);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.13), capMat);
    visor.position.set(0, 0.105, 0.15);
    visor.rotation.x = 0.14;
    head.add(capCrown, visor);
  } else {
    // Sleek open counter / busser visor
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.158, 0.024, 6, 14), capMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.09;
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.12), capMat);
    brim.position.set(0, 0.088, 0.16);
    brim.rotation.x = 0.18;
    head.add(band, brim);
  }
  head.add(skull, hairBack, earL, earR, nose, eyeL, eyeR);

  // Tray carried in front of baker
  const heldTray = new THREE.Group();
  heldTray.position.set(0, 0.08, 0.44);
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.44), mats.stainless);
  const loaf = buildBreadLoaf(mats);
  loaf.scale.setScalar(0.66);
  loaf.position.y = 0.02;
  heldTray.add(tray, loaf);
  heldTray.visible = false;

  torso.add(chest, collar, scarf, apron, apronBand, pocket, armL, armR, neck, head, heldTray);
  group.add(legL, legR, pelvis, torso);
  setShadow(group, true, false);
  return { group, head, torso, legL, legR, armL, armR, heldTray };
}

// ── ILLUMINATED COLD-DRINKS FRIDGE (VISI-COOLER) ──

export function buildVisiCooler(mats: MaterialLibrary, maxAnisotropy: number): {
  group: THREE.Group;
  syncBottles: (count: number) => void;
} {
  const group = new THREE.Group();
  addShadow(group, 2.0, 1.4, mats.shadowPlane);

  const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.72, 1.02), mats.darkSteel);
  outerFrame.position.y = 1.36;

  // Cool white glowing back panel inside fridge
  const coolBack = new THREE.Mesh(
    new THREE.PlaneGeometry(1.48, 2.05),
    new THREE.MeshStandardMaterial({
      color: 0xf4fbff,
      emissive: 0xc2ecff,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    }),
  );
  coolBack.position.set(0, 1.28, 0.4);

  // Header sign ("CHILLED DRINKS ₹45")
  const headerMat = new THREE.MeshStandardMaterial({
    map: createVisiCoolerHeaderTexture(maxAnisotropy),
    emissive: 0x5ccbff,
    emissiveIntensity: 0.4,
    roughness: 0.25,
  });
  const header = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.36), headerMat);
  header.position.set(0, 2.48, 0.52);

  // 4 shelves × 6 bottles/cans organized by drink type:
  // Row 3 (top): Cold Coffee | Row 2: Rose Milk | Row 1: Sparkling Soda cans | Row 0: Packaged Water
  const shelfColors = [0x9be2ff, 0x29c2e8, 0xf285a7, 0x6b4226];
  const sodaColors = [0xd62e2e, 0xf28c28, 0x35a852, 0x268cd6, 0x7b3fb0, 0x1c99b5];
  const shelfGeo = new THREE.BoxGeometry(1.5, 0.03, 0.62);
  for (let row = 0; row < 4; row++) {
    const shelf = new THREE.Mesh(shelfGeo, mats.stainless);
    shelf.position.set(0, 0.48 + row * 0.46, 0.16);
    group.add(shelf);
  }

  const totalSlots = 24;
  const bodyGeo = new THREE.CylinderGeometry(0.06, 0.062, 0.24, 8);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.22, envMapIntensity: 1.3 });
  const neckGeo = new THREE.CylinderGeometry(0.025, 0.048, 0.08, 7);
  const capGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.035, 7);

  const bodies = new THREE.InstancedMesh(bodyGeo, bodyMat, totalSlots);
  const necks = new THREE.InstancedMesh(neckGeo, bodyMat, totalSlots);
  const caps = new THREE.InstancedMesh(capGeo, mats.creamPlaster, totalSlots);

  const tmpObj = new THREE.Object3D();
  const tmpColor = new THREE.Color();
  const slotMeta: Array<{ x: number; y: number; z: number; isCan: boolean }> = [];

  for (let row = 0; row < 4; row++) {
    const y = 0.495 + row * 0.46;
    for (let col = 0; col < 6; col++) {
      const idx = row * 6 + col;
      const bx = -0.56 + col * 0.225;
      const isCan = row === 1;
      slotMeta.push({ x: bx, y, z: 0.22, isCan });
      const hex = isCan ? sodaColors[col % sodaColors.length] : shelfColors[row];
      tmpColor.setHex(hex);
      bodies.setColorAt(idx, tmpColor);
      necks.setColorAt(idx, tmpColor);
    }
  }
  if (bodies.instanceColor) bodies.instanceColor.needsUpdate = true;
  if (necks.instanceColor) necks.instanceColor.needsUpdate = true;

  const syncBottles = (count: number) => {
    for (let i = 0; i < totalSlots; i++) {
      const show = i < count;
      const m = slotMeta[i];
      if (!show) {
        tmpObj.scale.setScalar(0);
        tmpObj.position.set(m.x, m.y, m.z);
        tmpObj.updateMatrix();
        bodies.setMatrixAt(i, tmpObj.matrix);
        necks.setMatrixAt(i, tmpObj.matrix);
        caps.setMatrixAt(i, tmpObj.matrix);
      } else {
        tmpObj.position.set(m.x, m.y + 0.12, m.z);
        tmpObj.scale.set(1, m.isCan ? 0.92 : 1, 1);
        tmpObj.updateMatrix();
        bodies.setMatrixAt(i, tmpObj.matrix);

        if (m.isCan) {
          tmpObj.scale.setScalar(0);
          tmpObj.updateMatrix();
          necks.setMatrixAt(i, tmpObj.matrix);
          caps.setMatrixAt(i, tmpObj.matrix);
        } else {
          tmpObj.position.set(m.x, m.y + 0.27, m.z);
          tmpObj.scale.setScalar(1);
          tmpObj.updateMatrix();
          necks.setMatrixAt(i, tmpObj.matrix);
          tmpObj.position.set(m.x, m.y + 0.32, m.z);
          tmpObj.updateMatrix();
          caps.setMatrixAt(i, tmpObj.matrix);
        }
      }
    }
    bodies.instanceMatrix.needsUpdate = true;
    necks.instanceMatrix.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
  };
  syncBottles(totalSlots);

  // Subtle glowing vertical LED strips inside door frame
  const stripMat = new THREE.MeshBasicMaterial({ color: 0xdff6ff });
  const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.98, 0.035), stripMat);
  stripL.position.set(-0.72, 1.28, 0.47);
  const stripR = stripL.clone();
  stripR.position.x = 0.72;

  // Lightweight reflective transparent glass door + cool condensation mist sheen
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.54, 2.04, 0.035), mats.counterGlass);
  glass.position.set(0, 1.28, 0.51);
  glass.renderOrder = 4;
  const mistMat = new THREE.MeshBasicMaterial({
    map: mats.condensationTex,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const mistOverlay = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), mistMat);
  mistOverlay.position.set(0, 1.28, 0.532);
  mistOverlay.renderOrder = 5;

  // Soft cool blue-white floor glow spill in front of fridge door
  const coolPoolMat = new THREE.MeshBasicMaterial({
    map: mats.softShadowTex,
    color: 0x8be4ff,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  });
  const coolPool = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.65), coolPoolMat);
  coolPool.rotation.x = -Math.PI / 2;
  coolPool.position.set(0, 0.034, 1.12);

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.66, 7), mats.brass);
  handle.position.set(0.68, 1.28, 0.55);

  group.add(outerFrame, coolBack, header, bodies, necks, caps, stripL, stripR, glass, mistOverlay, coolPool, handle);
  setShadow(group);
  return { group, syncBottles };
}

// ── SPACIOUS DETAILED DINING HALL TABLE ──

export function buildDetailedDiningTable(mats: MaterialLibrary): {
  group: THREE.Group;
  foodOnTable: THREE.Group;
  foodOnTable2: THREE.Group;
  dirtyPlates: THREE.Group;
} {
  const group = new THREE.Group();
  addShadow(group, 2.9, 2.4, mats.shadowPlane);

  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.07, 16), mats.darkSteel);
  ped.position.y = 0.035;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.72, 10), mats.darkSteel);
  col.position.y = 0.39;
  // Spacious warm oiled wood grain tabletop
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.08, 1.18), mats.oiledWood);
  tableTop.position.y = 0.76;
  // Cream linen table runner across center
  const runner = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.015, 1.22),
    getCachedColorMat(0xf6eedf, 0.92),
  );
  runner.position.y = 0.805;

  // Table accessories: napkin holder, sugar jar, salt/pepper shakers, small potted centerpiece
  const napkinHolder = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), mats.darkWood);
  napkinHolder.position.set(0, 0.87, -0.34);
  const napkin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.15, 0.03), mats.creamPlaster);
  napkin.position.set(0, 0.91, -0.34);
  const sugarJar = buildToppingsJar(mats, 0xfaf6f0);
  sugarJar.scale.setScalar(0.85);
  sugarJar.position.set(0.12, 0.81, 0.25);
  const salt = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.09, 7), mats.creamPlaster);
  salt.position.set(-0.11, 0.855, 0.26);
  const pepper = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.09, 7), mats.darkSteel);
  pepper.position.set(-0.11, 0.855, 0.17);
  // Ketchup & mustard/sauce bottles
  const ketchup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.034, 0.16, 8),
    getCachedColorMat(0xb82420, 0.28),
  );
  ketchup.position.set(-0.12, 0.89, -0.18);
  const ketchupCap = new THREE.Mesh(
    new THREE.ConeGeometry(0.022, 0.045, 8),
    getCachedColorMat(0xb82420, 0.35),
  );
  ketchupCap.position.set(-0.12, 0.99, -0.18);
  const sauce = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.032, 0.145, 8),
    getCachedColorMat(0xe0a82e, 0.3),
  );
  sauce.position.set(0.12, 0.883, -0.18);
  const sauceCap = new THREE.Mesh(
    new THREE.ConeGeometry(0.02, 0.04, 8),
    getCachedColorMat(0xe0a82e, 0.35),
  );
  sauceCap.position.set(0.12, 0.975, -0.18);
  // Compact tissue box
  const tissueBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.075, 0.12),
    getCachedColorMat(0xd9be93, 0.72),
  );
  tissueBox.position.set(0.02, 0.85, 0.42);
  const tissuePeek = new THREE.Mesh(
    new THREE.ConeGeometry(0.045, 0.06, 4),
    mats.creamPlaster,
  );
  tissuePeek.position.set(0.02, 0.905, 0.42);
  tissuePeek.rotation.y = 0.5;
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.11, 8), mats.terracotta);
  pot.position.set(0, 0.865, 0);
  const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), getCachedColorMat(0x4f7f43, 0.88));
  plant.position.set(0, 0.97, 0);

  // Two opposing cushioned chairs
  const cushionMat = getCachedColorMat(0x9f3f2d, 0.85);
  for (const dir of [-1, 1]) {
    const chair = new THREE.Group();
    chair.position.set(dir * 1.15, 0, 0);
    chair.rotation.y = dir === -1 ? Math.PI / 2 : -Math.PI / 2;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.48), mats.warmWood);
    seat.position.y = 0.44;
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.44), cushionMat);
    cushion.position.y = 0.49;
    for (const lx of [-0.2, 0.2]) {
      for (const lz of [-0.19, 0.19]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.022, 0.44, 6), mats.darkWood);
        leg.position.set(lx, 0.22, lz);
        chair.add(leg);
      }
    }
    const backL = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.5, 6), mats.darkWood);
    backL.position.set(-0.2, 0.7, -0.2);
    const backR = backL.clone();
    backR.position.x = 0.2;
    const backPad = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.06), cushionMat);
    backPad.position.set(0, 0.82, -0.2);
    chair.add(seat, cushion, backL, backR, backPad);
    group.add(chair);
  }

  // Warm hanging pendant lamp directly above each table
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.4, 6), mats.darkSteel);
  cord.position.y = 3.85;
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.36, 0.26, 12, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xb86d42, roughness: 0.28, metalness: 0.85, side: THREE.DoubleSide }),
  );
  shade.position.y = 3.12;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 7), new THREE.MeshBasicMaterial({ color: 0xffe8a8 }));
  bulb.position.y = 3.04;
  // Soft warm translucent pendant light cone above each dining table
  const coneMat = new THREE.MeshBasicMaterial({
    map: mats.lightConeTex,
    color: 0xffd782,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const lightCone = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.25, 16, 1, true), coneMat);
  lightCone.position.y = 1.92;
  group.add(lightCone);

  // Served food seat 1 (left chair)
  const foodOnTable = new THREE.Group();
  const plate1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.025, 10), mats.ceramicPlate);
  plate1.position.set(-0.56, 0.815, 0.1);
  const snack = buildCroissant(mats);
  snack.scale.setScalar(1.05);
  snack.position.set(-0.56, 0.825, 0.1);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.095, 8), mats.creamPlaster);
  cup.position.set(-0.48, 0.855, -0.22);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.046, 8), mats.frostingChoco);
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.set(-0.48, 0.905, -0.22);
  const drinkBtl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.048, 0.22, 8),
    getCachedColorMat(0x268cd6, 0.25),
  );
  drinkBtl.position.set(-0.7, 0.915, -0.18);
  foodOnTable.add(plate1, snack, cup, coffee, drinkBtl);
  foodOnTable.visible = false;

  // Served food seat 2 (right chair for couple/family diners)
  const foodOnTable2 = new THREE.Group();
  const plate2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.025, 10), mats.ceramicPlate);
  plate2.position.set(0.56, 0.815, -0.08);
  const cc2 = buildCupcake(mats, mats.frostingPink);
  cc2.position.set(0.56, 0.825, -0.08);
  const cup2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.095, 8), mats.creamPlaster);
  cup2.position.set(0.48, 0.855, 0.24);
  const coffee2 = new THREE.Mesh(new THREE.CircleGeometry(0.046, 8), mats.frostingChoco);
  coffee2.rotation.x = -Math.PI / 2;
  coffee2.position.set(0.48, 0.905, 0.24);
  foodOnTable2.add(plate2, cc2, cup2, coffee2);
  foodOnTable2.visible = false;

  // Empty plates, cup, bottle & subtle pastry crumbs left to clear
  const dirtyPlates = new THREE.Group();
  const dPlate1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.03, 14), mats.ceramicPlate);
  dPlate1.position.set(-0.52, 0.815, 0.1);
  const dCup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.095, 10), mats.terracotta);
  dCup.position.set(-0.44, 0.855, -0.2);
  const emptyBtl = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.2, 10), mats.counterGlass);
  emptyBtl.position.set(-0.68, 0.9, -0.16);
  const crumbOffsets: Array<[number, number, number]> = [
    [-0.36, 0.28, 0.02],
    [-0.48, 0.34, 0.015],
    [-0.62, 0.25, 0.018],
    [-0.34, -0.04, 0.014],
    [0.42, 0.12, 0.017],
    [0.54, -0.14, 0.016],
    [0.48, 0.26, 0.013],
  ];
  for (const [cx, cz, cr] of crumbOffsets) {
    const crumb = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 0), mats.breadCrust);
    crumb.scale.y = 0.55;
    crumb.position.set(cx, 0.808, cz);
    dirtyPlates.add(crumb);
  }
  dirtyPlates.add(dPlate1, dCup, emptyBtl);
  dirtyPlates.visible = false;

  group.add(
    ped,
    col,
    tableTop,
    runner,
    napkinHolder,
    napkin,
    sugarJar,
    salt,
    pepper,
    ketchup,
    ketchupCap,
    sauce,
    sauceCap,
    tissueBox,
    tissuePeek,
    pot,
    plant,
    cord,
    shade,
    bulb,
    foodOnTable,
    foodOnTable2,
    dirtyPlates,
  );
  setShadow(group);
  return { group, foodOnTable, foodOnTable2, dirtyPlates };
}

// ── EXPANDED DISPLAY COUNTER WITH LACE DOILIES, TIERED CAKES, CUPCAKES, CROISSANTS & BUNS ──

export function buildExpandedDisplayCounter(mats: MaterialLibrary, maxAnisotropy: number): {
  group: THREE.Group;
  cakeSlots: THREE.Group[];
  pastrySlots: THREE.Group[];
} {
  const group = new THREE.Group();
  addShadow(group, 6.2, 1.8, mats.shadowPlane);

  const laceTex = createLaceDoilyTexture(maxAnisotropy);
  const laceMat = new THREE.MeshBasicMaterial({ map: laceTex, transparent: true });

  const base = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.78, 1.42), mats.warmWood);
  base.position.y = 0.39;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(5.88, 0.08, 1.48), mats.brass);
  trim.position.y = 0.08;
  const marbleTop = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.08, 1.5), mats.marble);
  marbleTop.position.y = 0.8;

  // Two glass interior shelves
  const shelfMid = new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.03, 0.96), mats.counterGlass);
  shelfMid.position.set(0, 1.24, -0.1);
  const shelfTop = new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.03, 0.72), mats.counterGlass);
  shelfTop.position.set(0, 1.66, -0.22);

  // Brass corner & mid posts
  for (const sx of [-2.8, 0, 2.8]) {
    for (const sz of [-0.64, 0.64]) {
      if (sx === 0 && sz > 0) continue;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.24, 0.06), mats.brass);
      post.position.set(sx, 1.44, sz);
      group.add(post);
    }
  }

  // Outer transparent chiller glass
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(5.64, 1.22, 0.035), mats.counterGlass);
  frontGlass.position.set(0, 1.44, 0.64);
  frontGlass.renderOrder = 4;
  const roofGlass = new THREE.Mesh(new THREE.BoxGeometry(5.68, 0.035, 1.32), mats.counterGlass);
  roofGlass.position.set(0, 2.06, 0);
  roofGlass.renderOrder = 4;
  const led = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.035, 0.08), new THREE.MeshBasicMaterial({ color: 0xfff0c8 }));
  led.position.set(0, 2.01, 0.25);

  // 6 Dynamic Signature Cake Slots (Chocolate Truffle, Red Velvet, Fruit Tart, Tiered Cake, Lace Cake Box)
  const cakeSlots: THREE.Group[] = [];
  const slotCoords: Array<[number, number, number, 'tiered' | 'truffle' | 'velvet' | 'tart' | 'boxed']> = [
    [-2.0, 1.68, -0.22, 'tiered'],
    [-0.65, 1.68, -0.22, 'truffle'],
    [0.65, 1.68, -0.22, 'velvet'],
    [2.0, 1.68, -0.22, 'tart'],
    [-1.4, 1.26, -0.06, 'boxed'],
    [1.4, 1.26, -0.06, 'truffle'],
  ];
  slotCoords.forEach(([cx, cy, cz, kind]) => {
    const sg = new THREE.Group();
    sg.position.set(cx, cy, cz);
    const doily = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), laceMat);
    doily.rotation.x = -Math.PI / 2;
    doily.position.y = 0.006;
    let cakeObj: THREE.Object3D;
    if (kind === 'tiered') cakeObj = buildTieredBirthdayCake(mats);
    else if (kind === 'truffle') cakeObj = buildChocolateTruffle(mats);
    else if (kind === 'velvet') cakeObj = buildRedVelvetCake(mats);
    else if (kind === 'tart') cakeObj = buildFruitTart(mats);
    else cakeObj = buildLacePastryBox(mats);
    cakeObj.position.y = 0.015;
    cakeObj.scale.setScalar(kind === 'boxed' ? 1.15 : 0.92);
    sg.add(doily, cakeObj);
    sg.visible = false;
    cakeSlots.push(sg);
    group.add(sg);
  });

  // Middle & Lower Dynamic Savory & Pastry Slots: Samosa Puffs, Garlic Bread, Donuts, Masala Buns, Croissants & Cupcakes
  const pastrySlots: THREE.Group[] = [];
  const pastryCoords: Array<[number, number, number, 'puff' | 'garlic' | 'donut' | 'masala' | 'croissant' | 'cupcake']> = [
    [-2.2, 0.86, 0.24, 'puff'],
    [-1.45, 0.86, 0.24, 'garlic'],
    [-0.65, 0.86, 0.24, 'donut'],
    [0.15, 0.86, 0.24, 'masala'],
    [0.95, 0.86, 0.24, 'puff'],
    [1.75, 0.86, 0.24, 'garlic'],
    [-0.5, 1.26, 0.14, 'cupcake'],
    [0.05, 1.26, 0.14, 'donut'],
    [0.55, 1.26, 0.14, 'cupcake'],
  ];
  pastryCoords.forEach(([px, py, pz, kind], i) => {
    const pg = new THREE.Group();
    pg.position.set(px, py, pz);
    const tray = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), laceMat);
    tray.rotation.x = -Math.PI / 2;
    tray.position.y = 0.006;
    let item: THREE.Object3D;
    if (kind === 'puff') {
      item = buildSamosaPuff(mats);
      item.scale.setScalar(1.35);
    } else if (kind === 'garlic') {
      item = buildGarlicBread(mats);
      item.scale.setScalar(1.2);
    } else if (kind === 'donut') {
      item = buildDonut(mats, i % 2 === 0 ? mats.frostingPink : mats.frostingChoco);
      item.scale.setScalar(1.35);
    } else if (kind === 'masala') {
      item = buildMasalaBun(mats);
      item.scale.setScalar(1.3);
    } else if (kind === 'croissant') {
      item = buildCroissant(mats);
      item.scale.setScalar(1.3);
    } else {
      item = buildCupcake(mats, i % 2 === 0 ? mats.frostingPink : mats.frostingChoco);
      item.scale.setScalar(1.25);
    }
    item.position.y = 0.015;
    pg.add(tray, item);
    pg.visible = false;
    pastrySlots.push(pg);
    group.add(pg);
  });

  // Top decorative sprinkle & cherry jars at far end of display
  const j1 = buildToppingsJar(mats, 0xf25d90);
  j1.position.set(-2.55, 2.08, -0.35);
  const j2 = buildToppingsJar(mats, 0x5c3622);
  j2.position.set(-2.32, 2.08, -0.35);
  const j3 = buildToppingsJar(mats, 0xc92539);
  j3.position.set(-2.09, 2.08, -0.35);

  group.add(base, trim, marbleTop, shelfMid, shelfTop, frontGlass, roofGlass, led, j1, j2, j3);
  setShadow(group);
  return { group, cakeSlots, pastrySlots };
}

// ── SURROUNDING WORLD: NEIGHBORING SHOPS & HORIZON HILLS ──

export function buildNeighborShop(
  mats: MaterialLibrary,
  w: number,
  h: number,
  d: number,
  wallColor: number,
  awningColor: number,
): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.88 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  box.position.y = h / 2;
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.35, d + 0.3), mats.creamPlaster);
  parapet.position.y = h + 0.175;
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.82, 0.12, 1.4),
    new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.8 }),
  );
  awning.position.set(0, 2.9, d / 2 + 0.55);
  awning.rotation.x = 0.25;
  const winMat = new THREE.MeshStandardMaterial({ color: 0x3b4d5c, roughness: 0.18, metalness: 0.5 });
  const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.66, 1.5, 0.08), winMat);
  win.position.set(0, 1.75, d / 2 + 0.04);
  g.add(box, parapet, awning, win);
  setShadow(g, false, true);
  return g;
}

export function buildHorizonHills(): THREE.Group {
  const g = new THREE.Group();
  const hillMat1 = new THREE.MeshStandardMaterial({ color: 0x89a870, roughness: 0.96 });
  const hillMat2 = new THREE.MeshStandardMaterial({ color: 0x73945f, roughness: 0.96 });
  const configs: Array<[number, number, number, number, number]> = [
    [-74, -58, 28, 16, 0],
    [-32, -74, 34, 21, 1],
    [18, -82, 38, 19, 0],
    [76, -86, 34, 18, 1],
    [-98, -16, 26, 15, 1],
    [140, -92, 36, 18, 0],
  ];
  for (const [x, z, r, h, m] of configs) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), m === 0 ? hillMat1 : hillMat2);
    hill.scale.set(1.25, h / r, 0.92);
    hill.position.set(x, -0.5, z);
    g.add(hill);
  }
  return g;
}

// ── RIVAL BAKERY ("ROYAL OVEN") ALONG THE ROAD ──

export function buildRivalBakery(mats: MaterialLibrary, maxAnisotropy: number): {
  group: THREE.Group;
  signMat: THREE.MeshStandardMaterial;
} {
  const g = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe6e4ea, roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x252e4f, roughness: 0.52, metalness: 0.14 });
  const awningMat = new THREE.MeshStandardMaterial({
    map: createRivalAwningTexture(maxAnisotropy),
    roughness: 0.78,
    metalness: 0.04,
  });

  // Ground foundation pad (slightly raised above sidewalk 0.028)
  const pad = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.036, 11.4), trimMat);
  pad.position.y = 0.018;

  // Main building body
  const body = new THREE.Mesh(new THREE.BoxGeometry(13.2, 6.2, 10.6), wallMat);
  body.position.y = 3.12;
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.55, 11.2), trimMat);
  parapet.position.y = 6.38;
  const goldBand = new THREE.Mesh(new THREE.BoxGeometry(13.9, 0.16, 11.3), mats.brass);
  goldBand.position.y = 6.08;

  // Glowing Royal Oven rooftop signboard
  const signTex = createRivalSignTexture(maxAnisotropy);
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissive: 0xffe09c,
    emissiveMap: signTex,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const signBacking = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.35, 0.28), trimMat);
  signBacking.position.set(0, 7.65, 5.15);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 2.15), signMat);
  signFace.position.set(0, 7.65, 5.31);

  // Burgundy-and-cream striped storefront awning
  const awning = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.18, 2.2), awningMat);
  awning.position.set(0, 3.25, 6.1);
  awning.rotation.x = 0.28;

  // Wide display windows showing lit warm rival showcase inside
  const winGlass = new THREE.Mesh(
    new THREE.BoxGeometry(9.8, 2.15, 0.08),
    new THREE.MeshStandardMaterial({
      color: 0x3b4863,
      emissive: 0x8f6b58,
      emissiveIntensity: 0.28,
      roughness: 0.12,
      metalness: 0.55,
      envMapIntensity: 1.5,
    }),
  );
  winGlass.position.set(0, 1.85, 5.32);

  // Door frame & planter boxes flanking entrance
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.4, 0.12), trimMat);
  door.position.set(0, 1.24, 5.34);
  const planterMat = new THREE.MeshStandardMaterial({ color: 0x6e2438, roughness: 0.72 });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x456e4a, roughness: 0.88 });
  for (const px of [-5.2, 5.2]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.75), planterMat);
    p.position.set(px, 0.35, 5.85);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 6), bushMat);
    b.scale.set(1.2, 0.75, 0.9);
    b.position.set(px, 0.82, 5.85);
    g.add(p, b);
  }

  g.add(pad, body, parapet, goldBand, signBacking, signFace, awning, winGlass, door);
  setShadow(g, false, true);
  return { group: g, signMat };
}

