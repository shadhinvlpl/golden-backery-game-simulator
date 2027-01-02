import * as THREE from 'three';
import { MaterialLibrary } from './models';

export interface BakeryDetailsController {
  root: THREE.Group;
  speakerPos: THREE.Vector3;
  soundboxSwitchPos: THREE.Vector3;
  soundboxSwitchGroup: THREE.Group;
  setSoundboxSwitchState: (on: boolean) => void;
  triggerSoundboxPulse: (duration?: number) => void;
  update: (elapsed: number, duskFactor: number) => void;
  setStage: (stage: number) => void;
}

function createClockFaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fff9ee';
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6d4726';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Hour ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const inner = i % 3 === 0 ? 86 : 96;
    ctx.strokeStyle = '#2c180f';
    ctx.lineWidth = i % 3 === 0 ? 5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * inner, 128 + Math.sin(a) * inner);
    ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a481e';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOLDEN BAKERY', 128, 178);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(2, maxAnisotropy);
  return tex;
}

function createMenuBoardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#23201d';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#d4a34a';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  ctx.fillStyle = '#ffd670';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FRESH MENU · GOLDEN BAKERY', 256, 48);
  ctx.strokeStyle = 'rgba(212,163,74,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 66);
  ctx.lineTo(472, 66);
  ctx.stroke();

  const cols = [
    {
      x: 34,
      title: 'SAVORIES',
      items: [
        ['Samosa Puff', '₹65'],
        ['Garlic Bread', '₹95'],
        ['Glazed Donut', '₹75'],
        ['Masala Bun', '₹80'],
      ],
    },
    {
      x: 274,
      title: 'CAKES & DRINKS',
      items: [
        ['Choc Truffle', '₹280'],
        ['Red Velvet', '₹295'],
        ['Cold Coffee', '₹65'],
        ['Rose Milk', '₹55'],
      ],
    },
  ];
  ctx.textAlign = 'left';
  for (const col of cols) {
    ctx.fillStyle = '#f2b84b';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(col.title, col.x, 100);
    let y = 136;
    for (const [name, price] of col.items) {
      ctx.fillStyle = '#f7efe1';
      ctx.font = '18px system-ui, sans-serif';
      ctx.fillText(name, col.x, y);
      ctx.fillStyle = '#ffd97a';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(price, col.x + 202, y);
      ctx.textAlign = 'left';
      y += 42;
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(2, maxAnisotropy);
  return tex;
}

function createQrStandeeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 176;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#24588a';
  ctx.fillRect(0, 0, c.width, 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCAN & PAY', 64, 21);

  // Crisp fake QR block grid
  ctx.fillStyle = '#181818';
  for (let r = 0; r < 9; r++) {
    for (let col = 0; col < 9; col++) {
      const corner = (r < 3 && col < 3) || (r < 3 && col > 5) || (r > 5 && col < 3);
      if (corner || ((r * 7 + col * 11) % 3 === 0)) {
        ctx.fillRect(20 + col * 9.5, 48 + r * 9.5, 8, 8);
      }
    }
  }
  ctx.fillStyle = '#333333';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('UPI · GPAY', 64, 156);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(2, maxAnisotropy);
  return tex;
}

function createWelcomeMatTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2a2725';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#c9963e';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 112);
  ctx.fillStyle = '#e8d09e';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WELCOME', 128, 52);
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('GOLDEN BAKERY', 128, 88);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(2, maxAnisotropy);
  return tex;
}

function createAFrameTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#262320';
  ctx.fillRect(0, 0, 256, 384);
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 232, 360);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd670';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('TODAY\'S', 128, 66);
  ctx.fillText('SPECIALS', 128, 102);
  ctx.fillStyle = '#f7efe1';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('★ Hot Samosa Puff', 128, 166);
  ctx.fillText('★ Choco Truffle', 128, 212);
  ctx.fillText('★ Cold Coffee ₹65', 128, 258);
  ctx.fillStyle = '#8ef0a8';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('FRESH OUT', 128, 322);
  ctx.fillText('OF OVEN!', 128, 350);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(2, maxAnisotropy);
  return tex;
}

function createDeliveryBoxTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c97f26';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#ffe08a';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff9ee';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('GOLDEN', 128, 76);
  ctx.fillText('BAKERY', 128, 118);
  ctx.fillStyle = '#ffe8a8';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('FRESH DELIVERY', 128, 154);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(2, maxAnisotropy);
  return tex;
}

export function buildBakeryDetails(
  mats: MaterialLibrary,
  maxAnisotropy: number,
  cashPos: THREE.Vector3,
): BakeryDetailsController {
  const root = new THREE.Group();
  root.name = 'AuthenticBakeryDetails';

  // ── 1. FRONT SHOP & CASH COUNTER ──
  // Working real-time wall clock on interior divider wall (above cash area)
  const clockGroup = new THREE.Group();
  clockGroup.position.set(4.9, 3.25, -2.23);
  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 24), mats.brass);
  clockRim.rotation.x = Math.PI / 2;
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.41, 24),
    new THREE.MeshBasicMaterial({ map: createClockFaceTexture(maxAnisotropy) }),
  );
  clockFace.position.z = 0.044;
  const handMat = new THREE.MeshBasicMaterial({ color: 0x241610 });
  const secMat = new THREE.MeshBasicMaterial({ color: 0xb82820 });
  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.052;
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.22, 0.01), handMat);
  hourHand.position.y = 0.09;
  hourPivot.add(hourHand);

  const minPivot = new THREE.Group();
  minPivot.position.z = 0.058;
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.3, 0.01), handMat);
  minHand.position.y = 0.13;
  minPivot.add(minHand);

  const secPivot = new THREE.Group();
  secPivot.position.z = 0.064;
  const secHand = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.33, 0.008), secMat);
  secHand.position.y = 0.14;
  secPivot.add(secHand);

  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), mats.brass);
  pin.position.z = 0.068;
  const dividerPropsGroup = new THREE.Group();
  dividerPropsGroup.name = 'Stage2DividerProps';
  clockGroup.add(clockRim, clockFace, hourPivot, minPivot, secPivot, pin);
  dividerPropsGroup.add(clockGroup);

  // Printed Menu / Price board behind the cash counter
  const menuFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.05, 0.08), mats.darkWood);
  menuFrame.position.set(1.6, 2.75, -2.26);
  const menuFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.18, 1.88),
    new THREE.MeshStandardMaterial({
      map: createMenuBoardTexture(maxAnisotropy),
      roughness: 0.45,
      emissive: 0xffe4b0,
      emissiveIntensity: 0.08,
    }),
  );
  menuFace.position.set(1.6, 2.75, -2.21);
  dividerPropsGroup.add(menuFrame, menuFace);
  root.add(dividerPropsGroup);

  // Cash counter micro-details: receipt roll, tip jar, napkin dispenser, toothpick holder, QR standee
  const cx = cashPos.x;
  const cz = cashPos.z;
  const counterTopY = 1.07;

  // Curled white paper receipt roll coming out of billing machine
  const receipt = new THREE.Mesh(
    new THREE.PlaneGeometry(0.09, 0.24),
    new THREE.MeshBasicMaterial({ color: 0xfefcf5, side: THREE.DoubleSide }),
  );
  receipt.position.set(cx - 0.18, counterTopY + 0.3, cz - 0.12);
  receipt.rotation.x = -0.35;

  // Tip jar with coins
  const tipJar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.085, 0.2, 10), mats.counterGlass);
  tipJar.position.set(cx + 0.58, counterTopY + 0.1, cz + 0.22);
  const coins = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.072, 0.05, 10),
    new THREE.MeshStandardMaterial({ color: 0xe6b83e, roughness: 0.3, metalness: 0.85 }),
  );
  coins.position.set(cx + 0.58, counterTopY + 0.03, cz + 0.22);

  // Napkin dispenser & wooden toothpick holder
  const napDisp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.1), mats.stainless);
  napDisp.position.set(cx + 0.86, counterTopY + 0.07, cz + 0.18);
  const napStack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.04), mats.creamPlaster);
  napStack.position.set(cx + 0.86, counterTopY + 0.11, cz + 0.18);
  const tpHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 8), mats.warmWood);
  tpHolder.position.set(cx + 0.42, counterTopY + 0.045, cz + 0.28);

  // QR payment standee facing customers
  const qrStand = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.26, 0.02),
    new THREE.MeshStandardMaterial({ map: createQrStandeeTexture(maxAnisotropy), roughness: 0.35 }),
  );
  qrStand.position.set(cx + 0.18, counterTopY + 0.13, cz + 0.32);
  qrStand.rotation.x = -0.14;
  root.add(receipt, tipJar, coins, napDisp, napStack, tpHolder, qrStand);

  // ── 2. DINING HALL MICRO-DETAILS ──
  // Spinning overhead ceiling fans (2× walnut & brass)
  const fanRotors: THREE.Group[] = [];
  for (const fx of [8.2, 13.0]) {
    const fan = new THREE.Group();
    fan.position.set(fx, 4.45, 2.5);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 6), mats.darkSteel);
    rod.position.y = 0.32;
    const rotor = new THREE.Group();
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.09, 12), mats.brass);
    rotor.add(hub);
    for (let bi = 0; bi < 3; bi++) {
      const a = (bi / 3) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.025, 0.16), mats.darkWood);
      blade.position.set(Math.cos(a) * 0.56, 0, Math.sin(a) * 0.56);
      blade.rotation.y = -a;
      rotor.add(blade);
    }
    fan.add(rod, rotor);
    root.add(fan);
    fanRotors.push(rotor);
  }

  // Wall-mounted AC unit above dining hall (right wall)
  const acBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.42, 1.55),
    new THREE.MeshStandardMaterial({ color: 0xf4f5f6, roughness: 0.32, metalness: 0.1 }),
  );
  acBody.position.set(15.26, 3.65, 2.6);
  const acVent = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 1.38), mats.darkSteel);
  acVent.position.set(15.09, 3.5, 2.6);
  const acLed = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, 0.06), new THREE.MeshBasicMaterial({ color: 0x45e68b }));
  acLed.position.set(15.085, 3.74, 3.16);
  root.add(acBody, acVent, acLed);

  // ── 3. CLOSED KITCHEN MICRO-DETAILS (Stage 2+) ──
  const kitchenPropsGroup = new THREE.Group();
  kitchenPropsGroup.name = 'Stage2KitchenProps';
  // Wooden pallet + plump flour sacks near dough mixer
  const pallet = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.12, 1.25), mats.warmWood);
  pallet.position.set(-12.8, 0.1, -12.4);
  kitchenPropsGroup.add(pallet);
  const sackMat = new THREE.MeshStandardMaterial({ color: 0xe8d9bf, roughness: 0.92 });
  for (let i = 0; i < 4; i++) {
    const sx = -13.2 + (i % 2) * 0.78;
    const sy = 0.38 + Math.floor(i / 2) * 0.32;
    const sack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.96), sackMat);
    sack.position.set(sx, sy, -12.4);
    sack.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.08;
    kitchenPropsGroup.add(sack);
  }

  // Stacked aluminum baking trays near ovens
  for (let t = 0; t < 6; t++) {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.56), mats.stainless);
    tray.position.set(-6.95, 0.18 + t * 0.075, -13.3);
    tray.rotation.y = (t % 2) * 0.04;
    kitchenPropsGroup.add(tray);
  }

  // Hanging aprons/towels on hooks along the kitchen wall
  const hookBar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.08), mats.darkSteel);
  hookBar.position.set(-15.32, 1.95, -8.5);
  hookBar.rotation.y = Math.PI / 2;
  kitchenPropsGroup.add(hookBar);
  const towelColors = [0xf7f4ec, 0xc97f26, 0x9f3f2d];
  towelColors.forEach((col, i) => {
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.62, 0.34),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 }),
    );
    cloth.position.set(-15.26, 1.62, -9.05 + i * 0.55);
    kitchenPropsGroup.add(cloth);
  });

  // Stainless trash bin near cake prep table
  const kBin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.66, 12), mats.stainless);
  kBin.position.set(5.35, 0.37, -8.6);
  const kLid = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.07, 12), mats.darkSteel);
  kLid.position.set(5.35, 0.72, -8.6);
  kitchenPropsGroup.add(kBin, kLid);

  // Sprinkle, cherry & piping-bag jars neatly lined along cake prep area edge
  const jarColors = [0xff6b8b, 0xc92539, 0xffe066, 0x4bc6e8, 0xf7efe1];
  jarColors.forEach((col, i) => {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.18, 8),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.25, metalness: 0.08 }),
    );
    jar.position.set(6.55 + i * 0.22, 1.01, -9.15);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.035, 8), mats.brass);
    cap.position.set(6.55 + i * 0.22, 1.11, -9.15);
    kitchenPropsGroup.add(jar, cap);
  });
  root.add(kitchenPropsGroup);

  // ── 4. ROADSIDE & EXTERIOR ──
  // Rubber welcome mat at the front doorway (strictly above floor 0.04 -> 0.062 with polygonOffset)
  const matMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 0.96),
    new THREE.MeshStandardMaterial({
      map: createWelcomeMatTexture(maxAnisotropy),
      roughness: 0.94,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  matMesh.rotation.x = -Math.PI / 2;
  matMesh.position.set(1.6, 0.062, 8.35);
  root.add(matMesh);

  // Outdoor A-frame chalkboard special stand (Stage 4+)
  const exteriorExpansionGroup = new THREE.Group();
  exteriorExpansionGroup.name = 'Stage4ExteriorDetails';
  const aFrame = new THREE.Group();
  aFrame.position.set(3.95, 0.02, 10.65);
  aFrame.rotation.y = -0.22;
  const boardGeo = new THREE.BoxGeometry(0.86, 1.24, 0.06);
  const frameMat = mats.darkWood;
  const f1 = new THREE.Mesh(boardGeo, frameMat);
  f1.position.set(0, 0.62, 0.18);
  f1.rotation.x = -0.18;
  const f2 = new THREE.Mesh(boardGeo, frameMat);
  f2.position.set(0, 0.62, -0.18);
  f2.rotation.x = 0.18;
  const aFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 1.12),
    new THREE.MeshBasicMaterial({ map: createAFrameTexture(maxAnisotropy) }),
  );
  aFace.position.set(0, 0.62, 0.215);
  aFace.rotation.x = -0.18;
  aFrame.add(f1, f2, aFace);
  exteriorExpansionGroup.add(aFrame);

  // Instanced curb stones lining sidewalk edge (1 draw call)
  const curbGeo = new THREE.BoxGeometry(1.45, 0.16, 0.26);
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xbcb3a6, roughness: 0.88 });
  const curbCount = 32;
  const curbInst = new THREE.InstancedMesh(curbGeo, curbMat, curbCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < curbCount; i++) {
    dummy.position.set(-24 + i * 1.56, 0.08, 12.48);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    curbInst.setMatrixAt(i, dummy.matrix);
  }
  curbInst.instanceMatrix.needsUpdate = true;
  root.add(curbInst);

  // Small trash bin near traveler window (Stage 4+)
  const wBin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.62, 10), mats.darkSteel);
  wBin.position.set(-15.7, 0.33, 9.5);
  const wRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 6, 12), mats.brass);
  wRim.rotation.x = Math.PI / 2;
  wRim.position.set(-15.7, 0.64, 9.5);
  exteriorExpansionGroup.add(wBin, wRim);

  // Parked Golden Bakery delivery scooter (riderless, beside curb near traveler bay)
  const scooter = new THREE.Group();
  scooter.position.set(-18.2, 0.02, 10.6);
  scooter.rotation.y = 0.25;
  const scShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.05), mats.shadowPlane);
  scShadow.rotation.x = -Math.PI / 2;
  scShadow.position.y = 0.05;
  const bodyPaint = new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.35, metalness: 0.15 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x222224, roughness: 0.88 });
  const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.12, 12);
  wheelGeo.rotateX(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.14, 10);
  hubGeo.rotateX(Math.PI / 2);
  for (const wx of [-0.62, 0.62]) {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    w.position.set(wx, 0.24, 0);
    const h = new THREE.Mesh(hubGeo, mats.stainless);
    h.position.set(wx, 0.24, 0);
    scooter.add(w, h);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 0.44), bodyPaint);
  deck.position.set(-0.02, 0.3, 0);
  const frontFairing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 0.48), bodyPaint);
  frontFairing.position.set(0.56, 0.66, 0);
  frontFairing.rotation.z = 0.18;
  const headlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfff3c4 }),
  );
  headlight.position.set(0.68, 0.9, 0);
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.66, 6), mats.darkSteel);
  handlebar.rotation.x = Math.PI / 2;
  handlebar.position.set(0.46, 1.02, 0);
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.26, 0.42), bodyPaint);
  seatBase.position.set(-0.28, 0.5, 0);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.38), mats.darkWood);
  saddle.position.set(-0.24, 0.68, 0);
  // Kickstand
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.32, 6), mats.darkSteel);
  stand.position.set(-0.05, 0.14, 0.22);
  stand.rotation.x = 0.55;
  // Golden Bakery insulated delivery box on rear rack
  const dBoxTex = createDeliveryBoxTexture(maxAnisotropy);
  const dBoxSideMat = new THREE.MeshStandardMaterial({ map: dBoxTex, roughness: 0.38, metalness: 0.05 });
  const dBoxAmber = new THREE.MeshStandardMaterial({ color: 0xc97f26, roughness: 0.38, metalness: 0.05 });
  const deliveryBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.52, 0.56),
    [dBoxAmber, dBoxAmber, dBoxAmber, dBoxAmber, dBoxSideMat, dBoxSideMat],
  );
  deliveryBox.position.set(-0.78, 0.94, 0);
  scooter.add(scShadow, deck, frontFairing, headlight, handlebar, seatBase, saddle, stand, deliveryBox);
  scooter.rotation.x = 0.05;
  exteriorExpansionGroup.add(scooter);
  root.add(exteriorExpansionGroup);

  // Subtle night-time insect/moth specks drifting around outdoor streetlamps
  const mothCount = 18;
  const mothMat = new THREE.MeshBasicMaterial({
    color: 0xfff1c4,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const mothInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.032, 4, 4), mothMat, mothCount);
  const lampCenters = [-18, -2, 14];
  root.add(mothInst);

  // Exterior Kerala-style Horn Loudspeaker / Soundbox mounted cleanly on solid front facade wall right of entrance
  const speakerPos = new THREE.Vector3(4.45, 2.92, 9.38);
  const speakerGroup = new THREE.Group();
  speakerGroup.position.copy(speakerPos);
  speakerGroup.rotation.y = 0.22; // Angled slightly toward sidewalk & highway traffic

  const spMountPlate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.06), mats.darkSteel);
  spMountPlate.position.set(0, -0.04, -0.14);
  const spArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.26), mats.darkSteel);
  spArm.position.set(0, 0, -0.02);
  // Compact outdoor soundbox amp unit beneath bracket
  const spAmpBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.16, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.45, metalness: 0.35 }),
  );
  spAmpBox.position.set(0, -0.18, -0.06);
  const spLedMat = new THREE.MeshBasicMaterial({ color: 0xffc857 });
  const spLed = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), spLedMat);
  spLed.position.set(0.08, -0.15, 0.015);
  // Driver capsule + flared aluminum horn bell
  const spDriver = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.16, 12), mats.darkSteel);
  spDriver.rotation.x = Math.PI / 2;
  spDriver.position.set(0, 0.04, 0.06);
  const spHornMat = new THREE.MeshStandardMaterial({
    color: 0xe6e0d4,
    roughness: 0.32,
    metalness: 0.55,
    side: THREE.DoubleSide,
  });
  const spHornBell = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.07, 0.28, 16, 1, true), spHornMat);
  spHornBell.rotation.x = -Math.PI / 2;
  spHornBell.position.set(0, 0.04, 0.24);
  const spHornRim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.018, 6, 18), mats.brass);
  spHornRim.position.set(0, 0.04, 0.38);
  const spPlug = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 10), mats.darkSteel);
  spPlug.rotation.x = Math.PI / 2;
  spPlug.position.set(0, 0.04, 0.24);

  // Two translucent pulsing wave rings emitted in front of horn mouth during announcements
  const pulseWaves: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phaseOffset: number }> = [];
  for (let wi = 0; wi < 2; wi++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffd76a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 6, 20), mat);
    mesh.position.set(0, 0.04, 0.42);
    mesh.visible = false;
    speakerGroup.add(mesh);
    pulseWaves.push({ mesh, mat, phaseOffset: wi * 0.5 });
  }
  speakerGroup.add(spMountPlate, spArm, spAmpBox, spLed, spDriver, spHornBell, spHornRim, spPlug);
  root.add(speakerGroup);

  // Physical 3D Soundbox Wall Switch mounted on solid interior front wall right beside main door (facing -Z into shop)
  const soundboxSwitchPos = new THREE.Vector3(3.88, 1.48, 8.7);
  const soundboxSwitchGroup = new THREE.Group();
  soundboxSwitchGroup.name = 'SoundboxWallSwitch';
  soundboxSwitchGroup.position.copy(soundboxSwitchPos);
  soundboxSwitchGroup.rotation.y = Math.PI; // Front face points -Z into the bakery interior

  const swFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.62, 0.08),
    mats.darkSteel,
  );
  const swPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.54, 0.09),
    new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.42, metalness: 0.08 }),
  );
  swPlate.position.z = 0.012;
  // Compact clean painted nameplate ("SOUNDBOX") — no technical filenames or debug text
  const swLabelCanvas = document.createElement('canvas');
  swLabelCanvas.width = 256;
  swLabelCanvas.height = 64;
  const swCtx = swLabelCanvas.getContext('2d')!;
  swCtx.fillStyle = '#231914';
  swCtx.fillRect(0, 0, 256, 64);
  swCtx.strokeStyle = '#d4a34a';
  swCtx.lineWidth = 4;
  swCtx.strokeRect(4, 4, 248, 56);
  swCtx.fillStyle = '#ffe29a';
  swCtx.font = 'bold 30px sans-serif';
  swCtx.textAlign = 'center';
  swCtx.textBaseline = 'middle';
  swCtx.fillText('SOUNDBOX', 128, 33);
  const swLabelTex = new THREE.CanvasTexture(swLabelCanvas);
  swLabelTex.colorSpace = THREE.SRGBColorSpace;
  swLabelTex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  const swLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.085),
    new THREE.MeshBasicMaterial({ map: swLabelTex }),
  );
  swLabel.position.set(0, 0.19, 0.062);

  // Corner brass screws
  const screwGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.018, 6);
  for (const [sx, sy] of [
    [-0.145, 0.225],
    [0.145, 0.225],
    [-0.145, -0.225],
    [0.145, -0.225],
  ]) {
    const screw = new THREE.Mesh(screwGeo, mats.brass);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(sx, sy, 0.06);
    soundboxSwitchGroup.add(screw);
  }

  // Indicator LED bezel, glowing diode & subtle radial halo (Green ON / Dim Red OFF)
  const swLedBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.024, 12), mats.darkSteel);
  swLedBezel.rotation.x = Math.PI / 2;
  swLedBezel.position.set(0, 0.085, 0.058);
  const swLedMat = new THREE.MeshStandardMaterial({
    color: 0x7a2424,
    emissive: 0xa82020,
    emissiveIntensity: 0.48,
    roughness: 0.25,
    metalness: 0.1,
  });
  const swLedBulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), swLedMat);
  swLedBulb.position.set(0, 0.085, 0.072);
  const swHaloMat = new THREE.MeshBasicMaterial({
    color: 0xd93838,
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const swHalo = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), swHaloMat);
  swHalo.position.set(0, 0.085, 0.066);

  // Recessed switch well + pivoting rocker lever
  const swWell = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.22, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.6, metalness: 0.2 }),
  );
  swWell.position.set(0, -0.09, 0.055);
  const swLeverPivot = new THREE.Group();
  swLeverPivot.position.set(0, -0.09, 0.062);
  const swLever = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.17, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xd9433a, roughness: 0.38, metalness: 0.12 }),
  );
  swLever.position.set(0, 0, 0.02);
  const swLeverGrip = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.028, 0.056), mats.brass);
  swLeverGrip.position.set(0, 0.045, 0.022);
  swLeverPivot.add(swLever, swLeverGrip);
  swLeverPivot.rotation.x = 0.38; // Default OFF (tilted down)

  // Thin vertical conduit running up to roofline speaker & down to skirting
  const conduitUp = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.9, 6), mats.darkSteel);
  conduitUp.position.set(0, 1.25, -0.02);
  const conduitDown = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.2, 6), mats.darkSteel);
  conduitDown.position.set(0, -0.88, -0.02);

  soundboxSwitchGroup.add(
    swFrame,
    swPlate,
    swLabel,
    swLedBezel,
    swLedBulb,
    swHalo,
    swWell,
    swLeverPivot,
    conduitUp,
    conduitDown,
  );
  root.add(soundboxSwitchGroup);

  const setSoundboxSwitchState = (on: boolean) => {
    swLeverPivot.rotation.x = on ? -0.38 : 0.38;
    const leverMat = swLever.material as THREE.MeshStandardMaterial;
    if (on) {
      swLedMat.color.setHex(0x4ef58c);
      swLedMat.emissive.setHex(0x1ed965);
      swLedMat.emissiveIntensity = 1.9;
      swHaloMat.color.setHex(0x36f07e);
      swHaloMat.opacity = 0.45;
      leverMat.color.setHex(0x2ea85d);
      spLedMat.color.setHex(0x4ef58c);
    } else {
      swLedMat.color.setHex(0x7a2424);
      swLedMat.emissive.setHex(0xa82020);
      swLedMat.emissiveIntensity = 0.48;
      swHaloMat.color.setHex(0xd93838);
      swHaloMat.opacity = 0.14;
      leverMat.color.setHex(0xc44239);
      spLedMat.color.setHex(0x6e2424);
    }
  };
  setSoundboxSwitchState(false);

  let lastSec = -1;
  let adPulseUntil = -1;
  let latestElapsed = 0;

  const triggerSoundboxPulse = (duration = 4.6) => {
    adPulseUntil = latestElapsed + duration;
  };

  const update = (elapsed: number, duskFactor: number) => {
    latestElapsed = elapsed;
    // 1. Update real-device wall clock hands
    const now = new Date();
    const s = now.getSeconds();
    if (s !== lastSec) {
      lastSec = s;
      const m = now.getMinutes();
      const h = now.getHours() % 12;
      secPivot.rotation.z = -(s / 60) * Math.PI * 2;
      minPivot.rotation.z = -((m + s / 60) / 60) * Math.PI * 2;
      hourPivot.rotation.z = -((h + m / 60) / 12) * Math.PI * 2;
    }

    // 2. Smooth spinning ceiling fans
    for (let i = 0; i < fanRotors.length; i++) {
      fanRotors[i].rotation.y = elapsed * (3.8 + i * 0.4);
    }

    // 3. Exterior horn speaker subtle sound pulse rings during active promo announcement
    const pulsing = elapsed < adPulseUntil;
    spLedMat.color.setHex(pulsing ? 0x62ff95 : 0xffc857);
    for (let i = 0; i < pulseWaves.length; i++) {
      const pw = pulseWaves[i];
      pw.mesh.visible = pulsing;
      if (pulsing) {
        const t = ((elapsed * 1.35) + pw.phaseOffset) % 1;
        pw.mesh.position.z = 0.42 + t * 0.68;
        const sc = 0.9 + t * 1.35;
        pw.mesh.scale.set(sc, sc, 1);
        pw.mat.opacity = Math.sin(t * Math.PI) * 0.62;
      }
    }

    // 4. Subtle streetlamp moths visible only near dusk/night
    const mothVis = THREE.MathUtils.clamp((duskFactor - 0.35) / 0.5, 0, 1);
    mothMat.opacity = mothVis * 0.72;
    mothInst.visible = mothVis > 0.02;
    if (mothInst.visible) {
      for (let i = 0; i < mothCount; i++) {
        const lx = lampCenters[i % lampCenters.length];
        const a = elapsed * (1.4 + (i % 4) * 0.35) + i * 1.1;
        const r = 0.55 + (i % 3) * 0.25;
        dummy.position.set(
          lx + Math.cos(a) * r,
          4.95 + Math.sin(a * 1.7 + i) * 0.38,
          12.1 + Math.sin(a) * r,
        );
        dummy.scale.setScalar(0.85 + Math.sin(elapsed * 8 + i) * 0.2);
        dummy.updateMatrix();
        mothInst.setMatrixAt(i, dummy.matrix);
      }
      mothInst.instanceMatrix.needsUpdate = true;
    }
  };

  const setStage = (stage: number) => {
    dividerPropsGroup.visible = stage >= 2;
    kitchenPropsGroup.visible = stage >= 2;
    exteriorExpansionGroup.visible = stage >= 4;
  };

  return {
    root,
    speakerPos,
    soundboxSwitchPos,
    soundboxSwitchGroup,
    setSoundboxSwitchState,
    triggerSoundboxPulse,
    update,
    setStage,
  };
}
