import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createRoundedFrameGeometry,
  createRoundedRectPlate,
  createRoundedRectShape,
  createSpiralSpringGeometry,
  createTaperedKeycapGeometry,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import {
  createBatteryLabelTexture,
  createPcbTexture,
  createSiliconDieTexture,
} from '../textures';

interface KeySlot {
  x: number;
  z: number;
  w: number;
  isAccent: boolean;
}

function generateLayout(): KeySlot[] {
  const slots: KeySlot[] = [];
  const pitch = 0.235;
  const rows = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.0, 1],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 1],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25, 1],
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75, 1, 1],
    [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1, 1],
  ];
  const startX = -((16 * pitch) / 2);
  const startZ = -0.48;

  for (let r = 0; r < rows.length; r++) {
    let cursor = 0;
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const units = row[c];
      const cx = startX + (cursor + units / 2) * pitch;
      const cz = startZ + r * pitch;
      const isAccent =
        (r === 0 && c === 0) ||
        (r === 2 && c === row.length - 2) ||
        (r === 4 && c === 3);
      slots.push({ x: cx, z: cz, w: units * pitch - 0.024, isAccent });
      cursor += units;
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
  root.position.set(0, 1.85, 0);
  root.rotation.x = 0.14;

  const parts: BuiltPart[] = [];
  const layout = generateLayout();
  const W = 4.15;
  const D = 1.52;

  // 1. Top Case (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.085, 0);

    const outer = createRoundedRectShape(W, D, 0.09);
    const cutout = createRoundedRectShape(W - 0.3, D - 0.28, 0.03);
    outer.holes.push(cutout);

    const bezelGeo = factory.trackDisposable(
      new THREE.ExtrudeGeometry(outer, {
        depth: 0.15,
        bevelEnabled: true,
        bevelSize: 0.016,
        bevelThickness: 0.015,
        bevelSegments: 3,
      })
    );
    bezelGeo.rotateX(-Math.PI / 2);
    bezelGeo.center();

    const aluMat = factory.metal(0x334155, 0.28, 0.92, 0.6);
    group.add(new THREE.Mesh(bezelGeo, aluMat));

    parts.push(
      finalizePart(
        {
          id: 'kbd-top-case',
          layerIndex: 1,
          name: 'CNC 6063 Aluminum Top Case Bezel',
          category: 'Protective Exterior',
          parentAssembly: 'Aluminum Chassis',
          material: 'Bead-Blasted Anodized 6063 Aluminum',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Frames the 65% key layout with uniform side bezels and clamps the perimeter gaskets above the switch plate.',
          workingPrinciple:
            'Internal recessed lip pockets compress upper Poron gasket strips evenly onto the brass plate wings without rigid metal-on-metal contact.',
          connectedTo:
            'Bolts downward from beneath into the bottom aluminum case housing.',
          engineeringImportance:
            'Eliminating hard screw posts along the typing area isolates typing resonance and deepens acoustic profile.',
          realWorldApplications: ['Custom gasket-mount mechanical keyboards', 'Precision CNC desktop tools'],
          engineeringExplanation:
            'A 6.5° typing angle machined into the housing pairs with thin side chamfers to sit cleanly around 67 keycaps.',
          failureModes: [
            'Anodization nicks along sharp top chamfer edges',
            'Pinched gasket strips shifting plate center',
          ],
          technicalFacts: ['Bead-blasted with 180-grit zirconium oxide before Type II anodizing'],
          teardownStepNote: 'Lift the CNC aluminum top frame straight up once keycaps and bottom fasteners are freed.',
          specs: [
            { label: 'Form Factor', value: '65% Compact (67 Keys)', basis: 'Approximate Dimension' },
            { label: 'Alloy', value: 'CNC 6063-T6 Aluminum', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 1.3, 0),
        factory
      )
    );
  }

  // 2. Bottom Case & Brass Weight (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.11, 0);

    const caseMat = factory.metal(0x1e293b, 0.32, 0.9, 0.5);
    const soleMesh = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(W, 0.14, D, 0.09, 0.015, 0.015)),
      caseMat
    );
    group.add(soleMesh);

    // Continuous CNC aluminum perimeter tub wall meeting the top case flush at y=0
    const tubWallGeo = factory.trackDisposable(
      createRoundedFrameGeometry(W + 0.024, D + 0.024, 0.09, 0.16, 0.13, 0.008, 0.008)
    );
    tubWallGeo.rotateX(-Math.PI / 2);
    const tubWall = new THREE.Mesh(tubWallGeo, caseMat);
    tubWall.position.y = 0.065;
    group.add(tubWall);

    const brassWeight = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(2.55, 0.04, 0.65, 0.04, 0.008, 0.008)),
      factory.metal(0xd4af37, 0.18, 0.96, 0.65)
    );
    brassWeight.position.y = -0.068;
    group.add(brassWeight);

    parts.push(
      finalizePart(
        {
          id: 'kbd-bottom-case',
          layerIndex: 2,
          name: 'Bottom Case Housing & Brass Sole Weight',
          category: 'Structural Acoustic Base',
          parentAssembly: 'Aluminum Chassis',
          material: 'CNC 6063 Aluminum Tub + Sandblasted C360 Brass Sole Weight',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Forms the acoustic cavity floor, houses batteries and daughterboard pockets, and anchors desk stability via a heavy brass sole weight.',
          workingPrinciple:
            'Added mass from the C360 brass block (~8.5 g/cm³) shifts enclosure natural resonant frequency downward and prevents desk sliding.',
          connectedTo:
            'Receives M2.5 fasteners from the top bezel and nests the case foam, battery, and USB-C daughterboard.',
          engineeringImportance:
            'Acoustic cavity depth and dense metal mass suppress hollow plastic ringing ("case ping").',
          realWorldApplications: ['Acoustic-damped workstation keyboards', 'Precision CNC instrumentation bases'],
          engineeringExplanation:
            'Internal milled ribs channel cable harness routing safely underneath the PCB without pinching JST leads.',
          failureModes: [
            'Clear-coat oxidation patina spots on exposed brass weight',
            'Thread stripping in soft aluminum M2.5 screw bosses',
          ],
          technicalFacts: ['C360 brass density (8.5 g/cm³) adds >3× mass density over aluminum alone'],
          teardownStepNote: 'Set the CNC bottom aluminum tub and external brass sole weight flat on the workbench.',
          specs: [
            { label: 'Sole Weight', value: 'Sandblasted C360 Brass', basis: 'Illustrative Representation' },
            { label: 'Footprint', value: '~315 × 114 mm Class', basis: 'Approximate Dimension' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, -1.25, 0),
        factory
      )
    );
  }

  // 3. Keycaps (67 Instanced PBT Keycaps)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.205, 0);

    const stdGeo = factory.trackDisposable(createTaperedKeycapGeometry(1, 0.19, 0.125));
    const stdMat = factory.mattePlastic(0xe2e8f0, 0.72);
    const accMat = factory.mattePlastic(0x0284c7, 0.65);

    const stdTransforms: InstanceTransform[] = [];
    const accTransforms: InstanceTransform[] = [];
    for (const k of layout) {
      const tr: InstanceTransform = { x: k.x, y: 0, z: k.z, sx: k.w, sy: 1, sz: 1 };
      if (k.isAccent) accTransforms.push(tr);
      else stdTransforms.push(tr);
    }
    group.add(buildInstancedMesh(stdGeo, stdMat, stdTransforms));
    group.add(buildInstancedMesh(stdGeo, accMat, accTransforms));

    parts.push(
      finalizePart(
        {
          id: 'kbd-keycaps',
          layerIndex: 3,
          name: '67 Double-Shot PBT Sculpted Keycaps',
          category: 'Ergonomic Input',
          parentAssembly: 'Switch & Keycap Matrix',
          material: '1.5 mm Double-Shot Polybutylene Terephthalate (PBT)',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Presents sculpted cylindrical finger wells and permanent double-shot legends spaced on a 19.05 mm MX grid.',
          workingPrinciple:
            'Two-stage injection molding fuses legend plastic permanently into the outer shell so symbols never fade; thick 1.5 mm walls deepen acoustic thock.',
          connectedTo:
            'Press-fits over the cruciform (+) cross-stems of all 67 mechanical switches.',
          engineeringImportance:
            'PBT resists UV yellowing and finger-oil shine far longer than thinner single-shot ABS keycaps.',
          realWorldApplications: ['Heavy daily developer keyboards', 'Broadcast studio control consoles'],
          engineeringExplanation:
            'Varying row profiles (R1–R4) angle each key surface radially toward wrist resting posture.',
          failureModes: [
            'Worn-out loose stem cross sockets from repeated hot-swaps',
            'Warped long 6.25u spacebars binding stabilizer return',
          ],
          technicalFacts: ['19.05 mm (0.75 in) unit key spacing matches ISO/ANSI mechanical standards'],
          teardownStepNote: 'Use a wire keycap puller vertically to unseat all 67 PBT caps.',
          specs: [
            { label: 'Grid Pitch', value: '19.05 mm (0.75 in) Standard', basis: 'Verified Standard' },
            { label: 'Wall Thickness', value: '~1.5 mm Double-Shot PBT', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.05, 0),
        factory
      )
    );
  }

  // 4. Switch Housings (67 Instanced Polycarbonate Housings)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.11, 0);

    const hGeo = factory.trackDisposable(new THREE.BoxGeometry(0.155, 0.085, 0.155));
    const hMat = factory.glass(0x94a3b8, 0.55, 1.56);
    const hTransforms: InstanceTransform[] = layout.map((k) => ({ x: k.x, y: 0, z: k.z }));
    group.add(buildInstancedMesh(hGeo, hMat, hTransforms));

    parts.push(
      finalizePart(
        {
          id: 'kbd-switch-housings',
          layerIndex: 4,
          name: '67 Polycarbonate MX Switch Housings',
          category: 'Switch Mechanics',
          parentAssembly: 'Switch & Keycap Matrix',
          material: 'Clear Polycarbonate Top + Nylon PA66 Bottom Housing',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Guides switch stem rails squarely through 4 mm total key travel and clips into the brass switch plate.',
          workingPrinciple:
            'Four latch tabs snap onto the 1.5 mm plate cutouts while translucent polycarbonate windows pipe south-facing SMD LED glow upward.',
          connectedTo:
            'Snapped into the C260 brass mounting plate and seated over the hot-swap PCB sockets.',
          engineeringImportance:
            'Tight stem-rail clearances reduce key wobble at off-center presses.',
          realWorldApplications: ['Modular hot-swap switches', 'Light-piped backlit key matrices'],
          engineeringExplanation:
            'Polycarbonate top shells filter switch-return clack slightly brighter than full-nylon housings while letting RGB light diffuse cleanly.',
          failureModes: [
            'Cracked retention clip tabs during rough plate extraction',
            'Scratched guide rails without thin synthetic grease',
          ],
          technicalFacts: ['Conforms to standard 14 × 14 mm MX switch cutout footprint'],
          teardownStepNote: 'Use a switch puller to squeeze the north/south clips of all 67 MX housings.',
          specs: [
            { label: 'Cutout Standard', value: '14.0 × 14.0 mm MX', basis: 'Verified Standard' },
            { label: 'Units Installed', value: '67 Modular Switches', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.78, 0),
        factory
      )
    );
  }

  // 5. Switch Stems (67 POM Stems)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.15, 0);

    const stemGeo = factory.trackDisposable(new THREE.BoxGeometry(0.055, 0.09, 0.055));
    const stemMat = factory.mattePlastic(0xf97316, 0.35);
    const stemTransforms: InstanceTransform[] = layout.map((k) => ({ x: k.x, y: 0, z: k.z }));
    group.add(buildInstancedMesh(stemGeo, stemMat, stemTransforms));

    parts.push(
      finalizePart(
        {
          id: 'kbd-switch-stems',
          layerIndex: 5,
          name: '67 POM Tactile Cross-Stems',
          category: 'Switch Mechanics',
          parentAssembly: 'Switch & Keycap Matrix',
          material: 'Self-Lubricating Polyoxymethylene (POM / Delrin)',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Actuates the gold leaf contact at 2.0 mm pre-travel via a profiled tactile leg bump.',
          workingPrinciple:
            'As the user presses the cap, profiled cam legs on the POM slider push past the brass leaf bump before letting the contact snap closed.',
          connectedTo:
            'Captures inside each polycarbonate switch housing between the keycap and internal coil spring.',
          engineeringImportance:
            'Low-friction POM sliding against nylon produces crisp tactile feedback across 50M+ actuations.',
          realWorldApplications: ['Tactile mechanical switches', 'Low-friction precision cam sliders'],
          engineeringExplanation:
            'Tactile leg slope angle and depth dictate whether the key feels sharply tactile right at the top or smoothly rounded.',
          failureModes: [
            'Broken cruciform (+) stem prongs from pulling tight keycaps at an angle',
            'Dust grit increasing sliding scratchiness',
          ],
          technicalFacts: ['Low-friction POM coefficient (~0.18–0.22) keeps strokes smooth over millions of presses'],
          teardownStepNote: 'Crack open switch housings to lift out the 67 POM tactile cruciform sliders.',
          specs: [
            { label: 'Pre-Travel / Total', value: '2.0 mm / 4.0 mm Class', basis: 'Approximate Dimension' },
            { label: 'Polymer', value: 'Acetal Copolymer (POM)', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.92, 0.18),
        factory
      )
    );
  }

  // 6. Switch Springs and Contacts (67 Coils + Gold Leaves)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.08, 0);

    const springGeo = factory.trackDisposable(createSpiralSpringGeometry(3, 0.015, 0.028, 0.005));
    springGeo.rotateX(Math.PI / 2);
    const goldMat = factory.metal(0xfbbf24, 0.18, 0.96);
    const spTransforms: InstanceTransform[] = layout.map((k) => ({ x: k.x, y: 0, z: k.z }));
    group.add(buildInstancedMesh(springGeo, goldMat, spTransforms));

    const leafGeo = factory.trackDisposable(new THREE.BoxGeometry(0.018, 0.055, 0.07));
    const leafMat = factory.metal(0xd97706, 0.22, 0.94);
    const leafTransforms: InstanceTransform[] = layout.map((k) => ({ x: k.x + 0.045, y: 0, z: k.z }));
    group.add(buildInstancedMesh(leafGeo, leafMat, leafTransforms));

    parts.push(
      finalizePart(
        {
          id: 'kbd-springs-contacts',
          layerIndex: 6,
          name: '67 Progressive Springs & Gold Contact Leaves',
          category: 'Electrical Contact',
          parentAssembly: 'Switch & Keycap Matrix',
          material: 'Gold-Plated Music Wire Springs + Crosspoint Copper-Alloy Leaves',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Provides consistent ~62 gf bottom-out return tension and gold-on-gold contact closure with sub-millisecond bounce.',
          workingPrinciple:
            'Crosspoint gold alloy bars close perpendicularly when the POM stem cam moves out of the way, routing row/column scan current to the MCU.',
          connectedTo:
            'Rests on the bottom switch housing base with two gold terminal pins protruding downward into the hot-swap sockets.',
          engineeringImportance:
            'Crosspoint gold contacts resist sulfidation and contact chatter across 50M+ actuations.',
          realWorldApplications: ['Crosspoint tactile micro-contacts', 'Precision helical springs'],
          engineeringExplanation:
            'Progressive wire coil spacing gently ramps force near bottom-out to cushion hard typing impacts.',
          failureModes: [
            'Harmonic spring ping vibration without light oil film on ends',
            'Bent brass contact pin from misaligned hot-swap insertion',
          ],
          technicalFacts: ['Orthogonal crosspoint gold bars ensure reliable low-resistance closure'],
          teardownStepNote: 'Inspect the 67 progressive gold-plated springs and crosspoint leaf contacts inside each switch.',
          specs: [
            { label: 'Bottom-Out Force', value: '~62 gf Progressive', basis: 'Approximate Dimension' },
            { label: 'Contact Metallurgy', value: 'Gold Crosspoint Alloy', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.62, 0.25),
        factory
      )
    );
  }

  // 7. Stabilizers
  {
    const group = new THREE.Group();
    group.position.set(0, 0.075, 0);

    const wireMat = factory.metal(0xfbbf24, 0.16, 0.96);
    const housingMat = factory.mattePlastic(0x0f172a, 0.45);
    const stabPositions = [
      { x: 1.08, z: -0.48, span: 0.34 }, // Backspace
      { x: 1.12, z: 0.0, span: 0.42 },  // Enter
      { x: -1.32, z: 0.235, span: 0.42 }, // Left Shift
      { x: -0.18, z: 0.47, span: 1.25 }, // 6.25u Spacebar
    ];

    for (const s of stabPositions) {
      const wire = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.012, 0.012, s.span, 10)),
        wireMat
      );
      wire.rotation.z = Math.PI / 2;
      wire.position.set(s.x, 0, s.z - 0.06);
      group.add(wire);

      for (const side of [-1, 1]) {
        const stem = new THREE.Mesh(
          factory.trackDisposable(new THREE.BoxGeometry(0.075, 0.1, 0.12)),
          housingMat
        );
        stem.position.set(s.x + side * (s.span / 2), 0.02, s.z);
        group.add(stem);
      }
    }

    parts.push(
      finalizePart(
        {
          id: 'kbd-stabilizers',
          layerIndex: 7,
          name: 'PCB-Mount Screw-In Stabilizer Assemblies',
          category: 'Stabilization Linkages',
          parentAssembly: 'Switch & Keycap Matrix',
          material: 'Gold-Plated Stainless Balance Wires + Lubricated POM Sliders',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Balances wide multi-unit keys (Spacebar, Enter, Backspace, Shift) so pressing either corner depresses the entire key evenly.',
          workingPrinciple:
            'Bent 90° balance wire arms twist in torsion inside left and right POM sliders whenever one side drops, pulling the opposite end down in lockstep.',
          connectedTo:
            'Screws directly into the 1.6 mm PCB around the Spacebar, Enter, Backspace, and Left Shift footprints.',
          engineeringImportance:
            'Properly tuned wire ends eliminate metallic tick/rattle on wide modifier keys.',
          realWorldApplications: ['Long-bar balance linkages', 'Zero-tilt mechanical key travel'],
          engineeringExplanation:
            'Screw-in PCB mounting locks slider housings rigidly to the board even when yanking tight keycaps vertically.',
          failureModes: [
            'Wire rattle tick from unlubricated wire ends inside slider sleeves',
            'Popped balance wire clip after forceful spacebar twist',
          ],
          technicalFacts: ['Balanced 6.25u wire span equals ~100 mm on 19.05 mm pitch'],
          teardownStepNote: 'Unscrew the PCB-mount stabilizer housings from underneath the board to release all 4 balance wires.',
          specs: [
            { label: 'Stabilized Keys', value: 'Spacebar (6.25u), Enter, Back, LShift', basis: 'Verified Standard' },
            { label: 'Mounting Type', value: 'PCB Screw-In', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.48, -0.35),
        factory
      )
    );
  }

  // 8. Switch Mounting Plate
  {
    const group = new THREE.Group();
    group.position.set(0, 0.055, 0);

    const plate = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(W - 0.34, 0.03, D - 0.32, 0.03, 0.002, 0.002)),
      factory.metal(0xd4af37, 0.24, 0.94, 0.65)
    );
    group.add(plate);

    parts.push(
      finalizePart(
        {
          id: 'kbd-plate',
          layerIndex: 8,
          name: 'Sandblasted C260 Brass Switch Mounting Plate',
          category: 'Structural Alignment',
          parentAssembly: 'Switch & Keycap Matrix',
          material: '1.5 mm CNC Laser-Cut C260 Brass Sheet',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Locks all 67 switch housings at exact 19.05 mm spacing and extends perimeter tabs onto the silicone/Poron case gaskets.',
          workingPrinciple:
            '1.5 mm plate thickness provides the exact snap step required by MX switch side latches while adding resonant firmness.',
          connectedTo:
            'Suspended between the top bezel gaskets and bottom gasket ledges above the plate foam and PCB.',
          engineeringImportance:
            'Switch plate stiffness strongly shapes typing bottom-out feel and harmonic key pitch.',
          realWorldApplications: ['Precision laser-cut switch matrices', 'Gasket suspension wings'],
          engineeringExplanation:
            'Brass plates produce crisp high-clarity bottom-out acoustics compared to softer polycarbonate or POM plates.',
          failureModes: [
            'Tarnish fingerprinting without PVD or clear lacquer coat',
            'Bent tab wings if dropped unassembled',
          ],
          technicalFacts: ['Standard MX switch snap thickness is precisely 1.5 mm (±0.1 mm)'],
          teardownStepNote: 'Pull out the switches to separate the 1.5 mm C260 brass mounting plate from the plate foam.',
          specs: [
            { label: 'Plate Thickness', value: '1.5 mm MX Snap Standard', basis: 'Verified Standard' },
            { label: 'Material', value: 'Sandblasted C260 Brass', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.35, 0),
        factory
      )
    );
  }

  // 9. Main PCB (Hot-Swap Flex-Cut)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.015, 0);

    const pcbTex = createPcbTexture(maxAnisotropy, '#090d16', '#334155', '#fbbf24');
    const pcb = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(W - 0.38, 0.032, D - 0.36, 0.03, 0.002, 0.002)),
      factory.texturedPbr(pcbTex, 0.42, 0.25)
    );
    group.add(pcb);

    const sockGeo = factory.trackDisposable(new THREE.BoxGeometry(0.11, 0.02, 0.055));
    const sockMat = factory.mattePlastic(0x1e293b, 0.45);
    const sockTransforms: InstanceTransform[] = layout.map((k) => ({ x: k.x, y: -0.025, z: k.z }));
    group.add(buildInstancedMesh(sockGeo, sockMat, sockTransforms));

    parts.push(
      finalizePart(
        {
          id: 'kbd-pcb',
          layerIndex: 9,
          name: '1.6 mm Flex-Cut Hot-Swap PCB',
          category: 'Core Matrix',
          parentAssembly: 'Main Electronics Stack',
          material: '1.6 mm Matte Black FR-4 + 67 Copper Leaf Hot-Swap Sockets',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Connects 67 diode-isolated row/column switch intersections via tool-free Kailh-style hot-swap sockets.',
          workingPrinciple:
            'Each switch pin slides into phosphor-bronze spring clips soldered to the PCB underside; per-key SMD 1N4148 diodes guarantee N-key rollover (no ghosting).',
          connectedTo:
            'Interfaces with the MCU, RGB array, JST battery connector, and USB-C daughterboard cable.',
          engineeringImportance:
            'Allows changing tactile, linear, or clicky switches in seconds without soldering.',
          realWorldApplications: ['N-Key Rollover scan matrices', 'Solder-free modular keyboards'],
          engineeringExplanation:
            'Precision laser relief cuts between alpha rows add subtle downward flex during heavy bottom-out.',
          failureModes: [
            'Pushed-off underside hot-swap pads when inserting switches with bent pins',
            'Fractured matrix trace across deep flex-cut bridges',
          ],
          technicalFacts: ['Anti-ghosting Schottky/switching diodes isolate all 67 intersections for full NKRO'],
          teardownStepNote: 'Flip the board to inspect the 67 underside hot-swap socket pads and JST plugs.',
          specs: [
            { label: 'Board Thickness', value: '1.6 mm FR-4 Standard', basis: 'Verified Standard' },
            { label: 'Rollover', value: 'Full NKRO Diode Matrix', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.08, 0),
        factory
      )
    );
  }

  // 10. Controller IC / MCU
  {
    const group = new THREE.Group();
    group.position.set(0.35, -0.03, -0.25);

    const dieTex = createSiliconDieTexture(maxAnisotropy, '#059669', '#0284c7');
    const mcu = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.2, 0.025, 0.2)),
      factory.texturedPbr(dieTex, 0.16, 0.5, 0.5)
    );
    group.add(mcu);

    const resetBtn = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.028, 0.06)),
      factory.metal(0x94a3b8, 0.25, 0.9)
    );
    resetBtn.position.set(0.22, -0.005, 0);
    group.add(resetBtn);

    parts.push(
      finalizePart(
        {
          id: 'kbd-mcu',
          layerIndex: 10,
          name: 'QMK / VIA ARM Microcontroller',
          category: 'Firmware Compute',
          parentAssembly: 'Main Electronics Stack',
          material: 'ARM Cortex-M4 32-Bit LQFP + Crystal + Bootloader Switch',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Scans the 5×15 switch matrix >1000 times per second, runs QMK debounce algorithms, and manages custom keymaps & RGB frames.',
          workingPrinciple:
            'Firmware strobes matrix columns sequentially and reads row inputs via GPIO interrupts, packing active USB HID keycodes at 1 ms intervals.',
          connectedTo:
            'Surface-mounted on the PCB underside alongside the bootloader reset switch and USB data lines.',
          engineeringImportance:
            'On-board flash retains custom layers, macros, and tap-hold timings across all operating systems.',
          realWorldApplications: ['Open-firmware QMK/VIA keyboards', 'Macro control surfaces'],
          engineeringExplanation:
            'Symmetric eager-deferring debounce eliminates key chatter spikes while maintaining ~1 ms response latency.',
          failureModes: [
            'Failed bootloader flash requiring physical DFU reset switch',
            'ESD spike corrupting USB transceiver pins',
          ],
          technicalFacts: ['Dedicated hardware reset tactile switch enters DFU bootloader for live QMK flashing'],
          teardownStepNote: 'Locate the 48-pin ARM LQFP microcontroller and DFU reset button on the PCB underside.',
          specs: [
            { label: 'Firmware Stack', value: 'QMK / VIA Compatible', basis: 'Verified Standard' },
            { label: 'Polling Rate', value: '1,000 Hz USB HID', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.45, -0.15, -0.25),
        factory
      )
    );
  }

  // 11. Lighting LEDs (67 SMD RGB LEDs)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.008, 0);

    const ledGeo = factory.trackDisposable(new THREE.BoxGeometry(0.055, 0.015, 0.04));
    const ledMat = factory.emissive(0x38bdf8, 0x38bdf8, 1.45);
    const ledTransforms: InstanceTransform[] = layout.map((k) => ({ x: k.x, y: 0, z: k.z + 0.055 }));
    group.add(buildInstancedMesh(ledGeo, ledMat, ledTransforms));

    parts.push(
      finalizePart(
        {
          id: 'kbd-leds',
          layerIndex: 11,
          name: '67 South-Facing Per-Key SMD RGB LEDs',
          category: 'Illumination',
          parentAssembly: 'Main Electronics Stack',
          material: 'SK6812 / WS2812 Addressable RGB Emitter Packages',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Illuminates each switch well individually with 24-bit per-key RGB effects and layer-indicator colors.',
          workingPrinciple:
            'Integrated constant-current shift registers inside each 4-pin SMD package daisy-chain 800 kHz digital serial PWM frames across all 67 LEDs.',
          connectedTo:
            'Flush-mounted south of each switch socket on the main PCB top surface.',
          engineeringImportance:
            'South-facing LED placement prevents thick Cherry-profile keycaps from colliding with switch housings on R3 rows.',
          realWorldApplications: ['Addressable key backlighting', 'Layer & Caps-Lock status halos'],
          engineeringExplanation:
            'Reverse-mounted SMD emitters sit flush inside the PCB cutout so translucent switch housings glow evenly upward.',
          failureModes: [
            'Failed serial diode breaking downstream color chain for subsequent keys',
            'High 5V current draw dimming brightness on long unpowered USB hubs',
          ],
          technicalFacts: ['South-facing orientation eliminates Cherry-profile keycap interference'],
          teardownStepNote: 'Inspect the 67 south-facing surface-mount RGB LED packages along the top PCB surface.',
          specs: [
            { label: 'LED Count', value: '67 Addressable Per-Key', basis: 'Verified Standard' },
            { label: 'Orientation', value: 'South-Facing Flush SMD', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.22, 0.22),
        factory
      )
    );
  }

  // 12. USB Port and Connector (Daughterboard + JST Harness)
  {
    const group = new THREE.Group();
    group.position.set(-0.9, -0.075, -0.52);

    const dbPcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.45, 0.025, 0.24)),
      factory.mattePlastic(0x090d16, 0.45)
    );
    group.add(dbPcb);

    const usbShell = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.07, 0.2)),
      factory.metal(0xdbeafe, 0.18, 0.94)
    );
    usbShell.position.set(0, 0.04, -0.05);
    group.add(usbShell);

    const jstWire = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 10)),
      factory.mattePlastic(0xf8fafc, 0.6)
    );
    jstWire.rotation.x = Math.PI / 2;
    jstWire.position.set(0.14, 0.03, 0.22);
    group.add(jstWire);

    parts.push(
      finalizePart(
        {
          id: 'kbd-usbc-db',
          layerIndex: 12,
          name: 'Unified USB-C Daughterboard & JST Harness',
          category: 'Modular I/O',
          parentAssembly: 'Bottom Chassis',
          material: 'Unified S02 FR-4 Daughterboard + Stainless USB-C + 4-Pin JST-SH',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Decouples the rear USB-C port from the suspended gasket PCB so cable tugs never restrict typing flex or snap solder pads.',
          workingPrinciple:
            'A 4-wire JST-SH harness carries VBUS, D+, D-, and Ground from the rigidly screwed bottom-case daughterboard to the floating main PCB.',
          connectedTo:
            'Bolts inside a recessed rear pocket on the bottom case and plugs into the underside of the main PCB.',
          engineeringImportance:
            'Includes TVS ESD diode protection and keeps the rear USB port stationary even as the gasket plate bounces 2 mm.',
          realWorldApplications: ['Decoupled gasket-mount port bays', 'ESD-hardened USB interfaces'],
          engineeringExplanation:
            'Using the community-standard Unified Daughterboard mounting pattern guarantees drop-in repairability.',
          failureModes: [
            'Pinched 4-pin JST cable during bottom case closure',
            'Pulled JST crimps from yanking on wire leads instead of connector plug',
          ],
          technicalFacts: ['Standard 4-pin JST-SH 1.0 mm pitch flex harness'],
          teardownStepNote: 'Unplug the 4-pin JST harness before lifting the PCB assembly clear of the bottom case.',
          specs: [
            { label: 'External Port', value: 'USB Type-C (5V / USB 2.0)', basis: 'Verified Standard' },
            { label: 'Internal Link', value: '4-Pin JST-SH Harness', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.35, -0.35, -0.45),
        factory
      )
    );
  }

  // 13. Sound-Dampening Foam
  {
    const group = new THREE.Group();
    group.position.set(0, -0.035, 0);

    const foamMat = factory.rubber(0x1f2937, 0.96);
    const plateFoam = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(W - 0.4, 0.03, D - 0.36, 0.03, 0.002, 0.002)),
      foamMat
    );
    plateFoam.position.y = 0.055;
    group.add(plateFoam);

    const caseFoam = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(W - 0.44, 0.032, D - 0.4, 0.03, 0.002, 0.002)),
      factory.rubber(0x111827, 0.96)
    );
    caseFoam.position.y = -0.025;
    group.add(caseFoam);

    parts.push(
      finalizePart(
        {
          id: 'kbd-foam',
          layerIndex: 13,
          name: 'Poron Plate & Case Acoustic Dampening Foam',
          category: 'Acoustic Tuning',
          parentAssembly: 'Acoustic Stack',
          material: '3.5 mm Die-Cut Open-Cell Poron Urethane + 2 mm Case Dampener',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Absorbs high-frequency metallic case echoes and switch housing clack to leave a clean, warm acoustic profile.',
          workingPrinciple:
            'Open-cell polyurethane foam dissipates internal acoustic air pressure pulses into microscopic thermal friction while spacing plate-to-PCB alignment.',
          connectedTo:
            'Plate foam sits sandwiched between brass plate and PCB; case foam lines the aluminum tub floor.',
          engineeringImportance:
            'Prevents hollow chamber amplification without over-stiffening gasket suspension.',
          realWorldApplications: ['Acoustic studio dampening liners', 'Precision vibration pads'],
          engineeringExplanation:
            'Pre-cut stabilizer cutouts keep large wire arms moving freely without snagging adjacent foam edges.',
          failureModes: [
            'Compressed flat spots near tight screws over many years',
            'Static buildup around dry urethane sheets',
          ],
          technicalFacts: ['Micro-cellular Poron maintains compression set resistance <5%'],
          teardownStepNote: 'Peel away the upper Poron plate foam and lower fluted case foam layers.',
          specs: [
            { label: 'Layers', value: 'Plate Foam + Case Foam', basis: 'Illustrative Representation' },
            { label: 'Thickness', value: '~3.5 mm / 2.0 mm Poron', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.18, 0.32),
        factory
      )
    );
  }

  // 14. Battery (Wireless Models)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.085, 0.05);

    const battTex = createBatteryLabelTexture(
      maxAnisotropy,
      'DUAL Li-PO 3.7V',
      '4,000 mAh · 14.8 Wh',
      'WIRELESS MODEL PACK',
      '#38bdf8'
    );
    const battMat = factory.texturedPbr(battTex, 0.42, 0.12);
    for (const bx of [-0.95, 0.95]) {
      const cell = new THREE.Mesh(
        factory.trackDisposable(createRoundedRectPlate(1.25, 0.038, 0.56, 0.04, 0.004, 0.004)),
        battMat
      );
      cell.position.set(bx, 0, 0);
      group.add(cell);
    }

    parts.push(
      finalizePart(
        {
          id: 'kbd-battery',
          layerIndex: 14,
          name: 'Dual Flat Li-Po Battery Pack (Wireless Models)',
          category: 'Power Subsystem',
          parentAssembly: 'Bottom Chassis (Wireless Variant)',
          material: 'Dual Parallel 3.7V 2,000 mAh Li-Po Pouch Cells (4,000 mAh Total)',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Powers wireless Bluetooth/2.4 GHz operation and per-key backlighting away from USB cables (optional in wired-only builds).',
          workingPrinciple:
            'Ultra-thin flat pouch cells nest inside milled recesses beneath the case foam and charge via the PCB BMS whenever USB-C is attached.',
          connectedTo:
            'Plugged into the 2-pin JST battery port on the underside of the PCB.',
          engineeringImportance:
            'Twin slim cells split capacity symmetrically so neither side protrudes into gasket travel clearance.',
          realWorldApplications: ['Tri-mode wireless mechanical keyboards', 'Ultra-slim mobile electronics'],
          engineeringExplanation:
            'Ensure sufficient bottom clearance above battery pouches when modding with extra case foam to prevent cell compression.',
          failureModes: [
            'Lithium pouch swelling if compressed by thick aftermarket tape/foam',
            'Capacity drop when RGB lighting runs continuously at 100%',
          ],
          technicalFacts: ['Included in tri-mode wireless builds; omitted in wired-only QMK kits'],
          teardownStepNote: 'Unplug the battery JST connector and lift both slim pouches from their milled pockets.',
          specs: [
            { label: 'Applicability', value: 'Wireless Models Optional', basis: 'Verified Standard' },
            { label: 'Total Pack', value: '3.7 V ~4,000 mAh (14.8 Wh)', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.58, 0.18),
        factory
      )
    );
  }

  // 15. Wireless Module (Where Applicable)
  {
    const group = new THREE.Group();
    group.position.set(1.25, -0.04, -0.35);

    const rfCan = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.032, 0.18)),
      factory.metal(0xcbd5e1, 0.2, 0.94)
    );
    group.add(rfCan);

    const toggle = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.04, 0.08)),
      factory.mattePlastic(0x0f172a, 0.45)
    );
    toggle.position.set(0.25, 0, -0.15);
    group.add(toggle);

    const ceramicAnt = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.025, 0.04)),
      factory.mattePlastic(0xf8fafc, 0.35)
    );
    ceramicAnt.position.set(-0.18, 0.01, -0.04);
    group.add(ceramicAnt);

    parts.push(
      finalizePart(
        {
          id: 'kbd-wireless-module',
          layerIndex: 15,
          name: '2.4 GHz / Bluetooth RF Module & Mode Switch',
          category: 'Wireless RF',
          parentAssembly: 'Main Electronics Stack (Wireless Variant)',
          material: 'Shielded nRF52-Class SoC + Ceramic Chip Antenna + 3-Way Toggle',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Provides low-latency 2.4 GHz dongle links and multi-host Bluetooth 5.x pairing via a rear 3-position slide switch.',
          workingPrinciple:
            'A shielded RF front-end switches effortlessly between wired USB HID, low-latency 1000 Hz 2.4 GHz RF, and 3-slot BLE profiles.',
          connectedTo:
            'Mounted in a cutout clear of the aluminum frame or paired with a rear RF window.',
          engineeringImportance:
            'Routing the ceramic antenna beside non-conductive badge windows avoids Faraday cage signal loss inside CNC aluminum.',
          realWorldApplications: ['Multi-host wireless workstations', 'Low-latency 2.4G gaming peripherals'],
          engineeringExplanation:
            'Metal keyboard cases block radio waves, so wireless designs require either rear RF windows or ceramic edge placement.',
          failureModes: [
            'Broken physical 3-position slide switch lever from misaligned assembly',
            'Short-range Bluetooth dropouts if aluminum window shields antenna',
          ],
          technicalFacts: ['Included on wireless configurations; wired-only editions use direct USB MCU'],
          teardownStepNote: 'Check the shielded RF radio module and align the 3-way BT/USB/2.4G slide toggle.',
          specs: [
            { label: 'Applicability', value: 'Wireless Models Optional', basis: 'Verified Standard' },
            { label: 'Protocols', value: 'BLE 5.x + 2.4 GHz ISM', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.65, -0.35, -0.35),
        factory
      )
    );
  }

  // 16. Feet and Screws
  {
    const group = new THREE.Group();
    group.position.set(0, -0.145, 0);

    const footMat = factory.rubber(0x090b10, 0.94);
    const footGeo = factory.trackDisposable(new THREE.CylinderGeometry(0.11, 0.12, 0.035, 18));
    const feet: InstanceTransform[] = [
      { x: -1.78, y: -0.055, z: -0.56 },
      { x: 1.78, y: -0.055, z: -0.56 },
      { x: -1.78, y: -0.055, z: 0.56 },
      { x: 1.78, y: -0.055, z: 0.56 },
    ];
    group.add(buildInstancedMesh(footGeo, footMat, feet));

    const gasketGeo = factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.03, 0.04));
    const gasketMat = factory.rubber(0x38bdf8, 0.85);
    const gaskets: InstanceTransform[] = [];
    for (const gx of [-1.45, -0.5, 0.5, 1.45]) {
      gaskets.push({ x: gx, y: 0.165, z: -0.62 });
      gaskets.push({ x: gx, y: 0.165, z: 0.62 });
    }
    group.add(buildInstancedMesh(gasketGeo, gasketMat, gaskets));

    const screwGeo = factory.trackDisposable(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 8));
    const screwMat = factory.metal(0xe2e8f0, 0.2, 0.95);
    const screws: InstanceTransform[] = [];
    for (const sx of [-1.72, -0.86, 0, 0.86, 1.72]) {
      screws.push({ x: sx, y: -0.05, z: -0.62 });
      screws.push({ x: sx, y: -0.05, z: 0.62 });
    }
    group.add(buildInstancedMesh(screwGeo, screwMat, screws));

    parts.push(
      finalizePart(
        {
          id: 'kbd-feet-screws',
          layerIndex: 16,
          name: 'Silicone Feet, Poron Gaskets & M2.5 Fasteners',
          category: 'Suspension & Fasteners',
          parentAssembly: 'Chassis Hardware',
          material: 'Molded Silicone Bumpons + 8× Poron Gaskets + 10× M2.5 Hex Screws',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Anchors the heavy aluminum chassis to desk surfaces, provides compliant gasket suspension, and secures both outer CNC shells.',
          workingPrinciple:
            'Recessed high-friction silicone feet keep the board immovable under fast typing; Poron perimeter strips isolate plate vibrations.',
          connectedTo:
            'Feet seat into bottom-case pockets; M2.5 screws thread upward from bottom recesses into the top bezel.',
          engineeringImportance:
            'Recessing silicone pads and fasteners maintains clean bottom aesthetics and prevents sliding.',
          realWorldApplications: ['Vibration-isolated desktop hardware', 'Precision M2.5 metric fasteners'],
          engineeringExplanation:
            'Peeling back concealed bumpons or inspecting perimeter hex recesses reveals the 10 M2.5 assembly screws.',
          failureModes: [
            'Rounded M2.5 hex sockets from mismatched imperial Allen keys',
            'Lost silicone bumpons sliding off over time',
          ],
          technicalFacts: ['8 Poron gasket strips suspend the plate completely free of rigid metal screws'],
          teardownStepNote: 'Remove the 4 silicone bumpons and 10 M2.5 hex fasteners clamping the two aluminum shells.',
          specs: [
            { label: 'Chassis Screws', value: '10× M2.5 Hex Metric', basis: 'Verified Standard' },
            { label: 'Suspension', value: '8× Poron Perimeter Gaskets', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.82, 0),
        factory
      )
    );
  }

  return {
    id: 'keyboard',
    name: 'Mechanical Keyboard',
    subtitle: '16 Component Groups · 67 Hot-Swap Switches · Gasket Mount & Brass Weight',
    classification: {
      modelClass: '65% Gasket-Mount Wireless/Wired Mechanical Keyboard',
      representationNotice: '16 separately selectable keycap, switch, acoustic, PCB, and CNC chassis groups.',
      approximateDimensions: 'Representative ~315 × 114 × 32 mm 65% mechanical footprint.',
      verifiedStandards: '19.05 mm Unit Grid Pitch, 14 × 14 mm MX Cutout, 1.5 mm Plate, 1.6 mm PCB, USB Type-C, M2.5 Metric.',
      illustrativeNote: 'Battery and RF module groups represent tri-mode wireless models (optional on wired-only QMK kits).',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.6, 3.3, 4.15),
    defaultCameraTarget: new THREE.Vector3(0, 1.85, 0),
    dispose: () => factory.disposeAll(),
  };
}
