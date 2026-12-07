import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createRoundedRectPlate,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import {
  createBatteryLabelTexture,
  createPcbTexture,
  createSiliconDieTexture,
} from '../textures';

export function buildCamera(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 2.0, 0);

  const parts: BuiltPart[] = [];

  // 1. Multi-Element Prime Lens Assembly (Front +Z)
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.05, 0.72);

    const barrelMat = factory.metal(0x1e293b, 0.34, 0.85, 0.6);
    const knurlMat = factory.rubber(0x090d14, 0.88);
    const mountMat = factory.metal(0xe2e8f0, 0.16, 0.96);
    const redRingMat = factory.emissive(0xef4444, 0xdc2626, 0.35);
    const glassMat = factory.glass(0x93c5fd, 0.36, 1.72);

    // Outer stepped lens barrel via LatheGeometry
    const lensPts = [
      new THREE.Vector2(0.56, -0.45),
      new THREE.Vector2(0.68, -0.45),
      new THREE.Vector2(0.74, -0.25),
      new THREE.Vector2(0.76, 0.35),
      new THREE.Vector2(0.72, 0.55),
      new THREE.Vector2(0.58, 0.55),
    ];
    const barrelGeo = factory.trackDisposable(new THREE.LatheGeometry(lensPts, 48));
    barrelGeo.rotateX(Math.PI / 2);
    group.add(new THREE.Mesh(barrelGeo, barrelMat));

    // Knurled focus ring ribs (36 instanced grip ridges)
    const ridgeTransforms: InstanceTransform[] = [];
    for (let r = 0; r < 36; r++) {
      const a = (r / 36) * Math.PI * 2;
      ridgeTransforms.push({
        x: Math.cos(a) * 0.76,
        y: Math.sin(a) * 0.76,
        z: 0.1,
        rz: a,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.025, 0.04, 0.36)),
        knurlMat,
        ridgeTransforms
      )
    );

    // Signature anodized red optical ring
    const redRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.735, 0.016, 10, 48)),
      redRingMat
    );
    redRing.position.z = 0.42;
    group.add(redRing);

    // Brass/stainless bayonet mount flange + 8 gold lens contacts
    const bayonet = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.54, 0.045, 12, 36)),
      mountMat
    );
    bayonet.position.z = -0.46;
    group.add(bayonet);

    const contactTransforms: InstanceTransform[] = [];
    for (let c = 0; c < 8; c++) {
      const a = -0.6 + c * 0.17;
      contactTransforms.push({
        x: Math.sin(a) * 0.48,
        y: -Math.cos(a) * 0.48,
        z: -0.45,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.028, 0.04, 0.03)),
        factory.metal(0xfbbf24, 0.2, 0.96),
        contactTransforms
      )
    );

    // 3 Stacked internal optical glass elements + 9 aperture iris blades
    for (const [lz, rad] of [
      [-0.22, 0.42],
      [0.05, 0.48],
      [0.42, 0.56],
    ]) {
      const elem = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(rad, rad, 0.06, 32)),
        glassMat
      );
      elem.rotation.x = Math.PI / 2;
      elem.position.z = lz;
      group.add(elem);
    }

    const irisTransforms: InstanceTransform[] = [];
    for (let b = 0; b < 9; b++) {
      const a = (b / 9) * Math.PI * 2;
      irisTransforms.push({
        x: Math.cos(a) * 0.34,
        y: Math.sin(a) * 0.34,
        z: -0.06,
        rz: a + 0.55,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.12, 0.012)),
        factory.mattePlastic(0x0f172a, 0.4),
        irisTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'cam-lens',
          layerIndex: 1,
          name: '50mm f/1.2 Multi-Element Prime Lens',
          category: 'Precision Optics',
          material: 'Fluorite/ED Glass + 9-Blade Iris + Bayonet',
          engineeringFunction:
            'Focuses light through three low-dispersion glass elements and a 9-blade electromagnetic aperture diaphragm coupled via 8 gold bayonet pins.',
          specs: [
            { label: 'Focal / Aperture', value: '50 mm f/1.2' },
            { label: 'Iris Diaphragm', value: '9 Curved Blades' },
            { label: 'Focus Drive', value: 'Dual Nano USM Ring' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 1.95),
        factory
      )
    );
  }

  // 2. Top Control Deck, EVF Prism & Dials (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.72, 0);

    const deckMat = factory.metal(0x334155, 0.34, 0.88, 0.6);
    const dialMat = factory.metal(0x111827, 0.3, 0.85);

    const topPlate = new THREE.Mesh(
      createRoundedRectPlate(2.45, 0.68, 0.18, 0.12, 0.015, 0.015),
      deckMat
    );
    topPlate.rotation.x = Math.PI / 2;
    group.add(topPlate);

    // Central EVF Pentaprism hump + OLED eyepiece cup
    const evfHump = new THREE.Mesh(
      createRoundedRectPlate(0.72, 0.82, 0.34, 0.12, 0.02, 0.02),
      deckMat
    );
    evfHump.rotation.x = Math.PI / 2;
    evfHump.position.set(-0.22, 0.18, -0.05);
    group.add(evfHump);

    const eyecup = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.18, 0.05, 12, 24)),
      factory.rubber(0x090d14, 0.9)
    );
    eyecup.position.set(-0.22, 0.18, -0.48);
    group.add(eyecup);

    // Hot-shoe stainless flash rail + 5 gold contacts
    const shoe = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.04, 0.32)),
      factory.metal(0xcbd5e1, 0.22, 0.94)
    );
    shoe.position.set(-0.22, 0.36, -0.02);
    group.add(shoe);

    // Mode dial, Exposure comp dial & Shutter button
    for (const [dx, dz, rad] of [
      [0.42, 0.05, 0.2],
      [0.92, -0.06, 0.15],
      [0.92, 0.22, 0.11],
    ]) {
      const dial = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(rad, rad, 0.12, 28)),
        dialMat
      );
      dial.position.set(dx, 0.12, dz);
      group.add(dial);
    }

    const shutterBtn = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 20)),
      factory.metal(0xe2e8f0, 0.18, 0.96)
    );
    shutterBtn.position.set(0.92, 0.16, 0.22);
    group.add(shutterBtn);

    parts.push(
      finalizePart(
        {
          id: 'cam-topdeck',
          layerIndex: 2,
          name: 'Top Control Deck & 5.76M-Dot EVF',
          category: 'Controls & Viewfinder',
          material: 'Magnesium Alloy + 120 Hz OLED EVF',
          engineeringFunction:
            'Houses the high-magnification OLED electronic viewfinder, 5-pin ISO hot-shoe mount, knurled exposure dials, and two-stage shutter release.',
          specs: [
            { label: 'Viewfinder', value: '5.76M-Dot OLED (120 fps)' },
            { label: 'Hot-Shoe', value: 'Multi-Interface 5-Pin' },
            { label: 'Shutter Rating', value: '500,000 Actuations' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 1.55, 0),
        factory
      )
    );
  }

  // 3. Full-Frame BSI CMOS Sensor & 5-Axis IBIS Copper Actuator Frame
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.05, 0.14);

    const frameMat = factory.metal(0x64748b, 0.26, 0.92);
    const copperMat = factory.metal(0xc26d2d, 0.25, 0.94);

    const ibisStage = new THREE.Mesh(
      createRoundedRectPlate(1.06, 0.82, 0.07, 0.06, 0.006, 0.006),
      frameMat
    );
    group.add(ibisStage);

    // 4 Electromagnetic voice-coil copper IBIS windings around sensor perimeter
    for (const [cx, cy, rw, rh] of [
      [-0.4, 0, 0.12, 0.42],
      [0.4, 0, 0.12, 0.42],
      [0, 0.3, 0.52, 0.12],
      [0, -0.3, 0.52, 0.12],
    ]) {
      const coil = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(rw, rh, 0.04)),
        copperMat
      );
      coil.position.set(cx, cy, 0.04);
      group.add(coil);
    }

    // 36mm × 24mm Full-Frame BSI CMOS Silicon Sensor Die
    const sensorTex = createSiliconDieTexture(maxAnisotropy, '#047857', '#1d4ed8');
    const sensorDie = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.62, 0.42, 0.03)),
      factory.texturedPbr(sensorTex, 0.08, 0.72, 1.0)
    );
    sensorDie.position.z = 0.045;
    group.add(sensorDie);

    // Optical low-pass / IR-cut filter cover glass
    const olpf = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.66, 0.46, 0.015)),
      factory.glass(0x67e8f9, 0.36, 1.52)
    );
    olpf.position.z = 0.07;
    group.add(olpf);

    parts.push(
      finalizePart(
        {
          id: 'cam-sensor',
          layerIndex: 3,
          name: '45MP Full-Frame CMOS & 5-Axis IBIS',
          category: 'Image Capture',
          material: 'Back-Illuminated Silicon + Copper VCM Stage',
          engineeringFunction:
            'Captures 14-bit RAW light across a 36×24 mm BSI sensor suspended on ceramic ball bearings and stabilized by 4 electromagnetic voice coils.',
          specs: [
            { label: 'Sensor Format', value: '36 × 24 mm BSI CMOS' },
            { label: 'Stabilization', value: '5-Axis (8.0 Stops)' },
            { label: 'Dynamic Range', value: '14.8 Stops @ ISO 100' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.25, 0.75),
        factory
      )
    );
  }

  // 4. Dual-Processor Image Mainboard + Card Slots + 36 SMD Passives
  {
    const group = new THREE.Group();
    group.position.set(0.05, -0.04, -0.14);

    const pcbTex = createPcbTexture(maxAnisotropy, '#0b2922', '#22745d', '#eab308');
    const pcbMesh = new THREE.Mesh(
      createRoundedRectPlate(2.05, 1.08, 0.036, 0.06, 0.004, 0.004),
      factory.texturedPbr(pcbTex, 0.46, 0.18)
    );
    group.add(pcbMesh);

    const chipMat = factory.mattePlastic(0x090d14, 0.28);
    // Dual Image ASIC Processors + LPDDR4 Buffer
    for (const [px, py] of [
      [-0.35, 0.14],
      [0.12, 0.14],
    ]) {
      const asic = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.32, 0.028)),
        chipMat
      );
      asic.position.set(px, py, -0.026);
      group.add(asic);
    }

    // Dual CFexpress / SD UHS-II metal card cages on grip edge
    const cageMat = factory.metal(0xcbd5e1, 0.24, 0.94);
    const cardCage = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.34, 0.62, 0.12)),
      cageMat
    );
    cardCage.position.set(0.78, -0.05, -0.06);
    group.add(cardCage);

    // 36 Instanced SMD Ceramic Capacitors
    const smdTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 36; i++) {
      smdTransforms.push({
        x: -0.78 + (i % 9) * 0.15,
        y: -0.35 + Math.floor(i / 9) * 0.16,
        z: -0.024,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.034, 0.018, 0.014)),
        factory.mattePlastic(0xb45309, 0.4),
        smdTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'cam-pcb',
          layerIndex: 4,
          name: 'Dual-ASIC Image Engine & Card Bus',
          category: 'Signal Processing',
          material: '10-Layer HDI PCB + Stainless Card Cages',
          engineeringFunction:
            'Processes 30 fps 45MP RAW bursts and 8K oversampled video via dual image ASICs, high-bandwidth DRAM, and dual CFexpress Type-B slots.',
          specs: [
            { label: 'Burst Speed', value: '30 fps Electronic RAW' },
            { label: 'Storage Bus', value: 'Dual CFexpress Type-B' },
            { label: 'I/O', value: 'USB-C 10Gbps + HDMI-A' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, -0.75),
        factory
      )
    );
  }

  // 5. High-Capacity Camera Battery Pack
  {
    const group = new THREE.Group();
    group.position.set(0.92, -0.22, 0.08);

    const batTex = createBatteryLabelTexture(
      maxAnisotropy,
      'NP-PRO LITHIUM',
      '7.2V · 2,280 mAh',
      '16.4 Wh · DUAL-CELL INFO',
      '#38bdf8'
    );
    const cell = new THREE.Mesh(
      createRoundedRectPlate(0.42, 0.72, 0.28, 0.04, 0.008, 0.008),
      factory.mattePlastic(0x1e293b, 0.48)
    );
    group.add(cell);

    const label = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.36, 0.58)),
      factory.texturedPbr(batTex, 0.36, 0.15)
    );
    label.position.z = 0.143;
    group.add(label);

    parts.push(
      finalizePart(
        {
          id: 'cam-battery',
          layerIndex: 5,
          name: '2,280 mAh Dual-Cell Camera Battery',
          category: 'Power Module',
          material: 'Polycarbonate Shell + Twin 18500 Cells',
          engineeringFunction:
            'Powers the sensor, IBIS voice coils, dual ASICs, and lens USM actuators with real-time remaining-capacity chip telemetry.',
          specs: [
            { label: 'Capacity', value: '2,280 mAh / 16.4 Wh' },
            { label: 'Nominal Voltage', value: '7.2 V DC' },
            { label: 'CIPA Shot Life', value: '620 Shots / Charge' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(1.15, -0.45, 0.2),
        factory
      )
    );
  }

  // 6. Magnesium Alloy Unibody, Vulcanite Grip & Rear LCD Frame (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.05, -0.02);

    const bodyMat = factory.metal(0x1f2937, 0.48, 0.78, 0.4);
    const gripMat = factory.rubber(0x090d14, 0.92);

    const chassis = new THREE.Mesh(
      createRoundedRectPlate(2.45, 1.38, 0.72, 0.14, 0.025, 0.025),
      bodyMat
    );
    group.add(chassis);

    // Ergonomic protruding right-hand grip wrapped in rubberized vulcanite
    const grip = new THREE.Mesh(
      createRoundedRectPlate(0.62, 1.34, 0.56, 0.22, 0.04, 0.04),
      gripMat
    );
    grip.position.set(0.95, -0.02, 0.32);
    group.add(grip);

    // Rear 3.2" tilting LCD glass frame
    const lcd = new THREE.Mesh(
      createRoundedRectPlate(1.52, 0.98, 0.04, 0.05, 0.005, 0.005),
      factory.mattePlastic(0x020617, 0.12)
    );
    lcd.position.set(-0.22, -0.06, -0.37);
    group.add(lcd);

    // 10 Instanced stainless chassis assembly screws
    const screwTransforms: InstanceTransform[] = [
      { x: -1.1, y: 0.55, z: -0.36, rx: Math.PI / 2 },
      { x: 1.1, y: 0.55, z: -0.36, rx: Math.PI / 2 },
      { x: -1.1, y: -0.55, z: -0.36, rx: Math.PI / 2 },
      { x: 1.1, y: -0.55, z: -0.36, rx: Math.PI / 2 },
      { x: -0.22, y: -0.68, z: 0 },
      { x: 0.45, y: -0.68, z: 0 },
    ];
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 10)),
        factory.metal(0xcbd5e1, 0.2, 0.95),
        screwTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'cam-body',
          layerIndex: 6,
          name: 'Magnesium Unibody & Articulating LCD',
          category: 'Structural Chassis',
          material: 'Thixomolded AZ91D Magnesium + Vulcanite',
          engineeringFunction:
            'Forms a weather-sealed monocoque chassis with elastomer handgrip, 1/4"-20 stainless tripod socket, and rear vari-angle touchscreen.',
          specs: [
            { label: 'Chassis Alloy', value: 'AZ91D Magnesium' },
            { label: 'Rear Display', value: '3.2" 2.1M-Dot Touch' },
            { label: 'Weather Sealing', value: '68 Gasket Points' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, -0.75, -1.55),
        factory
      )
    );
  }

  for (const p of parts) {
    root.add(p.group);
  }

  return {
    id: 'camera',
    name: 'Mirrorless Camera',
    subtitle: 'Full-Frame Optical & IBIS System',
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.35, 3.25, 4.45),
    defaultCameraTarget: new THREE.Vector3(0, 2.0, 0),
    dispose: () => factory.disposeAll(),
  };
}
