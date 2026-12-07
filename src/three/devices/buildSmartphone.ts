import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import { createRoundedRectPlate } from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import {
  createBatteryLabelTexture,
  createOledScreenTexture,
  createPcbTexture,
} from '../textures';

export function buildSmartphone(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 2.05, 0);

  const parts: BuiltPart[] = [];

  // Shared dimensions (portrait smartphone ~ 1.65w x 3.35h x 0.24d)
  const W = 1.65;
  const H = 3.35;

  // 1. Front Gorilla Glass Cover (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.115);

    const glassGeo = createRoundedRectPlate(W - 0.04, H - 0.04, 0.025, 0.2, 0.008, 0.006);
    const glassMat = factory.glass(0xdbeafe, 0.3, 1.52);
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    group.add(glassMesh);

    // Thin ceramic black bezel border inside glass perimeter
    const bezelMat = factory.mattePlastic(0x070a10, 0.25);
    const topBezel = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.12, 0.06, 0.006)),
      bezelMat
    );
    topBezel.position.set(0, H / 2 - 0.09, -0.008);
    group.add(topBezel);

    // Dynamic island sensor pill + front selfie lens
    const islandGeo = createRoundedRectPlate(0.42, 0.1, 0.01, 0.05, 0.002, 0.002);
    const island = new THREE.Mesh(islandGeo, factory.mattePlastic(0x05070b, 0.18));
    island.position.set(0, H / 2 - 0.24, -0.006);
    group.add(island);

    const frontLens = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 20)),
      factory.metal(0x1e3a8a, 0.1, 0.4, 0)
    );
    frontLens.rotation.x = Math.PI / 2;
    frontLens.position.set(0.11, H / 2 - 0.24, -0.006);
    group.add(frontLens);

    // Earpiece micro-grille slot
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
          material: 'Ion-Exchanged Ceramic Glass',
          engineeringFunction:
            'Protects the fragile OLED stack against impact and abrasion while maintaining >92% optical transmittance and capacitive touch coupling.',
          specs: [
            { label: 'Thickness', value: '0.55 mm' },
            { label: 'Surface Hardness', value: '9H Mohs Eq.' },
            { label: 'Refractive Index', value: '1.52 nD' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, 2.05),
        factory
      )
    );
  }

  // 2. LTPO OLED Display Panel
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.075);

    const oledTex = createOledScreenTexture(maxAnisotropy);
    const screenPlateGeo = createRoundedRectPlate(W - 0.1, H - 0.1, 0.022, 0.17, 0.004, 0.004);
    const backMat = factory.metal(0x1e293b, 0.45, 0.85);
    const faceMat = factory.texturedPbr(oledTex, 0.14, 0.1, 0.8);
    // Apply display texture to front plane overlay for crisp UV mapping
    const oledBack = new THREE.Mesh(screenPlateGeo, backMat);
    group.add(oledBack);

    const oledFaceGeo = factory.trackDisposable(new THREE.PlaneGeometry(W - 0.16, H - 0.16));
    const oledFace = new THREE.Mesh(oledFaceGeo, faceMat);
    oledFace.position.z = 0.013;
    group.add(oledFace);

    // Copper heat-spreader shield on rear of OLED
    const copperBacking = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W - 0.24, H - 0.34, 0.006)),
      factory.metal(0xb87333, 0.35, 0.9, 0.5)
    );
    copperBacking.position.z = -0.014;
    group.add(copperBacking);

    // Flexible polyimide display ribbon + driver IC (COF)
    const ribbonMat = factory.mattePlastic(0xd97706, 0.42);
    const ribbon = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.34, 0.008)),
      ribbonMat
    );
    ribbon.position.set(0.18, -H / 2 + 0.32, -0.022);
    group.add(ribbon);

    const ddic = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.22, 0.06, 0.014)),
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
            'Self-emissive RGB subpixel matrix with variable 1–120 Hz refresh driver IC and integrated capacitive touch digitizer.',
          specs: [
            { label: 'Refresh Rate', value: '1–120 Hz LTPO' },
            { label: 'Peak Luminance', value: '2,000 nits' },
            { label: 'Color Gamut', value: '100% DCI-P3' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 1.1),
        factory
      )
    );
  }

  // 3. Logic Board / Motherboard with Chips
  {
    const group = new THREE.Group();
    group.position.set(-0.22, 0.16, 0.015);

    const pcbTex = createPcbTexture(maxAnisotropy, '#0b2922', '#22745d', '#eab308');
    const pcbMat = factory.texturedPbr(pcbTex, 0.48, 0.15);

    // L-shaped stacked mainboard base
    const mainGeo = createRoundedRectPlate(0.92, 1.78, 0.032, 0.05, 0.003, 0.003);
    const mainPcb = new THREE.Mesh(mainGeo, pcbMat);
    group.add(mainPcb);

    const wingGeo = createRoundedRectPlate(0.42, 0.56, 0.032, 0.04, 0.003, 0.003);
    const wingPcb = new THREE.Mesh(wingGeo, pcbMat);
    wingPcb.position.set(0.32, 0.58, 0);
    group.add(wingPcb);

    // Flagship SoC package
    const socMat = factory.mattePlastic(0x111827, 0.28);
    const soc = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.34, 0.34, 0.028)),
      socMat
    );
    soc.position.set(-0.08, 0.25, 0.028);
    group.add(soc);

    const socLid = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.24, 0.008)),
      factory.metal(0x94a3b8, 0.22, 0.95)
    );
    socLid.position.set(-0.08, 0.25, 0.044);
    group.add(socLid);

    // NAND Flash & PMIC & RF EMI Shields
    const shieldMat = factory.metal(0xcbd5e1, 0.26, 0.94, 0.4);
    const rfShield = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.36, 0.52, 0.028)),
      shieldMat
    );
    rfShield.position.set(-0.1, -0.35, 0.028);
    group.add(rfShield);

    const nand = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.32, 0.022)),
      socMat
    );
    nand.position.set(0.26, 0.58, 0.026);
    group.add(nand);

    // Gold B2B connectors & SMD inductors
    const goldMat = factory.metal(0xfbbf24, 0.2, 0.96);
    for (let i = 0; i < 4; i++) {
      const conn = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.045, 0.018)),
        goldMat
      );
      conn.position.set(0.22, -0.15 - i * 0.14, 0.024);
      group.add(conn);
    }

    // SMD capacitors array
    const capMat = factory.mattePlastic(0x92400e, 0.4);
    for (let i = 0; i < 6; i++) {
      const cap = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.035, 0.02, 0.014)),
        capMat
      );
      cap.position.set(-0.32 + (i % 3) * 0.06, 0.62 + Math.floor(i / 3) * 0.05, 0.022);
      group.add(cap);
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
            'Houses the 3nm ARM SoC, LPDDR5X memory, UFS 4.0 NAND storage, 5G RF front-end, and power management ICs.',
          specs: [
            { label: 'Process Node', value: '3 nm FinFET' },
            { label: 'PCB Architecture', value: '10-Layer Stacked' },
            { label: 'EMI Isolation', value: 'Stamped Nickel-Silver' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.65, 0.2, 0.25),
        factory
      )
    );
  }

  // 4. L-Shaped Lithium-Ion Battery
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
    const pouchMat = factory.texturedPbr(batTex, 0.42, 0.18);
    const darkWrapMat = factory.mattePlastic(0x161b24, 0.55);

    // Main vertical battery block
    const mainCellGeo = createRoundedRectPlate(0.76, 1.85, 0.09, 0.04, 0.01, 0.01);
    const mainCell = new THREE.Mesh(mainCellGeo, darkWrapMat);
    group.add(mainCell);

    // Label face
    const labelPlane = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.68, 1.35)),
      pouchMat
    );
    labelPlane.position.z = 0.047;
    group.add(labelPlane);

    // L-wing lower cell extension
    const wingCellGeo = createRoundedRectPlate(0.56, 0.62, 0.09, 0.04, 0.01, 0.01);
    const wingCell = new THREE.Mesh(wingCellGeo, darkWrapMat);
    wingCell.position.set(-0.5, -0.61, 0);
    group.add(wingCell);

    // BMS protection circuit bar + flex cable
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
          name: 'L-Shaped Li-Ion Pouch Battery',
          category: 'Power System',
          material: 'Aluminum-Laminated Pouch + NMC Cathode',
          engineeringFunction:
            'Delivers high energy density across the lower chassis cavity with integrated NTC thermistor and over-current BMS protection.',
          specs: [
            { label: 'Capacity', value: '4,422 mAh / 17.2 Wh' },
            { label: 'Nominal Voltage', value: '3.89 V DC' },
            { label: 'Fast Charge', value: '45 W USB-PD PPS' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.55, -0.25, -0.25),
        factory
      )
    );
  }

  // 5. Triple-Lens Camera Module
  {
    const group = new THREE.Group();
    group.position.set(-0.34, 1.05, -0.025);

    const housingGeo = createRoundedRectPlate(0.68, 0.72, 0.11, 0.09, 0.008, 0.008);
    const housingMat = factory.metal(0x1f2937, 0.38, 0.88);
    group.add(new THREE.Mesh(housingGeo, housingMat));

    const lensPositions: Array<[number, number, number]> = [
      [-0.14, 0.16, 0.135],
      [-0.14, -0.16, 0.125],
      [0.15, 0.0, 0.13],
    ];

    const ringMat = factory.metal(0x94a3b8, 0.16, 0.96);
    const barrelMat = factory.mattePlastic(0x090d14, 0.22);
    const opticMat = factory.glass(0x3b82f6, 0.55, 1.75);

    for (const [lx, ly, r] of lensPositions) {
      const bezelRing = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(r, r, 0.05, 28)),
        ringMat
      );
      bezelRing.rotation.x = Math.PI / 2;
      bezelRing.position.set(lx, ly, -0.045);
      group.add(bezelRing);

      const innerBarrel = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.055, 28)),
        barrelMat
      );
      innerBarrel.rotation.x = Math.PI / 2;
      innerBarrel.position.set(lx, ly, -0.048);
      group.add(innerBarrel);

      const opticGlass = new THREE.Mesh(
        factory.trackDisposable(new THREE.SphereGeometry(r * 0.65, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.4)),
        opticMat
      );
      opticGlass.rotation.x = -Math.PI / 2;
      opticGlass.position.set(lx, ly, -0.065);
      group.add(opticGlass);
    }

    // LiDAR ToF & LED flash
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

    parts.push(
      finalizePart(
        {
          id: 'phone-camera',
          layerIndex: 5,
          name: 'Triple-Sensor OIS Camera Array',
          category: 'Imaging Assembly',
          material: 'Anodized Titanium Housing + Sapphire Optics',
          engineeringFunction:
            'Combines wide, ultra-wide, and 5× tetraprism telephoto sensors with sensor-shift voice-coil stabilization and LiDAR depth mapping.',
          specs: [
            { label: 'Main Sensor', value: '48 MP 1/1.28" Quad-Pixel' },
            { label: 'Stabilization', value: '3-Axis Sensor-Shift OIS' },
            { label: 'Aperture', value: 'f/1.78 Aspherical' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.55, 0.55, -1.05),
        factory
      )
    );
  }

  // 6. CNC Aluminum Unibody Chassis & Wireless Coil (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, -0.095);

    const frameGeo = createRoundedRectPlate(W, H, 0.06, 0.22, 0.018, 0.018);
    const aluminumMat = factory.metal(0x64748b, 0.26, 0.92, 0.7);
    const frameMesh = new THREE.Mesh(frameGeo, aluminumMat);
    group.add(frameMesh);

    // Side tactile buttons (Volume + Power)
    const btnMat = factory.metal(0x94a3b8, 0.22, 0.95);
    const powerBtn = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.03, 0.34, 0.045)),
      btnMat
    );
    powerBtn.position.set(W / 2 + 0.01, 0.35, 0.01);
    group.add(powerBtn);

    const volUp = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.03, 0.24, 0.045)),
      btnMat
    );
    volUp.position.set(-W / 2 - 0.01, 0.55, 0.01);
    group.add(volUp);

    const volDown = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.03, 0.24, 0.045)),
      btnMat
    );
    volDown.position.set(-W / 2 - 0.01, 0.22, 0.01);
    group.add(volDown);

    // Qi2 / MagSafe Copper Wireless Charging Coil inside chassis
    const coilMat = factory.metal(0xc2783a, 0.3, 0.92, 0.6);
    for (let r = 0; r < 4; r++) {
      const ring = new THREE.Mesh(
        factory.trackDisposable(new THREE.TorusGeometry(0.26 + r * 0.042, 0.014, 10, 42)),
        coilMat
      );
      ring.position.set(0, -0.08, 0.036);
      group.add(ring);
    }

    // USB-C bottom port housing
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
          name: 'CNC Unibody Chassis & Qi Coil',
          category: 'Structural Enclosure',
          material: 'Bead-Blasted 6061-T6 Aluminum + Copper Coil',
          engineeringFunction:
            'Provides torsional rigidity, passive thermal dissipation, RF antenna isolation bands, and inductive wireless power coupling.',
          specs: [
            { label: 'Alloy Grade', value: '6061-T6 Aerospace Al' },
            { label: 'Wireless Power', value: '15 W Qi2 Magnetic' },
            { label: 'Ingress Seal', value: 'IP68 Gasket Channel' },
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
