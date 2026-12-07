import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createRoundedRectPlate,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import { createBatteryLabelTexture, createPcbTexture } from '../textures';

interface KeySlot {
  x: number;
  z: number;
  w: number;
  isAccent: boolean;
}

function generate65PercentLayout(): KeySlot[] {
  const slots: KeySlot[] = [];
  const pitch = 0.255;
  const rows = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 1],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25, 1],
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75, 1, 1],
    [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1],
  ];

  const totalUnits = 16;
  const startX = -((totalUnits * pitch) / 2);
  const startZ = -((rows.length - 1) * pitch) / 2;

  for (let r = 0; r < rows.length; r++) {
    let cursorUnits = 0;
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const u = row[c];
      const cx = startX + (cursorUnits + u / 2) * pitch;
      const cz = startZ + r * pitch;
      const isAccent =
        (r === 0 && c === 0) ||
        (r === 2 && c === 12) ||
        (r === 4 && c === 3);
      slots.push({ x: cx, z: cz, w: u * pitch - 0.028, isAccent });
      cursorUnits += u;
    }
  }
  return slots;
}

export function buildKeyboard(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 1.98, 0);

  const parts: BuiltPart[] = [];
  const layout = generate65PercentLayout();
  const CASE_W = 4.35;
  const CASE_D = 1.55;

  // 1. 67 Sculpted Dual-Tone PBT Keycaps + CNC Rotary Encoder Knob
  {
    const group = new THREE.Group();
    group.position.set(0, 0.34, 0);

    const baseCaps: InstanceTransform[] = [];
    const accentCaps: InstanceTransform[] = [];

    for (const slot of layout) {
      const target = slot.isAccent ? accentCaps : baseCaps;
      target.push({
        x: slot.x,
        y: 0,
        z: slot.z,
        sx: slot.w,
        sy: 1,
        sz: 0.22,
      });
    }

    const capGeo = factory.trackDisposable(new THREE.BoxGeometry(1, 0.13, 1));
    group.add(
      buildInstancedMesh(capGeo, factory.mattePlastic(0xdbe2ea, 0.55), baseCaps)
    );
    group.add(
      buildInstancedMesh(capGeo, factory.mattePlastic(0x0284c7, 0.42), accentCaps)
    );

    // Knurled Aluminum Rotary Volume Knob at top-right corner
    const knob = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.115, 0.115, 0.16, 24)),
      factory.metal(0xf59e0b, 0.22, 0.94, 0.6)
    );
    knob.position.set(1.92, 0.02, -0.51);
    group.add(knob);

    parts.push(
      finalizePart(
        {
          id: 'kb-keycaps',
          layerIndex: 1,
          name: '67-Key Double-Shot PBT Keycaps & Knob',
          category: 'Tactile Interface',
          material: '1.5mm Double-Shot PBT + CNC Brass Knob',
          engineeringFunction:
            'Provides sculpted Cherry-profile finger dishes resistant to shine alongside a weighted knurled EC11 rotary media encoder.',
          specs: [
            { label: 'Key Count', value: '67 Keys (65% ANSI)' },
            { label: 'Wall Thickness', value: '1.5 mm Double-Shot PBT' },
            { label: 'Rotary Knob', value: '24-Detent Brass Encoder' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.9, 0),
        factory
      )
    );
  }

  // 2. 67 Hot-Swap Tactile Mechanical Switches (Housings, Stems & Gold Pins)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.2, 0);

    const housingTransforms: InstanceTransform[] = [];
    const stemTransforms: InstanceTransform[] = [];
    const pinTransforms: InstanceTransform[] = [];

    for (const slot of layout) {
      housingTransforms.push({ x: slot.x, y: 0, z: slot.z });
      stemTransforms.push({ x: slot.x, y: 0.08, z: slot.z });
      pinTransforms.push({ x: slot.x - 0.035, y: -0.08, z: slot.z - 0.02 });
      pinTransforms.push({ x: slot.x + 0.035, y: -0.08, z: slot.z + 0.02 });
    }

    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.11, 0.16)),
        factory.glass(0xe2e8f0, 0.55, 1.48),
        housingTransforms
      )
    );
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.075, 0.07, 0.075)),
        factory.mattePlastic(0xf97316, 0.35),
        stemTransforms
      )
    );
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.01, 0.01, 0.05, 6)),
        factory.metal(0xfbbf24, 0.18, 0.96),
        pinTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'kb-switches',
          layerIndex: 2,
          name: '67× Tactile Mechanical Switches',
          category: 'Electro-Mechanical Actuators',
          material: 'Polycarbonate Top + POM Stems + Gold Leaf',
          engineeringFunction:
            'Each switch houses a 62g progressive coil spring, self-lubricating POM cross-stem, and dual gold-alloy contact pins rated for 80M presses.',
          specs: [
            { label: 'Switch Type', value: '62g Tactile Bump' },
            { label: 'Total Travel', value: '3.6 mm (2.0 mm Act.)' },
            { label: 'Contact Pins', value: '134× Gold-Plated Leaf' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.32, 0),
        factory
      )
    );
  }

  // 3. Sandblasted Brass Switch Plate & Poron Gasket Strips
  {
    const group = new THREE.Group();
    group.position.set(0, 0.13, 0);

    const plateGeo = createRoundedRectPlate(CASE_W - 0.24, CASE_D - 0.22, 0.028, 0.05, 0.003, 0.003);
    plateGeo.rotateX(-Math.PI / 2);
    group.add(new THREE.Mesh(plateGeo, factory.metal(0xd4af37, 0.28, 0.94, 0.65)));

    // 12 Poron silicone gasket mounting tabs around plate perimeter
    const gasketTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 6; i++) {
      const gx = -1.7 + i * 0.68;
      gasketTransforms.push({ x: gx, y: 0, z: -(CASE_D - 0.18) / 2 });
      gasketTransforms.push({ x: gx, y: 0, z: (CASE_D - 0.18) / 2 });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.05, 0.06)),
        factory.rubber(0x0f172a, 0.9),
        gasketTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'kb-plate',
          layerIndex: 3,
          name: 'CNC Brass Plate & Poron Gaskets',
          category: 'Acoustic Mount',
          material: 'Sandblasted C260 Brass + Poron Foam',
          engineeringFunction:
            'Stabilizes all 67 switches and isolates typing vibrations from the aluminum chassis via 12 perimeter Poron compression gaskets.',
          specs: [
            { label: 'Plate Thickness', value: '1.5 mm C260 Brass' },
            { label: 'Mount Style', value: '12-Point Gasket Isolated' },
            { label: 'Damping', value: '3.5 mm Poron Plate Foam' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.72, 0),
        factory
      )
    );
  }

  // 4. Hot-Swap RGB PCB + 67 Kailh Sockets + 67 SMD RGB LEDs + MCU
  {
    const group = new THREE.Group();
    group.position.set(0, 0.03, 0);

    const pcbTex = createPcbTexture(maxAnisotropy, '#111827', '#1e40af', '#fbbf24');
    const pcbGeo = createRoundedRectPlate(CASE_W - 0.28, CASE_D - 0.26, 0.032, 0.05, 0.003, 0.003);
    pcbGeo.rotateX(-Math.PI / 2);
    group.add(new THREE.Mesh(pcbGeo, factory.texturedPbr(pcbTex, 0.44, 0.18)));

    const socketTransforms: InstanceTransform[] = [];
    const ledTransforms: InstanceTransform[] = [];
    for (const slot of layout) {
      socketTransforms.push({ x: slot.x, y: -0.025, z: slot.z });
      ledTransforms.push({ x: slot.x, y: 0.02, z: slot.z + 0.065 });
    }

    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.024, 0.06)),
        factory.mattePlastic(0x090d14, 0.35),
        socketTransforms
      )
    );
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.036, 0.014, 0.036)),
        factory.emissive(0x38bdf8, 0x0ea5e9, 0.9),
        ledTransforms
      )
    );

    // QMK/VIA ARM Cortex MCU + USB-C Daughterboard JST port
    const mcu = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.22, 0.024, 0.22)),
      factory.mattePlastic(0x090d14, 0.28)
    );
    mcu.position.set(-0.85, -0.024, -0.15);
    group.add(mcu);

    const usbPort = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.22, 0.07, 0.16)),
      factory.metal(0xcbd5e1, 0.2, 0.95)
    );
    usbPort.position.set(-1.32, 0.01, -0.58);
    group.add(usbPort);

    parts.push(
      finalizePart(
        {
          id: 'kb-pcb',
          layerIndex: 4,
          name: 'Hot-Swap RGB PCB & Kailh Sockets',
          category: 'Logic & Illumination',
          material: '1.6mm Flex-Cut FR-4 + QMK ARM MCU',
          engineeringFunction:
            'Hosts 67 solderless Kailh hot-swap sockets, 67 south-facing addressable RGB SMD LEDs, and an STM32 ARM microcontroller running QMK firmware.',
          specs: [
            { label: 'Sockets', value: '67× Kailh Hot-Swap' },
            { label: 'Illumination', value: '67× Per-Key ARGB SMD' },
            { label: 'Firmware', value: 'QMK / VIA 1,000 Hz' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.12, 0),
        factory
      )
    );
  }

  // 5. Dual Flat Li-Po Battery & Acoustic Silicone Dampener
  {
    const group = new THREE.Group();
    group.position.set(0, -0.06, 0);

    const batTex = createBatteryLabelTexture(
      maxAnisotropy,
      '4,000 mAh LI-PO',
      '3.7V · 14.8 Wh',
      'LOW-LATENCY WIRELESS',
      '#34d399'
    );
    const pad = new THREE.Mesh(
      createRoundedRectPlate(CASE_W - 0.42, CASE_D - 0.36, 0.04, 0.04, 0.004, 0.004),
      factory.rubber(0x1e293b, 0.85)
    );
    pad.rotation.x = Math.PI / 2;
    group.add(pad);

    for (const bx of [-0.92, 0.92]) {
      const cell = new THREE.Mesh(
        createRoundedRectPlate(1.32, 0.65, 0.055, 0.03, 0.005, 0.005),
        factory.mattePlastic(0x0f172a, 0.45)
      );
      cell.rotation.x = Math.PI / 2;
      cell.position.set(bx, 0.04, 0);
      group.add(cell);

      const label = new THREE.Mesh(
        factory.trackDisposable(new THREE.PlaneGeometry(1.12, 0.52)),
        factory.texturedPbr(batTex, 0.38, 0.15)
      );
      label.rotation.x = -Math.PI / 2;
      label.position.set(bx, 0.07, 0);
      group.add(label);
    }

    parts.push(
      finalizePart(
        {
          id: 'kb-battery',
          layerIndex: 5,
          name: 'Dual 4,000 mAh Cells & Acoustic Pad',
          category: 'Power & Acoustics',
          material: 'Molded Silicone + Twin Polymer Cells',
          engineeringFunction:
            'Eliminates hollow case ping across the lower aluminum cavity while delivering 14.8 Wh of rechargeable 2.4 GHz wireless power.',
          specs: [
            { label: 'Total Capacity', value: '4,000 mAh (2× 2,000)' },
            { label: 'Acoustic Core', value: 'Shore 30A Silicone' },
            { label: 'Wireless Life', value: '240 Hours (LED Off)' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.58, 0),
        factory
      )
    );
  }

  // 6. CNC Anodized Aluminum Case & Brushed Brass Bottom Weight (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.16, 0);

    const caseGeo = createRoundedRectPlate(CASE_W, CASE_D, 0.24, 0.1, 0.015, 0.015);
    caseGeo.rotateX(-Math.PI / 2);
    group.add(new THREE.Mesh(caseGeo, factory.metal(0x334155, 0.34, 0.9, 0.65)));

    // Underside inlaid brass acoustic weight bar
    const weight = new THREE.Mesh(
      createRoundedRectPlate(2.35, 0.62, 0.04, 0.04, 0.005, 0.005),
      factory.metal(0xd4af37, 0.2, 0.96, 0.7)
    );
    weight.rotation.x = Math.PI / 2;
    weight.position.y = -0.12;
    group.add(weight);

    // 8 Instanced case assembly hex screws
    const screwTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 4; i++) {
      const sx = -1.85 + i * 1.23;
      screwTransforms.push({ x: sx, y: -0.125, z: -0.62 });
      screwTransforms.push({ x: sx, y: -0.125, z: 0.62 });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 6)),
        factory.metal(0xe2e8f0, 0.2, 0.96),
        screwTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'kb-chassis',
          layerIndex: 6,
          name: 'CNC 6063 Aluminum Case & Brass Weight',
          category: 'Structural Chassis',
          material: '6063 Anodized Aluminum + PVD Brass Weight',
          engineeringFunction:
            'Provides a 1.8 kg resonant-free typing foundation machined from solid billet aluminum with an inlaid brass sole weight and 6.5° typing angle.',
          specs: [
            { label: 'Billet Alloy', value: '6063-T6 Bead-Blasted' },
            { label: 'Typing Angle', value: '6.5° Ergonomic Slope' },
            { label: 'Total Mass', value: '1,840 g Assembled' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, -1.25, 0),
        factory
      )
    );
  }

  for (const p of parts) {
    root.add(p.group);
  }

  return {
    id: 'keyboard',
    name: 'Mechanical Keyboard',
    subtitle: '65% Gasket-Mount Hot-Swap Studio',
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.35, 3.85, 4.1),
    defaultCameraTarget: new THREE.Vector3(0, 1.98, 0),
    dispose: () => factory.disposeAll(),
  };
}
