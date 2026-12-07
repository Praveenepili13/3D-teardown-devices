import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createRoundedRectPlate,
  createRoundedRectShape,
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

  // 1. Front Aluminosilicate Ceramic Cover Glass + TrueDepth Array (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.145);

    const glassGeo = createRoundedRectPlate(W - 0.04, H - 0.04, 0.022, 0.2, 0.008, 0.005);
    group.add(new THREE.Mesh(glassGeo, factory.glass(0xdbeafe, 0.26, 1.52)));

    // Hollow perimeter ceramic black bezel frame (using Path hole so OLED shows crisp inside)
    const outerShape = createRoundedRectShape(W - 0.04, H - 0.04, 0.2);
    const innerHole = createRoundedRectShape(W - 0.15, H - 0.15, 0.15);
    outerShape.holes.push(innerHole);
    const bezelGeo = factory.trackDisposable(
      new THREE.ExtrudeGeometry(outerShape, {
        depth: 0.006,
        bevelEnabled: false,
        curveSegments: 16,
      })
    );
    bezelGeo.center();
    const bezelFrame = new THREE.Mesh(bezelGeo, factory.mattePlastic(0x05070b, 0.22));
    bezelFrame.position.z = -0.008;
    group.add(bezelFrame);

    // Dynamic Island sensor pill + 4 optical micro-lenses (IR flood, proximity, dot projector, selfie cam)
    const island = new THREE.Mesh(
      createRoundedRectPlate(0.48, 0.105, 0.012, 0.05, 0.002, 0.002),
      factory.mattePlastic(0x030509, 0.18)
    );
    island.position.set(0, H / 2 - 0.24, -0.006);
    group.add(island);

    const opticMat = factory.metal(0x1d4ed8, 0.08, 0.45, 0);
    for (const [lx, r] of [
      [-0.16, 0.02],
      [-0.08, 0.024],
      [0.02, 0.026],
      [0.14, 0.032],
    ]) {
      const lens = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(r, r, 0.014, 20)),
        opticMat
      );
      lens.rotation.x = Math.PI / 2;
      lens.position.set(lx, H / 2 - 0.24, -0.006);
      group.add(lens);
    }

    // Earpiece acoustic slot mesh + 4 perimeter waterproof PSA foam gaskets
    const grille = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.3, 0.016, 0.008)),
      factory.metal(0x475569, 0.55, 0.75)
    );
    grille.position.set(0, H / 2 - 0.085, 0.005);
    group.add(grille);

    const gasketMat = factory.rubber(0x0f172a, 0.92);
    for (const sx of [-W / 2 + 0.055, W / 2 - 0.055]) {
      const strip = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.018, H - 0.34, 0.008)),
        gasketMat
      );
      strip.position.set(sx, 0, -0.014);
      group.add(strip);
    }

    parts.push(
      finalizePart(
        {
          id: 'phone-glass',
          layerIndex: 1,
          name: 'Ceramic Cover Glass & TrueDepth',
          category: 'Protective Exterior',
          material: 'Ion-Exchanged Ceramic Glass + IR Optics',
          engineeringFunction:
            'Protects the LTPO panel with a hollow ceramic-masked bezel, 4-element TrueDepth FaceID optics, earpiece mesh, and IP68 PSA adhesive rails.',
          specs: [
            { label: 'Thickness', value: '0.55 mm' },
            { label: 'Biometric Optics', value: 'IR Flood + Dot Array' },
            { label: 'Ingress Seal', value: 'Die-Cut PSA Gasket' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, 2.35),
        factory
      )
    );
  }

  // 2. LTPO OLED Display Panel + Copper Backing + Ultrasonic Fingerprint + 24 COF Pins
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.1);

    const oledTex = createOledScreenTexture(maxAnisotropy);
    group.add(
      new THREE.Mesh(
        createRoundedRectPlate(W - 0.1, H - 0.1, 0.022, 0.17, 0.004, 0.004),
        factory.metal(0x1e293b, 0.45, 0.85)
      )
    );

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

    // Ultrasonic under-display fingerprint sensor + collimator
    const fpModule = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.24, 0.014)),
      factory.mattePlastic(0x0f172a, 0.3)
    );
    fpModule.position.set(0, -0.95, -0.02);
    group.add(fpModule);

    // COF Polyimide Ribbon + DDIC + 24 Instanced Gold Pins
    const ribbon = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.36, 0.38, 0.008)),
      factory.mattePlastic(0xd97706, 0.42)
    );
    ribbon.position.set(0.18, -H / 2 + 0.32, -0.022);
    group.add(ribbon);

    const cofPins: InstanceTransform[] = [];
    for (let i = 0; i < 24; i++) {
      cofPins.push({ x: 0.03 + i * 0.0125, y: -H / 2 + 0.16, z: -0.027 });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.006, 0.08, 0.004)),
        factory.metal(0xfbbf24, 0.18, 0.96),
        cofPins
      )
    );

    const ddic = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.26, 0.06, 0.014)),
      factory.mattePlastic(0x0f172a, 0.3)
    );
    ddic.position.set(0.18, -H / 2 + 0.28, -0.028);
    group.add(ddic);

    parts.push(
      finalizePart(
        {
          id: 'phone-oled',
          layerIndex: 2,
          name: 'LTPO AMOLED Panel & COF Driver',
          category: 'Optoelectronics',
          material: 'Polyimide OLED + Copper Foil + Ultrasonic Pad',
          engineeringFunction:
            'Self-emissive 1–120 Hz RGB matrix backed by a copper EMI/thermal sheet, ultrasonic fingerprint transducer, and 24-pin COF flex driver.',
          specs: [
            { label: 'Refresh Rate', value: '1–120 Hz LTPO' },
            { label: 'Peak Luminance', value: '2,000 nits' },
            { label: 'Display Bus', value: '24-Pin Gold COF + DDIC' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 1.55),
        factory
      )
    );
  }

  // 3. Graphite Midframe Plate & Sintered Copper Vapor Chamber
  {
    const group = new THREE.Group();
    group.position.set(0, 0.02, 0.055);

    const midframeMat = factory.metal(0x334155, 0.38, 0.85, 0.5);
    const copperMat = factory.metal(0xc26d2d, 0.26, 0.94, 0.6);

    // Structural midframe shelf with weight-saving ribs
    const framePlate = new THREE.Mesh(
      createRoundedRectPlate(W - 0.16, H - 0.22, 0.018, 0.14, 0.003, 0.003),
      midframeMat
    );
    group.add(framePlate);

    // Sintered copper vapor chamber spreader spanning SoC -> lower chassis
    const vaporChamber = new THREE.Mesh(
      createRoundedRectPlate(0.92, 2.05, 0.016, 0.08, 0.004, 0.004),
      copperMat
    );
    vaporChamber.position.set(-0.08, 0.12, -0.012);
    group.add(vaporChamber);

    // 12 Instanced midframe Torx mounting screws
    const screwTransforms: InstanceTransform[] = [];
    for (let r = 0; r < 6; r++) {
      const sy = -1.15 + r * 0.46;
      screwTransforms.push({ x: -W / 2 + 0.14, y: sy, z: 0.012, rx: Math.PI / 2 });
      screwTransforms.push({ x: W / 2 - 0.14, y: sy, z: 0.012, rx: Math.PI / 2 });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.018, 0.018, 0.014, 10)),
        factory.metal(0xe2e8f0, 0.18, 0.96),
        screwTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'phone-midframe',
          layerIndex: 3,
          name: 'Midframe & Copper Vapor Chamber',
          category: 'Thermal & Structural',
          material: 'Die-Cast Aluminum + Sintered Copper Chamber',
          engineeringFunction:
            'Separates the OLED from battery heat while spreading peak SoC thermal loads across a phase-change copper vapor chamber.',
          specs: [
            { label: 'Heat Spreader', value: '0.4 mm Copper Vapor Chamber' },
            { label: 'Thermal Transfer', value: '> 5,000 W/m·K Effective' },
            { label: 'Fasteners', value: '12× M1.2 Torx Screws' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.55, 0.15, 0.85),
        factory
      )
    );
  }

  // 4. Dual-Stacked 10-Layer Logic Board + 76 SMD Micro-Components + Coax Cables
  {
    const group = new THREE.Group();
    group.position.set(-0.22, 0.2, 0.0);

    const pcbTex = createPcbTexture(maxAnisotropy, '#0b2922', '#22745d', '#eab308');
    const pcbMat = factory.texturedPbr(pcbTex, 0.48, 0.15);

    group.add(
      new THREE.Mesh(createRoundedRectPlate(0.92, 1.78, 0.036, 0.05, 0.003, 0.003), pcbMat)
    );
    const wingPcb = new THREE.Mesh(
      createRoundedRectPlate(0.42, 0.56, 0.036, 0.04, 0.003, 0.003),
      pcbMat
    );
    wingPcb.position.set(0.32, 0.58, 0);
    group.add(wingPcb);

    // Flagship 3nm SoC with etched silicon die
    const socMat = factory.mattePlastic(0x111827, 0.28);
    const soc = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.36, 0.36, 0.03)),
      socMat
    );
    soc.position.set(-0.08, 0.25, 0.03);
    group.add(soc);

    const dieTex = createSiliconDieTexture(maxAnisotropy, '#0e7490', '#1e1b4b');
    const socDie = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.25, 0.25, 0.012)),
      factory.texturedPbr(dieTex, 0.1, 0.68, 0.9)
    );
    socDie.position.set(-0.08, 0.25, 0.048);
    group.add(socDie);

    // Dual Stamped EMI Shields + NAND + UWB + PMIC
    const shieldMat = factory.metal(0xcbd5e1, 0.24, 0.94, 0.4);
    const rfShield = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.38, 0.54, 0.03)),
      shieldMat
    );
    rfShield.position.set(-0.1, -0.35, 0.03);
    group.add(rfShield);

    const pmicShield = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.34, 0.026)),
      shieldMat
    );
    pmicShield.position.set(0.26, 0.58, 0.028);
    group.add(pmicShield);

    const uwb = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.15, 0.15, 0.022)),
      socMat
    );
    uwb.position.set(0.24, 0.2, 0.026);
    group.add(uwb);

    // 60 Instanced 0201 SMD Ceramic Capacitors & 16 Power Inductors
    const smdCaps: InstanceTransform[] = [];
    for (let i = 0; i < 60; i++) {
      smdCaps.push({
        x: -0.38 + (i % 10) * 0.042,
        y: 0.48 + Math.floor(i / 10) * 0.055,
        z: 0.024,
        rz: (i % 2) * (Math.PI / 2),
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.026, 0.013, 0.012)),
        factory.mattePlastic(0xb45309, 0.38),
        smdCaps
      )
    );

    const inductors: InstanceTransform[] = [];
    for (let i = 0; i < 16; i++) {
      inductors.push({
        x: 0.14 + (i % 4) * 0.068,
        y: 0.05 - Math.floor(i / 4) * 0.075,
        z: 0.025,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.045, 0.045, 0.02)),
        factory.mattePlastic(0x1f2937, 0.55),
        inductors
      )
    );

    // 6 Gold B2B Mezzanine Connectors + Routed 5G RF Coax Micro-Cables
    const goldMat = factory.metal(0xfbbf24, 0.2, 0.96);
    for (let i = 0; i < 6; i++) {
      const conn = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.15, 0.04, 0.018)),
        goldMat
      );
      conn.position.set(0.22, -0.22 - i * 0.105, 0.025);
      group.add(conn);
    }

    const coaxMat = factory.rubber(0x0284c7, 0.65);
    for (let c = 0; c < 2; c++) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.34 + c * 0.08, -0.62, 0.028),
        new THREE.Vector3(-0.38 + c * 0.08, -0.95, 0.028),
        new THREE.Vector3(-0.2 + c * 0.08, -1.25, 0.025),
      ]);
      group.add(
        new THREE.Mesh(
          factory.trackDisposable(new THREE.TubeGeometry(curve, 16, 0.011, 8, false)),
          coaxMat
        )
      );
    }

    parts.push(
      finalizePart(
        {
          id: 'phone-motherboard',
          layerIndex: 4,
          name: 'Dual-Stacked 10-Layer Logic Board',
          category: 'Core Compute',
          material: 'FR-4 HDI Sandwich + Gold B2B + RF Coax',
          engineeringFunction:
            'Packs the 3nm SoC, UFS 4.0 NAND, UWB transceiver, 76 SMD capacitors/inductors, dual EMI shields, and routed 5G RF coaxial jumpers.',
          specs: [
            { label: 'Process Node', value: '3 nm FinFET' },
            { label: 'Micro-Passives', value: '60× SMD + 16× Inductors' },
            { label: 'Interconnects', value: '6× B2B + 2× 5G Coax' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.85, 0.25, 0.25),
        factory
      )
    );
  }

  // 5. Triple-Lens Periscope OIS Camera Array + 3 Flex Ribbons
  {
    const group = new THREE.Group();
    group.position.set(-0.34, 1.08, -0.045);

    group.add(
      new THREE.Mesh(
        createRoundedRectPlate(0.7, 0.74, 0.12, 0.09, 0.008, 0.008),
        factory.metal(0x1f2937, 0.38, 0.88)
      )
    );

    const lensPositions: Array<[number, number, number]> = [
      [-0.14, 0.17, 0.14],
      [-0.14, -0.17, 0.13],
      [0.16, 0.0, 0.135],
    ];

    const ringMat = factory.metal(0x94a3b8, 0.16, 0.96);
    const barrelMat = factory.mattePlastic(0x090d14, 0.22);
    const opticMat = factory.glass(0x3b82f6, 0.55, 1.75);
    const copperCoilMat = factory.metal(0xc26d2d, 0.28, 0.92);

    for (const [lx, ly, r] of lensPositions) {
      const bezelRing = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(r, r, 0.055, 28)),
        ringMat
      );
      bezelRing.rotation.x = Math.PI / 2;
      bezelRing.position.set(lx, ly, -0.05);
      group.add(bezelRing);

      const vcm = new THREE.Mesh(
        factory.trackDisposable(new THREE.TorusGeometry(r * 0.95, 0.013, 8, 24)),
        copperCoilMat
      );
      vcm.position.set(lx, ly, 0.038);
      group.add(vcm);

      const innerBarrel = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.06, 28)),
        barrelMat
      );
      innerBarrel.rotation.x = Math.PI / 2;
      innerBarrel.position.set(lx, ly, -0.052);
      group.add(innerBarrel);

      const opticGlass = new THREE.Mesh(
        factory.trackDisposable(
          new THREE.SphereGeometry(r * 0.65, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.4)
        ),
        opticMat
      );
      opticGlass.rotation.x = -Math.PI / 2;
      opticGlass.position.set(lx, ly, -0.072);
      group.add(opticGlass);
    }

    // Tetraprism optical tunnel housing behind telephoto lens
    const prism = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.18, 0.12)),
      factory.glass(0x93c5fd, 0.42, 1.65)
    );
    prism.position.set(0.16, 0, 0.01);
    group.add(prism);

    const flash = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 20)),
      factory.emissive(0xfef3c7, 0xfde68a, 0.4)
    );
    flash.rotation.x = Math.PI / 2;
    flash.position.set(0.16, 0.22, -0.052);
    group.add(flash);

    const lidar = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 20)),
      factory.mattePlastic(0x020617, 0.15)
    );
    lidar.rotation.x = Math.PI / 2;
    lidar.position.set(0.16, -0.22, -0.052);
    group.add(lidar);

    for (let f = 0; f < 3; f++) {
      const flex = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.11, 0.2, 0.008)),
        factory.mattePlastic(0xb45309, 0.4)
      );
      flex.position.set(-0.18 + f * 0.17, -0.44, 0.02);
      group.add(flex);
    }

    parts.push(
      finalizePart(
        {
          id: 'phone-camera',
          layerIndex: 5,
          name: 'Triple-Lens Periscope Camera Array',
          category: 'Imaging Assembly',
          material: 'Titanium Rings + Tetraprism + Copper VCM',
          engineeringFunction:
            'Combines wide, ultra-wide, and 5× folded tetraprism telephoto sensors with copper OIS voice coils, LiDAR ToF, and triple B2B flexes.',
          specs: [
            { label: 'Main Sensor', value: '48 MP 1/1.28" Quad-Pixel' },
            { label: 'Telephoto', value: '5× Folded Tetraprism' },
            { label: 'Stabilization', value: '3-Axis Sensor-Shift VCM' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.75, 0.65, -0.85),
        factory
      )
    );
  }

  // 6. L-Shaped Li-Ion Battery + 4 Stretch-Release Tabs
  {
    const group = new THREE.Group();
    group.position.set(0.14, -0.28, -0.025);

    const batTex = createBatteryLabelTexture(
      maxAnisotropy,
      'LI-ION POLYMER',
      '3.89V · 4,422 mAh',
      '17.20 Wh · 1S1P',
      '#38bdf8'
    );
    const darkWrapMat = factory.mattePlastic(0x161b24, 0.55);

    group.add(
      new THREE.Mesh(createRoundedRectPlate(0.76, 1.75, 0.09, 0.04, 0.01, 0.01), darkWrapMat)
    );

    const labelPlane = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.68, 1.28)),
      factory.texturedPbr(batTex, 0.42, 0.18)
    );
    labelPlane.position.z = 0.047;
    group.add(labelPlane);

    const wingCell = new THREE.Mesh(
      createRoundedRectPlate(0.56, 0.58, 0.09, 0.04, 0.01, 0.01),
      darkWrapMat
    );
    wingCell.position.set(-0.5, -0.58, 0);
    group.add(wingCell);

    const pullTabMat = factory.mattePlastic(0xf8fafc, 0.45);
    for (const [px, py] of [
      [-0.2, -0.9],
      [0.2, -0.9],
      [-0.5, -0.9],
      [0.15, 0.9],
    ]) {
      const tab = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.12, 0.008)),
        pullTabMat
      );
      tab.position.set(px, py, -0.04);
      group.add(tab);
    }

    const bms = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.46, 0.06, 0.03)),
      factory.mattePlastic(0xd97706, 0.35)
    );
    bms.position.set(-0.18, 0.89, 0.01);
    group.add(bms);

    parts.push(
      finalizePart(
        {
          id: 'phone-battery',
          layerIndex: 6,
          name: 'L-Shaped Li-Ion Pouch Battery',
          category: 'Power System',
          material: 'Aluminum-Laminated Pouch + BMS Strip',
          engineeringFunction:
            'Maximizes chassis cavity volume via an L-shaped single-cell pouch with integrated NTC thermostatic BMS bar and 4 stretch-release tabs.',
          specs: [
            { label: 'Capacity', value: '4,422 mAh / 17.2 Wh' },
            { label: 'Nominal Voltage', value: '3.89 V DC' },
            { label: 'Mounting', value: '4× Stretch-Release PSA' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.65, -0.25, -0.45),
        factory
      )
    );
  }

  // 7. Lower USB-C Daughterboard, Taptic LRA & Acoustic Speaker Box
  {
    const group = new THREE.Group();
    group.position.set(0, -1.32, -0.03);

    const pcbTex = createPcbTexture(maxAnisotropy, '#0b2922', '#22745d', '#eab308');
    const subPcb = new THREE.Mesh(
      createRoundedRectPlate(1.25, 0.28, 0.028, 0.03, 0.003, 0.003),
      factory.texturedPbr(pcbTex, 0.46, 0.18)
    );
    group.add(subPcb);

    // USB-C 3.2 Gen 2 receptacle + gold tongue
    const usbShell = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.18, 0.085)),
      factory.metal(0xcbd5e1, 0.22, 0.95)
    );
    usbShell.position.set(0, -0.14, 0);
    group.add(usbShell);

    // Taptic Engine Linear Resonant Actuator (LRA)
    const lraBody = new THREE.Mesh(
      createRoundedRectPlate(0.56, 0.22, 0.075, 0.03, 0.005, 0.005),
      factory.metal(0x475569, 0.28, 0.92)
    );
    lraBody.position.set(-0.42, 0.06, 0.035);
    group.add(lraBody);

    const lraCoil = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.12, 0.02)),
      factory.metal(0xc26d2d, 0.25, 0.94)
    );
    lraCoil.position.set(-0.42, 0.06, 0.075);
    group.add(lraCoil);

    // Stereo Bottom Acoustic Speaker Enclosure + Neodymium Magnet Dome
    const spkBox = new THREE.Mesh(
      createRoundedRectPlate(0.54, 0.28, 0.08, 0.04, 0.005, 0.005),
      factory.mattePlastic(0x0f172a, 0.55)
    );
    spkBox.position.set(0.42, 0.02, 0.035);
    group.add(spkBox);

    const spkCone = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.1, 0.12, 0.025, 20)),
      factory.metal(0x94a3b8, 0.25, 0.9)
    );
    spkCone.rotation.x = Math.PI / 2;
    spkCone.position.set(0.42, 0.02, 0.08);
    group.add(spkCone);

    parts.push(
      finalizePart(
        {
          id: 'phone-lower-io',
          layerIndex: 7,
          name: 'USB-C Daughterboard, LRA & Speaker',
          category: 'I/O & Acoustics',
          material: 'FR-4 Sub-PCB + Tungsten LRA + Acoustic Box',
          engineeringFunction:
            'Houses the 10 Gbps USB-C receptacle, bass-ported stereo acoustic chamber with N52 driver, and X-axis Taptic resonant actuator.',
          specs: [
            { label: 'USB-C Spec', value: 'USB 3.2 Gen 2 (10 Gbps)' },
            { label: 'Haptic Motor', value: '160 Hz Tungsten LRA' },
            { label: 'Speaker', value: 'Foam-Beaded Chamber' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -1.1, 0.55),
        factory
      )
    );
  }

  // 8. Brushed Titanium Unibody Rails, Frosted Rear Glass & 36-Magnet MagSafe Array (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, -0.115);

    const titaniumMat = factory.metal(0x64748b, 0.26, 0.94, 0.75);
    group.add(
      new THREE.Mesh(createRoundedRectPlate(W, H, 0.06, 0.22, 0.018, 0.018), titaniumMat)
    );

    // Side tactile buttons (Power, Vol+, Vol-, Action Button)
    const btnMat = factory.metal(0x94a3b8, 0.2, 0.96);
    const powerBtn = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.032, 0.34, 0.045)),
      btnMat
    );
    powerBtn.position.set(W / 2 + 0.012, 0.35, 0.01);
    group.add(powerBtn);

    for (const [py, ph] of [
      [0.86, 0.14], // Action Button
      [0.55, 0.24], // Vol+
      [0.22, 0.24], // Vol-
    ]) {
      const btn = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.032, ph, 0.045)),
        btnMat
      );
      btn.position.set(-W / 2 - 0.012, py, 0.01);
      group.add(btn);
    }

    // Qi2 Copper Wireless Charging Coil (6 concentric turns)
    const coilMat = factory.metal(0xc2783a, 0.28, 0.92, 0.6);
    for (let r = 0; r < 6; r++) {
      const ring = new THREE.Mesh(
        factory.trackDisposable(new THREE.TorusGeometry(0.2 + r * 0.032, 0.011, 10, 42)),
        coilMat
      );
      ring.position.set(0, -0.06, 0.036);
      group.add(ring);
    }

    // 36 Instanced N52 Neodymium MagSafe Alignment Magnets + Orientation Bar
    const magTransforms: InstanceTransform[] = [];
    for (let m = 0; m < 36; m++) {
      const a = (m / 36) * Math.PI * 2;
      magTransforms.push({
        x: Math.cos(a) * 0.49,
        y: -0.06 + Math.sin(a) * 0.49,
        z: 0.036,
        rz: a,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.04, 0.052, 0.012)),
        factory.metal(0xcbd5e1, 0.2, 0.95),
        magTransforms
      )
    );

    const alignMagnet = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.05, 0.22, 0.012)),
      factory.metal(0xcbd5e1, 0.2, 0.95)
    );
    alignMagnet.position.set(0, -0.76, 0.036);
    group.add(alignMagnet);

    // 20 Instanced Perimeter Torx Micro-Screws
    const screwTransforms: InstanceTransform[] = [];
    for (let s = 0; s < 9; s++) {
      const sy = -1.32 + s * 0.33;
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

    parts.push(
      finalizePart(
        {
          id: 'phone-chassis',
          layerIndex: 8,
          name: 'Titanium Unibody & MagSafe Ring',
          category: 'Structural Enclosure',
          material: 'Grade-5 Titanium + 6061 Core + Qi2 Coil',
          engineeringFunction:
            'Combines diffusion-bonded titanium rails, 4 tactile switches, 6-turn copper Qi2 charging coil, 36 N52 magnets, and 20 Torx fasteners.',
          specs: [
            { label: 'Frame Alloy', value: 'Grade-5 Titanium + Al' },
            { label: 'Magnet Array', value: '36× N52 + Alignment Bar' },
            { label: 'Wireless Power', value: '15 W Qi2 Magnetic' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, -2.25),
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
    subtitle: '8-Layer Flagship Architecture',
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.45, 2.85, 4.9),
    defaultCameraTarget: new THREE.Vector3(0, 2.05, 0),
    dispose: () => factory.disposeAll(),
  };
}
