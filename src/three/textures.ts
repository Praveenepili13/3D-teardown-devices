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
  bg.addColorStop(0, '#050811');
  bg.addColorStop(0.45, '#0c172a');
  bg.addColorStop(1, '#070d18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 1024);

  // Fine AMOLED subpixel diamond matrix hint
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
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

  // Dynamic Island pill & status bar icons
  ctx.fillStyle = '#010205';
  ctx.beginPath();
  ctx.roundRect(176, 30, 160, 38, 19);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Crisp lock-screen clock / calibration telemetry readout
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('10:42', 256, 200);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
  ctx.font = '500 20px sans-serif';
  ctx.fillText('LTPO 1–120 Hz · HDR10+', 256, 236);

  // Central optical alignment & gamut rings
  const ringGrad = ctx.createLinearGradient(120, 340, 392, 620);
  ringGrad.addColorStop(0, '#38bdf8');
  ringGrad.addColorStop(0.5, '#818cf8');
  ringGrad.addColorStop(1, '#34d399');
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 495, 130, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(248, 250, 252, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(256, 495, 175, 0, Math.PI * 2);
  ctx.stroke();

  // Crosshair ticks
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(ang) * 145, 495 + Math.sin(ang) * 145);
    ctx.lineTo(256 + Math.cos(ang) * 165, 495 + Math.sin(ang) * 165);
    ctx.stroke();
  }

  // Under-display ultrasonic fingerprint target
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 2;
  for (let r = 12; r <= 36; r += 8) {
    ctx.beginPath();
    ctx.arc(256, 815, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Spectrum calibration bar
  const barGrad = ctx.createLinearGradient(86, 0, 426, 0);
  barGrad.addColorStop(0, '#38bdf8');
  barGrad.addColorStop(0.35, '#818cf8');
  barGrad.addColorStop(0.7, '#34d399');
  barGrad.addColorStop(1, '#fbbf24');
  ctx.fillStyle = barGrad;
  ctx.fillRect(86, 910, 340, 8);

  ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.font = '600 17px monospace';
  ctx.fillText('2796 × 1290 · 460 PPI · DCI-P3', 256, 948);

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

  // Fine copper trace routing lines
  ctx.strokeStyle = traceHex;
  ctx.lineWidth = 2;
  for (let i = 0; i < 42; i++) {
    const startX = ((i * 37) % 480) + 16;
    const startY = ((i * 53) % 480) + 16;
    const midX = startX + ((i % 2 === 0 ? 1 : -1) * 48);
    const endY = startY + ((i % 3 === 0 ? 1 : -1) * 72);
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(midX, startY);
    ctx.lineTo(midX + 20, endY);
    ctx.stroke();
  }

  // Parallel bus lines
  ctx.lineWidth = 1.2;
  for (let b = 0; b < 8; b++) {
    ctx.beginPath();
    ctx.moveTo(40 + b * 6, 60);
    ctx.lineTo(40 + b * 6, 260);
    ctx.lineTo(130 + b * 6, 350);
    ctx.lineTo(130 + b * 6, 460);
    ctx.stroke();
  }

  // Gold plated test pads & vias
  ctx.fillStyle = padHex;
  for (let v = 0; v < 56; v++) {
    const vx = ((v * 79 + 24) % 472) + 20;
    const vy = ((v * 113 + 30) % 472) + 20;
    ctx.beginPath();
    ctx.arc(vx, vy, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#071310';
    ctx.beginPath();
    ctx.arc(vx, vy, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = padHex;
  }

  // Silkscreen reference markings
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18, 18, 476, 476);
  ctx.fillStyle = 'rgba(241, 245, 249, 0.55)';
  ctx.font = '600 13px monospace';
  ctx.fillText('REV 4.2 // 10-LAYER HDI', 28, 38);
  ctx.fillText('U101  J204  TP12', 28, 488);

  return makeTexture(canvas, anisotropy, true);
}

export function createBatteryLabelTexture(
  anisotropy: number,
  title: string,
  rating: string,
  sub: string,
  accentColor = '#38bdf8'
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#181c24';
  ctx.fillRect(0, 0, 512, 512);

  // Brushed foil micro lines
  ctx.fillStyle = 'rgba(255,255,255,0.02)';
  for (let y = 0; y < 512; y += 3) {
    ctx.fillRect(0, y, 512, 1);
  }

  // Technical border
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, 460, 460);

  ctx.fillStyle = accentColor;
  ctx.fillRect(48, 56, 80, 6);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 32px sans-serif';
  ctx.fillText(title, 48, 112);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 24px monospace';
  ctx.fillText(rating, 48, 164);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 17px monospace';
  ctx.fillText(sub, 48, 206);

  // Polarity & compliance icons drawn procedurally
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(48, 370, 58, 58);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 26px sans-serif';
  ctx.fillText('CE', 58, 408);

  ctx.beginPath();
  ctx.arc(154, 399, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = '700 22px monospace';
  ctx.fillText('Li', 142, 407);

  ctx.fillStyle = '#64748b';
  ctx.font = '500 14px monospace';
  ctx.fillText('DO NOT PUNCTURE OR INCINERATE', 48, 458);

  return makeTexture(canvas, anisotropy, true);
}

export function createWatchDialTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 1024);
  const cx = 512;
  const cy = 512;

  // Radial sunburst deep midnight blue dial
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 500);
  grad.addColorStop(0, '#172a45');
  grad.addColorStop(0.65, '#0c192c');
  grad.addColorStop(1, '#070f1c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Fine guilloche radial rays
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

  // Outer minute railroad track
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

  // Sub-seconds dial at 6 o'clock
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

  // Crisp horological dial typography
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
  ctx.fillStyle = '#111622';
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
  ctx.fillStyle = '#131720';
  ctx.fillRect(0, 0, 256, 256);

  const cell = 16;
  for (let y = 0; y < 256; y += cell) {
    for (let x = 0; x < 256; x += cell) {
      const parity = ((x / cell) + (y / cell)) % 2 === 0;
      const g = ctx.createLinearGradient(x, y, x + cell, y + cell);
      if (parity) {
        g.addColorStop(0, '#1e2430');
        g.addColorStop(0.5, '#2b3344');
        g.addColorStop(1, '#141922');
      } else {
        g.addColorStop(0, '#10141c');
        g.addColorStop(0.5, '#19202b');
        g.addColorStop(1, '#0c1017');
      }
      ctx.fillStyle = g;
      ctx.fillRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
    }
  }

  const tex = makeTexture(canvas, anisotropy, true);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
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
  grad.addColorStop(0.5, '#1e293b');
  grad.addColorStop(1, tintB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Lithography shader/core macro blocks
  const cols = 8;
  const rows = 8;
  const cw = 440 / cols;
  const ch = 440 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = (r + c) % 2 === 0 ? 'rgba(56, 189, 248, 0.22)' : 'rgba(167, 139, 250, 0.18)';
      ctx.fillStyle = shade;
      ctx.fillRect(36 + c * cw + 3, 36 + r * ch + 3, cw - 6, ch - 6);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(36 + c * cw + 3, 36 + r * ch + 3, cw - 6, ch - 6);
    }
  }

  // Die perimeter bond pads
  ctx.fillStyle = '#fbbf24';
  for (let i = 0; i < 24; i++) {
    const p = 24 + i * 19.5;
    ctx.fillRect(p, 10, 8, 12);
    ctx.fillRect(p, 490, 8, 12);
    ctx.fillRect(10, p, 12, 8);
    ctx.fillRect(490, p, 12, 8);
  }

  return makeTexture(canvas, anisotropy, true);
}

export function createTouchDigitizerTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 1024);
  ctx.clearRect(0, 0, 512, 1024);

  // Subtle translucent ITO capacitive diamond sensor grid
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
  ctx.lineWidth = 1;
  const step = 32;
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

  // Gold edge routing bus lines along bezel perimeter
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.52)';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 488, 1000);

  return makeTexture(canvas, anisotropy, true);
}

export function createLaptopDisplayTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 640);
  const bg = ctx.createLinearGradient(0, 0, 1024, 640);
  bg.addColorStop(0, '#070b14');
  bg.addColorStop(0.55, '#0f172a');
  bg.addColorStop(1, '#08101c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);

  // Subtle CAD viewport grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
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

  // Top studio title bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(0, 0, 1024, 42);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 18px sans-serif';
  ctx.fillText('16.0" Mini-LED · 3456 × 2234 · 120 Hz ProMotion', 28, 27);

  // Center thermal/CAD calibration rings
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(512, 330, 145, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(512, 330, 195, 0, Math.PI * 2);
  ctx.stroke();

  // P3 color gamut bars
  const colors = ['#38bdf8', '#818cf8', '#34d399', '#fbbf24', '#f87171'];
  colors.forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.fillRect(362 + idx * 62, 540, 52, 10);
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('1,600 NITS PEAK · 100% DCI-P3 · 10-BIT PANEL', 512, 585);

  return makeTexture(canvas, anisotropy, true);
}

export function createBottomPlateTexture(
  anisotropy: number,
  modelCode: string,
  ratingLine: string
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 640);
  ctx.fillStyle = '#1b2230';
  ctx.fillRect(0, 0, 1024, 640);

  // Subtle brushed aluminum grain + perimeter AO darkening
  const ao = ctx.createRadialGradient(512, 320, 160, 512, 320, 620);
  ao.addColorStop(0, 'rgba(255,255,255,0.03)');
  ao.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = ao;
  ctx.fillRect(0, 0, 1024, 640);

  // Dual cooling intake vent louvers
  ctx.fillStyle = '#090d14';
  for (let col = 0; col < 18; col++) {
    ctx.fillRect(150 + col * 16, 110, 8, 88);
    ctx.fillRect(590 + col * 16, 110, 8, 88);
  }

  // Laser-etched regulatory markings & serial plate
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(360, 440, 304, 115);
  ctx.fillStyle = 'rgba(203, 213, 225, 0.65)';
  ctx.font = '600 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(modelCode, 512, 478);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.62)';
  ctx.font = '500 15px monospace';
  ctx.fillText(ratingLine, 512, 508);
  ctx.fillText('CE  ·  FCC  ·  RoHS COMPLIANT', 512, 536);

  return makeTexture(canvas, anisotropy, true);
}

export function createBrushedRoughnessMap(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  ctx.fillStyle = '#787878';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const v = 104 + ((y * 37) % 44);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = makeTexture(canvas, anisotropy, false);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

