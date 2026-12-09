import * as THREE from 'three';

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function makeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 245);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.36)');
  grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.10)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createOledScreenTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 1024);
  const bg = ctx.createLinearGradient(0, 0, 512, 1024);
  bg.addColorStop(0, '#07090e');
  bg.addColorStop(0.5, '#0e1623');
  bg.addColorStop(1, '#080b10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle AMOLED subpixel grid lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 24; x < 512; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1024);
    ctx.stroke();
  }
  for (let y = 24; y < 1024; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Top camera cutout
  ctx.fillStyle = '#020305';
  ctx.beginPath();
  ctx.roundRect(176, 30, 160, 38, 19);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Crisp lock-screen telemetry readout
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('10:42', 256, 200);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
  ctx.font = '500 20px sans-serif';
  ctx.fillText('LTPO OLED · 1–120 Hz', 256, 236);

  // Optical alignment reticle
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.68)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(256, 495, 130, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(248, 250, 252, 0.18)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(256, 495, 175, 0, Math.PI * 2);
  ctx.stroke();

  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(ang) * 145, 495 + Math.sin(ang) * 145);
    ctx.lineTo(256 + Math.cos(ang) * 165, 495 + Math.sin(ang) * 165);
    ctx.stroke();
  }

  // Ultrasonic fingerprint zone
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 1.5;
  for (let r = 12; r <= 36; r += 8) {
    ctx.beginPath();
    ctx.arc(256, 815, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Color gamut bars
  const cols = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#38bdf8'];
  cols.forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.fillRect(106 + idx * 62, 910, 52, 7);
  });

  ctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
  ctx.font = '600 17px monospace';
  ctx.fillText('DISPLAY CALIBRATION MATRIX', 256, 948);

  return makeTexture(canvas, anisotropy, true);
}

export function createPcbTexture(
  anisotropy: number,
  baseHex = '#0c2922',
  traceHex = '#1f6e59',
  padHex = '#d4af37'
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Fiberglass FR-4 weave micro-grid for realistic PCB surface depth
  ctx.fillStyle = 'rgba(255, 255, 255, 0.018)';
  for (let x = 0; x < 512; x += 8) {
    ctx.fillRect(x, 0, 2, 512);
  }
  for (let y = 0; y < 512; y += 8) {
    ctx.fillRect(0, y, 512, 2);
  }

  // Internal copper ground-plane pours
  ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.fillRect(28, 28, 188, 196);
  ctx.fillRect(284, 244, 198, 224);

  // Differential high-speed 45-degree PCB traces
  ctx.strokeStyle = traceHex;
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 52; i++) {
    const startX = ((i * 37) % 468) + 22;
    const startY = ((i * 53) % 468) + 22;
    const dx = (i % 2 === 0 ? 1 : -1) * 44;
    const dy = (i % 3 === 0 ? 1 : -1) * 62;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(startX + dx, startY);
    ctx.lineTo(startX + dx + 22, startY + dy);
    ctx.stroke();
  }

  // Parallel data bus lanes
  ctx.lineWidth = 1.25;
  for (let b = 0; b < 10; b++) {
    ctx.beginPath();
    ctx.moveTo(42 + b * 5.5, 58);
    ctx.lineTo(42 + b * 5.5, 250);
    ctx.lineTo(128 + b * 5.5, 336);
    ctx.lineTo(128 + b * 5.5, 456);
    ctx.stroke();
  }

  // Dense micro SMD passive MLCC capacitors & resistors (0402 / 0603)
  for (let m = 0; m < 76; m++) {
    const mx = ((m * 61 + 31) % 440) + 34;
    const my = ((m * 89 + 41) % 440) + 34;
    const horiz = m % 2 === 0;
    const isResistor = m % 3 === 0;
    const bodyCol = isResistor ? '#11161d' : '#9b7b52';

    if (horiz) {
      ctx.fillStyle = '#b6c0cc';
      ctx.fillRect(mx - 6, my - 2.5, 12, 5);
      ctx.fillStyle = bodyCol;
      ctx.fillRect(mx - 3.5, my - 2.5, 7, 5);
    } else {
      ctx.fillStyle = '#b6c0cc';
      ctx.fillRect(mx - 2.5, my - 6, 5, 12);
      ctx.fillStyle = bodyCol;
      ctx.fillRect(mx - 2.5, my - 3.5, 5, 7);
    }
  }

  // Micro QFN / SOIC surface-mount logic packages with silver pins
  for (let q = 0; q < 7; q++) {
    const qx = ((q * 137 + 64) % 360) + 74;
    const qy = ((q * 193 + 82) % 360) + 74;
    const qw = 26 + (q % 3) * 8;
    const qh = 22 + ((q + 1) % 2) * 8;

    ctx.fillStyle = '#9aa3b2';
    for (let p = 3; p < qw - 3; p += 5) {
      ctx.fillRect(qx + p, qy - 2, 2.5, qh + 4);
    }
    ctx.fillStyle = '#12151b';
    ctx.fillRect(qx, qy, qw, qh);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
    ctx.beginPath();
    ctx.arc(qx + 4, qy + 4, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gold plated via stitching & test pads
  for (let v = 0; v < 64; v++) {
    const vx = ((v * 79 + 24) % 472) + 20;
    const vy = ((v * 113 + 30) % 472) + 20;
    ctx.fillStyle = padHex;
    ctx.beginPath();
    ctx.arc(vx, vy, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#071310';
    ctx.beginPath();
    ctx.arc(vx, vy, 1.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Grounded screw keepout pads in corners
  for (const [kx, ky] of [
    [22, 22],
    [490, 22],
    [22, 490],
    [490, 490],
  ]) {
    ctx.fillStyle = padHex;
    ctx.beginPath();
    ctx.arc(kx, ky, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#071310';
    ctx.beginPath();
    ctx.arc(kx, ky, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clean PCB silkscreen identifiers
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.28)';
  ctx.lineWidth = 1.25;
  ctx.strokeRect(14, 14, 484, 484);
  ctx.fillStyle = 'rgba(241, 245, 249, 0.62)';
  ctx.font = '600 12px monospace';
  ctx.fillText('MULTI-LAYER HDI · 94V-0', 38, 30);
  ctx.fillText('U101  R204  C118  J3  TP9', 38, 494);

  return makeTexture(canvas, anisotropy, true);
}

export function createBatteryLabelTexture(
  anisotropy: number,
  title: string,
  rating: string,
  sub: string,
  accentColor = '#f97316'
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#1b1f26';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle foil pouch seam shading & crease bands
  const foilGrad = ctx.createLinearGradient(0, 0, 512, 512);
  foilGrad.addColorStop(0, 'rgba(255,255,255,0.04)');
  foilGrad.addColorStop(0.5, 'rgba(0,0,0,0.02)');
  foilGrad.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = foilGrad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = 'rgba(255,255,255,0.016)';
  for (let y = 0; y < 512; y += 3) {
    ctx.fillRect(0, y, 512, 1);
  }

  // Foil crimp perimeter seam
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, 468, 468);

  ctx.fillStyle = accentColor;
  ctx.fillRect(46, 54, 72, 5);

  ctx.fillStyle = '#e8ecf2';
  ctx.font = '700 30px sans-serif';
  ctx.fillText(title, 46, 108);

  ctx.fillStyle = '#c5cdd8';
  ctx.font = '600 22px monospace';
  ctx.fillText(rating, 46, 156);

  ctx.fillStyle = '#8b95a5';
  ctx.font = '500 16px monospace';
  ctx.fillText(sub, 46, 196);

  // Authentic cell traceability barcode lines
  ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
  for (let b = 0; b < 32; b++) {
    const bw = (b * 7) % 3 === 0 ? 4 : 2;
    ctx.fillRect(46 + b * 7, 236, bw, 36);
  }

  // Compliance stamps
  ctx.strokeStyle = '#687385';
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 372, 56, 54);
  ctx.fillStyle = '#8b95a5';
  ctx.font = '700 24px sans-serif';
  ctx.fillText('CE', 56, 408);

  ctx.beginPath();
  ctx.arc(150, 399, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = '700 20px monospace';
  ctx.fillText('Li', 139, 406);

  ctx.fillStyle = '#6b7587';
  ctx.font = '500 13px monospace';
  ctx.fillText('DO NOT PUNCTURE · RECYCLE PROPERLY', 46, 458);

  return makeTexture(canvas, anisotropy, true);
}

export function createWatchDialTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 1024);
  const cx = 512;
  const cy = 512;

  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 500);
  grad.addColorStop(0, '#162842');
  grad.addColorStop(0.65, '#0c182a');
  grad.addColorStop(1, '#070e1a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 180; i++) {
    ctx.rotate((Math.PI * 2) / 180);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50, 0);
    ctx.lineTo(490, 0);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 445, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 425, 0, Math.PI * 2);
  ctx.stroke();

  for (let m = 0; m < 60; m++) {
    const angle = (m / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = m % 5 === 0;
    const r1 = isHour ? 412 : 426;
    const r2 = 445;
    ctx.strokeStyle = isHour ? '#f8fafc' : 'rgba(226, 232, 240, 0.65)';
    ctx.lineWidth = isHour ? 4.5 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
    ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
    ctx.stroke();
  }

  const subY = cy + 175;
  ctx.fillStyle = '#091322';
  ctx.beginPath();
  ctx.arc(cx, subY, 104, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();

  for (let s = 0; s < 12; s++) {
    const a = (s / 12) * Math.PI * 2;
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)';
    ctx.lineWidth = s % 3 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 84, subY + Math.sin(a) * 84);
    ctx.lineTo(cx + Math.cos(a) * 98, subY + Math.sin(a) * 98);
    ctx.stroke();
  }

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 26px serif';
  ctx.textAlign = 'center';
  ctx.fillText('CHRONOMÈTRE', cx, cy - 165);
  ctx.fillStyle = '#d4af37';
  ctx.font = '500 18px monospace';
  ctx.fillText('CALIBRE 324 · 28,800 VPH', cx, cy - 130);

  return makeTexture(canvas, anisotropy, true);
}

export function createWatchBezelTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 1024);
  const cx = 512;
  const cy = 512;
  ctx.fillStyle = '#14171f';
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 32px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const r = 460;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;

    if (i % 10 === 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillText(i === 0 ? '60' : String(i), 0, 0);
      ctx.restore();
    } else if (i % 5 === 0) {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * 435, cy + Math.sin(angle) * 435);
      ctx.lineTo(cx + Math.cos(angle) * 485, cy + Math.sin(angle) * 485);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * 448, cy + Math.sin(angle) * 448);
      ctx.lineTo(cx + Math.cos(angle) * 474, cy + Math.sin(angle) * 474);
      ctx.stroke();
    }
  }

  return makeTexture(canvas, anisotropy, true);
}

export function createCarbonFiberTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#14171d';
  ctx.fillRect(0, 0, 256, 256);

  const cell = 14;
  for (let y = 0; y < 256; y += cell) {
    for (let x = 0; x < 256; x += cell) {
      const parity = ((x / cell) + (y / cell)) % 2 === 0;
      const g = ctx.createLinearGradient(x, y, x + cell, y + cell);
      if (parity) {
        g.addColorStop(0, '#1e222a');
        g.addColorStop(0.5, '#2b313d');
        g.addColorStop(1, '#14181e');
      } else {
        g.addColorStop(0, '#101318');
        g.addColorStop(0.5, '#191e26');
        g.addColorStop(1, '#0c0f13');
      }
      ctx.fillStyle = g;
      ctx.fillRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
    }
  }

  const tex = makeTexture(canvas, anisotropy, true);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  return tex;
}

export function createSiliconDieTexture(
  anisotropy: number,
  tintA = '#0f766e',
  tintB = '#312e81'
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, tintA);
  grad.addColorStop(0.5, '#1b2230');
  grad.addColorStop(1, tintB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Micro-lithography compute & SRAM cache macro blocks
  const cols = 10;
  const rows = 10;
  const cw = 440 / cols;
  const ch = 440 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade =
        (r + c) % 3 === 0
          ? 'rgba(148, 163, 184, 0.24)'
          : (r + c) % 2 === 0
          ? 'rgba(56, 189, 248, 0.18)'
          : 'rgba(167, 139, 250, 0.15)';
      ctx.fillStyle = shade;
      ctx.fillRect(36 + c * cw + 2, 36 + r * ch + 2, cw - 4, ch - 4);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(36 + c * cw + 2, 36 + r * ch + 2, cw - 4, ch - 4);
    }
  }

  // Gold perimeter wire-bond / flip-chip pads
  ctx.fillStyle = '#d4af37';
  for (let i = 0; i < 28; i++) {
    const p = 22 + i * 16.8;
    ctx.fillRect(p, 10, 7, 10);
    ctx.fillRect(p, 492, 7, 10);
    ctx.fillRect(10, p, 10, 7);
    ctx.fillRect(492, p, 10, 7);
  }

  return makeTexture(canvas, anisotropy, true);
}

export function createTouchDigitizerTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 1024);
  ctx.clearRect(0, 0, 512, 1024);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 1;
  const step = 28;
  for (let y = -512; y < 1536; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(512, y);
    ctx.lineTo(0, y + 512);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(217, 119, 6, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 488, 1000);

  return makeTexture(canvas, anisotropy, true);
}

export function createLaptopDisplayTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 640);
  const bg = ctx.createLinearGradient(0, 0, 1024, 640);
  bg.addColorStop(0, '#0a0c10');
  bg.addColorStop(0.55, '#121822');
  bg.addColorStop(1, '#0b0e14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 32; x < 1024; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 640);
    ctx.stroke();
  }
  for (let y = 32; y < 640; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(20, 24, 31, 0.92)';
  ctx.fillRect(0, 0, 1024, 42);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 18px sans-serif';
  ctx.fillText('DISPLAY CALIBRATION VIEW · DCI-P3', 28, 27);

  ctx.strokeStyle = 'rgba(249, 115, 22, 0.68)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(512, 330, 145, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(226, 232, 240, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(512, 330, 195, 0, Math.PI * 2);
  ctx.stroke();

  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#38bdf8'];
  colors.forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.fillRect(362 + idx * 62, 540, 52, 8);
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('WIDE GAMUT · HIGH CONTRAST CALIBRATION', 512, 585);

  return makeTexture(canvas, anisotropy, true);
}

export function createBottomPlateTexture(
  anisotropy: number,
  modelCode: string,
  ratingLine: string
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 640);
  ctx.fillStyle = '#1b2028';
  ctx.fillRect(0, 0, 1024, 640);

  const ao = ctx.createRadialGradient(512, 320, 160, 512, 320, 620);
  ao.addColorStop(0, 'rgba(255,255,255,0.025)');
  ao.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = ao;
  ctx.fillRect(0, 0, 1024, 640);

  // Cooling intake louver slits
  ctx.fillStyle = '#090c10';
  for (let col = 0; col < 18; col++) {
    ctx.fillRect(150 + col * 16, 110, 8, 88);
    ctx.fillRect(590 + col * 16, 110, 8, 88);
  }

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(360, 440, 304, 115);
  ctx.fillStyle = 'rgba(203, 213, 225, 0.68)';
  ctx.font = '600 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(modelCode, 512, 478);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.62)';
  ctx.font = '500 15px monospace';
  ctx.fillText(ratingLine, 512, 508);
  ctx.fillText('CE  ·  FCC  ·  RoHS', 512, 536);

  return makeTexture(canvas, anisotropy, true);
}

/** Fine directional brushed-metal micro-grain map (linear data map for roughness + bump) */
export function createBrushedRoughnessMap(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#b8b8b8';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const streak = 148 + ((y * 47 + ((y >> 2) * 19)) % 68);
    ctx.fillStyle = `rgb(${streak},${streak},${streak})`;
    ctx.fillRect(0, y, 256, 1);
  }
  // Subtle cross micro-variation so light doesn't band cleanly like plastic
  for (let i = 0; i < 420; i++) {
    const x = (i * 97) % 256;
    const y = (i * 53) % 256;
    const w = 18 + (i % 40);
    const v = 135 + (i % 80);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(x, y, w, 1);
  }
  const tex = makeTexture(canvas, anisotropy, false);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/** Injection-molded / bead-blasted matte polymer micro-stipple map */
export function createPlasticStippleMap(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  const img = ctx.createImageData(256, 256);
  const d = img.data;
  let seed = 1337;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const grain = 165 + ((seed >>> 24) % 72);
    d[i] = grain;
    d[i + 1] = grain;
    d[i + 2] = grain;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = makeTexture(canvas, anisotropy, false);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  return tex;
}

/** Coarse tactile rubber / foam micro-grain map */
export function createRubberGrainMap(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(128, 128);
  const img = ctx.createImageData(128, 128);
  const d = img.data;
  let seed = 4242;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const grain = 185 + ((seed >>> 25) % 64);
    d[i] = grain;
    d[i + 1] = grain;
    d[i + 2] = grain;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = makeTexture(canvas, anisotropy, false);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}
