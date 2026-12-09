import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createRoundedFrameGeometry,
  createRoundedRectPlate,
  createRoundedRectShape,
  createTaperedKeycapGeometry,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import {
  createBatteryLabelTexture,
  createBottomPlateTexture,
  createLaptopDisplayTexture,
  createPcbTexture,
  createSiliconDieTexture,
} from '../textures';

interface KeySlot {
  x: number;
  z: number;
  w: number;
}

function generateLaptopKeys(): KeySlot[] {
  const slots: KeySlot[] = [];
  const pitch = 0.165;
  const rows = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.8],
    [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.4],
    [1.7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.9],
    [2.1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.1],
    [1.1, 1.1, 1.1, 1.3, 5.2, 1.3, 1.1, 1, 1, 1],
  ];
  const totalUnits = 15.2;
  const startX = -((totalUnits * pitch) / 2);
  const startZ = -0.68;

  for (let r = 0; r < rows.length; r++) {
    let cursor = 0;
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const u = row[c];
      const cx = startX + (cursor + u / 2) * pitch;
      const cz = startZ + r * (pitch * 0.96);
      slots.push({ x: cx, z: cz, w: u * pitch - 0.018 });
      cursor += u;
    }
  }
  return slots;
}

export function buildLaptop(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 1.65, 0);

  const parts: BuiltPart[] = [];
  const W = 3.65;
  const D = 2.48;
  const keyLayout = generateLaptopKeys();

  // 1. 16" Mini-LED Display Assembly & Anodized Aluminum Lid (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 1.12, -1.36);
    group.rotation.x = -0.22;

    const lidMat = factory.metal(0x475569, 0.28, 0.92, 0.65);
    const bezelMat = factory.mattePlastic(0x05070b, 0.25);

    const lidBack = new THREE.Mesh(
      createRoundedRectPlate(W, 2.28, 0.055, 0.1, 0.008, 0.008),
      lidMat
    );
    group.add(lidBack);

    const outer = createRoundedRectShape(W - 0.04, 2.24, 0.08);
    outer.holes.push(createRoundedRectShape(W - 0.18, 2.04, 0.04));
    const bezelGeo = factory.trackDisposable(
      new THREE.ExtrudeGeometry(outer, { depth: 0.012, bevelEnabled: false, curveSegments: 12 })
    );
    bezelGeo.center();
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.z = 0.032;
    group.add(bezel);

    const screenTex = createLaptopDisplayTexture(maxAnisotropy);
    const screen = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(W - 0.2, 2.02)),
      factory.texturedPbr(screenTex, 0.16, 0.1, 0.85)
    );
    screen.position.z = 0.031;
    group.add(screen);

    // 1080p Webcam + Ambient Light Sensor + Microphone array notch
    const camLens = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.025, 0.025, 0.014, 16)),
      factory.metal(0x1d4ed8, 0.1, 0.6)
    );
    camLens.rotation.x = Math.PI / 2;
    camLens.position.set(0, 1.05, 0.035);
    group.add(camLens);

    parts.push(
      finalizePart(
        {
          id: 'laptop-display',
          layerIndex: 1,
          name: '16" Mini-LED Display & Lid Assembly',
          category: 'Display & Lid',
          material: 'Anodized Aluminum Clamshell + Mini-LED TFT',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Delivers 1,600-nit HDR imaging across 2,500+ local-dimming LED zones while housing the 1080p webcam and dual-mic top array.',
          workingPrinciple:
            'A dense array of sub-millimeter blue Mini-LEDs excites quantum-dot color conversion films behind an oxide-TFT 120 Hz IPS/VA liquid-crystal shutter matrix.',
          connectedTo:
            'Coupled mechanically to the base via dual torque hinges and electrically to the motherboard via a high-bandwidth eDP 1.4 flex ribbon.',
          engineeringImportance:
            'Represents the single highest-cost component in a portable workstation and requires rigid clamshell flatness to avoid backlight bleed.',
          failureModes: [
            'Crack across LCD glass caused by closing the lid on hard debris',
            'Backlight dimming-zone flicker or eDP ribbon wear ("Flexgate") after 20k+ hinge cycles',
          ],
          technicalFacts: [
            'Oxide TFT backplanes hold pixel charges longer for low-power variable refresh rates (24–120 Hz)',
            'Multi-layer optical diffuser prisms recycle polarized light to boost efficiency',
          ],
          teardownStepNote:
            'Detach the display assembly at the hinge brackets after unfastening the rear eDP flex cable from the motherboard.',
          specs: [
            { label: 'Panel Size', value: '16.0" Class (16:10)', basis: 'Approximate Dimension' },
            { label: 'Backlight', value: 'Mini-LED Local Dimming', basis: 'Illustrative Representation' },
            { label: 'Video Bus', value: '4-Lane eDP 1.4', basis: 'Verified Standard' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 1.45, -1.25),
        factory
      )
    );
  }

  // 2. Dual-Clutch Torque Hinges & eDP Display Cable
  {
    const group = new THREE.Group();
    group.position.set(0, 0.06, -1.16);

    const hingeSteel = factory.metal(0x94a3b8, 0.22, 0.96, 0.6);
    const flexMat = factory.mattePlastic(0xd97706, 0.4);

    for (const hx of [-1.25, 1.25]) {
      const barrel = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.065, 0.065, 0.44, 20)),
        hingeSteel
      );
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(hx, 0, 0);
      group.add(barrel);

      const bracket = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.04, 0.26)),
        hingeSteel
      );
      bracket.position.set(hx, -0.02, 0.12);
      group.add(bracket);
    }

    // Center dark antenna/clutch bridge & routed eDP cable
    const clutchCover = new THREE.Mesh(
      createRoundedRectPlate(2.15, 0.14, 0.1, 0.03, 0.004, 0.004),
      factory.mattePlastic(0x0f172a, 0.48)
    );
    clutchCover.position.set(0, 0.01, -0.01);
    group.add(clutchCover);

    const edpCable = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.012, 0.28)),
      flexMat
    );
    edpCable.position.set(-0.28, -0.02, 0.16);
    group.add(edpCable);

    parts.push(
      finalizePart(
        {
          id: 'laptop-hinges',
          layerIndex: 2,
          name: 'Dual Torque Hinges & eDP Flex',
          category: 'Mechanical Kinematics',
          material: 'MIM Stainless Steel + Coaxial eDP Harness',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Maintains smooth one-finger lid opening torque while holding display angles steady against typing vibration and routing video/webcam signals.',
          workingPrinciple:
            'Asymmetric spring-washers compress friction cams around a hardened steel shaft so opening torque requires less force than closing or holding.',
          connectedTo:
            'Bolted across the top palmrest deck and lid frame; routes eDP display signals and Wi-Fi antenna leads through its hollow channel.',
          engineeringImportance:
            'Hinge torque must match base mass distribution precisely so the laptop does not lift off the desk when opened one-handed.',
          failureModes: [
            'Seized friction clutch tearing brass hinge anchors out of the palmrest chassis',
            'Pinched eDP cable insulation inside the rotating hinge barrel',
          ],
          technicalFacts: [
            'Precision torque hinges are lifecycle-tested to >25,000 open/close cycles',
            'Coaxial routing through the hinge shaft prevents radio-frequency shadowing by the aluminum lid',
          ],
          teardownStepNote:
            'Remove the six T8 Torx hinge screws anchoring the left and right clutch brackets to the chassis.',
          specs: [
            { label: 'Cycle Rating', value: '25,000+ Open/Close', basis: 'Illustrative Representation' },
            { label: 'Hardware', value: '6× T8 Steel Bolts', basis: 'Approximate Dimension' },
            { label: 'Display Cable', value: 'eDP + Cam Micro-Coax', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.05, -0.95),
        factory
      )
    );
  }

  // 3. CNC Aluminum Palmrest Upper Deck & Speaker Grilles (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.06, 0);

    const deckShape = createRoundedRectShape(W, D, 0.14);
    deckShape.holes.push(createRoundedRectShape(2.62, 1.06, 0.04)); // keyboard well
    const deckGeo = factory.trackDisposable(
      new THREE.ExtrudeGeometry(deckShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelSize: 0.01,
        bevelThickness: 0.01,
        bevelSegments: 2,
        curveSegments: 16,
      })
    );
    deckGeo.rotateX(Math.PI / 2);
    deckGeo.center();
    group.add(new THREE.Mesh(deckGeo, factory.metal(0x64748b, 0.28, 0.92, 0.7)));

    // Left/Right top speaker perforation strips
    const grilleMat = factory.mattePlastic(0x090d14, 0.6);
    for (const gx of [-1.56, 1.56]) {
      const grille = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.018, 1.04)),
        grilleMat
      );
      grille.position.set(gx, 0.028, -0.12);
      group.add(grille);
    }

    // Touch ID / Power Key
    const touchId = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.025, 0.14)),
      factory.mattePlastic(0x0f172a, 0.22)
    );
    touchId.position.set(1.16, 0.028, -0.68);
    group.add(touchId);

    parts.push(
      finalizePart(
        {
          id: 'laptop-palmrest',
          layerIndex: 3,
          name: 'CNC Unibody Upper Palmrest Deck',
          category: 'Structural Frame',
          material: '6000-Series CNC Anodized Aluminum',
          accuracyTag: 'Approximate Dimension',
          engineeringFunction:
            'Forms the rigid upper typing surface, structural wrist rest, laser-drilled top speaker grilles, and capacitive Touch ID power key.',
          workingPrinciple:
            'CNC milled from a solid aluminum billet with internal cross-ribs that resist wrist-rest flex without excessive wall thickness.',
          connectedTo:
            'Clamps the keyboard, trackpad, motherboard, and bottom cover into a torsionally unified box section.',
          engineeringImportance:
            'Provides structural stiffness for the entire workstation chassis and acts as a secondary passive heatsink.',
          failureModes: [
            'Permanent corner denting around USB-C cutouts after corner drops',
            'Liquid ingress through laser-perforated speaker slots',
          ],
          technicalFacts: [
            'Micro-perforated speaker holes measure ~0.25 mm in diameter',
            'Anodized aluminum oxide layer is electrically non-conductive and ~15 µm thick',
          ],
          teardownStepNote:
            'Separate the upper palmrest frame after disconnecting the keyboard, backlight, and Touch ID flexes.',
          specs: [
            { label: 'Footprint', value: '~355 × 248 mm Class', basis: 'Approximate Dimension' },
            { label: 'Billet Alloy', value: '6000-Series Anodized Al', basis: 'Illustrative Representation' },
            { label: 'Biometrics', value: 'Capacitive Power Sensor', basis: 'Verified Standard' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 1.35, 0),
        factory
      )
    );
  }

  // 4. Backlit Scissor-Switch Keyboard Module (78 Keys)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.03, 0.36);

    const tray = new THREE.Mesh(
      createRoundedRectPlate(2.6, 1.04, 0.02, 0.03, 0.002, 0.002),
      factory.mattePlastic(0x0f172a, 0.55)
    );
    tray.rotation.x = Math.PI / 2;
    tray.position.z = -0.32;
    group.add(tray);

    // Backlight diffuser plate
    const ledSheet = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(2.5, 0.96)),
      factory.emissive(0x1e293b, 0x38bdf8, 0.25)
    );
    ledSheet.rotation.x = -Math.PI / 2;
    ledSheet.position.set(0, 0.012, -0.32);
    group.add(ledSheet);

    const keyTransforms: InstanceTransform[] = keyLayout.map((k) => ({
      x: k.x,
      y: 0.025,
      z: k.z,
      sx: k.w,
      sy: 1,
      sz: 0.142,
    }));
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(createTaperedKeycapGeometry(1, 1, 0.024)),
        factory.mattePlastic(0x111827, 0.35),
        keyTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'laptop-keyboard',
          layerIndex: 4,
          name: 'Backlit Scissor-Switch Keyboard',
          category: 'Tactile Input',
          material: 'ABS Keycaps + POM Scissor Links + LED Guide',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Translates 1.0 mm key travel into debounced scan-matrix keystrokes with uniform under-key white/cyan backlighting.',
          workingPrinciple:
            'Interlocking X-shaped POM scissor stabilizers keep each keycap level while depressing a silicone dome onto silver-ink membrane contacts.',
          connectedTo:
            'Riveted or screwed beneath the upper deck and wired via twin ZIF ribbons (matrix + backlight) to the motherboard EC.',
          engineeringImportance:
            'Low-profile scissor linkages deliver tactile snap in under 2.2 mm total stack height.',
          failureModes: [
            'Dust/crumbs jamming scissor hinge clips under keycaps',
            'Liquid spill shorting silver-ink membrane traces across key columns',
          ],
          technicalFacts: [
            'Laser-etched key legends let micro-dot lightguide sheets illuminate legends evenly',
            'Anti-ghosting scan diodes prevent dropped keys during rapid multi-key chords',
          ],
          teardownStepNote:
            'Release the wide keyboard matrix ribbon and narrow backlight ribbon from the motherboard ZIF latches.',
          specs: [
            { label: 'Key Travel', value: '~1.0 mm Scissor', basis: 'Approximate Dimension' },
            { label: 'Matrix Keys', value: '78-Key ANSI Layout', basis: 'Verified Standard' },
            { label: 'Illumination', value: 'Micro-Dot LED Lightguide', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.92, 0.35),
        factory
      )
    );
  }

  // 5. Haptic Force-Touch Glass Trackpad
  {
    const group = new THREE.Group();
    group.position.set(0, 0.032, 0.72);

    const glassPad = new THREE.Mesh(
      createRoundedRectPlate(1.28, 0.84, 0.024, 0.04, 0.004, 0.004),
      factory.metal(0x1e293b, 0.14, 0.35)
    );
    glassPad.rotation.x = Math.PI / 2;
    group.add(glassPad);

    // Underside electromagnetic haptic coil + strain gauge bars
    const coil = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.46, 0.018, 0.16)),
      factory.metal(0xc26d2d, 0.24, 0.94)
    );
    coil.position.y = -0.018;
    group.add(coil);

    const pcbStrip = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.12, 0.012, 0.18)),
      factory.mattePlastic(0x064e3b, 0.4)
    );
    pcbStrip.position.set(0, -0.016, -0.26);
    group.add(pcbStrip);

    parts.push(
      finalizePart(
        {
          id: 'laptop-trackpad',
          layerIndex: 5,
          name: 'Force-Touch Haptic Glass Trackpad',
          category: 'Pointing & Haptics',
          material: 'Chemically Etched Glass + Copper Haptic Coil',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Tracks multi-finger capacitive gestures and simulates physical click feedback uniformly across the entire pad without mechanical hinges.',
          workingPrinciple:
            'Four corner strain-gauge force sensors measure finger pressure, triggering an electromagnetic copper coil to jerk the glass surface ~0.1 mm laterally.',
          connectedTo:
            'Mounted into the lower wrist-rest pocket and wired via an I2C/SPI IPD flex cable to the main logic board.',
          engineeringImportance:
            'Solid-state haptic clicks work anywhere on the pad (including top corners) and eliminate diving-board hinge wear.',
          failureModes: [
            'Swollen battery cells pressing upward against the trackpad underside and locking clicks',
            'Water ingress shorting corner force-sensing strain bridges',
          ],
          technicalFacts: [
            'Acid-etched micro-texture gives smooth satin glide with minimal finger drag',
            'Haptic click latency is under 8 milliseconds from force threshold to electromagnetic pulse',
          ],
          teardownStepNote:
            'Disconnect the IPD trackpad flex cable and remove the corner mounting bracket screws to lift the glass module.',
          specs: [
            { label: 'Surface', value: 'Satin Etched Glass', basis: 'Verified Standard' },
            { label: 'Sensing', value: 'Mutual-Cap + 4× Force', basis: 'Illustrative Representation' },
            { label: 'Interface', value: 'SPI / HID Over I2C', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.65, 0.95),
        factory
      )
    );
  }

  // 6. Main 12-Layer Logic Board (Motherboard)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.01, -0.56);

    const pcbTex = createPcbTexture(maxAnisotropy, '#0b2922', '#22745d', '#eab308');
    const pcbGeo = createRoundedRectPlate(2.55, 0.88, 0.03, 0.05, 0.003, 0.003);
    pcbGeo.rotateX(-Math.PI / 2);
    group.add(new THREE.Mesh(pcbGeo, factory.texturedPbr(pcbTex, 0.45, 0.18)));

    // 56 Instanced SMD MLCCs + VRM power inductors
    const smdTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 56; i++) {
      smdTransforms.push({
        x: -1.1 + (i % 14) * 0.165,
        y: 0.022,
        z: -0.34 + Math.floor(i / 14) * 0.22,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.032, 0.014, 0.018)),
        factory.mattePlastic(0xb45309, 0.4),
        smdTransforms
      )
    );

    const chokeTransforms: InstanceTransform[] = [];
    for (let c = 0; c < 10; c++) {
      chokeTransforms.push({ x: -0.82 + c * 0.18, y: 0.032, z: -0.26 });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.095, 0.042, 0.095)),
        factory.mattePlastic(0x1f2937, 0.52),
        chokeTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'laptop-motherboard',
          layerIndex: 6,
          name: '12-Layer Workstation Motherboard',
          category: 'Core Interconnect',
          material: 'High-Tg FR-4 PCB + 10-Phase VRM',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Distributes 100+ W of regulated DC power and interconnects the CPU, GPU, DDR5 RAM, NVMe storage, Thunderbolt PHYs, and Embedded Controller.',
          workingPrinciple:
            'Multi-phase synchronous buck converters step down 12–16 V battery/USB-PD power to <1.1 V core rails while PCIe differential pairs maintain strict trace-length matching.',
          connectedTo:
            'Hosts the CPU, GPU, SO-DIMM slots, M.2 NVMe & Wi-Fi slots, battery BMS header, fan headers, and side I/O daughterboards.',
          engineeringImportance:
            'High-density surface-mount layout keeps high-frequency memory and PCIe traces short to maximize signal integrity.',
          failureModes: [
            'Shorted tantalum or ceramic VRM capacitor pulling main power rail to ground',
            'USB-PD controller IC surge damage from faulty third-party chargers',
          ],
          technicalFacts: [
            'Separate ground planes isolate noisy 10-phase switching VRMs from sensitive audio/Wi-Fi circuits',
            'Embedded Controller (EC) stays powered in standby to monitor lid sensors and battery charging',
          ],
          teardownStepNote:
            'Unfasten the logic board mounting screws and lift the mainboard free after removing cooling, SSD, and RAM.',
          specs: [
            { label: 'PCB Stackup', value: '12-Layer HDI FR-4', basis: 'Illustrative Representation' },
            { label: 'VRM Stages', value: '10× DrMOS Inductors', basis: 'Illustrative Representation' },
            { label: 'Passives', value: '56× SMD MLCC Decouplers', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.22, -0.35),
        factory
      )
    );
  }

  // 7. 16-Core CPU Processor Package
  {
    const group = new THREE.Group();
    group.position.set(-0.42, 0.02, -0.54);

    const sub = new THREE.Mesh(
      createRoundedRectPlate(0.44, 0.44, 0.02, 0.03, 0.002, 0.002),
      factory.mattePlastic(0x064e3b, 0.34)
    );
    sub.rotation.x = Math.PI / 2;
    group.add(sub);

    const dieTex = createSiliconDieTexture(maxAnisotropy, '#0284c7', '#1e1b4b');
    const die = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.018, 0.22)),
      factory.texturedPbr(dieTex, 0.08, 0.72, 1.0)
    );
    die.position.y = 0.018;
    group.add(die);

    parts.push(
      finalizePart(
        {
          id: 'laptop-cpu',
          layerIndex: 7,
          name: 'Multi-Core Workstation CPU Package',
          category: 'Central Processor',
          material: 'Silicon Die + Organic FCBGA Package',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Handles OS scheduling, compilation, vector math, PCIe root-complex routing, and integrated Thunderbolt/display engines.',
          workingPrinciple:
            'Hybrid performance and efficiency cores dynamically boost clock frequencies within a shared 45–65 W thermal design power envelope.',
          connectedTo:
            'Directly coupled to the copper heatsink coldplate via phase-change TIM and wired over short traces to DDR5 slots and discrete GPU.',
          engineeringImportance:
            'Determines single-thread responsiveness and overall platform PCIe lane budget.',
          failureModes: [
            'Thermal paste pump-out causing core temperatures to spike to 100 °C under light loads',
            'Micro-fractured BGA solder balls from chassis flexing',
          ],
          technicalFacts: [
            'Exposed direct-die cooling eliminates an integrated heat spreader (IHS) to shave ~3 mm Z-height and improve thermal transfer',
            'Shared L3 cache reduces off-die memory latency during multi-threaded bursts',
          ],
          teardownStepNote:
            'Clean old thermal compound off the exposed mirror-finish CPU die with 99% isopropyl alcohol after lifting the heatsink.',
          specs: [
            { label: 'Thermal Envelope', value: '45–65 W Sustained TDP', basis: 'Illustrative Representation' },
            { label: 'Cooling Type', value: 'Direct-Die Coldplate', basis: 'Verified Standard' },
            { label: 'Package', value: 'FCBGA Multi-Die', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.65, 0.48, -0.35),
        factory
      )
    );
  }

  // 8. Discrete Mobile GPU & GDDR6 VRAM
  {
    const group = new THREE.Group();
    group.position.set(0.45, 0.02, -0.54);

    const sub = new THREE.Mesh(
      createRoundedRectPlate(0.46, 0.46, 0.02, 0.03, 0.002, 0.002),
      factory.mattePlastic(0x064e3b, 0.34)
    );
    sub.rotation.x = Math.PI / 2;
    group.add(sub);

    const dieTex = createSiliconDieTexture(maxAnisotropy, '#047857', '#4f46e5');
    const die = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.018, 0.28)),
      factory.texturedPbr(dieTex, 0.08, 0.72, 1.0)
    );
    die.position.y = 0.018;
    group.add(die);

    const vramMat = factory.mattePlastic(0x090d14, 0.28);
    for (const [vx, vz] of [
      [-0.28, -0.14],
      [-0.28, 0.14],
      [0.28, -0.14],
      [0.28, 0.14],
    ]) {
      const chip = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.11, 0.016, 0.14)),
        vramMat
      );
      chip.position.set(vx, 0.012, vz);
      group.add(chip);
    }

    parts.push(
      finalizePart(
        {
          id: 'laptop-gpu',
          layerIndex: 8,
          name: 'Discrete Mobile GPU & GDDR6 VRAM',
          category: 'Parallel Graphics',
          material: 'Silicon Die + 4× GDDR6 Packages',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Accelerates real-time 3D rendering, hardware ray tracing, video encoding, and local tensor compute using dedicated GDDR6 VRAM.',
          workingPrinciple:
            'Thousands of parallel ALUs execute SIMD shading workloads fed by a 128-bit or 256-bit high-bandwidth GDDR6 memory bus.',
          connectedTo:
            'Communicates with the CPU over PCIe 4.0 x8/x16 lanes and shares the dual-heatpipe thermal assembly.',
          engineeringImportance:
            'Offloads heavy parallel graphics from the CPU while dynamically powering down via GPU-switching muxes when on battery.',
          failureModes: [
            'VRAM cold solder joints causing visual checkerboard artifacts under load',
            'Thermal pad degradation over GDDR6 memory chips',
          ],
          technicalFacts: [
            'GDDR6 memory operates up to 18–20 Gbps per pin for >250 GB/s frame-buffer bandwidth',
            'Dynamic Boost shifts up to 15 W between CPU and GPU depending on workload',
          ],
          teardownStepNote:
            'Inspect the discrete GPU silicon die flanked by its 4 dedicated GDDR6 VRAM modules and thermal pads.',
          specs: [
            { label: 'VRAM Array', value: '4× GDDR6 Modules', basis: 'Illustrative Representation' },
            { label: 'Host Interface', value: 'PCIe 4.0 x8/x16', basis: 'Verified Standard' },
            { label: 'Power Share', value: 'Dynamic CPU/GPU Boost', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.65, 0.48, -0.35),
        factory
      )
    );
  }

  // 9. Dual-Channel DDR5 SO-DIMM RAM Modules
  {
    const group = new THREE.Group();
    group.position.set(-0.78, 0.025, -0.22);

    const pcbMat = factory.mattePlastic(0x0b2922, 0.4);
    const dramMat = factory.mattePlastic(0x090d14, 0.28);
    const goldMat = factory.metal(0xfbbf24, 0.18, 0.96);

    for (const rz of [-0.08, 0.08]) {
      const stick = new THREE.Group();
      stick.position.set(0, 0, rz);
      stick.add(
        new THREE.Mesh(factory.trackDisposable(new THREE.BoxGeometry(0.68, 0.016, 0.14)), pcbMat)
      );
      const fingers = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.64, 0.018, 0.02)),
        goldMat
      );
      fingers.position.z = -0.065;
      stick.add(fingers);

      for (let d = 0; d < 4; d++) {
        const ic = new THREE.Mesh(
          factory.trackDisposable(new THREE.BoxGeometry(0.11, 0.024, 0.08)),
          dramMat
        );
        ic.position.set(-0.24 + d * 0.16, 0.008, 0.01);
        stick.add(ic);
      }
      group.add(stick);
    }

    parts.push(
      finalizePart(
        {
          id: 'laptop-ram',
          layerIndex: 9,
          name: 'Dual-Channel DDR5 SO-DIMM RAM',
          category: 'System Memory',
          material: '262-Pin Gold Edge PCB + 8× DRAM Dies',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Provides high-speed volatile working memory for OS kernels, browser tabs, 3D scene buffers, and compilers.',
          workingPrinciple:
            'Each DDR5 module integrates an on-board PMIC and splits its 64-bit bus into two independent 32-bit sub-channels to boost bank efficiency.',
          connectedTo:
            'Latched into twin 262-pin SO-DIMM retention clips on the motherboard for tool-free capacity upgrades.',
          engineeringImportance:
            'Dual-channel population doubles effective memory bandwidth compared to single-stick configurations.',
          failureModes: [
            'Oxidized gold edge contacts causing POST memory-training failure',
            'Retention clip misalignment leaving one stick unseated after drops',
          ],
          technicalFacts: [
            'DDR5 SO-DIMM pins measure 262 contacts (compared to 260 on DDR4) with a shifted keying notch',
            'On-die ECC detects and corrects single-bit cell errors automatically',
          ],
          teardownStepNote:
            'Spread the two spring-steel SO-DIMM retention clips outward simultaneously so the DDR5 sticks pop up at 25° for removal.',
          specs: [
            { label: 'Form Factor', value: '262-Pin DDR5 SO-DIMM', basis: 'Verified Standard' },
            { label: 'Speed', value: '5,600 MT/s Dual-Channel', basis: 'Illustrative Representation' },
            { label: 'Features', value: 'On-Die ECC + PMIC', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.95, 0.45, 0.1),
        factory
      )
    );
  }

  // 10. PCIe Gen4 NVMe M.2 2280 SSD
  {
    const group = new THREE.Group();
    group.position.set(0.76, 0.024, -0.22);

    const ssdPcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.76, 0.016, 0.22)),
      factory.mattePlastic(0x090d14, 0.38)
    );
    group.add(ssdPcb);

    const controller = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.024, 0.14)),
      factory.metal(0x94a3b8, 0.25, 0.9)
    );
    controller.position.set(-0.22, 0.01, 0);
    group.add(controller);

    for (const nx of [0.02, 0.22]) {
      const nand = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.022, 0.16)),
        factory.mattePlastic(0x111827, 0.3)
      );
      nand.position.set(nx, 0.01, 0);
      group.add(nand);
    }

    const copperLabel = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.68, 0.18)),
      factory.metal(0xc26d2d, 0.28, 0.9)
    );
    copperLabel.rotation.x = -Math.PI / 2;
    copperLabel.position.y = 0.022;
    group.add(copperLabel);

    parts.push(
      finalizePart(
        {
          id: 'laptop-ssd',
          layerIndex: 10,
          name: 'PCIe Gen4 NVMe M.2 2280 SSD',
          category: 'Non-Volatile Storage',
          material: 'M.2 2280 PCB + 3D-NAND + Copper Spreader',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Stores the operating system, applications, and project files with multi-gigabyte-per-second sustained read/write throughput.',
          workingPrinciple:
            'An 8-channel NVMe flash controller stripes data across parallel 3D-NAND flash dies over 4 PCIe Gen4 lanes using DMA queues.',
          connectedTo:
            'Plugs into the M-keyed M.2 socket on the motherboard and anchors at the tail with a single M2×3 standoff screw.',
          engineeringImportance:
            'NVMe queues up to 64,000 parallel I/O commands, eliminating legacy SATA bottlenecks.',
          failureModes: [
            'Controller thermal throttling above 75 °C during huge sequential file transfers',
            'NAND block write-endurance exhaustion over years of swap paging',
          ],
          technicalFacts: [
            'M.2 "2280" denotes standardized 22 mm width by 80 mm length',
            'Thin copper/graphene labels drop peak controller temperatures by ~8–12 °C',
          ],
          teardownStepNote:
            'Remove the tail M2 retention screw and slide the M.2 2280 NVMe module smoothly out of its M-key slot.',
          specs: [
            { label: 'Form Factor', value: 'M.2 2280 (22 × 80 mm)', basis: 'Verified Standard' },
            { label: 'Interface', value: 'PCIe 4.0 x4 NVMe 2.0', basis: 'Verified Standard' },
            { label: 'Thermal Foil', value: 'Copper-Graphene Spreader', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.95, 0.45, 0.1),
        factory
      )
    );
  }

  // 11. Dual Copper Heat Pipes & Rear Exhaust Fin Heatsink
  {
    const group = new THREE.Group();
    group.position.set(0, 0.06, -0.68);

    const copperMat = factory.metal(0xc26d2d, 0.22, 0.94, 0.55);
    const finMat = factory.metal(0xb8c1cc, 0.28, 0.9, 0.5);

    for (const cx of [-0.42, 0.45]) {
      const coldplate = new THREE.Mesh(
        createRoundedRectPlate(0.36, 0.34, 0.025, 0.03, 0.003, 0.003),
        copperMat
      );
      coldplate.rotation.x = Math.PI / 2;
      coldplate.position.set(cx, -0.015, 0.14);
      group.add(coldplate);
    }

    for (const [zOff, rad] of [
      [0.08, 0.024],
      [0.18, 0.024],
    ]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.12, 0.01, -0.24),
        new THREE.Vector3(-0.42, 0.0, zOff),
        new THREE.Vector3(0.45, 0.0, zOff),
        new THREE.Vector3(1.12, 0.01, -0.24),
      ]);
      group.add(
        new THREE.Mesh(
          factory.trackDisposable(new THREE.TubeGeometry(curve, 32, rad, 10, false)),
          copperMat
        )
      );
    }

    // 28 Instanced Rear Exhaust Heatsink Fins (Left & Right stacks)
    const finTransforms: InstanceTransform[] = [];
    for (let f = 0; f < 14; f++) {
      finTransforms.push({ x: -1.32 + f * 0.048, y: 0.01, z: -0.26 });
      finTransforms.push({ x: 0.72 + f * 0.048, y: 0.01, z: -0.26 });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.014, 0.075, 0.24)),
        finMat,
        finTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'laptop-heatsink',
          layerIndex: 11,
          name: 'Copper Heat Pipes & Exhaust Heatsinks',
          category: 'Thermal Dissipation',
          material: 'Sintered Copper Pipes + 28× Al Fin Stacks',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Transfers combined CPU and discrete GPU heat loads into two dense rear-hinge aluminum fin arrays for forced-air exhaust.',
          workingPrinciple:
            'Flattened hollow copper heatpipes contain a two-phase fluid and capillary wick that shuttle heat laterally at effective speeds far above solid copper.',
          connectedTo:
            'Spring-screwed over the CPU and GPU silicon dies and aligned flush against the exhaust mouths of both centrifugal blower fans.',
          engineeringImportance:
            'Spring-tensioned numbered screw sequences keep mounting pressure uniform so bare silicon dies do not crack.',
          failureModes: [
            'Dust mats blocking the 0.8 mm exhaust fin gaps ("thermal blanket")',
            'Loss of vacuum seal in bent heatpipes halting phase-change heat transport',
          ],
          technicalFacts: [
            'Always loosen heatsink screws in reverse numerical order (e.g. 6→1) and tighten 1→6',
            'Shared dual-pipe routing lets both fans cool whichever processor is under heavier load',
          ],
          teardownStepNote:
            'Loosen the spring-captured heatsink retention screws in numbered reverse order and lift the copper assembly straight up.',
          specs: [
            { label: 'Heatpipes', value: '2× Shared Copper Pipes', basis: 'Illustrative Representation' },
            { label: 'Fin Stacks', value: '28× Rear Exhaust Fins', basis: 'Illustrative Representation' },
            { label: 'Retention', value: 'Spring-Loaded Captive', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.62, -0.55),
        factory
      )
    );
  }

  // 12. Dual Centrifugal Cooling Fans (x2)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.01, -0.68);

    const shroudMat = factory.mattePlastic(0x1e293b, 0.45);
    const bladeMat = factory.mattePlastic(0x090d14, 0.35);
    const hubMat = factory.metal(0x94a3b8, 0.22, 0.94);

    const bladeTransforms: InstanceTransform[] = [];

    for (const fx of [-1.15, 1.15]) {
      const fanHousing = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.32, 0.32, 0.075, 28)),
        shroudMat
      );
      fanHousing.position.set(fx, 0, 0);
      group.add(fanHousing);

      const hub = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.11, 0.11, 0.082, 20)),
        hubMat
      );
      hub.position.set(fx, 0.005, 0);
      group.add(hub);

      for (let b = 0; b < 20; b++) {
        const a = (b / 20) * Math.PI * 2;
        bladeTransforms.push({
          x: fx + Math.cos(a) * 0.2,
          y: 0.008,
          z: Math.sin(a) * 0.2,
          ry: -a + 0.35,
        });
      }
    }

    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.055, 0.012)),
        bladeMat,
        bladeTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'laptop-fans',
          layerIndex: 12,
          name: 'Dual Centrifugal Blower Cooling Fans',
          category: 'Active Airflow',
          material: 'LCP Micro-Blades + Fluid Dynamic Bearings',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Draws cool ambient air through bottom chassis vents and forces it radially at high static pressure through the rear fin stacks.',
          workingPrinciple:
            'Three-phase brushless DC motors spin 20 curved LCP blades per turbine, slinging intake air outward through an expanding volute shroud.',
          connectedTo:
            'Plugs into twin 4-pin PWM/tachometer headers on the motherboard and ducts directly into the heatsink fin faces.',
          engineeringImportance:
            'Centrifugal blowers generate high static pressure in thin <6 mm Z-profiles where axial fans would stall.',
          failureModes: [
            'Fluid dynamic bearing wear producing high-pitched whine or stalling RPM',
            'Lint accumulation around impeller hubs restricting intake CFM',
          ],
          technicalFacts: [
            'Liquid-crystal polymer (LCP) blades stay stiff down to 0.3 mm wall thickness at 5,500+ RPM',
            'Asymmetric blade spacing spreads acoustic tones across frequencies to sound quieter',
          ],
          teardownStepNote:
            'Unplug both 4-pin PWM fan headers and lift the left and right centrifugal blower housings.',
          specs: [
            { label: 'Impellers', value: '2× 20-Blade Centrifugal', basis: 'Illustrative Representation' },
            { label: 'Control Bus', value: '4-Pin PWM + Tachometer', basis: 'Verified Standard' },
            { label: 'Bearings', value: 'Fluid Dynamic Bearing', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.42, -0.78),
        factory
      )
    );
  }

  // 13. 99.9 Wh 6-Cell Li-Ion Battery Pack
  {
    const group = new THREE.Group();
    group.position.set(0, -0.02, 0.56);

    const batTex = createBatteryLabelTexture(
      maxAnisotropy,
      '6-CELL LI-ION',
      '11.4V · 8,760 mAh',
      '99.9 Wh · FAA CARRY-ON MAX',
      '#34d399'
    );
    const cellMat = factory.mattePlastic(0x161b24, 0.52);

    const carrier = new THREE.Mesh(
      createRoundedRectPlate(2.38, 0.86, 0.082, 0.04, 0.005, 0.005),
      cellMat
    );
    carrier.rotation.x = Math.PI / 2;
    group.add(carrier);

    // 6 Individual visual pouch cell seams + central BMS label
    for (let c = 0; c < 6; c++) {
      const cell = new THREE.Mesh(
        createRoundedRectPlate(0.35, 0.78, 0.088, 0.02, 0.004, 0.004),
        factory.mattePlastic(0x1e293b, 0.46)
      );
      cell.rotation.x = Math.PI / 2;
      cell.position.set(-0.96 + c * 0.384, 0.005, 0);
      group.add(cell);
    }

    const label = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.74, 0.68)),
      factory.texturedPbr(batTex, 0.38, 0.16)
    );
    label.rotation.x = -Math.PI / 2;
    label.position.set(0, 0.052, 0);
    group.add(label);

    parts.push(
      finalizePart(
        {
          id: 'laptop-battery',
          layerIndex: 13,
          name: '99.9 Wh 6-Cell Li-Ion Battery Pack',
          category: 'Energy Storage',
          material: '6× Prismatic Pouch Cells + Smart BMS',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Supplies mobile workstation wattage up to the legal airline carry-on limit while balancing all series/parallel cell groups.',
          workingPrinciple:
            'Cells wired in 3S2P configuration deliver ~11.4 V nominal output while an SMBus fuel-gauge BMS continuously tracks charge, temperature, and cell delta.',
          connectedTo:
            'Secured with perimeter screws and stretch-release strips under the palmrest; links to the motherboard via a locking battery harness.',
          engineeringImportance:
            'Always disconnect the battery harness first before touching any internal board to prevent accidental screwdriver shorts.',
          failureModes: [
            'Cell swelling from prolonged 100% trickle charge at high chassis temperatures',
            'One weak series cell triggering early low-voltage BMS shutdown',
          ],
          technicalFacts: [
            '99.9 Wh stays just beneath the 100 Wh FAA/IATA cabin baggage limit without special airline approval',
            'Multi-cell balancing resistors equalize individual pouch voltages at top-of-charge',
          ],
          teardownStepNote:
            'Slide the battery connector lock latch open FIRST before servicing other internal laptop components, then release the 6-cell pack.',
          specs: [
            { label: 'Energy Limit', value: '99.9 Wh (FAA Cap)', basis: 'Verified Standard' },
            { label: 'Topology', value: '3S2P 6-Cell Pack', basis: 'Illustrative Representation' },
            { label: 'Telemetry Bus', value: 'SMBus / I2C Smart BMS', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.58, 0.65),
        factory
      )
    );
  }

  // 14. Quad-Driver Force-Canceling Speaker Array
  {
    const group = new THREE.Group();
    group.position.set(0, -0.01, 0.35);

    const encMat = factory.mattePlastic(0x0f172a, 0.55);
    const driverMat = factory.metal(0x94a3b8, 0.25, 0.9);

    for (const side of [-1, 1]) {
      const enc = new THREE.Mesh(
        createRoundedRectPlate(0.32, 1.05, 0.085, 0.04, 0.005, 0.005),
        encMat
      );
      enc.rotation.x = Math.PI / 2;
      enc.position.set(side * 1.48, 0, 0);
      group.add(enc);

      for (const dz of [-0.26, 0.22]) {
        const cone = new THREE.Mesh(
          factory.trackDisposable(new THREE.CylinderGeometry(0.11, 0.13, 0.02, 18)),
          driverMat
        );
        cone.position.set(side * 1.48, 0.048, dz);
        group.add(cone);
      }
    }

    parts.push(
      finalizePart(
        {
          id: 'laptop-speakers',
          layerIndex: 14,
          name: 'Quad-Driver Force-Canceling Speakers',
          category: 'Acoustics',
          material: 'Resonance Polymer Enclosures + Dual-Coil Woofers',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Delivers wide stereo imaging and clean low-mid bass without vibrating the palmrest deck.',
          workingPrinciple:
            'Back-to-back opposing woofer cones fire in phase acoustically while moving mechanically in opposite directions to cancel Newton reaction forces.',
          connectedTo:
            'Seated on silicone vibration grommets on the left and right flanks and driven by Class-D smart amplifiers on the motherboard.',
          engineeringImportance:
            'Force cancellation stops chassis buzz from distorting microphone recordings or rattling keycaps.',
          failureModes: [
            'Torn foam speaker surrounds after high-volume distortion',
            'Magnetically attracted metal filings sticking to driver cones',
          ],
          technicalFacts: [
            'Force-canceling woofers allow up to half-octave deeper bass inside an 18 mm chassis',
            'Class-D smart amps track voice-coil temperature in real time to prevent thermal burnout',
          ],
          teardownStepNote:
            'Unplug the left and right speaker cables and lift the twin acoustic enclosures off their silicone grommets.',
          specs: [
            { label: 'Drivers', value: '4× Woofers + Tweeters', basis: 'Illustrative Representation' },
            { label: 'Mount', value: 'Silicone Isolation Grommets', basis: 'Verified Standard' },
            { label: 'Amp Stage', value: 'Smart Class-D', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.35, 0.45),
        factory
      )
    );
  }

  // 15. Wi-Fi 6E Card & Thunderbolt/HDMI/SDXC I/O Port Boards
  {
    const group = new THREE.Group();
    group.position.set(0, -0.01, -0.35);

    const subPcbMat = factory.mattePlastic(0x0b2922, 0.42);
    const portMetal = factory.metal(0xcbd5e1, 0.22, 0.95);

    // M.2 2230 Wi-Fi 6E / Bluetooth 5.3 Card
    const wifiCard = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.02, 0.36)),
      factory.metal(0x94a3b8, 0.26, 0.88)
    );
    wifiCard.position.set(0.18, 0.024, 0.25);
    group.add(wifiCard);

    // Left I/O Sub-Board: MagSafe DC + 2x USB-C Thunderbolt 4 + 3.5mm Audio Jack
    const leftBoard = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.032, 0.92)),
      subPcbMat
    );
    leftBoard.position.set(-1.66, 0, -0.1);
    group.add(leftBoard);

    for (const [pz, pw] of [
      [-0.36, 0.22],
      [-0.1, 0.14],
      [0.1, 0.14],
      [0.3, 0.1],
    ]) {
      const port = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.065, pw)),
        portMetal
      );
      port.position.set(-1.74, 0, pz - 0.1);
      group.add(port);
    }

    // Right I/O Sub-Board: HDMI 2.1 + USB-C TB4 + SDXC UHS-II Reader
    const rightBoard = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.032, 0.92)),
      subPcbMat
    );
    rightBoard.position.set(1.66, 0, -0.1);
    group.add(rightBoard);

    for (const [pz, pw] of [
      [-0.32, 0.22],
      [-0.04, 0.14],
      [0.26, 0.32],
    ]) {
      const port = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.065, pw)),
        portMetal
      );
      port.position.set(1.74, 0, pz - 0.1);
      group.add(port);
    }

    parts.push(
      finalizePart(
        {
          id: 'laptop-io-wifi',
          layerIndex: 15,
          name: 'Wi-Fi 6E Card & Side I/O Port Boards',
          category: 'Connectivity & Expansion',
          material: 'M.2 2230 CNVi/PCIe + Modular I/O Sub-PCBs',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Provides tri-band Wi-Fi 6E / Bluetooth 5.3 alongside modular Thunderbolt 4 USB-C, HDMI 2.1, UHS-II SDXC, and 3.5 mm audio ports.',
          workingPrinciple:
            'Retimer chips on Thunderbolt ports re-shape 40 Gbps bidirectional signals while modular daughterboards isolate physical wear from the mainboard.',
          connectedTo:
            'Plugs into the E-keyed M.2 wireless slot with twin coaxial antennas and links side ports to motherboard mezzanine flex headers.',
          engineeringImportance:
            'Modular USB-C and HDMI daughterboards allow inexpensive single-port repairs when plugs wear out.',
          failureModes: [
            'Worn USB-C port retaining clips causing intermittent charging disconnects',
            'Popped MHF4 Wi-Fi coaxial antenna leads dropping 5/6 GHz signal strength',
          ],
          technicalFacts: [
            'Thunderbolt 4 ports multiplex 40 Gbps data, DisplayPort video, and up to 140 W USB-PD charging simultaneously',
            'Wi-Fi 6E opens 1,200 MHz of clean 6 GHz spectrum for multi-gigabit wireless throughput',
          ],
          teardownStepNote:
            'Inspect the left and right modular I/O boards from both side views and pop the twin MHF4 coax leads off the Wi-Fi 6E module.',
          specs: [
            { label: 'Wireless Card', value: 'Wi-Fi 6E + BT 5.3 M.2', basis: 'Verified Standard' },
            { label: 'High-Speed I/O', value: '3× USB-C TB4 + HDMI 2.1', basis: 'Verified Standard' },
            { label: 'Media Reader', value: 'UHS-II SDXC Slot', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.55, -0.75),
        factory
      )
    );
  }

  // 16. CNC Bottom Cover, Intake Vents, Rubber Feet & Torx Screws (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.078, 0);

    const bottomTex = createBottomPlateTexture(
      maxAnisotropy,
      'MODEL WS-16 PRO · ILLUSTRATIVE CAD',
      'INPUT: 20V ⎓ 7.0A · 99.9Wh LI-ION'
    );
    const aluMat = factory.metal(0x475569, 0.3, 0.9, 0.65);
    const plateGeo = factory.trackDisposable(
      createRoundedRectPlate(W, D, 0.032, 0.14, 0.008, 0.008)
    );
    plateGeo.rotateX(-Math.PI / 2);
    group.add(new THREE.Mesh(plateGeo, aluMat));

    // Continuous CNC sidewall tub rising flush to mate with upper palmrest around all corners
    const tubWallsGeo = factory.trackDisposable(
      createRoundedFrameGeometry(W, D, 0.14, 0.085, 0.125, 0.008, 0.008, 18)
    );
    tubWallsGeo.rotateX(-Math.PI / 2);
    const tubWalls = new THREE.Mesh(tubWallsGeo, aluMat);
    tubWalls.position.y = 0.062;
    group.add(tubWalls);

    // Underside face with vent louvers, AO shading & regulatory plate (visible on Bottom View!)
    const bottomFace = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(W - 0.18, D - 0.18)),
      factory.texturedPbr(bottomTex, 0.36, 0.45)
    );
    bottomFace.rotation.x = Math.PI / 2;
    bottomFace.position.y = -0.018;
    group.add(bottomFace);

    // 4 Non-slip silicone desk feet
    const footMat = factory.rubber(0x090d14, 0.92);
    for (const [fx, fz] of [
      [-1.52, -0.95],
      [1.52, -0.95],
      [-1.52, 0.95],
      [1.52, 0.95],
    ]) {
      const foot = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.11, 0.12, 0.028, 20)),
        footMat
      );
      foot.position.set(fx, -0.024, fz);
      group.add(foot);
    }

    // 8 Instanced Pentalobe/Torx bottom enclosure screws
    const screwTransforms: InstanceTransform[] = [
      { x: -1.62, y: -0.02, z: -1.08 },
      { x: -0.55, y: -0.02, z: -1.1 },
      { x: 0.55, y: -0.02, z: -1.1 },
      { x: 1.62, y: -0.02, z: -1.08 },
      { x: -1.62, y: -0.02, z: 1.08 },
      { x: -0.55, y: -0.02, z: 1.1 },
      { x: 0.55, y: -0.02, z: 1.1 },
      { x: 1.62, y: -0.02, z: 1.08 },
    ];
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.026, 0.026, 0.016, 10)),
        factory.metal(0xe2e8f0, 0.16, 0.96),
        screwTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'laptop-chassis',
          layerIndex: 16,
          name: 'CNC Bottom Cover, Vents & Screws',
          category: 'Lower Enclosure',
          material: 'Stamped/CNC Aluminum + Silicone Feet',
          accuracyTag: 'Approximate Dimension',
          engineeringFunction:
            'Encloses internal electronics, channels cool intake air through slotted side louvers, elevates the base on silicone feet, and anchors via 8 Torx screws.',
          workingPrinciple:
            'Internal spring-clip standoffs snap onto chassis balls while rear and perimeter screws lock the bottom plate under uniform tension.',
          connectedTo:
            'Fastens directly into perimeter threaded bosses on the CNC palmrest deck.',
          engineeringImportance:
            'Maintaining a clean 2–3 mm desk clearance via rubber feet is essential for cooling fan intake airflow.',
          failureModes: [
            'Deformed spring clips causing creaking noises along the palmrest seam',
            'Missing rubber feet starving cooling fans on soft surfaces',
          ],
          technicalFacts: [
            'Rotate to the Bottom View preset to inspect the intake louver arrays, 4 rubber feet, regulatory plate, and 8 perimeter screws',
            'Rear hinge screws are typically slightly longer than front palmrest edge screws',
          ],
          teardownStepNote:
            'Begin workstation service from the Bottom View by removing all 8 perimeter Torx screws and releasing the side retention clips.',
          specs: [
            { label: 'Fasteners', value: '8× Perimeter Torx/Pentalobe', basis: 'Approximate Dimension' },
            { label: 'Desk Clearance', value: '4× Molded Silicone Feet', basis: 'Verified Standard' },
            { label: 'Air Intake', value: 'Dual Slotted Louver Arrays', basis: 'Illustrative Representation' },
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
    id: 'laptop',
    name: 'Workstation Laptop',
    subtitle: '16-Component Modular Clamshell Architecture',
    classification: {
      modelClass: '16-Inch Performance Workstation Laptop',
      representationNotice: 'Illustrative Engineering Representation',
      approximateDimensions: '~355 × 248 × 16.5 mm scaled clamshell',
      verifiedStandards: 'DDR5 262-Pin SO-DIMM, M.2 2280 PCIe 4.0, M.2 2230 Wi-Fi 6E, Thunderbolt 4 USB-C, eDP 1.4, 99.9 Wh Limit',
      illustrativeNote:
        'Combines verified industry-standard socketed modules (SO-DIMM, M.2, USB-C) with illustrative dual-processor heatpipe layout.',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(4.15, 3.6, 4.95),
    defaultCameraTarget: new THREE.Vector3(0, 1.85, -0.15),
    dispose: () => factory.disposeAll(),
  };
}
