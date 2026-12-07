import * as THREE from 'three';
import type { AnimatedMechanism, BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createGearGeometry,
  createSpiralSpringGeometry,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import { createWatchBezelTexture, createWatchDialTexture } from '../textures';

export function buildWatch(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 2.0, 0);

  const parts: BuiltPart[] = [];
  const mechanisms: AnimatedMechanism[] = [];

  // 1. Domed Sapphire Crystal & 60-Flute Knurled Bezel (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.24, 0);

    const bezelPts = [
      new THREE.Vector2(1.18, 0.0),
      new THREE.Vector2(1.44, 0.0),
      new THREE.Vector2(1.46, 0.08),
      new THREE.Vector2(1.38, 0.16),
      new THREE.Vector2(1.18, 0.16),
    ];
    const steelMat = factory.metal(0xd1d5db, 0.18, 0.96, 0.65);
    group.add(
      new THREE.Mesh(factory.trackDisposable(new THREE.LatheGeometry(bezelPts, 64)), steelMat)
    );

    const knurlTransforms: InstanceTransform[] = [];
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * Math.PI * 2;
      knurlTransforms.push({
        x: Math.cos(a) * 1.45,
        y: 0.06,
        z: Math.sin(a) * 1.45,
        ry: -a,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.024, 0.09, 0.036)),
        steelMat,
        knurlTransforms
      )
    );

    const bezelTex = createWatchBezelTexture(maxAnisotropy);
    const insertGeo = factory.trackDisposable(new THREE.RingGeometry(1.18, 1.38, 64));
    insertGeo.rotateX(-Math.PI / 2);
    const insertMesh = new THREE.Mesh(insertGeo, factory.texturedPbr(bezelTex, 0.12, 0.2, 0.9));
    insertMesh.position.y = 0.162;
    group.add(insertMesh);

    const pip = new THREE.Mesh(
      factory.trackDisposable(new THREE.SphereGeometry(0.032, 16, 12)),
      factory.emissive(0xd9f99d, 0x86efac, 0.5)
    );
    pip.position.set(0, 0.168, -1.28);
    group.add(pip);

    const crystalPts: THREE.Vector2[] = [];
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      crystalPts.push(new THREE.Vector2(t * 1.18, 0.17 + Math.cos(t * Math.PI * 0.42) * 0.09));
    }
    crystalPts.push(new THREE.Vector2(1.18, 0.13));
    crystalPts.push(new THREE.Vector2(0, 0.16));

    const crystalMesh = new THREE.Mesh(
      factory.trackDisposable(new THREE.LatheGeometry(crystalPts, 48)),
      factory.glass(0xe0f2fe, 0.28, 1.77)
    );
    crystalMesh.renderOrder = 10;
    group.add(crystalMesh);

    parts.push(
      finalizePart(
        {
          id: 'watch-crystal',
          layerIndex: 1,
          name: 'Domed Sapphire Crystal & Knurled Bezel',
          category: 'Exterior & Optics',
          material: 'Synthetic Corundum (Al₂O₃) + Ceramic Bezel',
          engineeringFunction:
            'Seals the dial cavity under 10 ATM pressure with a 60-flute knurled steel bezel, ZrO₂ ceramic insert, and luminous 12-o’clock pip.',
          specs: [
            { label: 'Crystal Hardness', value: '2,000 Vickers' },
            { label: 'Bezel Knurls', value: '60-Notch Bidirectional' },
            { label: 'Insert Material', value: 'ZrO₂ Sintered Ceramic' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 2.05, 0),
        factory
      )
    );
  }

  // 2. Faceted Dauphine Hands + Live Sub-Seconds Hand
  {
    const group = new THREE.Group();
    group.position.set(0, 0.18, 0);

    const rhodiumMat = factory.metal(0xf1f5f9, 0.12, 0.98);
    const goldMat = factory.metal(0xfbbf24, 0.16, 0.96);
    const lumeMat = factory.emissive(0xd9f99d, 0x86efac, 0.35);

    group.add(
      new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 20)),
        goldMat
      )
    );

    const hourPivot = new THREE.Group();
    hourPivot.rotation.y = 0.85;
    const hourBlade = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.015, 0.62)),
      rhodiumMat
    );
    hourBlade.position.z = -0.26;
    hourPivot.add(hourBlade);
    const hourLume = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.03, 0.018, 0.25)),
      lumeMat
    );
    hourLume.position.set(0, 0.002, -0.36);
    hourPivot.add(hourLume);
    group.add(hourPivot);

    const minPivot = new THREE.Group();
    minPivot.position.y = 0.018;
    minPivot.rotation.y = -0.95;
    const minBlade = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.06, 0.012, 0.95)),
      rhodiumMat
    );
    minBlade.position.z = -0.42;
    minPivot.add(minBlade);
    const minLume = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.024, 0.015, 0.35)),
      lumeMat
    );
    minLume.position.set(0, 0.002, -0.62);
    minPivot.add(minLume);
    group.add(minPivot);

    const secPivot = new THREE.Group();
    secPivot.position.y = 0.034;
    secPivot.rotation.y = 2.4;
    const secNeedle = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.018, 0.008, 1.18)),
      goldMat
    );
    secNeedle.position.z = -0.38;
    secPivot.add(secNeedle);
    group.add(secPivot);

    const subSecPivot = new THREE.Group();
    subSecPivot.position.set(0, 0.016, 0.39);
    const subNeedle = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.016, 0.008, 0.19)),
      goldMat
    );
    subNeedle.position.z = -0.065;
    subSecPivot.add(subNeedle);
    group.add(subSecPivot);

    mechanisms.push({
      update: (elapsed, _delta, active) => {
        if (!active) return;
        secPivot.rotation.y = 2.4 - elapsed * ((Math.PI * 2) / 60);
        subSecPivot.rotation.y = -elapsed * ((Math.PI * 2) / 15);
      },
    });

    parts.push(
      finalizePart(
        {
          id: 'watch-hands',
          layerIndex: 2,
          name: 'Faceted Dauphine Hands & Sub-Seconds',
          category: 'Time Indication',
          material: 'Rhodium-Plated Brass + Super-LumiNova',
          engineeringFunction:
            'Friction-fitted onto concentric cannon pinion, hour wheel, and fourth-wheel arbors alongside a 6-o’clock sub-seconds register.',
          specs: [
            { label: 'Finish', value: 'Diamond-Cut Bevel' },
            { label: 'Lume Compound', value: 'Strontium Aluminate' },
            { label: 'Arbor Fit', value: '0.20 / 0.90 / 1.50 mm' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.48, 0),
        factory
      )
    );
  }

  // 3. Guilloché Enamel Dial + Applied Indices + Lume Plots
  {
    const group = new THREE.Group();
    group.position.set(0, 0.11, 0);

    const dialTex = createWatchDialTexture(maxAnisotropy);
    group.add(
      new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(1.16, 1.16, 0.025, 64)),
        factory.metal(0x0c192c, 0.3, 0.5)
      )
    );

    const dialTop = new THREE.Mesh(
      factory.trackDisposable(new THREE.CircleGeometry(1.155, 64)),
      factory.texturedPbr(dialTex, 0.25, 0.22, 0.5)
    );
    dialTop.rotation.x = -Math.PI / 2;
    dialTop.position.y = 0.014;
    group.add(dialTop);

    const subRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.23, 0.012, 10, 32)),
      factory.metal(0xd4af37, 0.16, 0.96)
    );
    subRing.rotation.x = Math.PI / 2;
    subRing.position.set(0, 0.018, 0.395);
    group.add(subRing);

    const indexMat = factory.metal(0xf8fafc, 0.12, 0.96);
    const lumePlotTransforms: InstanceTransform[] = [];
    for (let h = 0; h < 12; h++) {
      if (h === 6) continue;
      const angle = (h / 12) * Math.PI * 2;
      const isCardinal = h % 3 === 0;
      const baton = new THREE.Mesh(
        factory.trackDisposable(
          new THREE.BoxGeometry(isCardinal ? 0.06 : 0.036, 0.018, isCardinal ? 0.18 : 0.14)
        ),
        indexMat
      );
      const radius = 0.9;
      baton.position.set(Math.sin(angle) * radius, 0.022, -Math.cos(angle) * radius);
      baton.rotation.y = -angle;
      group.add(baton);

      lumePlotTransforms.push({
        x: Math.sin(angle) * 1.04,
        y: 0.022,
        z: -Math.cos(angle) * 1.04,
      });
    }

    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.02, 0.02, 0.01, 12)),
        factory.emissive(0xd9f99d, 0x86efac, 0.28),
        lumePlotTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'watch-dial',
          layerIndex: 3,
          name: 'Sunburst Guilloché Dial',
          category: 'Dial & Indices',
          material: 'Galvanic Brass + Applied White Gold Markers',
          engineeringFunction:
            'Masks the movement mainplate while anchoring 11 hand-applied baton indices, 11 luminous plots, and a gold-framed sub-seconds register.',
          specs: [
            { label: 'Diameter', value: '32.4 mm' },
            { label: 'Pattern', value: '180-Ray Sunburst' },
            { label: 'Indices', value: '11 Applied Baton + Lume' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.92, 0),
        factory
      )
    );
  }

  // 4. Escapement, Pallet Fork & Balance Wheel
  {
    const group = new THREE.Group();
    group.position.set(0.38, 0.02, -0.22);

    const balanceGroup = new THREE.Group();
    const goldMat = factory.metal(0xeab308, 0.18, 0.96, 0.5);
    const steelMat = factory.metal(0xcbd5e1, 0.2, 0.95);
    const rubyMat = factory.emissive(0xe11d48, 0x9f1239, 0.28);

    const rim = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.34, 0.028, 14, 48)),
      goldMat
    );
    rim.rotation.x = Math.PI / 2;
    balanceGroup.add(rim);

    for (let i = 0; i < 3; i++) {
      const spoke = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.64, 0.016, 0.028)),
        goldMat
      );
      spoke.rotation.y = (i * Math.PI) / 3;
      balanceGroup.add(spoke);
    }

    const screwTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      screwTransforms.push({
        x: Math.cos(a) * 0.37,
        y: 0,
        z: Math.sin(a) * 0.37,
        ry: -a,
        rz: Math.PI / 2,
      });
    }
    balanceGroup.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 10)),
        steelMat,
        screwTransforms
      )
    );

    const hairspring = new THREE.Mesh(
      factory.trackDisposable(createSpiralSpringGeometry(4.5, 0.05, 0.23, 0.006)),
      factory.metal(0x3b82f6, 0.15, 0.92)
    );
    hairspring.position.y = 0.032;
    balanceGroup.add(hairspring);
    group.add(balanceGroup);

    const palletPivot = new THREE.Group();
    palletPivot.position.set(-0.2, -0.005, 0.14);
    palletPivot.add(
      new THREE.Mesh(factory.trackDisposable(new THREE.BoxGeometry(0.22, 0.012, 0.024)), steelMat)
    );
    for (const pz of [-0.035, 0.035]) {
      const palletStone = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.03, 0.016, 0.018)),
        rubyMat
      );
      palletStone.position.set(-0.08, 0, pz);
      palletPivot.add(palletStone);
    }
    group.add(palletPivot);

    const bridge = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.42, 0.032, 0.16)),
      steelMat
    );
    bridge.position.set(0.18, 0.065, 0);
    group.add(bridge);

    const jewel = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 20)),
      rubyMat
    );
    jewel.position.set(0, 0.068, 0);
    group.add(jewel);

    const escapeGeo = factory.trackDisposable(createGearGeometry(0.18, 0.06, 15, 0.025, 3));
    escapeGeo.rotateX(Math.PI / 2);
    const escapeWheel = new THREE.Mesh(escapeGeo, goldMat);
    escapeWheel.position.set(-0.36, -0.01, 0.24);
    group.add(escapeWheel);

    mechanisms.push({
      update: (elapsed, _delta, active) => {
        if (!active) return;
        balanceGroup.rotation.y = Math.sin(elapsed * 8.5) * 1.65;
        palletPivot.rotation.y = Math.sin(elapsed * 8.5) * 0.22 - 0.55;
        escapeWheel.rotation.y = elapsed * 2.2;
      },
    });

    parts.push(
      finalizePart(
        {
          id: 'watch-escapement',
          layerIndex: 4,
          name: 'Free-Sprung Balance & Lever Escapement',
          category: 'Oscillator Regulating Organ',
          material: 'Glucydur Alloy + Blued Hairspring + Ruby Pallets',
          engineeringFunction:
            'Beats at 28,800 vph via an overcoil Breguet hairspring, 8 rim timing weights, and a Swiss lever pallet fork with twin synthetic ruby impulse stones.',
          specs: [
            { label: 'Frequency', value: '4 Hz (28,800 vph)' },
            { label: 'Shock System', value: 'Incabloc Synthetic Ruby' },
            { label: 'Escapement', value: '15-Tooth Swiss Lever' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.75, 0.35, -0.35),
        factory
      )
    );
  }

  // 5. Mainspring Barrel, Gear Train + 18 Ruby Jewels + 24 Blued Screws
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.06, 0.12);

    const brassMat = factory.metal(0xd4af37, 0.24, 0.94, 0.55);
    const rhodiumMat = factory.metal(0x94a3b8, 0.26, 0.92, 0.7);
    const steelMat = factory.metal(0xe2e8f0, 0.18, 0.96);
    const bluedMat = factory.metal(0x2563eb, 0.16, 0.94);
    const rubyMat = factory.emissive(0xe11d48, 0xbe123c, 0.28);

    const barrel = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.4, 0.4, 0.14, 36)),
      brassMat
    );
    barrel.position.set(-0.3, 0, -0.25);
    group.add(barrel);

    const ratchetGeo = factory.trackDisposable(createGearGeometry(0.36, 0.1, 24, 0.028, 0));
    ratchetGeo.rotateX(Math.PI / 2);
    const ratchet = new THREE.Mesh(ratchetGeo, steelMat);
    ratchet.position.set(-0.3, 0.085, -0.25);
    group.add(ratchet);

    const centerGeo = factory.trackDisposable(createGearGeometry(0.3, 0.08, 22, 0.025, 5));
    centerGeo.rotateX(Math.PI / 2);
    const centerWheel = new THREE.Mesh(centerGeo, brassMat);
    centerWheel.position.set(0.22, 0.01, -0.12);
    group.add(centerWheel);

    const thirdGeo = factory.trackDisposable(createGearGeometry(0.23, 0.06, 18, 0.025, 5));
    thirdGeo.rotateX(Math.PI / 2);
    const thirdWheel = new THREE.Mesh(thirdGeo, brassMat);
    thirdWheel.position.set(0.08, -0.02, 0.34);
    group.add(thirdWheel);

    const fourthGeo = factory.trackDisposable(createGearGeometry(0.2, 0.05, 16, 0.025, 4));
    fourthGeo.rotateX(Math.PI / 2);
    const fourthWheel = new THREE.Mesh(fourthGeo, brassMat);
    fourthWheel.position.set(0.45, 0.02, 0.28);
    group.add(fourthWheel);

    const mainplate = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(1.06, 1.06, 0.05, 48)),
      rhodiumMat
    );
    mainplate.position.set(0.22, -0.09, -0.12);
    group.add(mainplate);

    const jewelTransforms: InstanceTransform[] = [];
    for (let j = 0; j < 18; j++) {
      const a = (j / 18) * Math.PI * 2;
      const r = 0.26 + (j % 3) * 0.25;
      jewelTransforms.push({
        x: 0.22 + Math.cos(a) * r,
        y: -0.058,
        z: -0.12 + Math.sin(a) * r,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.032, 0.032, 0.024, 14)),
        rubyMat,
        jewelTransforms
      )
    );

    const screwTransforms: InstanceTransform[] = [];
    for (let s = 0; s < 24; s++) {
      const a = (s / 24) * Math.PI * 2 + 0.15;
      const r = 0.7 + (s % 2) * 0.19;
      screwTransforms.push({
        x: 0.22 + Math.cos(a) * r,
        y: -0.056,
        z: -0.12 + Math.sin(a) * r,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 12)),
        bluedMat,
        screwTransforms
      )
    );

    const stem = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.032, 0.032, 0.55, 16)),
      steelMat
    );
    stem.rotation.z = Math.PI / 2;
    stem.position.set(1.22, 0.02, -0.12);
    group.add(stem);

    const crown = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.14, 0.14, 0.13, 24)),
      steelMat
    );
    crown.rotation.z = Math.PI / 2;
    crown.position.set(1.52, 0.02, -0.12);
    group.add(crown);

    mechanisms.push({
      update: (elapsed, _delta, active) => {
        if (!active) return;
        centerWheel.rotation.y = elapsed * 0.35;
        thirdWheel.rotation.y = -elapsed * 0.72;
        fourthWheel.rotation.y = elapsed * 1.4;
      },
    });

    parts.push(
      finalizePart(
        {
          id: 'watch-geartrain',
          layerIndex: 5,
          name: 'Mainspring Barrel & Gear Train',
          category: 'Power & Transmission',
          material: 'Nivaflex Mainspring + Gilded Brass + Rubies',
          engineeringFunction:
            'Stores 72 hours of torque inside the ratchet barrel and transmits velocity across spoked brass wheels pivoted in 18 ruby bearings and 24 blued screws.',
          specs: [
            { label: 'Power Reserve', value: '72 Hours' },
            { label: 'Jewel Bearings', value: '31 Synthetic Rubies' },
            { label: 'Fasteners', value: '24× Heat-Blued Screws' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.35, -0.35, 0.2),
        factory
      )
    );
  }

  // 6. 22K Gold Openworked Automatic Winding Rotor (Dedicated Layer!)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.2, 0);

    const goldMat = factory.metal(0xd4af37, 0.16, 0.96, 0.7);
    const steelMat = factory.metal(0xe2e8f0, 0.18, 0.96);

    const rotorPivot = new THREE.Group();
    // Heavy peripheral oscillating arc
    const outerArc = new THREE.Mesh(
      factory.trackDisposable(
        new THREE.CylinderGeometry(0.95, 0.95, 0.04, 36, 1, false, 0, Math.PI * 0.95)
      ),
      goldMat
    );
    rotorPivot.add(outerArc);

    // 7 Ceramic ball bearings inside central rotor race
    const ballTransforms: InstanceTransform[] = [];
    for (let b = 0; b < 7; b++) {
      const a = (b / 7) * Math.PI * 2;
      ballTransforms.push({ x: Math.cos(a) * 0.12, y: 0, z: Math.sin(a) * 0.12 });
    }
    rotorPivot.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.SphereGeometry(0.025, 10, 8)),
        steelMat,
        ballTransforms
      )
    );
    group.add(rotorPivot);

    mechanisms.push({
      update: (elapsed, _delta, active) => {
        if (!active) return;
        rotorPivot.rotation.y = Math.sin(elapsed * 0.65) * 0.5;
      },
    });

    parts.push(
      finalizePart(
        {
          id: 'watch-rotor',
          layerIndex: 6,
          name: '22K Gold Openworked Winding Rotor',
          category: 'Automatic Winding',
          material: '22K Solid Gold + 7 Ceramic Ball Bearings',
          engineeringFunction:
            'Harvests wrist kinetic energy bidirectionally across 7 frictionless silicon-nitride ball bearings to wind the mainspring barrel.',
          specs: [
            { label: 'Rotor Alloy', value: '22K Au916 High-Density' },
            { label: 'Bearing Race', value: '7× Si₃N₄ Ceramic Balls' },
            { label: 'Winding Mode', value: 'Bidirectional Reverser' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.95, 0),
        factory
      )
    );
  }

  // 7. Exhibition Caseback & Middle Case (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.1, 0);

    const caseMat = factory.metal(0xb8c1cc, 0.22, 0.96, 0.7);
    const darkSteelMat = factory.metal(0x64748b, 0.32, 0.92);

    const casePts = [
      new THREE.Vector2(1.18, -0.22),
      new THREE.Vector2(1.42, -0.22),
      new THREE.Vector2(1.48, -0.08),
      new THREE.Vector2(1.48, 0.22),
      new THREE.Vector2(1.42, 0.32),
      new THREE.Vector2(1.18, 0.32),
    ];
    group.add(
      new THREE.Mesh(factory.trackDisposable(new THREE.LatheGeometry(casePts, 64)), caseMat)
    );

    const lugPositions: Array<[number, number]> = [
      [-0.58, -1.48],
      [0.58, -1.48],
      [-0.58, 1.48],
      [0.58, 1.48],
    ];
    for (const [lx, lz] of lugPositions) {
      const lug = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.28, 0.62)),
        caseMat
      );
      lug.position.set(lx, 0.02, lz);
      lug.rotation.x = lz < 0 ? 0.16 : -0.16;
      group.add(lug);
    }

    for (const sz of [-1.62, 1.62]) {
      const bar = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.032, 0.032, 1.04, 14)),
        caseMat
      );
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, -0.02, sz);
      group.add(bar);
    }

    const backRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(1.12, 0.11, 14, 48)),
      darkSteelMat
    );
    backRing.rotation.x = Math.PI / 2;
    backRing.position.y = -0.24;
    group.add(backRing);

    const backGlass = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(1.04, 1.04, 0.03, 40)),
      factory.glass(0xdbeafe, 0.26, 1.77)
    );
    backGlass.position.y = -0.24;
    group.add(backGlass);

    parts.push(
      finalizePart(
        {
          id: 'watch-caseback',
          layerIndex: 7,
          name: '316L Monobloc Case & Exhibition Back',
          category: 'Structural Housing',
          material: 'Brushed 316L Surgical Steel + Sapphire',
          engineeringFunction:
            'Houses the calibre inside a 10 ATM steel monobloc with spring-bar lugs, Viton gasket channel, and an exhibition sapphire window.',
          specs: [
            { label: 'Case Diameter', value: '40.5 mm' },
            { label: 'Water Resistance', value: '100 m / 10 ATM' },
            { label: 'Lug-to-Lug', value: '47.2 mm' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, -1.65, 0),
        factory
      )
    );
  }

  for (const p of parts) {
    root.add(p.group);
  }

  return {
    id: 'watch',
    name: 'Mechanical Wristwatch',
    subtitle: '7-Layer Calibre 324 Automatic Movement',
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(2.85, 4.15, 3.35),
    defaultCameraTarget: new THREE.Vector3(0, 2.0, 0),
    mechanisms,
    dispose: () => factory.disposeAll(),
  };
}
