import * as THREE from 'three';

export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  return shape;
}

export function createRoundedRectPlate(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevelSize = 0.015,
  bevelThickness = 0.015
): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(width, height, radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.005, depth - bevelThickness * 2),
    bevelEnabled: bevelSize > 0 && bevelThickness > 0,
    bevelSize,
    bevelThickness,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

export function createGearGeometry(
  outerRadius: number,
  innerRadius: number,
  teeth: number,
  thickness: number,
  spokes = 5
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const toothDepth = outerRadius * 0.14;
  const baseRadius = outerRadius - toothDepth;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.78;

    const p0x = Math.cos(a0) * baseRadius;
    const p0y = Math.sin(a0) * baseRadius;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * baseRadius, Math.sin(a1) * baseRadius);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * baseRadius, Math.sin(a4) * baseRadius);
  }
  shape.closePath();

  // Center arbor hole
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius * 0.32, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  // Skeletonized wheel cutouts if spokes > 0
  if (spokes > 0 && baseRadius > innerRadius * 1.6) {
    const cutoutInner = innerRadius * 0.72;
    const cutoutOuter = baseRadius * 0.78;
    const spokeSpan = (Math.PI * 2) / spokes;
    const pad = 0.16;

    for (let s = 0; s < spokes; s++) {
      const startA = s * spokeSpan + pad;
      const endA = (s + 1) * spokeSpan - pad;
      if (endA <= startA) continue;
      const cutout = new THREE.Path();
      cutout.absarc(0, 0, cutoutOuter, startA, endA, false);
      cutout.absarc(0, 0, cutoutInner, endA, startA, true);
      cutout.closePath();
      shape.holes.push(cutout);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSize: thickness * 0.08,
    bevelThickness: thickness * 0.08,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.center();
  return geo;
}

export function createSpiralSpringGeometry(
  turns: number,
  innerRadius: number,
  outerRadius: number,
  tubeRadius: number
): THREE.TubeGeometry {
  const points: THREE.Vector3[] = [];
  const steps = turns * 36;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const r = THREE.MathUtils.lerp(innerRadius, outerRadius, t);
    points.push(new THREE.Vector3(Math.cos(angle) * r, 0, Math.sin(angle) * r));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, steps, tubeRadius, 6, false);
}

export function createPropellerBladeGeometry(length: number, maxChord: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -maxChord * 0.22);
  shape.bezierCurveTo(
    length * 0.25,
    -maxChord * 0.48,
    length * 0.75,
    -maxChord * 0.36,
    length,
    -maxChord * 0.08
  );
  shape.quadraticCurveTo(length * 1.03, 0, length, maxChord * 0.1);
  shape.bezierCurveTo(
    length * 0.72,
    maxChord * 0.45,
    length * 0.28,
    maxChord * 0.38,
    0,
    maxChord * 0.18
  );
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    bevelSegments: 2,
    curveSegments: 16,
  });

  // Apply realistic airfoil pitch twist along blade span (X)
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp(x / length, 0, 1);
    const twistAngle = THREE.MathUtils.lerp(0.42, 0.12, t);
    const cosA = Math.cos(twistAngle);
    const sinA = Math.sin(twistAngle);
    const ny = y * cosA - z * sinA;
    const nz = y * sinA + z * cosA;
    pos.setXYZ(i, x, ny, nz);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function createControllerBodyShape(): THREE.Shape {
  const s = new THREE.Shape();
  // Symmetric ergonomic gamepad silhouette (scaled ~3.6w x 2.3h)
  s.moveTo(0, 0.88);
  // Top-right shoulder curve
  s.bezierCurveTo(0.85, 0.88, 1.32, 0.82, 1.56, 0.42);
  // Right outer grip sweep down
  s.bezierCurveTo(1.88, -0.1, 2.02, -0.82, 1.66, -1.16);
  // Right grip rounded tip
  s.bezierCurveTo(1.42, -1.36, 1.08, -1.18, 0.92, -0.78);
  // Inner right grip curve to bridge
  s.bezierCurveTo(0.76, -0.42, 0.45, -0.32, 0, -0.32);
  // Inner left bridge to left grip
  s.bezierCurveTo(-0.45, -0.32, -0.76, -0.42, -0.92, -0.78);
  // Left grip rounded tip
  s.bezierCurveTo(-1.08, -1.18, -1.42, -1.36, -1.66, -1.16);
  // Left outer grip sweep up
  s.bezierCurveTo(-2.02, -0.82, -1.88, -0.1, -1.56, 0.42);
  // Top-left shoulder back to center
  s.bezierCurveTo(-1.32, 0.82, -0.85, 0.88, 0, 0.88);
  s.closePath();
  return s;
}

export interface InstanceTransform {
  x: number;
  y: number;
  z: number;
  rx?: number;
  ry?: number;
  rz?: number;
  sx?: number;
  sy?: number;
  sz?: number;
}

export function buildInstancedMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  transforms: InstanceTransform[]
): THREE.InstancedMesh {
  const inst = new THREE.InstancedMesh(geometry, material, transforms.length);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < transforms.length; i++) {
    const t = transforms[i];
    dummy.position.set(t.x, t.y, t.z);
    dummy.rotation.set(t.rx ?? 0, t.ry ?? 0, t.rz ?? 0);
    dummy.scale.set(t.sx ?? 1, t.sy ?? 1, t.sz ?? 1);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.computeBoundingSphere();
  return inst;
}

/**
 * Seamless rounded rectangular perimeter ring/wall/bezel/gasket with no open corner gaps.
 */
export function createRoundedFrameGeometry(
  outerW: number,
  outerH: number,
  outerRadius: number,
  wallThickness: number,
  depth: number,
  bevelSize = 0.008,
  bevelThickness = 0.008,
  curveSegments = 18
): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(outerW, outerH, outerRadius);
  const innerW = Math.max(0.05, outerW - wallThickness * 2);
  const innerH = Math.max(0.05, outerH - wallThickness * 2);
  const innerR = Math.max(0.01, outerRadius - wallThickness * 0.72);
  shape.holes.push(createRoundedRectShape(innerW, innerH, innerR));

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.005, depth - bevelThickness * 2),
    bevelEnabled: bevelSize > 0 && bevelThickness > 0,
    bevelSize,
    bevelThickness,
    bevelSegments: 3,
    curveSegments,
  });
  geo.center();
  return geo;
}

/**
 * Continuous ergonomic camera body + sculpted handgrip silhouette extruded in Z.
 */
export function createContouredCameraBodyGeometry(depth = 0.68): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Bottom-left corner moving clockwise around front/back XY silhouette
  s.moveTo(-0.96, -0.71);
  s.lineTo(0.86, -0.71);
  // Sculpted lower right grip heel
  s.bezierCurveTo(1.06, -0.71, 1.14, -0.58, 1.14, -0.36);
  // Right handgrip outer wall curving gently inward near shutter slope
  s.bezierCurveTo(1.16, 0.05, 1.15, 0.44, 1.02, 0.64);
  // Sloped top-right shutter deck shoulder
  s.bezierCurveTo(0.92, 0.73, 0.68, 0.73, 0.44, 0.71);
  // Top deck flat across pentaprism mount
  s.lineTo(-0.92, 0.71);
  // Top-left shoulder chamfer
  s.quadraticCurveTo(-1.08, 0.71, -1.08, 0.55);
  // Left I/O edge
  s.lineTo(-1.08, -0.55);
  // Bottom-left chamfer
  s.quadraticCurveTo(-1.08, -0.71, -0.96, -0.71);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.05, depth - 0.08),
    bevelEnabled: true,
    bevelSize: 0.04,
    bevelThickness: 0.04,
    bevelSegments: 4,
    curveSegments: 20,
  });
  geo.center();
  return geo;
}

/**
 * Sculpted PBT keycap geometry: tapered trapezoidal walls with slight cylindrical finger dish.
 */
export function createTaperedKeycapGeometry(
  bottomW = 1,
  bottomD = 0.19,
  height = 0.125
): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(bottomW, height, bottomD, 4, 2, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp((y + height / 2) / height, 0, 1);
    const taperX = THREE.MathUtils.lerp(1.0, 0.78, t);
    const taperZ = THREE.MathUtils.lerp(1.0, 0.76, t);
    // Subtle cylindrical top keycap scoop
    const nx = x * taperX;
    const nz = z * taperZ;
    let ny = y;
    if (t > 0.85) {
      const dish = (1 - Math.min(1, Math.abs(x) / (bottomW * 0.5))) * 0.012;
      ny -= dish;
    }
    pos.setXYZ(i, nx, ny, nz);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Contoured ergonomic teardrop earbud concha shell oriented with acoustic nozzle side along +X (or -X via scale).
 */
export function createEarbudHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.28, 28, 22);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Taper forward toward the ear canal nozzle (+x) and slightly flatten back shell
    const nozzleFactor = THREE.MathUtils.clamp((x + 0.28) / 0.56, 0, 1);
    const pinch = THREE.MathUtils.lerp(1.04, 0.72, Math.pow(nozzleFactor, 1.8));
    const nx = x * 1.12;
    const ny = y * pinch * 0.94;
    const nz = z * pinch * 0.88;
    pos.setXYZ(i, nx, ny, nz);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Smooth flared silicone ear-tip dome built via LatheGeometry.
 */
export function createEarbudTipGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.085, -0.11),
    new THREE.Vector2(0.11, -0.09),
    new THREE.Vector2(0.175, -0.03),
    new THREE.Vector2(0.195, 0.03),
    new THREE.Vector2(0.165, 0.085),
    new THREE.Vector2(0.11, 0.11),
    new THREE.Vector2(0.078, 0.11),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Contoured tapered beveled watch lug horn that hugs a circular watch middle case.
 */
export function createWatchLugGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  // Profile along XZ plane extruded vertically in Y
  s.moveTo(-0.14, -0.34);
  s.lineTo(0.14, -0.34);
  s.bezierCurveTo(0.13, -0.1, 0.105, 0.14, 0.08, 0.34);
  s.lineTo(-0.08, 0.34);
  s.bezierCurveTo(-0.105, 0.14, -0.13, -0.1, -0.14, -0.34);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.22,
    bevelEnabled: true,
    bevelSize: 0.024,
    bevelThickness: 0.024,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geo.center();
  // Rotate so extrusion lies along Y and taper points radially outward along +Z
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

