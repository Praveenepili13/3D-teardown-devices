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
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Provides sculpted Cherry-profile finger dishes resistant to shine alongside a weighted knurled EC11 rotary media encoder.',
          workingPrinciple:
            'Two-stage injection molding fuses an inner legend core permanently inside an outer textured PBT shell, while the D-shaft brass knob turns an incremental quadrature encoder.',
          connectedTo:
            'Press-fits over cross-shaped MX(+) POM stems across all 67 switches; stabilizer-equipped keys ride balanced dual wire bars.',
          engineeringImportance:
            'Dense 1.5 mm PBT walls absorb hollow keystroke resonance to produce a deep acoustic signature ("thock") and resist finger oil polishing.',
          failureModes: [
            'Spacebar wire rattle from uneven stabilizer housing lubrication',
            'Stretched MX cruciform stem sockets causing loose keycap pop-off',
          ],
          technicalFacts: [
            'Polybutylene Terephthalate (PBT) resists UV yellowing and ABS shine for >10 years',
            '65% ANSI layout keeps dedicated arrow cluster and navigation column while trimming ~35% width',
          ],
          teardownStepNote:
            'Pull the weighted brass rotary knob straight upward, then use a wire keycap puller to extract all 67 PBT keycaps.',
          specs: [
            { label: 'Key Count', value: '67 Keys (65% ANSI)', basis: 'Verified Standard' },
            { label: 'Wall Thickness', value: '~1.5 mm Double-Shot PBT', basis: 'Approximate Dimension' },
            { label: 'Rotary Knob', value: 'EC11 Quadrature Encoder', basis: 'Verified Standard' },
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
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Each switch houses a 62g progressive coil spring, self-lubricating POM cross-stem, and dual gold-alloy contact pins rated for 80M presses.',
          workingPrinciple:
            'Pressing the POM slider stem slides a stepped tactile bump past two beryllium-copper gold-plated leaf springs, momentarily closing the key matrix column-row circuit.',
          connectedTo:
            'Snaps firmly into 14×14 mm cutouts on the brass switch plate while both copper/gold pins push vertically into hot-swap PCB sockets.',
          engineeringImportance:
            'Individual modular discrete switches provide linear/tactile control and hot-swappable maintenance with zero soldering.',
          failureModes: [
            'Key chattering (double-typing) from oxidized leaf contacts or dry debris',
            'Bent copper contact pin during careless crooked hot-swap insertion',
          ],
          technicalFacts: [
            'Polyoxymethylene (POM) acetal resin provides ultra-low self-lubricating sliding friction',
            'Cross-point gold contact welding eliminates galvanic oxidation bounce',
          ],
          teardownStepNote:
            'Pinch the north and south switch housing clips with a metal switch puller and pull all 67 tactile switches clear of the brass plate.',
          specs: [
            { label: 'Switch Type', value: '~62 g Tactile MX Class', basis: 'Approximate Dimension' },
            { label: 'Total Travel', value: '3.6 mm (2.0 mm Actuation)', basis: 'Verified Standard' },
            { label: 'Contact Pins', value: '134× Gold-Plated Leaf Pins', basis: 'Verified Standard' },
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
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Stabilizes all 67 switches and isolates typing vibrations from the aluminum chassis via 12 perimeter Poron compression gaskets.',
          workingPrinciple:
            'The sandwich assembly floats suspended between top and bottom open-cell urethane Poron foam tabs so hard key bottom-outs flex slightly without metal-on-metal contact.',
          connectedTo:
            'Holds switches above the PCB foam and rests solely on 12 elastomeric Poron perimeter shelves milled inside the CNC case.',
          engineeringImportance:
            'Acoustic gasket decoupling transforms rigid metallic bottom-out harshness into a cushioned, uniform typing feel across every key.',
          failureModes: [
            'Crushed compressed Poron foam tabs losing bounce over multi-year heavy use',
            'Tarnish fingerprinting on raw unlacquered brass plates during humid assembly',
          ],
          technicalFacts: [
            'C260 cartridge brass offers higher density (~8.5 g/cm³) than FR-4 or polycarbonate plates for brighter acoustics',
            'Flex-cuts in gasket assemblies balance edge-to-center stiffness gradient',
          ],
          teardownStepNote:
            'Lift the sandblasted C260 brass switch plate + 12 perimeter Poron gasket tabs out of the aluminum chassis.',
          specs: [
            { label: 'Plate Thickness', value: '1.5 mm C260 Brass', basis: 'Verified Standard' },
            { label: 'Mount Style', value: '12-Point Gasket Isolated', basis: 'Illustrative Representation' },
            { label: 'Damping', value: 'Poron Urethane Gaskets', basis: 'Verified Standard' },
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
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Hosts 67 solderless Kailh hot-swap sockets, 67 south-facing addressable RGB SMD LEDs, and an STM32 ARM microcontroller running QMK firmware.',
          workingPrinciple:
            'The MCU scans an anti-ghosting 1N4148 diode matrix at 1,000 Hz while serial SPI-like PWM signals drive per-key RGB SMD LEDs and hot-swap spring wipers grip switch pins.',
          connectedTo:
            'Joins via JST daughterboard cable to the external USB-C port bezel, pairs thermally over the battery acoustic pad, and accepts all 67 switches.',
          engineeringImportance:
            'South-facing RGB placement avoids physical interference with angled Cherry-profile keycap walls during deep actuation.',
          failureModes: [
            'Detached SMD hot-swap socket pads caused by forcing an un-aligned switch pin without rear support',
            'Static ESD shock zapping USB-C data lines if daughterboard TVS diode fails',
          ],
          technicalFacts: [
            'Open-source QMK/VIA firmware saves custom keymaps and macros directly onto onboard flash memory',
            'Each key requires a series switching diode to achieve full N-Key Rollover (NKRO)',
          ],
          teardownStepNote:
            'Unplug the JST daughterboard + battery leads and lift the 1.6 mm hot-swap PCB assembly out of the bottom case.',
          specs: [
            { label: 'Sockets', value: '67× Kailh Hot-Swap', basis: 'Verified Standard' },
            { label: 'Illumination', value: '67× South-Facing ARGB', basis: 'Illustrative Representation' },
            { label: 'Firmware', value: 'QMK / VIA 1,000 Hz NKRO', basis: 'Verified Standard' },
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
          accuracyTag: 'Approximate Dimension',
          engineeringFunction:
            'Eliminates hollow case ping across the lower aluminum cavity while delivering 14.8 Wh of rechargeable 2.4 GHz wireless power.',
          workingPrinciple:
            'Viscoelastic Shore 30A silicone converts acoustic sound waves inside the hollow aluminum tub into negligible thermal losses while parallel Li-Po pouches sustain wireless polling.',
          connectedTo:
            'Nests cleanly in milled lower-case floor pockets and connects via protected BMS thermistor cable to the main QMK PCB.',
          engineeringImportance:
            'CNC aluminum cases ring tuning-fork frequencies unless filled with dense elastomeric silicone and recessed cell pockets.',
          failureModes: [
            'Swell hazard if non-compliant high-voltage phone chargers bypass BMS regulation',
            'Trapped silicone edge pinching gasket travel if misaligned during reassembly',
          ],
          technicalFacts: [
            'Twin thin split cells allow the sloped 6.5° chassis profile to maintain ultra-low front typing height',
            'Turning off per-key RGB LEDs stretches wireless runtime from ~20 hours past ~200 hours',
          ],
          teardownStepNote:
            'Lift the Shore 30A silicone case dampener pad together with the dual 2,000 mAh wireless polymer battery cells.',
          specs: [
            { label: 'Total Capacity', value: '~4,000 mAh (2× 2,000)', basis: 'Approximate Dimension' },
            { label: 'Acoustic Core', value: 'Shore 30A Molded Silicone', basis: 'Verified Standard' },
            { label: 'Wireless Life', value: 'Up to ~240 hrs (LED Off)', basis: 'Illustrative Representation' },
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

    // Underside 4 corner non-slip silicone desk bumpons
    const feetTransforms: InstanceTransform[] = [
      { x: -1.96, y: -0.125, z: -0.62 },
      { x: 1.96, y: -0.125, z: -0.62 },
      { x: -1.96, y: -0.125, z: 0.62 },
      { x: 1.96, y: -0.125, z: 0.62 },
    ];
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 16)),
        factory.rubber(0x0f172a, 0.92),
        feetTransforms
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
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Provides a 1.8 kg resonant-free typing foundation machined from solid billet aluminum with an inlaid brass sole weight, 4 silicone feet, and 6.5° typing angle.',
          workingPrinciple:
            '5-axis CNC milling carves the unibody from solid 6063 aluminum billet while an inlaid PVD-coated brass sole mass shifts resonance modes downward.',
          connectedTo:
            'Clamps the brass plate Poron gaskets around its interior lip and fastens top-to-bottom via 8 countersunk hex bolts concealed beneath corner feet.',
          engineeringImportance:
            'High mass + high-friction silicone feet prevent desk sliding while absorbing acoustic desk-top coupling.',
          failureModes: [
            'Galled aluminum threads if stainless hex screws are cross-threaded during closure',
            'Micro-scratching on mirror-polished PVD brass weight without soft deskmat',
          ],
          technicalFacts: [
            '6063-T6 billet aluminum anodizes uniformly without casting porosity streaks',
            'Hidden recessed screws beneath silicone feet keep the bottom aesthetic seamless',
          ],
          teardownStepNote:
            'Switch to Bottom View to inspect the inlaid PVD brass weight, 4 corner silicone feet, and 8 hex case assembly fasteners.',
          specs: [
            { label: 'Billet Alloy', value: '6063-T6 CNC Anodized', basis: 'Verified Standard' },
            { label: 'Typing Angle', value: '~6.5° Ergonomic Slope', basis: 'Approximate Dimension' },
            { label: 'Assembled Mass', value: '~1,840 g With Brass Sole', basis: 'Approximate Dimension' },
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
    classification: {
      modelClass: '65% Custom Gasket-Mount Mechanical Keyboard',
      representationNotice: 'Illustrative MX hot-swap switch matrix & gasket-isolated aluminum build',
      approximateDimensions: 'Chassis ~318 × 114 × 32 mm (6.5° Slope)',
      verifiedStandards: 'Cherry MX Footprint · Kailh Hot-Swap · QMK/VIA 1 kHz NKRO · 6063 Aluminum + C260 Brass',
      illustrativeNote: 'Switch count matches full 67-key 65% ANSI layout with instanced springs/stems/sockets',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.35, 3.85, 4.1),
    defaultCameraTarget: new THREE.Vector3(0, 1.98, 0),
    dispose: () => factory.disposeAll(),
  };
}
