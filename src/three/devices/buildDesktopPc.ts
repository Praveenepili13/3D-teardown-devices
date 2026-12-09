import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createRoundedFrameGeometry,
  createRoundedRectPlate,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import {
  createBatteryLabelTexture,
  createPcbTexture,
  createSiliconDieTexture,
} from '../textures';

export function buildDesktopPc(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 1.9, 0);

  const parts: BuiltPart[] = [];
  const W = 1.68;
  const H = 3.15;
  const D = 2.75;

  // 1. Outer Side Panel (Tempered Glass) (Shell)
  {
    const group = new THREE.Group();
    group.position.set(-W / 2 + 0.005, 0, 0);

    const glass = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.03, H - 0.14, D - 0.14)),
      factory.glass(0x94a3b8, 0.28, 1.52)
    );
    group.add(glass);

    const borderMat = factory.mattePlastic(0x090d14, 0.45);
    const frameGeo = factory.trackDisposable(
      createRoundedFrameGeometry(D - 0.02, H - 0.02, 0.04, 0.075, 0.042, 0.004, 0.004, 8)
    );
    frameGeo.rotateY(Math.PI / 2);
    group.add(new THREE.Mesh(frameGeo, borderMat));

    const screwMat = factory.metal(0x94a3b8, 0.22, 0.94);
    for (const [sy, sz] of [
      [H / 2 - 0.14, D / 2 - 0.14],
      [H / 2 - 0.14, -D / 2 + 0.14],
      [-H / 2 + 0.14, D / 2 - 0.14],
      [-H / 2 + 0.14, -D / 2 + 0.14],
    ]) {
      const thumb = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 14)),
        screwMat
      );
      thumb.rotation.z = Math.PI / 2;
      thumb.position.set(-0.02, sy, sz);
      group.add(thumb);
    }

    parts.push(
      finalizePart(
        {
          id: 'pc-side-panel',
          layerIndex: 1,
          name: 'Tempered Glass Outer Side Panel',
          category: 'Protective Exterior',
          parentAssembly: 'ATX Tower Enclosure',
          material: '4 mm Tempered Safety Glass + Ceramic Frit Border',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Seals side airflow channel across GPU/CPU while providing crystal-clear inspection of internal component state.',
          workingPrinciple:
            'Heat-strengthened tempered glass maintains positive front-to-back static pressure channeling without rattling.',
          connectedTo:
            'Hooks onto the lower chassis lip and secures at the rear edge via 2 captive thumbscrews.',
          engineeringImportance:
            'Prevents warm GPU exhaust from recirculating out the side and blocks dust ingress.',
          realWorldApplications: ['Showcase ATX tower workstations', 'Clean-room equipment windows'],
          engineeringExplanation:
            'Never rest tempered glass edges directly on ceramic tile floors—residual surface tension can shatter the pane.',
          failureModes: [
            'Spontaneous corner shatter from tile contact on edge',
            'Peeling rubber grommet bushings around mount pegs',
          ],
          technicalFacts: ['4 mm tempered glass provides ~4× bending strength over annealed glass'],
          teardownStepNote: 'Loosen the 2 rear captive thumbscrews and lift the tempered glass panel straight outward.',
          specs: [
            { label: 'Glass Thickness', value: '~4.0 mm Tempered', basis: 'Approximate Dimension' },
            { label: 'Retention', value: 'Tool-Free Ball Studs', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(-1.85, 0, 0),
        factory
      )
    );
  }

  // 2. Front and Top Housing (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0);

    const fasciaMat = factory.mattePlastic(0x161b26, 0.52);
    const meshMat = factory.mattePlastic(0x090d14, 0.85);

    const frontCover = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(W, H, 0.1, 0.06, 0.01, 0.01)),
      fasciaMat
    );
    frontCover.position.set(0, 0, D / 2 + 0.05);
    group.add(frontCover);

    const frontGrille = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W - 0.22, H - 0.42, 0.025)),
      meshMat
    );
    frontGrille.position.set(0, 0.05, D / 2 + 0.095);
    group.add(frontGrille);

    const topCover = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(W, 0.1, D, 0.06, 0.01, 0.01)),
      fasciaMat
    );
    topCover.position.set(0, H / 2 + 0.05, 0);
    group.add(topCover);

    const topGrille = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W - 0.28, 0.025, D - 0.36)),
      meshMat
    );
    topGrille.position.set(0, H / 2 + 0.095, -0.05);
    group.add(topGrille);

    // Mitered L-corner cap joining front and top shrouds seamlessly
    const miterBridge = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W - 0.02, 0.1, 0.11)),
      fasciaMat
    );
    miterBridge.position.set(0, H / 2 + 0.048, D / 2 + 0.048);
    group.add(miterBridge);

    parts.push(
      finalizePart(
        {
          id: 'pc-front-top-housing',
          layerIndex: 2,
          name: 'Front & Top Perforated Bezel Housing',
          category: 'Airflow Fascia',
          parentAssembly: 'ATX Tower Enclosure',
          material: 'Stamped Steel Grille Mesh + ABS Snap Sub-Frame',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Frames cool front intake airflow and upper exhaust ventilation while guarding internal fan blades.',
          workingPrinciple:
            'High open-area perforation (>55%) minimizes static pressure drop across front intake fans.',
          connectedTo:
            'Ball-stud clips snap onto the front and top flanges of the steel ATX main chassis.',
          engineeringImportance:
            'Unrestricted front mesh lowers GPU & VRM core temperatures by 8–15 °C compared to solid sealed fronts.',
          realWorldApplications: ['High-airflow workstation cases', 'Rackmount server intake bezels'],
          engineeringExplanation:
            'Chamfered intake frames guide cool room air directly across the 3 front intake fans.',
          failureModes: [
            'Broken nylon ball-stud clips from rough panel yanking',
            'Dust-caked front bezel grilles starving intake airflow',
          ],
          technicalFacts: ['Open-mesh perforation maximizes fan CFM throughput'],
          teardownStepNote: 'Pull the front airflow bezel forward and lift the top shroud upward from its ball clips.',
          specs: [
            { label: 'Ventilation', value: 'High-Airflow Perforated Mesh', basis: 'Illustrative Representation' },
            { label: 'Mount Style', value: 'Snap Ball-Stud Frame', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0.85, 1.4),
        factory
      )
    );
  }

  // 3. Dust Filters and Mesh
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0);

    const filterMat = factory.rubber(0x0b0e14, 0.9);
    const topFilter = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W - 0.24, 0.018, D - 0.4)),
      filterMat
    );
    topFilter.position.set(0, H / 2 - 0.01, -0.05);
    group.add(topFilter);

    const frontFilter = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W - 0.24, H - 0.55, 0.018)),
      filterMat
    );
    frontFilter.position.set(0, 0.1, D / 2 - 0.02);
    group.add(frontFilter);

    parts.push(
      finalizePart(
        {
          id: 'pc-dust-filters',
          layerIndex: 3,
          name: 'Magnetic Nylon Intake & Exhaust Dust Filters',
          category: 'Filtration & Maintenance',
          parentAssembly: 'Airflow Fascia',
          material: 'Fine Woven Nylon Mesh + Flexible Magnetic Perimeter Strips',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Captures airborne lint and pet hair before particles build insulating blankets across GPU fins and motherboard VRMs.',
          workingPrinciple:
            'Anisotropic magnetic rubber strips cling flush to steel tower openings for instant slide-out rinsing.',
          connectedTo:
            'Magnetically seated behind the front intake bezel and recessed top chassis exhaust bay.',
          engineeringImportance:
            'Maintains steady cooling efficiency over months without clogged CPU fin stacks.',
          realWorldApplications: ['Tool-free magnetic equipment filters', 'Positive-pressure clean enclosures'],
          engineeringExplanation:
            'Pairing filtered front intakes with positive internal case pressure pushes air out unfiltered gaps rather than sucking dust inward.',
          failureModes: [
            'Neglected clogged nylon filter starving pump/GPU cooling',
            'Warped magnetic border strip near hot exhaust vents',
          ],
          technicalFacts: ['Fine woven nylon mesh balances particulate capture against static airflow drag'],
          teardownStepNote: 'Peel away the magnetic top exhaust screen and slide out the front nylon dust filter.',
          specs: [
            { label: 'Attachment', value: 'Magnetic Quick-Clean Strips', basis: 'Illustrative Representation' },
            { label: 'Locations', value: 'Front Intake + Top Exhaust', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.65, 1.35, 0.75),
        factory
      )
    );
  }

  // 4. Main Chassis
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0);

    const steelMat = factory.metal(0x1e293b, 0.46, 0.75);
    // Internal ATX motherboard tray
    const moboTray = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.05, H - 0.08, D - 0.08)),
      steelMat
    );
    moboTray.position.set(W / 2 - 0.22, 0, 0);
    group.add(moboTray);

    // Full right-side stamped steel cable-chamber wall closing right perimeter
    const rightSideWall = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.04, H, D)),
      steelMat
    );
    rightSideWall.position.set(W / 2 - 0.02, 0, 0);
    group.add(rightSideWall);

    // Rear panel with I/O and PCIe slots spanning full outer corners
    const rearPanel = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W, H, 0.05)),
      steelMat
    );
    rearPanel.position.set(0, 0, -D / 2 + 0.025);
    group.add(rearPanel);

    // Top & Bottom decks spanning full corner perimeter
    const topDeck = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W, 0.05, D)),
      steelMat
    );
    topDeck.position.set(0, H / 2 - 0.025, 0);
    const botDeck = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W, 0.05, D)),
      steelMat
    );
    botDeck.position.set(0, -H / 2 + 0.025, 0);
    group.add(topDeck, botDeck);

    // 4 Vertical steel C-pillar corner posts eliminating open corner seams
    const pillarGeo = factory.trackDisposable(new THREE.BoxGeometry(0.085, H, 0.085));
    for (const [px, pz] of [
      [-W / 2 + 0.042, D / 2 - 0.042],
      [W / 2 - 0.042, D / 2 - 0.042],
      [-W / 2 + 0.042, -D / 2 + 0.042],
      [W / 2 - 0.042, -D / 2 + 0.042],
    ]) {
      const pillar = new THREE.Mesh(pillarGeo, steelMat);
      pillar.position.set(px, 0, pz);
      group.add(pillar);
    }

    // PSU basement shroud
    const shroud = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W - 0.24, 0.035, D - 0.12)),
      steelMat
    );
    shroud.position.set(-0.08, -H / 2 + 0.85, 0);
    group.add(shroud);

    parts.push(
      finalizePart(
        {
          id: 'pc-chassis',
          layerIndex: 4,
          name: 'SECC Steel ATX Tower Main Chassis & Shroud',
          category: 'Structural Frame',
          parentAssembly: 'Core Skeleton',
          material: '0.8 mm Powder-Coated SECC Galvanized Steel',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Anchors ATX motherboard standoffs, 7 PCIe expansion brackets, lower PSU chamber, and radiator mounts into a rigid ground cage.',
          workingPrinciple:
            'Rolled steel hems and right-side cable-routing cutouts keep heavy tower heatsinks rigid while grounding all expansion I/O plates.',
          connectedTo:
            'Supports every internal PC subsystem directly or via brass motherboard standoffs.',
          engineeringImportance:
            'Compartmentalized PSU basement shroud isolates power supply heat and cable clutter from main GPU airflow.',
          realWorldApplications: ['ATX desktop workstations', 'Industrial tower enclosures'],
          engineeringExplanation:
            'Standardized ATX mounting spacing guarantees cross-compatibility across decades of motherboards, PSUs, and GPUs.',
          failureModes: [
            'Bent PCIe slot retention bars from heavy GPUs without sag support',
            'Stripped 6-32 steel standoff threads',
          ],
          technicalFacts: ['Follows Intel ATX specification for motherboard I/O shield and PCIe slot pitch'],
          teardownStepNote: 'Inspect the riveted SECC steel ATX skeleton, PSU basement shroud, and rear PCIe slots.',
          specs: [
            { label: 'Form Standard', value: 'ATX Mid-Tower (7 PCIe Slots)', basis: 'Verified Standard' },
            { label: 'Sheet Gauge', value: '~0.8 mm SECC Steel', basis: 'Approximate Dimension' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0.45, 0, -0.35),
        factory
      )
    );
  }

  // 5. Power Supply Unit (PSU)
  {
    const group = new THREE.Group();
    group.position.set(-0.06, -H / 2 + 0.44, -D / 2 + 0.65);

    const psuBox = new THREE.Mesh(
      createRoundedRectPlate(1.05, 0.62, 1.15, 0.03, 0.006, 0.006),
      factory.mattePlastic(0x0f172a, 0.55)
    );
    group.add(psuBox);

    const grille = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 24)),
      factory.metal(0x64748b, 0.3, 0.88)
    );
    grille.position.y = 0.315;
    group.add(grille);

    const plugMat = factory.mattePlastic(0x0284c7, 0.4);
    for (let i = 0; i < 4; i++) {
      const sock = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.14, 0.04)),
        plugMat
      );
      sock.position.set(-0.32 + i * 0.21, -0.1, 0.58);
      group.add(sock);
    }

    parts.push(
      finalizePart(
        {
          id: 'pc-psu',
          layerIndex: 5,
          name: '850W Modular ATX Switching Power Supply (PSU)',
          category: 'Power Conversion',
          parentAssembly: 'Lower Power Bay',
          material: 'Active PFC Switching Topology + 120 mm FDB Fan + Steel Casing',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Rectifies and converts 100–240 V AC mains into tightly regulated +12 V, +5 V, and +3.3 V DC rails for all PC hardware.',
          workingPrinciple:
            'Active Power Factor Correction boosts AC mains to ~400V DC bus, chopped at high frequency through isolation transformers and DC-DC buck stages.',
          connectedTo:
            'Bolts to the lower rear chassis bay via 4× #6-32 screws and outputs to modular 24-pin ATX and 12VHPWR cables.',
          engineeringImportance:
            '80 PLUS Gold/Platinum efficiency (>90%) minimizes heat dump while OPP/OCP circuits save motherboards during shorts.',
          realWorldApplications: ['Workstation DC power distribution', 'High-transient GPU power delivery'],
          engineeringExplanation:
            'WARNING: High-voltage primary electrolytic bulk capacitors retain lethal ~400V DC charges even unplugged—never open sealed PSU cans without discharge safety.',
          failureModes: [
            'Failed cooling fan bearing causing thermal shutdown under gaming load',
            'Dried high-voltage bulk electrolytic capacitors causing ripple instability',
          ],
          technicalFacts: ['ATX 3.0 spec tolerates 2× transient GPU power spikes up to 100 µs'],
          teardownStepNote: 'Unscrew the 4 rear PSU mounting bolts and slide the modular PSU out of the lower shroud.',
          specs: [
            { label: 'Form Factor', value: 'ATX PS2 (150 × 86 mm)', basis: 'Verified Standard' },
            { label: 'Output Class', value: '850W +12V Single-Rail', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.65, -0.85, -0.95),
        factory
      )
    );
  }

  // 6. Motherboard (ATX)
  {
    const group = new THREE.Group();
    group.position.set(W / 2 - 0.34, 0.35, -0.12);

    const pcbTex = createPcbTexture(maxAnisotropy, '#090d16', '#334155', '#fbbf24');
    const mobo = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.045, 1.98, 1.65)),
      factory.texturedPbr(pcbTex, 0.38, 0.25)
    );
    group.add(mobo);

    const vrmSink = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.65, 0.22)),
      factory.metal(0x475569, 0.28, 0.92)
    );
    vrmSink.position.set(-0.08, 0.45, -0.58);
    group.add(vrmSink);

    const pcieMat = factory.metal(0xe2e8f0, 0.2, 0.94);
    for (const py of [-0.15, -0.55]) {
      const slot = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.06, 0.68)),
        pcieMat
      );
      slot.position.set(-0.05, py, -0.15);
      group.add(slot);
    }

    const rearIo = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.22, 1.05, 0.24)),
      factory.metal(0x334155, 0.35, 0.85)
    );
    rearIo.position.set(-0.1, 0.32, -0.72);
    group.add(rearIo);

    parts.push(
      finalizePart(
        {
          id: 'pc-motherboard',
          layerIndex: 6,
          name: 'ATX Workstation Motherboard & VRM Stack',
          category: 'System Backbone',
          parentAssembly: 'Main Compute Plane',
          material: '8-Layer Low-Loss FR-4 + 16-Phase DrMOS VRM + Steel PCIe Slots',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Interconnects the LGA CPU socket, DDR5 channels, PCIe x16 graphics lanes, M.2 NVMe buses, chipset PCH, and rear I/O.',
          workingPrinciple:
            'Multi-phase synchronous buck VRMs step +12V down to ~1.2V at >150 A while impedance-controlled differential pairs route PCIe 4.0/5.0 signals.',
          connectedTo:
            'Screws onto 9 brass ATX standoffs inside the steel main chassis tray.',
          engineeringImportance:
            'Heavy copper planes and extruded aluminum VRM blocks keep power-stage MOSFETs well under 100 °C.',
          realWorldApplications: ['Desktop workstation compute', 'Multi-lane PCIe expansion backplanes'],
          engineeringExplanation:
            'Steel armor wraps around primary PCIe x16 slots reinforce shear strength against heavy triple-slot graphics cards.',
          failureModes: [
            'Bent gold LGA CPU socket pins during careless installation',
            'Dead CMOS CR2032 coin battery causing BIOS configuration loss',
          ],
          technicalFacts: ['Standard ATX 305 × 244 mm mounting grid uses 9 grounded brass standoffs'],
          teardownStepNote: 'Unplug all ATX power/data harnesses and remove the 9 motherboard standoff screws.',
          specs: [
            { label: 'Form Standard', value: 'ATX (305 × 244 mm)', basis: 'Verified Standard' },
            { label: 'Expansion Bus', value: 'PCIe 4.0/5.0 ×16 + M.2', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.35, 0.25, 0),
        factory
      )
    );
  }

  // 7. CPU
  {
    const group = new THREE.Group();
    group.position.set(W / 2 - 0.42, 0.62, -0.05);

    const pkg = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.028, 0.34, 0.34)),
      factory.mattePlastic(0x065f46, 0.4)
    );
    group.add(pkg);

    const ihs = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.032, 0.28, 0.28)),
      factory.metal(0xe2e8f0, 0.14, 0.96, 0.5)
    );
    ihs.position.x = -0.018;
    group.add(ihs);

    parts.push(
      finalizePart(
        {
          id: 'pc-cpu',
          layerIndex: 7,
          name: 'Multi-Core Desktop LGA CPU Processor',
          category: 'Primary Compute Silicon',
          parentAssembly: 'ATX Motherboard',
          material: 'Multi-Chiplet Silicon + Organic Substrate + Nickel-Copper IHS',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Executes OS kernels, application threads, memory control, and PCIe lane arbitration across multi-gigahertz P/E cores.',
          workingPrinciple:
            'Soldered indium TIM bonds tiny high-density chiplets directly beneath the thick nickel-plated copper Integrated Heat Spreader.',
          connectedTo:
            'Clamped into the zero-insertion-force LGA motherboard socket retention arm.',
          engineeringImportance:
            'Extreme power density (>150 W across <200 mm²) requires flat micron-level thermal paste contact to the cooler coldplate.',
          realWorldApplications: ['3D rendering & compiling', 'High-IPC workstation compute'],
          engineeringExplanation:
            'Bottom gold contact pads mate with >1,700 tiny spring pins in the LGA motherboard socket without fragile pins on the chip itself.',
          failureModes: [
            'Thermal paste pump-out dry spots raising core delta-T',
            'Socket pin damage if dropped unevenly into LGA tray',
          ],
          technicalFacts: ['Nickel-plated copper IHS protects delicate bare silicon dies from uneven cooler pressure'],
          teardownStepNote: 'Unlatch the stainless ILM retention arm and lift the CPU squarely by its edges.',
          specs: [
            { label: 'Socket Package', value: 'LGA Land Grid Array', basis: 'Verified Standard' },
            { label: 'Heat Spreader', value: 'Nickel-Plated Copper IHS', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.75, 0.55, 0),
        factory
      )
    );
  }

  // 8. CPU Cooling System
  {
    const group = new THREE.Group();
    group.position.set(W / 2 - 0.72, 0.62, -0.05);

    const finGeo = factory.trackDisposable(new THREE.BoxGeometry(0.45, 0.015, 0.56));
    const finMat = factory.metal(0x94a3b8, 0.25, 0.92);
    const fins: InstanceTransform[] = [];
    for (let i = 0; i < 18; i++) {
      fins.push({ x: 0, y: -0.26 + i * 0.032, z: 0 });
    }
    group.add(buildInstancedMesh(finGeo, finMat, fins));

    const pipeMat = factory.metal(0xc2410c, 0.22, 0.94);
    for (const pz of [-0.14, 0, 0.14]) {
      const pipe = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 12)),
        pipeMat
      );
      pipe.position.set(0.05, 0, pz);
      group.add(pipe);
    }

    const coolerFan = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.54, 0.54, 0.12)),
      factory.mattePlastic(0x0f172a, 0.55)
    );
    coolerFan.position.set(0, 0, 0.34);
    group.add(coolerFan);

    parts.push(
      finalizePart(
        {
          id: 'pc-cpu-cooler',
          layerIndex: 8,
          name: 'Copper Heatpipe Tower CPU Cooler & PWM Fan',
          category: 'Thermal Management',
          parentAssembly: 'Main Compute Plane',
          material: 'Sintered Copper Heatpipes + 18 Aluminum Fins + 120 mm PWM Fan',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Wicks up to 220W+ of concentrated CPU heat rapidly away from the IHS and dissipates it across high-surface-area fin stacks.',
          workingPrinciple:
            'Two-phase vacuum heatpipes vaporize working fluid at the copper coldplate, condense it inside cool aluminum fins, and wick liquid back by capillary sintered copper.',
          connectedTo:
            'Bolts with spring tension screws to a rear CPU socket backplate and plugs into the CPU_FAN 4-pin PWM header.',
          engineeringImportance:
            'Allows modern multi-core processors to sustain boost clocks continuously without thermal throttling.',
          realWorldApplications: ['High-TDP workstation air cooling', 'Two-phase vapor heatpipe sinks'],
          engineeringExplanation:
            'Spring-loaded mounting screws calibrate coldplate pressure while 4-pin PWM speed curves balance acoustic silence with heat rejection.',
          failureModes: [
            'Dried thermal compound increasing core temperature 10–15 °C',
            'Dust mats choking front fin stack inlets',
          ],
          technicalFacts: ['4-pin PWM connector supports tachometer RPM feedback + 25 kHz duty cycle control'],
          teardownStepNote: 'Unclip the 120 mm PWM fan and alternate loosening both spring-loaded tower screws.',
          specs: [
            { label: 'Fan Interface', value: '4-Pin PWM Control', basis: 'Verified Standard' },
            { label: 'Heat Transfer', value: 'Two-Phase Sintered Heatpipes', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-1.18, 0.55, 0.25),
        factory
      )
    );
  }

  // 9. RAM Modules
  {
    const group = new THREE.Group();
    group.position.set(W / 2 - 0.52, 0.62, 0.42);

    const stickMat = factory.metal(0x334155, 0.24, 0.9);
    const rgbBarMat = factory.emissive(0x0284c7, 0x38bdf8, 1.0);
    for (let i = 0; i < 4; i++) {
      const stick = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.62, 0.032)),
        stickMat
      );
      stick.position.z = -0.09 + i * 0.06;
      group.add(stick);

      const bar = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.03, 0.58, 0.028)),
        rgbBarMat
      );
      bar.position.set(-0.125, 0, -0.09 + i * 0.06);
      group.add(bar);
    }

    parts.push(
      finalizePart(
        {
          id: 'pc-ram',
          layerIndex: 9,
          name: 'Quad-Slot DDR5 UDIMM Memory Modules',
          category: 'System Memory',
          parentAssembly: 'ATX Motherboard',
          material: 'Anodized Aluminum Heatspreaders + 8-Layer PCB + DDR5 DRAM Dies',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Supplies high-speed dual-channel volatile working memory (DRAM) for OS processes, datasets, and 3D buffers.',
          workingPrinciple:
            'DDR5 modules move voltage regulation (PMIC) directly onto each stick and split the 64-bit bus into two independent 32-bit sub-channels.',
          connectedTo:
            'Vertical 288-pin keyed DIMM latches right next to the CPU socket on the ATX motherboard.',
          engineeringImportance:
            'Populating matched dual-channel slots doubles peak memory bandwidth for CPU cores.',
          realWorldApplications: ['High-capacity workstation RAM', 'Data-intensive simulation caches'],
          engineeringExplanation:
            'Center alignment notch physically differs from DDR4 to block incompatible high-voltage insertion.',
          failureModes: [
            'Incomplete latch seating causing no-POST memory training beep/LED errors',
            'XMP/EXPO profile instability across 4 mismatched kits',
          ],
          technicalFacts: ['288-pin DDR5 UDIMM moves 5V->1.1V PMIC regulation directly onto each module'],
          teardownStepNote: 'Flip open the top retention latches and pull all four DDR5 modules cleanly outward.',
          specs: [
            { label: 'Pin Standard', value: '288-Pin DDR5 UDIMM', basis: 'Verified Standard' },
            { label: 'Operating Voltage', value: '1.1 V VDD On-DIMM PMIC', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.95, 0.55, 0.65),
        factory
      )
    );
  }

  // 10. Graphics Card (GPU)
  {
    const group = new THREE.Group();
    group.position.set(W / 2 - 0.66, -0.22, -0.05);

    const shroud = new THREE.Mesh(
      createRoundedRectPlate(0.62, 0.24, 1.48, 0.04, 0.008, 0.008),
      factory.mattePlastic(0x111827, 0.48)
    );
    group.add(shroud);

    const backplate = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.6, 0.02, 1.46)),
      factory.metal(0x475569, 0.28, 0.92)
    );
    backplate.position.y = 0.13;
    group.add(backplate);

    const fanMat = factory.metal(0x334155, 0.35, 0.85);
    for (const fz of [-0.46, 0, 0.46]) {
      const rotor = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 20)),
        fanMat
      );
      rotor.position.set(0, -0.12, fz);
      group.add(rotor);
    }

    parts.push(
      finalizePart(
        {
          id: 'pc-gpu',
          layerIndex: 10,
          name: 'Triple-Fan Discrete PCIe Graphics Card (GPU)',
          category: 'Parallel Accelerator',
          parentAssembly: 'PCIe Expansion Plane',
          material: '4nm Parallel GPU Die + GDDR6 VRAM + Vapor Fin Cooler + Backplate',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Accelerates real-time 3D shading, ray tracing, video encode/decode, and tensor matrix workloads.',
          workingPrinciple:
            'Thousands of parallel arithmetic ALUs read high-bandwidth VRAM over wide buses while axial fans exhaust 200–450W heat across copper heatpipes.',
          connectedTo:
            'Locks horizontally into the primary PCIe x16 slot, bolts to 2–3 rear chassis slots, and draws 12V via 12VHPWR/8-pin leads.',
          engineeringImportance:
            'Dedicated cooling shroud and rigid aluminum backplate prevent PCB warp along long heavy coolers.',
          realWorldApplications: ['3D CAD & Unreal rendering', 'Local AI model acceleration'],
          engineeringExplanation:
            'Always release the right-side plastic PCIe slot latch and remove rear thumbscrews before pulling the card vertically out.',
          failureModes: [
            'PCIe slot solder crack from heavy unsupported corner sag',
            'Partially seated 12VHPWR power plug overheating',
          ],
          technicalFacts: ['Connects via 16 high-speed differential PCIe lanes at slot edge'],
          teardownStepNote: 'Unplug the GPU power cable, release the PCIe latch, and pull the triple-fan card straight out.',
          specs: [
            { label: 'Slot Standard', value: 'PCIe x16 Generation 4/5', basis: 'Verified Standard' },
            { label: 'Thermal Solution', value: 'Triple-Axial Flow-Through', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-1.35, -0.15, 0.1),
        factory
      )
    );
  }

  // 11. SSD Storage (M.2 NVMe)
  {
    const group = new THREE.Group();
    group.position.set(W / 2 - 0.39, 0.12, 0.08);

    const ssdPcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.025, 0.14, 0.48)),
      factory.mattePlastic(0x064e3b, 0.45)
    );
    group.add(ssdPcb);

    const sink = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.055, 0.15, 0.48)),
      factory.metal(0x64748b, 0.25, 0.9)
    );
    sink.position.x = -0.04;
    group.add(sink);

    parts.push(
      finalizePart(
        {
          id: 'pc-ssd',
          layerIndex: 11,
          name: 'M.2 2280 NVMe Solid-State Drive & Heatsink',
          category: 'High-Speed Storage',
          parentAssembly: 'ATX Motherboard',
          material: '22×80 mm M.2 PCB + PCIe Controller + Extruded Aluminum Shield',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Delivers multi-gigabyte-per-second OS boot and asset streaming directly over 4 dedicated PCIe lanes.',
          workingPrinciple:
            'NVMe command queues map straight over PCIe without legacy SATA bottlenecks while thermal pads cool high-speed flash controllers.',
          connectedTo:
            'Keys into the horizontal M.2 M-key motherboard connector and screws down at the 80 mm standoff.',
          engineeringImportance:
            'Eliminates 2.5" cables completely and sustains 5,000–7,400+ MB/s sequential throughput.',
          realWorldApplications: ['Scratch disks for 4K video', 'Zero-cable boot drives'],
          engineeringExplanation:
            'Controller ASICs run hot (~70–80 °C) under heavy writes, whereas NAND flash actually prefers staying warm around 45–60 °C.',
          failureModes: [
            'Peeling protective plastic left on heatsink thermal pad',
            'Lost tiny M2×3 mm standoff retention screw',
          ],
          technicalFacts: ['M.2 2280 code specifies precisely 22 mm width by 80 mm length'],
          teardownStepNote: 'Unscrew the M.2 heatsink bar and lift the 2280 NVMe stick upward at 20°.',
          specs: [
            { label: 'Form Standard', value: 'M.2 2280 M-Key (22×80 mm)', basis: 'Verified Standard' },
            { label: 'Protocol', value: 'NVMe over PCIe x4', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.85, 0.1, 0.2),
        factory
      )
    );
  }

  // 12. Hard Disk Assembly (Optional 3.5" SATA Bay)
  {
    const group = new THREE.Group();
    group.position.set(0.02, -H / 2 + 0.44, 0.65);

    const hddBody = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.65, 0.22, 0.92)),
      factory.metal(0x94a3b8, 0.26, 0.92)
    );
    group.add(hddBody);

    const platterHub = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 24)),
      factory.metal(0xe2e8f0, 0.1, 0.98)
    );
    platterHub.position.set(0, 0.11, -0.05);
    group.add(platterHub);

    parts.push(
      finalizePart(
        {
          id: 'pc-hdd',
          layerIndex: 12,
          name: '3.5" SATA Mechanical Hard Disk Drive (Optional)',
          category: 'Bulk Archive Storage',
          parentAssembly: 'Lower Drive Cage (Optional)',
          material: 'Die-Cast Aluminum Deck + Magnetic Platters + Voice-Coil Actuator',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Provides economical multi-terabyte cold backup and bulk media archive capacity in towers equipped with 3.5" bays.',
          workingPrinciple:
            'A brushless fluid-bearing spindle spins aluminum/glass platters at 5,400–7,200 RPM while GMR heads fly nanometers above tracks.',
          connectedTo:
            'Rubber-grommet tray locks inside the lower front drive bay with SATA data + SATA 15-pin power.',
          engineeringImportance:
            'Complements fast NVMe boot drives with high TB-per-dollar capacity (omitted in all-SSD compact builds).',
          realWorldApplications: ['Bulk media libraries', 'Automated local backups'],
          engineeringExplanation:
            'Never bump or tilt a spinning mechanical HDD; head-to-platter contact causes fatal head crash.',
          failureModes: [
            'Spindle motor stiction or clicking voice-coil actuator arm',
            'Shock-induced bad sector scratches during shipping',
          ],
          technicalFacts: ['3.5-inch SATA bay standard with rubber isolation grommets to absorb hum'],
          teardownStepNote: 'Squeeze the tool-free lower drive caddy tabs and slide the 3.5" SATA HDD forward.',
          specs: [
            { label: 'Applicability', value: 'Optional Bulk Bay (3.5" SATA)', basis: 'Verified Standard' },
            { label: 'Interface', value: 'SATA 6 Gbps + 15-Pin Power', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.75, -0.65, 0.75),
        factory
      )
    );
  }

  // 13. Case Cooling Fans
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0);

    const frameMat = factory.mattePlastic(0x0f172a, 0.55);
    const ringMat = factory.emissive(0x0284c7, 0x38bdf8, 0.9);
    const fanCoords: Array<[number, number, number]> = [
      [0, 0.88, D / 2 - 0.14],
      [0, 0.12, D / 2 - 0.14],
      [0, -0.64, D / 2 - 0.14],
      [0, 0.56, -D / 2 + 0.14],
    ];
    for (const [fx, fy, fz] of fanCoords) {
      const box = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.72, 0.72, 0.15)),
        frameMat
      );
      box.position.set(fx, fy, fz);
      group.add(box);

      const halo = new THREE.Mesh(
        factory.trackDisposable(new THREE.TorusGeometry(0.28, 0.022, 10, 28)),
        ringMat
      );
      halo.position.set(fx, fy, fz + (fz > 0 ? 0.08 : -0.08));
      group.add(halo);
    }

    parts.push(
      finalizePart(
        {
          id: 'pc-case-fans',
          layerIndex: 13,
          name: 'Quad 120 mm Intake & Rear Exhaust Case Fans',
          category: 'Chassis Airflow',
          parentAssembly: 'Thermal Loop',
          material: 'PBT Blades + Fluid Dynamic Bearings + Addressable LED Halos',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Forces cool room air past drives, GPU, and VRMs from front-to-back while sweeping heated exhaust cleanly out the rear.',
          workingPrinciple:
            '3 front intake fans outnumber 1 rear exhaust fan, maintaining slight positive internal pressure to expel heat through rear vents.',
          connectedTo:
            'Screws onto chassis rails via standard 105 mm 120-fan patterns and daisy-chains to motherboard SYS_FAN headers.',
          engineeringImportance:
            'Fluid dynamic bearings remain acoustically quiet across 50,000+ continuous running hours.',
          realWorldApplications: ['Positive-pressure tower cooling', 'Quiet workstation ventilation'],
          engineeringExplanation:
            'Curved stator struts behind the hub straighten turbulent rotor swirl into focused laminar airflow.',
          failureModes: [
            'Sleeve bearing dry-out buzzing at low PWM speeds',
            'Torn daisy-chain ARGB jumper leads',
          ],
          technicalFacts: ['120 mm case fan standard mounts on 105 × 105 mm screw hole spacing'],
          teardownStepNote: 'Unplug the SYS_FAN PWM headers and unscrew the 3 front intake and 1 rear exhaust fans.',
          specs: [
            { label: 'Fan Size Class', value: '4× 120 mm PWM Standard', basis: 'Verified Standard' },
            { label: 'Flow Topology', value: '3× Intake / 1× Rear Exhaust', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.25, 1.05),
        factory
      )
    );
  }

  // 14. Front I/O Connectors
  {
    const group = new THREE.Group();
    group.position.set(-0.35, H / 2 - 0.14, D / 2 - 0.12);

    const ioBar = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.75, 0.1, 0.2)),
      factory.mattePlastic(0x064e3b, 0.45)
    );
    group.add(ioBar);

    const pwrBtn = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 16)),
      factory.emissive(0xe2e8f0, 0x38bdf8, 0.85)
    );
    pwrBtn.position.set(-0.24, 0.06, 0);
    group.add(pwrBtn);

    const portMat = factory.metal(0xcbd5e1, 0.2, 0.94);
    for (const px of [0.02, 0.18, 0.3]) {
      const p = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.1, 0.06, 0.12)),
        portMat
      );
      p.position.set(px, 0.05, 0);
      group.add(p);
    }

    parts.push(
      finalizePart(
        {
          id: 'pc-front-io',
          layerIndex: 14,
          name: 'Front I/O Module (USB-C, USB-A, Audio & Power)',
          category: 'User Interface',
          parentAssembly: 'Top-Front Bezel',
          material: 'Daughterboard PCB + Tactile Power Switch + USB 3.2 Ports',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Puts convenient top-front USB-C, USB-A 3.2, headphone/mic jacks, and the momentary ATX power switch within arm’s reach.',
          workingPrinciple:
            'Pressing the power button momentarily shorts the motherboard PWR_SW pins to ground, signaling the Super-I/O chip to pull PSU PS_ON# low.',
          connectedTo:
            'Bolted beneath the top-front chassis ledge and wired down the right tray to motherboard USB 3.2 Key-A and F_PANEL headers.',
          engineeringImportance:
            'High-speed USB 3.2 Gen 2x2 Key-A shielded header eliminates dropping under the desk to plug in flash drives.',
          realWorldApplications: ['Desktop workstation convenience I/O', 'ATX power-switch signaling'],
          engineeringExplanation:
            'Momentary low-voltage switch triggers PSU standby +5VSB logic rather than switching AC wall power directly.',
          failureModes: [
            'Loose F_PANEL jumper pins falling off motherboard header',
            'Worn tactile power dome requiring hard double-presses',
          ],
          technicalFacts: ['ATX F_PANEL header uses standard 2.54 mm 9-pin front-panel pinout'],
          teardownStepNote: 'Unplug the shielded USB 3.2 and F_PANEL jumpers from the motherboard and remove the front I/O bar.',
          specs: [
            { label: 'Headers', value: 'USB-C Key-A · USB 3.0 · HD Audio', basis: 'Verified Standard' },
            { label: 'Switch Logic', value: 'Momentary +5VSB Trigger', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.55, 0.95, 0.85),
        factory
      )
    );
  }

  // 15. Power and Data Cables
  {
    const group = new THREE.Group();
    group.position.set(0.28, -0.3, 0.15);

    const cableMat = factory.mattePlastic(0x0f172a, 0.82);
    const accentComb = factory.mattePlastic(0x38bdf8, 0.5);

    const atxBundle = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.06, 0.06, 1.45, 12)),
      cableMat
    );
    atxBundle.position.set(0.25, 0.35, 0.35);
    group.add(atxBundle);

    const gpuBundle = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.045, 0.045, 0.95, 12)),
      cableMat
    );
    gpuBundle.position.set(-0.22, -0.25, 0.18);
    gpuBundle.rotation.z = 0.5;
    group.add(gpuBundle);

    const comb = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.04, 0.16)),
      accentComb
    );
    comb.position.set(0.25, 0.35, 0.35);
    group.add(comb);

    parts.push(
      finalizePart(
        {
          id: 'pc-cables',
          layerIndex: 15,
          name: '24-Pin ATX, 12VHPWR GPU & SATA Harness Bundle',
          category: 'Power & Signal Cabling',
          parentAssembly: 'Right Cable Channel',
          material: '16–18 AWG Tinned Copper + Braided Nylon Sleeving + Nylon Combs',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Routes high-amperage DC rails cleanly behind the motherboard tray and delivers SATA signals without blocking airflow.',
          workingPrinciple:
            'Thick 16 AWG copper conductors keep voltage drop <3% even during 40 A +12V GPU bursts; sense pins verify full plug latching.',
          connectedTo:
            'Bridges PSU modular plugs cleanly through rubber grommets to motherboard 24-pin, 8-pin EPS, and GPU connectors.',
          engineeringImportance:
            'Clean cable routing behind the steel tray prevents turbulence pockets inside the front-to-back wind tunnel.',
          realWorldApplications: ['High-current DC harnesses', 'Server rack power routing'],
          engineeringExplanation:
            'WARNING: Modular PSU pinouts at the power supply side are NOT standardized across brands—only reuse matching manufacturer cables.',
          failureModes: [
            'High contact resistance burns from partially inserted GPU power connectors',
            'Mixing incompatible modular PSU cables causing instant short circuits',
          ],
          technicalFacts: ['24-pin ATX main connector supplies +3.3V, +5V, +12V, +5VSB, and PS_ON#'],
          teardownStepNote: 'Release the locking clips on the 24-pin ATX, 8-pin EPS, and GPU power harnesses.',
          specs: [
            { label: 'Conductor Gauge', value: '16–18 AWG High-Current', basis: 'Verified Standard' },
            { label: 'Main Plug', value: '24-Pin ATX + 12VHPWR/8-Pin', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.95, -0.35, 0.75),
        factory
      )
    );
  }

  // 16. Feet and Mounting Hardware
  {
    const group = new THREE.Group();
    group.position.set(0, -H / 2 - 0.04, 0);

    const footMat = factory.rubber(0x090b10, 0.9);
    const ringMat = factory.metal(0x94a3b8, 0.25, 0.92);
    const footGeo = factory.trackDisposable(new THREE.CylinderGeometry(0.14, 0.16, 0.1, 20));
    const feetTransforms: InstanceTransform[] = [
      { x: -0.62, y: 0, z: -1.1 },
      { x: 0.62, y: 0, z: -1.1 },
      { x: -0.62, y: 0, z: 1.1 },
      { x: 0.62, y: 0, z: 1.1 },
    ];
    group.add(buildInstancedMesh(footGeo, footMat, feetTransforms));

    const standoffGeo = factory.trackDisposable(new THREE.CylinderGeometry(0.025, 0.025, 0.06, 6));
    const standoffs: InstanceTransform[] = [];
    for (const sy of [1.1, 1.9, 2.7]) {
      for (const sz of [-0.65, 0, 0.65]) {
        standoffs.push({ x: W / 2 - 0.28, y: sy, z: sz, rz: Math.PI / 2 });
      }
    }
    group.add(buildInstancedMesh(standoffGeo, factory.metal(0xd4af37, 0.22, 0.95), standoffs));

    const trimRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.15, 0.014, 8, 20)),
      ringMat
    );
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.set(-0.62, -0.02, 1.1);
    group.add(trimRing);

    parts.push(
      finalizePart(
        {
          id: 'pc-feet-hardware',
          layerIndex: 16,
          name: 'Isolation Case Feet, Brass Standoffs & Fasteners',
          category: 'Mounting & Grounding',
          parentAssembly: 'Chassis Hardware',
          material: 'Damped Rubber Feet + 9× Hex Brass Standoffs + #6-32 / M3 Screws',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Elevates the chassis base for bottom PSU intake clearance, damps fan vibration, and offsets/grounds the motherboard safely.',
          workingPrinciple:
            'Brass hex standoffs create a 6.5 mm air gap behind the motherboard so soldered underside component leads never short onto steel.',
          connectedTo:
            'Feet bolt beneath the chassis base; brass hex standoffs thread directly into ATX tray pattern holes.',
          engineeringImportance:
            'Leaving an extra unused standoff misaligned behind the motherboard can fatally short PCB rear traces.',
          realWorldApplications: ['Vibration-damped enclosures', 'Grounded PCB standoff hardware'],
          engineeringExplanation:
            'PC builders standardize on #6-32 coarse threads for PSU/case/3.5" HDD and M3 fine metric threads for SSDs/optical bays.',
          failureModes: [
            'Shorted motherboard from extra unused brass standoff touching rear traces',
            'Lost rubber foot pads causing steel desk hum',
          ],
          technicalFacts: ['3.5 mm+ bottom case feet elevation lets PSU intake breathe above carpet/desks'],
          teardownStepNote: 'Inspect the 4 bottom isolation tower feet and 9 hex brass motherboard standoffs.',
          specs: [
            { label: 'Standoff Array', value: '9× Hex Brass ATX Spacers', basis: 'Verified Standard' },
            { label: 'Thread Standards', value: '#6-32 UNC & M3 Metric', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -1.15, 0),
        factory
      )
    );
  }

  return {
    id: 'desktop',
    name: 'Desktop PC Tower',
    subtitle: '16 Component Groups · Full ATX Workstation · CPU, GPU, DDR5 & PSU',
    classification: {
      modelClass: 'Modular ATX Mid-Tower Workstation Reference Build',
      representationNotice: '16 separately selectable chassis, airflow, power, silicon, and storage component groups.',
      approximateDimensions: 'Representative ~215 × 450 × 410 mm ATX mid-tower proportions.',
      verifiedStandards: 'ATX Motherboard & PSU Standard, PCIe x16, M.2 2280, 288-Pin DDR5, 120 mm PWM Fan Pitch, #6-32 / M3.',
      illustrativeNote: 'Optional 3.5" SATA HDD cage included alongside primary M.2 NVMe slot to demonstrate hybrid tower storage.',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(-4.5, 3.05, 4.35),
    defaultCameraTarget: new THREE.Vector3(0, 1.9, 0),
    dispose: () => factory.disposeAll(),
  };
}
