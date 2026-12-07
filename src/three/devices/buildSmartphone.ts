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
  createOledScreenTexture,
  createPcbTexture,
  createSiliconDieTexture,
} from '../textures';

export function buildSmartphone(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 2.05, 0);

  const parts: BuiltPart[] = [];
  const W = 1.65;
  const H = 3.35;

  // 1. Front Gorilla Glass Cover (Shell) + Micro-Optic Sensor Array
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.115);

    const glassGeo = createRoundedRectPlate(W - 0.04, H - 0.04, 0.025, 0.2, 0.008, 0.006);
    const glassMesh = new THREE.Mesh(glassGeo, factory.glass(0xdbeafe, 0.3, 1.52));
    group.add(glassMesh);

    const bezelMat = factory.mattePlastic(0x070a10, 0.25);
    const topBezel = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.12, 0.06, 0.006)),
      bezelMat
    );
    topBezel.position.set(0, H / 2 - 0.09, -0.008);
    group.add(topBezel);

    // Dynamic island pill + FaceID / selfie optical train
    const island = new THREE.Mesh(
      createRoundedRectPlate(0.46, 0.1, 0.01, 0.05, 0.002, 0.002),
      factory.mattePlastic(0x05070b, 0.18)
    );
    island.position.set(0, H / 2 - 0.24, -0.006);
    group.add(island);

    const lensMat = factory.metal(0x1e3a8a, 0.1, 0.4, 0);
    for (const [lx, r] of [
      [-0.14, 0.022], // IR Flood Illuminator
      [-0.04, 0.026], // Dot Projector
      [0.12, 0.03],   // 12MP TrueDepth Camera
    ]) {
      const optic = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(r, r, 0.012, 20)),
        lensMat
      );
      optic.rotation.x = Math.PI / 2;
      optic.position.set(lx, H / 2 - 0.24, -0.006);
      group.add(optic);
    }

    // Perimeter waterproof PSA adhesive gasket ring
    const gasketMat = factory.rubber(0x020617, 0.9);
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.02, H - 0.36, 0.008)),
        gasketMat
      );
      rail.position.set(side * (W / 2 - 0.06), 0, -0.014);
      group.add(rail);
    }

    const grille = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.016, 0.008)),
      factory.metal(0x334155, 0.55, 0.7)
    );
    grille.position.set(0, H / 2 - 0.085, 0.005);
    group.add(grille);

    parts.push(
      finalizePart(
        {
          id: 'phone-glass',
          layerIndex: 1,
          name: 'Aluminosilicate Cover Glass',
          category: 'Protective Exterior',
          material: 'Ion-Exchanged Ceramic Glass + TrueDepth Optics',
          engineeringFunction:
            'Protects the OLED stack against impact while integrating FaceID IR dot-projector optics, proximity sensors, and perimeter IP68 PSA adhesive seals.',
          specs: [
            { label: 'Thickness', value: '0.55 mm' },
            { label: 'Surface Hardness', value: '9H Mohs Eq.' },
            { label: 'Biometrics', value: 'IR Flood + Dot Array' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, 2.05),
        factory
      )
    );
  }

  // 2. LTPO OLED Display Panel + Micro COF Pins + Fingerprint Sensor
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.075);

    const oledTex = createOledScreenTexture(maxAnisotropy);
    const oledBack = new THREE.Mesh(
      createRoundedRectPlate(W - 0.1, H - 0.1, 0.022, 0.17, 0.004, 0.004),
      factory.metal(0x1e293b, 0.45, 0.85)
    );
    group.add(oledBack);

    const oledFace = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(W - 0.16, H - 0.16)),
      factory.texturedPbr(oledTex, 0.14, 0.1, 0.8)
    );
    oledFace.position.z = 0.013;
    group.add(oledFace);

    const copperBacking = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W - 0.24, H - 0.34, 0.006)),
      factory.metal(0xb87333, 0.35, 0.9, 0.5)
    );
    copperBacking.position.z = -0.014;
    group.add(copperBacking);

    // Under-display ultrasonic fingerprint transducer module
    const fpModule = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.24, 0.014)),
      factory.mattePlastic(0x0f172a, 0.3)
    );
    fpModule.position.set(0, -0.95, -0.02);
    group.add(fpModule);

    // Flexible polyimide COF ribbon + 24 instanced gold micro-traces
    const ribbon = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.36, 0.008)),
      factory.mattePlastic(0xd97706, 0.42)
    );
    ribbon.position.set(0.18, -H / 2 + 0.32, -0.022);
    group.add(ribbon);

    const cofPinTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 20; i++) {
      cofPinTransforms.push({
        x: 0.05 + i * 0.013,
        y: -H / 2 + 0.17,
        z: -0.026,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.007, 0.08, 0.004)),
        factory.metal(0xfbbf24, 0.18, 0.96),
        cofPinTransforms
      )
    );

    const ddic = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.06, 0.014)),
      factory.mattePlastic(0x0f172a, 0.3)
    );
    ddic.position.set(0.18, -H / 2 + 0.28, -0.028);
    group.add(ddic);

    parts.push(
      finalizePart(
        {
          id: 'phone-oled',
          layerIndex: 2,
          name: 'LTPO AMOLED Display Panel',
          category: 'Optoelectronics',
          material: 'Flexible Polyimide OLED + Copper Foil',
          engineeringFunction:
            'Self-emissive RGB subpixel matrix with 1–120 Hz driver IC, under-display ultrasonic biometric transducer, and 20-pin gold COF flex bus.',
          specs: [
            { label: 'Refresh Rate', value: '1–120 Hz LTPO' },
            { label: 'Peak Luminance', value: '2,000 nits' },
            { label: 'Biometric', value: 'Ultrasonic Under-Display' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 1.1),
        factory
      )
    );
  }

  // 3. 10-Layer Logic Board with 48 Instanced SMD Micro-Components & Dual-Stack Interposer
  {
    const group = new THREE.Group();
    group.position.set(-0.22, 0.16, 0.015);

    const pcbTex = createPcbTexture(maxAnisotropy, '#0b2922', '#22745d', '#eab308');
    const pcbMat = factory.texturedPbr(pcbTex, 0.48, 0.15);

    group.add(
      new THREE.Mesh(createRoundedRectPlate(0.92, 1.78, 0.032, 0.05, 0.003, 0.003), pcbMat)
    );
    const wingPcb = new THREE.Mesh(
      createRoundedRectPlate(0.42, 0.56, 0.032, 0.04, 0.003, 0.003),
      pcbMat
    );
    wingPcb.position.set(0.32, 0.58, 0);
    group.add(wingPcb);

    // Flagship SoC package with visible etched die texture
    const socMat = factory.mattePlastic(0x111827, 0.28);
    const soc = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.36, 0.36, 0.028)),
      socMat
    );
    soc.position.set(-0.08, 0.25, 0.028);
    group.add(soc);

    const dieTex = createSiliconDieTexture(maxAnisotropy, '#0e7490', '#1e1b4b');
    const socDie = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.24, 0.01)),
      factory.texturedPbr(dieTex, 0.12, 0.65, 0.8)
    );
    socDie.position.set(-0.08, 0.25, 0.045);
    group.add(socDie);

    // EMI Shields, NAND, UWB & PMIC
    const shieldMat = factory.metal(0xcbd5e1, 0.26, 0.94, 0.4);
    const rfShield = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.38, 0.52, 0.028)),
      shieldMat
    );
    rfShield.position.set(-0.1, -0.35, 0.028);
    group.add(rfShield);

    const nand = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.32, 0.024)),
      socMat
    );
    nand.position.set(0.26, 0.58, 0.026);
    group.add(nand);

    const uwb = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.14, 0.02)),
      socMat
    );
    uwb.position.set(0.24, 0.22, 0.024);
    group.add(uwb);

    // 48 Instanced 0201 SMD Ceramic Capacitors & Ferrite Inductors
    const smdCapTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 36; i++) {
      const col = i % 6;
      const row = Math.floor(i / 6);
      smdCapTransforms.push({
        x: -0.36 + col * 0.045,
        y: 0.52 + row * 0.045,
        z: 0.022,
        rz: (i % 2) * (Math.PI / 2),
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.028, 0.014, 0.012)),
        factory.mattePlastic(0xb45309, 0.38),
        smdCapTransforms
      )
    );

    const inductorTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 12; i++) {
      inductorTransforms.push({
        x: 0.16 + (i % 3) * 0.075,
        y: 0.05 - Math.floor(i / 3) * 0.08,
        z: 0.024,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.048, 0.048, 0.02)),
        factory.mattePlastic(0x1f2937, 0.55),
        inductorTransforms
      )
    );

    // Gold B2B Mezzanine Connectors + Coax RF micro-plugs
    const goldMat = factory.metal(0xfbbf24, 0.2, 0.96);
    for (let i = 0; i < 5; i++) {
      const conn = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.15, 0.042, 0.018)),
        goldMat
      );
      conn.position.set(0.22, -0.24 - i * 0.12, 0.024);
      group.add(conn);
    }

    for (let c = 0; c < 3; c++) {
      const coax = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 12)),
        goldMat
      );
      coax.rotation.x = Math.PI / 2;
      coax.position.set(-0.34, -0.58 - c * 0.09, 0.025);
      group.add(coax);
    }

    parts.push(
      finalizePart(
        {
          id: 'phone-motherboard',
          layerIndex: 3,
          name: '10-Layer HDI Logic Board',
          category: 'Core Compute',
          material: 'FR-4 High-Density Interconnect + Gold B2B',
          engineeringFunction:
            'Houses the 3nm SoC die, UFS 4.0 NAND, UWB transceiver, 48 SMD decoupling/power stages, RF coax jacks, and stamped EMI shields.',
          specs: [
            { label: 'Process Node', value: '3 nm FinFET' },
            { label: 'Micro-Components', value: '48+ 0201 SMD Passives' },
            { label: 'Interconnects', value: '5× B2B + 3× RF Coax' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.65, 0.2, 0.25),
        factory
      )
    );
  }

  // 4. L-Shaped Battery + Taptic Linear Resonant Actuator
  {
    const group = new THREE.Group();
    group.position.set(0.14, -0.35, -0.01);

    const batTex = createBatteryLabelTexture(
      maxAnisotropy,
      'LI-ION POLYMER',
      '3.89V · 4,422 mAh',
      '17.20 Wh · 1S1P',
      '#38bdf8'
    );
    const darkWrapMat = factory.mattePlastic(0x161b24, 0.55);

    group.add(
      new THREE.Mesh(createRoundedRectPlate(0.76, 1.85, 0.09, 0.04, 0.01, 0.01), darkWrapMat)
    );

    const labelPlane = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.68, 1.35)),
      factory.texturedPbr(batTex, 0.42, 0.18)
    );
    labelPlane.position.z = 0.047;
    group.add(labelPlane);

    const wingCell = new THREE.Mesh(
      createRoundedRectPlate(0.56, 0.62, 0.09, 0.04, 0.01, 0.01),
      darkWrapMat
    );
    wingCell.position.set(-0.5, -0.61, 0);
    group.add(wingCell);

    // Stretch-release adhesive pull tabs
    const pullTabMat = factory.mattePlastic(0xf8fafc, 0.45);
    for (const px of [-0.15, 0.15]) {
      const tab = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.14, 0.008)),
        pullTabMat
      );
      tab.position.set(px, -0.96, -0.04);
      group.add(tab);
    }

    // Linear Resonant Actuator (Haptic Engine) nestled below battery wing
    const lra = new THREE.Mesh(
      createRoundedRectPlate(0.42, 0.18, 0.07, 0.03, 0.005, 0.005),
      factory.metal(0x475569, 0.3, 0.9)
    );
    lra.position.set(-0.48, -1.04, 0);
    group.add(lra);

    const bms = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.46, 0.06, 0.03)),
      factory.mattePlastic(0xd97706, 0.35)
    );
    bms.position.set(-0.18, 0.94, 0.01);
    group.add(bms);

    parts.push(
      finalizePart(
        {
          id: 'phone-battery',
          layerIndex: 4,
          name: 'L-Shaped Battery & Taptic LRA',
          category: 'Power & Haptics',
          material: 'Aluminum-Laminated Pouch + Tungsten LRA',
          engineeringFunction:
            'Supplies 17.2 Wh via stretch-release mounted cells alongside the linear resonant actuator for crisp millisecond haptic clicks.',
          specs: [
            { label: 'Capacity', value: '4,422 mAh / 17.2 Wh' },
            { label: 'Nominal Voltage', value: '3.89 V DC' },
            { label: 'Haptic Motor', value: '160 Hz X-Axis LRA' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.55, -0.25, -0.25),
        factory
      )
    );
  }

  // 5. Triple-Lens OIS Camera Module + Periscope & Sensor Flexes
  {
    const group = new THREE.Group();
    group.position.set(-0.34, 1.05, -0.025);

    group.add(
      new THREE.Mesh(
        createRoundedRectPlate(0.68, 0.72, 0.11, 0.09, 0.008, 0.008),
        factory.metal(0x1f2937, 0.38, 0.88)
      )
    );

    const lensPositions: Array<[number, number, number]> = [
      [-0.14, 0.16, 0.135],
      [-0.14, -0.16, 0.125],
      [0.15, 0.0, 0.13],
    ];

    const ringMat = factory.metal(0x94a3b8, 0.16, 0.96);
    const barrelMat = factory.mattePlastic(0x090d14, 0.22);
    const opticMat = factory.glass(0x3b82f6, 0.55, 1.75);
    const copperCoilMat = factory.metal(0xc26d2d, 0.28, 0.92);

    for (const [lx, ly, r] of lensPositions) {
      const bezelRing = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(r, r, 0.05, 28)),
        ringMat
      );
      bezelRing.rotation.x = Math.PI / 2;
      bezelRing.position.set(lx, ly, -0.045);
      group.add(bezelRing);

      // Visible copper voice-coil OIS actuator collar
      const vcm = new THREE.Mesh(
        factory.trackDisposable(new THREE.TorusGeometry(r * 0.95, 0.012, 8, 24)),
        copperCoilMat
      );
      vcm.position.set(lx, ly, 0.035);
      group.add(vcm);

      const innerBarrel = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.055, 28)),
        barrelMat
      );
      innerBarrel.rotation.x = Math.PI / 2;
      innerBarrel.position.set(lx, ly, -0.048);
      group.add(innerBarrel);

      const opticGlass = new THREE.Mesh(
        factory.trackDisposable(
          new THREE.SphereGeometry(r * 0.65, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.4)
        ),
        opticMat
      );
      opticGlass.rotation.x = -Math.PI / 2;
      opticGlass.position.set(lx, ly, -0.065);
      group.add(opticGlass);
    }

    const flash = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 20)),
      factory.emissive(0xfef3c7, 0xfde68a, 0.4)
    );
    flash.rotation.x = Math.PI / 2;
    flash.position.set(0.15, 0.21, -0.048);
    group.add(flash);

    const lidar = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 20)),
      factory.mattePlastic(0x020617, 0.15)
    );
    lidar.rotation.x = Math.PI / 2;
    lidar.position.set(0.15, -0.21, -0.048);
    group.add(lidar);

    // 3 Ribbon flex connectors trailing down toward logic board
    for (let f = 0; f < 3; f++) {
      const flex = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.11, 0.18, 0.008)),
        factory.mattePlastic(0xb45309, 0.4)
      );
      flex.position.set(-0.18 + f * 0.17, -0.42, 0.02);
      group.add(flex);
    }

    parts.push(
      finalizePart(
        {
          id: 'phone-camera',
          layerIndex: 5,
          name: 'Triple-Sensor OIS Camera Array',
          category: 'Imaging Assembly',
          material: 'Titanium Housing + Sapphire + Copper VCM',
          engineeringFunction:
            'Combines wide, ultra-wide, and 5× tetraprism telephoto modules with copper voice-coil actuators, LiDAR ToF, and triple flex ribbons.',
          specs: [
            { label: 'Main Sensor', value: '48 MP 1/1.28" Quad-Pixel' },
            { label: 'Stabilization', value: '3-Axis Sensor-Shift VCM' },
            { label: 'Optics', value: '7-Element Aspherical' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.55, 0.55, -1.05),
        factory
      )
    );
  }

  // 6. CNC Aluminum Unibody Chassis + 32 MagSafe Magnets + 18 Micro-Screws (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, -0.095);

    const aluminumMat = factory.metal(0x64748b, 0.26, 0.92, 0.7);
    group.add(
      new THREE.Mesh(createRoundedRectPlate(W, H, 0.06, 0.22, 0.018, 0.018), aluminumMat)
    );

    const btnMat = factory.metal(0x94a3b8, 0.22, 0.95);
    const powerBtn = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.03, 0.34, 0.045)),
      btnMat
    );
    powerBtn.position.set(W / 2 + 0.01, 0.35, 0.01);
    group.add(powerBtn);

    for (const py of [0.55, 0.22]) {
      const vol = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.03, 0.24, 0.045)),
        btnMat
      );
      vol.position.set(-W / 2 - 0.01, py, 0.01);
      group.add(vol);
    }

    // Qi2 Copper Wireless Charging Coil
    const coilMat = factory.metal(0xc2783a, 0.3, 0.92, 0.6);
    for (let r = 0; r < 4; r++) {
      const ring = new THREE.Mesh(
        factory.trackDisposable(new THREE.TorusGeometry(0.24 + r * 0.04, 0.013, 10, 42)),
        coilMat
      );
      ring.position.set(0, -0.08, 0.036);
      group.add(ring);
    }

    // 32 Instanced Neodymium MagSafe Alignment Magnets around coil
    const magTransforms: InstanceTransform[] = [];
    for (let m = 0; m < 32; m++) {
      const a = (m / 32) * Math.PI * 2;
      magTransforms.push({
        x: Math.cos(a) * 0.48,
        y: -0.08 + Math.sin(a) * 0.48,
        z: 0.036,
        rz: a,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.045, 0.055, 0.012)),
        factory.metal(0xcbd5e1, 0.2, 0.95),
        magTransforms
      )
    );

    // 18 Instanced CNC Torx P2 Micro-Screws along internal perimeter rails
    const screwTransforms: InstanceTransform[] = [];
    for (let s = 0; s < 8; s++) {
      const sy = -1.25 + s * 0.35;
      screwTransforms.push({ x: -W / 2 + 0.08, y: sy, z: 0.034, rx: Math.PI / 2 });
      screwTransforms.push({ x: W / 2 - 0.08, y: sy, z: 0.034, rx: Math.PI / 2 });
    }
    screwTransforms.push({ x: -0.22, y: -H / 2 + 0.08, z: 0.034, rx: Math.PI / 2 });
    screwTransforms.push({ x: 0.22, y: -H / 2 + 0.08, z: 0.034, rx: Math.PI / 2 });
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 10)),
        factory.metal(0xe2e8f0, 0.16, 0.96),
        screwTransforms
      )
    );

    // Bottom USB-C port & acoustic speaker enclosure
    const usbPort = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.05, 0.08)),
      factory.mattePlastic(0x0f172a, 0.4)
    );
    usbPort.position.set(0, -H / 2 + 0.03, 0.01);
    group.add(usbPort);

    parts.push(
      finalizePart(
        {
          id: 'phone-chassis',
          layerIndex: 6,
          name: 'CNC Unibody Chassis & MagSafe Array',
          category: 'Structural Enclosure',
          material: '6061-T6 Aluminum + N52 Magnet Ring',
          engineeringFunction:
            'Provides structural rigidity, 18 perimeter Torx fasteners, copper Qi2 inductive coil, and 32-segment N52 magnetic alignment ring.',
          specs: [
            { label: 'Alloy Grade', value: '6061-T6 Aerospace Al' },
            { label: 'Magnet Array', value: '32× N52 Neodymium' },
            { label: 'Fasteners', value: '18× Micro Torx P2' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, -2.0),
        factory
      )
    );
  }

  for (const p of parts) {
    root.add(p.group);
  }

  return {
    id: 'smartphone',
    name: 'Modern Smartphone',
    subtitle: '6-Layer Flagship Architecture',
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.3, 2.75, 4.7),
    defaultCameraTarget: new THREE.Vector3(0, 2.05, 0),
    dispose: () => factory.disposeAll(),
  };
}
