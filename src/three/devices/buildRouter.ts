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
  createPcbTexture,
  createSiliconDieTexture,
} from '../textures';

export function buildRouter(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 1.85, 0);

  const parts: BuiltPart[] = [];
  const W = 2.9;
  const D = 2.05;

  // 1. Top Cover (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.115, 0);

    const shellMat = factory.mattePlastic(0x161a24, 0.45);
    const lid = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(W, 0.11, D, 0.14, 0.035, 0.025)),
      shellMat
    );
    group.add(lid);

    // Interlocking downward wrap skirt meeting bottom chassis flush at y = 0
    const topSkirt = new THREE.Mesh(
      factory.trackDisposable(createRoundedFrameGeometry(W, D, 0.14, 0.09, 0.13, 0.012, 0.01, 18)),
      shellMat
    );
    topSkirt.rotation.x = Math.PI / 2;
    topSkirt.position.y = -0.055;
    group.add(topSkirt);

    const ventMat = factory.mattePlastic(0x090b10, 0.8);
    const vent = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W - 0.8, 0.04, D - 0.9)),
      ventMat
    );
    vent.position.y = 0.052;
    group.add(vent);

    parts.push(
      finalizePart(
        {
          id: 'rtr-top-cover',
          layerIndex: 1,
          name: 'Vented Stealth Top Cover Enclosure',
          category: 'Protective Exterior',
          parentAssembly: 'Outer Enclosure',
          material: 'Matte Polycarbonate ABS + Convective Exhaust Louvers',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Channels natural thermal convection upward off the full-board heatsink while remaining RF-transparent to internal/external antennas.',
          workingPrinciple:
            'Angled top louvers exhaust rising warm air smoothly via passive chimney effect without noisy cooling fans.',
          connectedTo:
            'Clips onto the perimeter skirt of the slotted bottom enclosure and secures via base screws.',
          engineeringImportance:
            'Slotted convection airflow avoids dust accumulation from active fans across 24/7 uptime.',
          realWorldApplications: ['24/7 fanless Wi-Fi routers', 'Convective telemetry gateways'],
          engineeringExplanation:
            'Non-conductive ABS enclosure prevents RF signal detuning across internal/external antenna patterns.',
          failureModes: [
            'Overheating throttling if stacked underneath books or inside closed media cabinets',
            'Broken plastic perimeter clips during forceful prying',
          ],
          technicalFacts: ['Passive fanless chimney cooling relies on unrestricted top louver clearance'],
          teardownStepNote: 'Release the hidden base screws and unclip the vented matte-black top cover.',
          specs: [
            { label: 'Thermal Strategy', value: 'Passive Natural Convection', basis: 'Illustrative Representation' },
            { label: 'Body Size Class', value: '~260 × 180 mm Footprint', basis: 'Approximate Dimension' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 1.35, 0),
        factory
      )
    );
  }

  // 2. Bottom Cover / Base Chassis (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.115, 0);

    const baseMat = factory.mattePlastic(0x0f172a, 0.65);
    const base = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(W, 0.11, D, 0.14, 0.03, 0.025)),
      baseMat
    );
    group.add(base);

    // Upward perimeter flange interlocking with top cover skirt at y = 0
    const botSkirt = new THREE.Mesh(
      factory.trackDisposable(createRoundedFrameGeometry(W, D, 0.14, 0.09, 0.13, 0.012, 0.01, 18)),
      baseMat
    );
    botSkirt.rotation.x = Math.PI / 2;
    botSkirt.position.y = 0.055;
    group.add(botSkirt);

    const slotGeo = factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.04, 0.72));
    const slots: InstanceTransform[] = [];
    for (let i = -4; i <= 4; i++) {
      slots.push({ x: i * 0.24, y: -0.045, z: 0 });
    }
    group.add(buildInstancedMesh(slotGeo, factory.mattePlastic(0x05070b, 0.9), slots));

    parts.push(
      finalizePart(
        {
          id: 'rtr-bottom-cover',
          layerIndex: 2,
          name: 'Slotted Bottom Chassis & Wall-Mount Base',
          category: 'Lower Enclosure',
          parentAssembly: 'Outer Enclosure',
          material: 'Flame-Retardant UL94-V0 ABS + Molded Intake Slots + Keyhole Mounts',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Draws cool ambient air upward through bottom intake slots across the PCB underside and enables vertical wall mounting.',
          workingPrinciple:
            'Keyhole recesses on the base underside hang cleanly onto wall screws while intake slots feed convective draft.',
          connectedTo:
            'Houses the steel bottom stiffening plate, PCB standoffs, and external articulated antenna pivots.',
          engineeringImportance:
            'UL94-V0 flame-retardant plastic ensures safe continuous unattended operation.',
          realWorldApplications: ['Wall-mounted network access points', 'UL94-V0 continuous-duty housings'],
          engineeringExplanation:
            'Rear I/O cutouts neatly expose the 4 LAN ports, 2.5G WAN port, DC power jack, and reset pinhole.',
          failureModes: [
            'Cracked keyhole wall-mount ears under stiff Cat6 cable tension',
            'Blocked intake slots sitting directly on plush carpet',
          ],
          technicalFacts: ['UL94-V0 self-extinguishing polycarbonate/ABS rating'],
          teardownStepNote: 'Set the slotted lower ABS base flat to examine wall-mount keyholes and bottom air louvers.',
          specs: [
            { label: 'Flammability Class', value: 'UL94-V0 Flame Retardant', basis: 'Verified Standard' },
            { label: 'Mount Slots', value: 'Dual Rear Keyhole Recesses', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, -1.25, 0),
        factory
      )
    );
  }

  // 3. External Antenna Shells (4 Articulated Blades)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.12, 0);

    const bladeMat = factory.mattePlastic(0x161b26, 0.42);
    const knuckleMat = factory.metal(0x334155, 0.35, 0.85);
    const antPositions: Array<[number, number, number]> = [
      [-1.36, -0.58, -0.18],
      [1.36, -0.58, 0.18],
      [-0.85, -1.04, -0.08],
      [0.85, -1.04, 0.08],
    ];
    for (const [ax, az, rz] of antPositions) {
      // Swivel cylindrical hinge knuckle seated flush into router corner/edge
      const knuckle = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.068, 0.068, 0.16, 16)),
        knuckleMat
      );
      knuckle.rotation.z = Math.PI / 2;
      knuckle.position.set(ax, -0.08, az);
      group.add(knuckle);

      const collar = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.062, 0.072, 0.14, 16)),
        bladeMat
      );
      collar.position.set(ax, -0.04, az);
      group.add(collar);

      const blade = new THREE.Mesh(
        factory.trackDisposable(createRoundedRectPlate(0.14, 1.38, 0.08, 0.04, 0.01, 0.01)),
        bladeMat
      );
      blade.position.set(ax, 0.62, az);
      blade.rotation.z = rz;
      group.add(blade);
    }

    parts.push(
      finalizePart(
        {
          id: 'rtr-antenna-shells',
          layerIndex: 3,
          name: '4× Articulated External Antenna Radomes',
          category: 'RF Protection',
          parentAssembly: 'MIMO Antenna Array',
          material: 'RF-Transparent ABS Paddles + Detent Swivel Knuckles',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Positions and protects fragile dipole PCB blades vertically above desk clutter with 90°/180° multi-angle swivels.',
          workingPrinciple:
            'Vertical paddle orientation aligns omnidirectional doughnut-shaped radiation horizontally across floor levels.',
          connectedTo:
            'Swivel hinges snap into rear and side sockets on the outer router shell.',
          engineeringImportance:
            'Dielectric plastics with low loss tangent preserve 5 GHz and 6 GHz gain.',
          realWorldApplications: ['4×4 MU-MIMO beamforming', 'Adjustable polarization antennas'],
          engineeringExplanation:
            'Tilting outer antennas slightly outward helps match cross-polarized antennas inside angled laptops or phones.',
          failureModes: [
            'Loose floppy hinge knuckles spinning freely after drops',
            'Snapped hollow swivel plastic pin',
          ],
          technicalFacts: ['4× external radomes isolate dipole elements >λ/2 apart for MIMO diversity'],
          teardownStepNote: 'Pop open the 4 ultrasonic-welded antenna radome paddles to expose internal PCB dipoles.',
          specs: [
            { label: 'Spatial Count', value: '4× Articulated MIMO Paddles', basis: 'Illustrative Representation' },
            { label: 'Articulation', value: 'Detent 2-Axis Swivel', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0.85, -0.85),
        factory
      )
    );
  }

  // 4. Antenna Elements / Coaxial Feeders
  {
    const group = new THREE.Group();
    group.position.set(0, 0.12, 0);

    const antPcbMat = factory.mattePlastic(0x064e3b, 0.45);
    const copperMat = factory.metal(0xd97706, 0.22, 0.94);
    const antCoords: Array<[number, number, number]> = [
      [-1.36, -0.58, -0.18],
      [1.36, -0.58, 0.18],
      [-0.85, -1.04, -0.08],
      [0.85, -1.04, 0.08],
    ];
    for (const [ax, az, rz] of antCoords) {
      const strip = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.08, 1.15, 0.02)),
        antPcbMat
      );
      strip.position.set(ax, 0.56, az);
      strip.rotation.z = rz;
      group.add(strip);

      const radiator = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.04, 0.85, 0.024)),
        copperMat
      );
      radiator.position.set(ax, 0.68, az);
      radiator.rotation.z = rz;
      group.add(radiator);
    }

    parts.push(
      finalizePart(
        {
          id: 'rtr-antenna-elements',
          layerIndex: 4,
          name: '4× Dual-Band Dipole PCB Elements & Coax Feeders',
          category: 'RF Radiation',
          parentAssembly: 'MIMO Antenna Array',
          material: 'Etched Copper FR-4 Dipoles + 50 Ω Micro-Coax Cables',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Radiates and receives 2.4 GHz, 5 GHz, and 6 GHz spatial MIMO streams simultaneously with calibrated impedance matching.',
          workingPrinciple:
            'Collinear etched copper dipole arms resonate at sub-bands fed via shielded 50 Ω coaxial pigtails terminated in U.FL/IPEX snaps.',
          connectedTo:
            'Routed through hollow swivel pins down onto the 3 RF radio modules on the main router PCB.',
          engineeringImportance:
            'Proper 50 Ω coax shielding prevents internal motherboard EMI from corrupting weak client uplink signals.',
          realWorldApplications: ['802.11ax/be MIMO beamforming', 'Dual-band resonant dipoles'],
          engineeringExplanation:
            'Etched dipole PCBs maintain far tighter bandwidth repeatability than bent wire whips.',
          failureModes: [
            'Pinched 50 Ω coaxial cable inside antenna hinge cutting Wi-Fi range by 80%',
            'Popped IPEX/U.FL connector snap',
          ],
          technicalFacts: ['50 Ω characteristic RF coaxial feed impedance standard'],
          teardownStepNote: 'Unclip the 4 IPEX micro-coax plugs and feed the dipole PCB antennas out of the paddles.',
          specs: [
            { label: 'Feed Impedance', value: '50 Ω Micro-Coax (IPEX)', basis: 'Verified Standard' },
            { label: 'Frequency Bands', value: '2.4 GHz / 5 GHz / 6 GHz', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.15, -0.45),
        factory
      )
    );
  }

  // 5. Main Router PCB
  {
    const group = new THREE.Group();
    group.position.set(0, -0.04, 0);

    const pcbTex = createPcbTexture(maxAnisotropy, '#090d16', '#1e293b', '#fbbf24');
    const pcb = new THREE.Mesh(
      createRoundedRectPlate(W - 0.34, 0.045, D - 0.34, 0.05, 0.004, 0.004),
      factory.texturedPbr(pcbTex, 0.4, 0.25)
    );
    group.add(pcb);

    parts.push(
      finalizePart(
        {
          id: 'rtr-main-pcb',
          layerIndex: 5,
          name: 'High-Speed Multi-Layer Router Motherboard',
          category: 'Core Interconnect',
          parentAssembly: 'Main Electronics Board',
          material: '6-Layer Matte Black Low-Loss FR-4 + Ground Stitching Vias',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Integrates the network processor, DDR4, NAND flash, multi-gigabit switch PHY, 3× RF front-ends, and DC power regulators.',
          workingPrinciple:
            'Perimeter copper "via fences" stitch ground layers tightly every few millimeters to box in high-frequency RF radiation cleanly.',
          connectedTo:
            'Screws onto standoffs above the bottom stiffening plate and carries all active router ICs.',
          engineeringImportance:
            'Impedance-matched 100 Ω Ethernet pairs and 50 Ω RF microstrips guarantee lossless packet throughput.',
          realWorldApplications: ['Multi-gigabit network backplanes', 'Mixed digital/RF layouts'],
          engineeringExplanation:
            'Large exposed copper ground pads on the PCB back mate with thermal pads against the bottom aluminum plate.',
          failureModes: [
            'Lightning surge jumping WAN transformer onto main PCB traces',
            'Thermal fatigue on heavily loaded PoE / regulator pads',
          ],
          technicalFacts: ['Dense ground-via fencing isolates 5/6 GHz RF radios from switching power noise'],
          teardownStepNote: 'Remove the 4 corner motherboard screws to free the main black multi-layer PCB.',
          specs: [
            { label: 'Board Layout', value: '6-Layer Mixed Digital/RF', basis: 'Illustrative Representation' },
            { label: 'Shielding', value: 'Perimeter Ground Via Fence', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 0),
        factory
      )
    );
  }

  // 6. Network Processor / SoC
  {
    const group = new THREE.Group();
    group.position.set(0, 0.015, 0.05);

    const dieTex = createSiliconDieTexture(maxAnisotropy, '#0284c7', '#4f46e5');
    const soc = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.46, 0.04, 0.46)),
      factory.texturedPbr(dieTex, 0.14, 0.55, 0.6)
    );
    group.add(soc);

    parts.push(
      finalizePart(
        {
          id: 'rtr-soc',
          layerIndex: 6,
          name: 'Quad-Core Network Routing Processor (SoC)',
          category: 'Packet Compute Silicon',
          parentAssembly: 'Main Router PCB',
          material: 'Quad-Core ARM Networking SoC + Hardware NAT Acceleration Engine',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Executes packet routing, firewall NAT translation, WPA3 encryption, OFDMA Airtime scheduling, and VPN tunnels at line rate.',
          workingPrinciple:
            'Dedicated hardware packet-acceleration pipelines forward multi-gigabit flows directly between Ethernet PHY and Wi-Fi MAC without CPU bottlenecks.',
          connectedTo:
            'Center-soldered onto the main PCB beneath the central thermal pad and finned aluminum heatsink.',
          engineeringImportance:
            'Hardware NAT offloading keeps CPU usage near zero even under saturated 2.5 Gbps downloads.',
          realWorldApplications: ['Wire-speed NAT routers', 'Hardware WPA3 AES-GCMP encryption'],
          engineeringExplanation:
            'High sustained transistor switching dissipates several watts continuously, demanding tight heatsink contact.',
          failureModes: [
            'Thermal reboot loops if thermal pad dries or separates',
            'BGA solder stress after years of thermal cycling',
          ],
          technicalFacts: ['Dedicated packet offloading engine sustains multi-gigabit wire-speed routing'],
          teardownStepNote: 'Inspect the central Quad-Core Networking SoC beneath the primary EMI shield and heatsink.',
          specs: [
            { label: 'Acceleration', value: 'Hardware NAT + WPA3 Crypto', basis: 'Verified Standard' },
            { label: 'Architecture', value: 'Quad-Core ARM Class', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.35, 0.35),
        factory
      )
    );
  }

  // 7. Wi-Fi Radio Modules (3× MIMO Front-Ends)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.015, -0.18);

    const rfMat = factory.mattePlastic(0x0f172a, 0.35);
    const femMat = factory.metal(0x94a3b8, 0.25, 0.9);
    for (const rx of [-0.72, 0, 0.72]) {
      const radio = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.036, 0.26)),
        rfMat
      );
      radio.position.set(rx, 0, 0);
      group.add(radio);

      const fem = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.038, 0.14)),
        femMat
      );
      fem.position.set(rx, 0.005, -0.18);
      group.add(fem);
    }

    parts.push(
      finalizePart(
        {
          id: 'rtr-rf-radios',
          layerIndex: 7,
          name: 'Tri-Band 802.11ax RF Transceiver & FEM Modules',
          category: 'RF Front-End',
          parentAssembly: 'Main Router PCB',
          material: '2.4/5/6 GHz Baseband Radios + GaAs/SiGe Power Amplifiers + LNAs',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Generates 1024-QAM orthogonal frequency-division (OFDMA) symbols and amplifies transmit/receive RF streams across all antennas.',
          workingPrinciple:
            'Front-End Modules (FEMs) switch sub-microsecond between high-efficiency transmit Power Amplifiers (PA) and ultra-low-noise receive Amplifiers (LNA).',
          connectedTo:
            'Positioned beside rear antenna IPEX jacks inside isolated EMI shield compartments.',
          engineeringImportance:
            'LNA noise figures <2 dB rescue faint smartphone reply packets from across thick walls.',
          realWorldApplications: ['Wi-Fi 6 / 6E OFDMA radios', 'High-linearity RF front-end switches'],
          engineeringExplanation:
            'Three separate radio zones isolate 2.4 GHz, 5 GHz-low, and 5/6 GHz-high bands so simultaneous clients never jam adjacent transceivers.',
          failureModes: [
            'Burned out Power Amplifier IC from operating router without attached antennas',
            'Oscillating PA thermal drift causing dropped 5 GHz links',
          ],
          technicalFacts: ['IEEE 802.11ax uses OFDMA + 1024-QAM modulation across 20/40/80/160 MHz channels'],
          teardownStepNote: 'Examine the 3 isolated RF radio and Front-End Amplifier (PA/LNA) zones near the coax jacks.',
          specs: [
            { label: 'Wi-Fi Standard', value: 'IEEE 802.11ax (Wi-Fi 6/6E)', basis: 'Verified Standard' },
            { label: 'RF Stages', value: '3× Transceiver + PA/LNA FEM', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.42, -0.35),
        factory
      )
    );
  }

  // 8. RAM Module
  {
    const group = new THREE.Group();
    group.position.set(0.56, 0.015, 0.16);

    const ramChip = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.032, 0.22)),
      factory.mattePlastic(0x0b0e14, 0.35)
    );
    group.add(ramChip);

    parts.push(
      finalizePart(
        {
          id: 'rtr-ram',
          layerIndex: 8,
          name: 'DDR4 System Memory IC',
          category: 'Volatile Memory',
          parentAssembly: 'Main Router PCB',
          material: 'BGA DDR4 SDRAM Package (~512 MB–1 GB Class)',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Buffers active NAT state tables, QoS packet queues, DHCP leases, and Linux kernel runtime structures for dozens of connected clients.',
          workingPrinciple:
            'High-speed DDR4 DRAM sustains rapid DMA writes from both Ethernet switch DMA engines and Wi-Fi radios.',
          connectedTo:
            'Length-matched BGA traces route directly into the central Networking SoC.',
          engineeringImportance:
            'Sufficient RAM prevents packet buffer starvation ("bufferbloat") during heavy multi-device torrent or 4K streaming traffic.',
          realWorldApplications: ['Embedded Linux router memory', 'Packet queue DMA buffering'],
          engineeringExplanation:
            'DDR4 runs at 1.2V with crisp bank-group interleaving for deterministic packet buffer latency.',
          failureModes: [
            'Memory bit flips under extreme heat causing random kernel panics',
            'Cold BGA solder joint',
          ],
          technicalFacts: ['1.2 V DDR4 SDRAM standard directly interfaces with embedded networking SoC'],
          teardownStepNote: 'Identify the rectangular DDR4 SDRAM chip positioned right beside the networking SoC.',
          specs: [
            { label: 'Memory Standard', value: 'DDR4 SDRAM (1.2 V)', basis: 'Verified Standard' },
            { label: 'Role', value: 'NAT Tables & QoS Packet Buffers', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.75, 0.38, 0.35),
        factory
      )
    );
  }

  // 9. Flash Storage
  {
    const group = new THREE.Group();
    group.position.set(-0.56, 0.015, 0.16);

    const nand = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.26, 0.032, 0.3)),
      factory.mattePlastic(0x1e293b, 0.38)
    );
    group.add(nand);

    parts.push(
      finalizePart(
        {
          id: 'rtr-flash',
          layerIndex: 9,
          name: 'SPI-NAND Firmware Flash Storage IC',
          category: 'Non-Volatile Storage',
          parentAssembly: 'Main Router PCB',
          material: 'TSOP / WSON SPI-NAND Flash (~128–256 MB Class)',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Permanently retains the bootloader, dual-bank Linux/OpenWrt firmware image, radio RF calibration ART tables, and Wi-Fi credentials.',
          workingPrinciple:
            'Dual A/B rootfs firmware partitions allow atomic over-the-air updates with automatic rollback if a flash image fails boot.',
          connectedTo:
            'Sits on the high-speed SPI/QSPI bus wired to the Networking SoC.',
          engineeringImportance:
            'Factory RF calibration data ("ART/EEPROM") stored here tunes individual PA/antenna transmit power cleanly.',
          realWorldApplications: ['Dual-bank OTA embedded flash', 'Fail-safe bootloader recovery'],
          engineeringExplanation:
            'ECC error correction inside the controller repairs single-bit NAND charge leaks over 10+ years of continuous heat.',
          failureModes: [
            'Power pull mid-firmware flash bricking non-dual-bank images',
            'Worn NAND blocks from excessive local log writes',
          ],
          technicalFacts: ['Dedicated QSPI interface boots bootloader cleanly within milliseconds'],
          teardownStepNote: 'Locate the SPI-NAND firmware flash IC opposite the DDR4 RAM package.',
          specs: [
            { label: 'Bus Interface', value: 'QSPI / SPI-NAND Flash', basis: 'Verified Standard' },
            { label: 'Capacity Class', value: '~128–256 MB Firmware ROM', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.75, 0.38, 0.35),
        factory
      )
    );
  }

  // 10. Ethernet LAN Ports (4× RJ45)
  {
    const group = new THREE.Group();
    group.position.set(-0.22, 0.06, -D / 2 + 0.32);

    const cageMat = factory.metal(0xcbd5e1, 0.22, 0.94);
    const bodyMat = factory.mattePlastic(0x0f172a, 0.45);
    const body = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.12, 0.2, 0.3)),
      cageMat
    );
    group.add(body);

    for (let i = 0; i < 4; i++) {
      const bay = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.22, 0.14, 0.05)),
        bodyMat
      );
      bay.position.set(-0.4 + i * 0.265, 0, -0.14);
      group.add(bay);
    }

    parts.push(
      finalizePart(
        {
          id: 'rtr-lan-ports',
          layerIndex: 10,
          name: 'Quad Gigabit RJ45 Ethernet LAN Switch Ports',
          category: 'Wired Switching',
          parentAssembly: 'Rear I/O Bank',
          material: 'Shielded 8P8C Modular Jacks + Integrated MagJack Transformers',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Connects wired desktops, NAS servers, and switches at full-duplex 1000BASE-T Gigabit speeds via balanced twisted pairs.',
          workingPrinciple:
            'Micro-toroid isolation transformers embedded inside each "MagJack" block provide 1.5 kV galvanic surge isolation between rooms.',
          connectedTo:
            'Through-hole soldered along the rear PCB edge wired via SGMII/RGMII to the switch PHY.',
          engineeringImportance:
            'Galvanic magnetic isolation prevents ground loops across long building Cat6 runs.',
          realWorldApplications: ['1000BASE-T gigabit switching', 'Galvanically isolated Cat6 links'],
          engineeringExplanation:
            'Spring-finger shield tabs wrap the 4-port stainless steel cage straight to the PCB ground plane.',
          failureModes: [
            'Snagged or bent internal gold 8P8C contact spring pins',
            'Lightning-induced MagJack isolation transformer burnout',
          ],
          technicalFacts: ['8P8C modular connector conforms to TIA-568 / IEEE 802.3ab Gigabit Ethernet'],
          teardownStepNote: 'Examine the 4-gang stainless steel MagJack Gigabit Ethernet LAN cluster at the rear edge.',
          specs: [
            { label: 'Jack Standard', value: '4× RJ45 8P8C (1000BASE-T)', basis: 'Verified Standard' },
            { label: 'Isolation', value: '1.5 kV MagJack Magnetics', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.35, 0.15, -0.78),
        factory
      )
    );
  }

  // 11. WAN Port Assembly (2.5G)
  {
    const group = new THREE.Group();
    group.position.set(0.62, 0.06, -D / 2 + 0.32);

    const cage = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.2, 0.3)),
      factory.metal(0x38bdf8, 0.26, 0.88)
    );
    group.add(cage);

    const cavity = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.2, 0.14, 0.05)),
      factory.mattePlastic(0x0284c7, 0.4)
    );
    cavity.position.z = -0.14;
    group.add(cavity);

    parts.push(
      finalizePart(
        {
          id: 'rtr-wan-port',
          layerIndex: 11,
          name: '2.5G Multi-Gigabit RJ45 WAN Uplink Port',
          category: 'Modem Uplink',
          parentAssembly: 'Rear I/O Bank',
          material: 'Color-Keyed Blue 8P8C MagJack + 2.5GBASE-T PHY',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Terminates high-speed fiber ONT or DOCSIS cable modem uplinks at up to 2.5 Gbps over standard Cat5e/Cat6 cabling.',
          workingPrinciple:
            'Dedicated 2.5GBASE-T transceiver negotiates multi-gigabit PAM16 line signaling back to the SoC over a 2.5G HSGMII link.',
          connectedTo:
            'Color-coded blue/teal isolated next to the 4 yellow/black LAN switch jacks on the rear PCB edge.',
          engineeringImportance:
            'Dedicated WAN separation isolates untrusted ISP external traffic via hardware VLANs and firewall rules.',
          realWorldApplications: ['Multi-gigabit fiber uplinks', 'Hardware VLAN WAN isolation'],
          engineeringExplanation:
            'Distinct blue port housing guides everyday users straight to the correct modem input port without mis-wiring.',
          failureModes: [
            'ISP modem electrical surge damaging external WAN PHY transceiver',
            'Loose RJ45 clip latch causing intermittent WAN drops',
          ],
          technicalFacts: ['IEEE 802.3bz 2.5GBASE-T runs 2.5 Gbps cleanly over existing 100 m Cat5e copper'],
          teardownStepNote: 'Inspect the color-coded 2.5G RJ45 WAN jack and adjacent 2.5GBASE-T PHY chip.',
          specs: [
            { label: 'Speed Standard', value: 'IEEE 802.3bz (2.5GBASE-T)', basis: 'Verified Standard' },
            { label: 'Port Coding', value: 'Isolated Blue WAN Jack', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.65, 0.15, -0.78),
        factory
      )
    );
  }

  // 12. Power Jack & Regulation Circuitry
  {
    const group = new THREE.Group();
    group.position.set(1.06, 0.05, -D / 2 + 0.34);

    const dcBarrel = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.18, 0.24)),
      factory.mattePlastic(0x0b0e14, 0.5)
    );
    group.add(dcBarrel);

    const chokeMat = factory.mattePlastic(0x334155, 0.48);
    for (const cx of [-0.14, 0.04]) {
      const ind = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.13, 0.08, 0.13)),
        chokeMat
      );
      ind.position.set(cx, 0.02, 0.28);
      group.add(ind);
    }

    const cap = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 14)),
      factory.metal(0x94a3b8, 0.22, 0.92)
    );
    cap.position.set(-0.22, 0.05, 0.14);
    group.add(cap);

    parts.push(
      finalizePart(
        {
          id: 'rtr-power-reg',
          layerIndex: 12,
          name: '12V DC Barrel Jack & Multi-Rail Buck Regulators',
          category: 'Power Regulation',
          parentAssembly: 'Main Router PCB',
          material: '12V Barrel Connector + Shielded Power Inductors + Solid Caps',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Filters 12V DC wall-adapter input and steps it cleanly down to 5V USB, 3.3V RF front-ends, and ~0.9V SoC core rails.',
          workingPrinciple:
            'High-frequency synchronous buck converters pair shielded ferrite inductors with solid polymer capacitors for low ripple.',
          connectedTo:
            'Corner rear corner of the main router PCB.',
          engineeringImportance:
            'Solid polymer electrolytic capacitors handle high-temperature 24/7 operation far longer than wet electrolytics.',
          realWorldApplications: ['24/7 DC-DC VRM stages', 'Low-ripple RF power supplies'],
          engineeringExplanation:
            'Low switching ripple on the 3.3V RF rail minimizes phase noise inside sensitive Wi-Fi 6E radios.',
          failureModes: [
            'Cracked center solder pin inside 12V DC barrel socket',
            'Degraded plug-in wall adapter failing to hold 12V under peak Wi-Fi TX bursts',
          ],
          technicalFacts: ['Solid polymer input/output caps resist dry-out during multi-year continuous heat'],
          teardownStepNote: 'Locate the rear 12V DC barrel socket, solid polymer caps, and shielded buck inductors.',
          specs: [
            { label: 'DC Input', value: '12 V DC Coaxial Barrel Class', basis: 'Approximate Dimension' },
            { label: 'Filter Stage', value: 'Shielded Chokes + Polymer Caps', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.95, 0.15, -0.65),
        factory
      )
    );
  }

  // 13. Heatsink / Thermal Spreader
  {
    const group = new THREE.Group();
    group.position.set(0, 0.12, -0.02);

    const basePlate = new THREE.Mesh(
      createRoundedRectPlate(W - 0.65, 0.032, D - 0.72, 0.04, 0.004, 0.004),
      factory.metal(0x475569, 0.3, 0.92)
    );
    group.add(basePlate);

    const finGeo = factory.trackDisposable(new THREE.BoxGeometry(W - 0.75, 0.09, 0.018));
    const finMat = factory.metal(0x64748b, 0.28, 0.92);
    const fins: InstanceTransform[] = [];
    for (let i = 0; i < 14; i++) {
      fins.push({ x: 0, y: 0.055, z: -0.58 + i * 0.088 });
    }
    group.add(buildInstancedMesh(finGeo, finMat, fins));

    parts.push(
      finalizePart(
        {
          id: 'rtr-heatsink',
          layerIndex: 13,
          name: 'Finned Extruded Aluminum Thermal Spreader',
          category: 'Thermal Management',
          parentAssembly: 'Thermal Stack',
          material: 'Anodized Extruded 6063 Aluminum + Silicone Gap Pads',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Wicks heat from the SoC and 3× Wi-Fi RF amplifiers across a wide finned convection array without active fans.',
          workingPrinciple:
            'High thermal conductivity aluminum (~180 W/m·K) spreads localized hotspot watts evenly across 14 vertical cooling fins.',
          connectedTo:
            'Bolts down over the RF EMI shield cans with thick compressible thermal gap pads underneath.',
          engineeringImportance:
            'Sustained cool RF front-end silicon maintains stable MIMO transmit power without thermal link drops.',
          realWorldApplications: ['Passive network thermal spreaders', 'Fanless telecom heat sinks'],
          engineeringExplanation:
            'Black/slate anodization increases radiative infrared heat emission inside dark plastic housings.',
          failureModes: [
            'Crumbly oil-bleeding thermal pads reducing heatsink pressure',
            'Missing spring-screw clamp loosening contact after drop',
          ],
          technicalFacts: ['14 wide-pitch aluminum fins match natural passive convection air velocity'],
          teardownStepNote: 'Unscrew the spring-mounted bolts to lift the full-board finned aluminum heatsink.',
          specs: [
            { label: 'Fin Array', value: '14× Wide-Pitch Extruded Fins', basis: 'Illustrative Representation' },
            { label: 'Interface', value: 'Silicone Thermal Gap Pads', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.88, 0),
        factory
      )
    );
  }

  // 14. RF Shielding Cans
  {
    const group = new THREE.Group();
    group.position.set(0, 0.04, -0.02);

    const goldShield = new THREE.Mesh(
      createRoundedRectPlate(1.2, 0.04, 0.72, 0.03, 0.002, 0.002),
      factory.metal(0xd4af37, 0.22, 0.94)
    );
    goldShield.position.set(0, 0, 0.05);
    group.add(goldShield);

    const nickelMat = factory.metal(0xcbd5e1, 0.2, 0.95);
    for (const sx of [-0.72, 0.72]) {
      const can = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.45, 0.04, 0.42)),
        nickelMat
      );
      can.position.set(sx, 0, -0.18);
      group.add(can);
    }

    parts.push(
      finalizePart(
        {
          id: 'rtr-emi-shields',
          layerIndex: 14,
          name: 'Gold & Nickel Stamped RF/EMI Shielding Cans',
          category: 'EMI Isolation',
          parentAssembly: 'Main Router PCB',
          material: 'Stamped Brass/Gold + Nickel-Silver Faraday Shield Frames',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Forms compartmentalized Faraday cages preventing high-power Wi-Fi transmitters from interfering with clock lines and adjacent bands.',
          workingPrinciple:
            'Snap-off removable stamped lids press onto soldered perimeter shield fences, enabling easy servicing while fulfilling FCC Part 15 limits.',
          connectedTo:
            'Clipped onto ground fences soldered over the SoC, RAM, and all 3 Wi-Fi RF zones.',
          engineeringImportance:
            'Mandatory for FCC/CE radiated emissions compliance and clean multi-band co-existence.',
          realWorldApplications: ['FCC Part 15 RF isolation', 'Multi-radio shield enclosures'],
          engineeringExplanation:
            'Thermal pads rest right on top of these metal shield lids to bridge silicon heat directly up into the main aluminum heatsink.',
          failureModes: [
            'Bent snap-lid grounding fingers reducing shield effectiveness',
            'Shorted SMD components if lids are pried carelessly',
          ],
          technicalFacts: ['Compartmentalized Faraday lids decouple 2.4 / 5 / 6 GHz radios cleanly'],
          teardownStepNote: 'Pry off the snap-fit gold and nickel-silver EMI Faraday lids to reveal the silicon below.',
          specs: [
            { label: 'Compliance Role', value: 'FCC / CE Radiated EMI Control', basis: 'Verified Standard' },
            { label: 'Construction', value: '2-Piece Soldered Fence + Lid', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.58, 0.15),
        factory
      )
    );
  }

  // 15. Status LED Indicator Bar
  {
    const group = new THREE.Group();
    group.position.set(0, 0.04, D / 2 - 0.18);

    const bar = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.1, 0.05, 0.08)),
      factory.mattePlastic(0x0f172a, 0.45)
    );
    group.add(bar);

    const ledMat = factory.emissive(0x38bdf8, 0x38bdf8, 1.35);
    for (let i = 0; i < 6; i++) {
      const pip = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.09, 0.025, 0.04)),
        ledMat
      );
      pip.position.set(-0.4 + i * 0.16, 0.015, 0.04);
      group.add(pip);
    }

    parts.push(
      finalizePart(
        {
          id: 'rtr-leds',
          layerIndex: 15,
          name: 'Front Diagnostic LED Light-Guide Bar',
          category: 'Telemetry Indicators',
          parentAssembly: 'Front Edge',
          material: 'Translucent Acrylic Light Pipes + 6× SMD Status LEDs',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Displays real-time Power, WAN Internet link, 2.4/5/6 GHz radio health, and WPS pairing status at a glance.',
          workingPrinciple:
            'Opaque internal separator baffles prevent glowing SMD LED bleed between neighboring acrylic indicator icons.',
          connectedTo:
            'Driven via current-limited GPIO pins along the front edge of the main router PCB.',
          engineeringImportance:
            'Instant physical link diagnostics confirm ISP uplink vs local Wi-Fi faults without logging into admin portals.',
          realWorldApplications: ['Front-panel optical light pipes', 'Link-status diagnostics'],
          engineeringExplanation:
            'Total internal reflection inside clear polycarbonate pipes turns tiny board-level LEDs into crisp front-bezel icons.',
          failureModes: [
            'Dim blue/white phosphor-converted LEDs after years of 24/7 illumination',
            'Unseated plastic light-pipe guide during reassembly',
          ],
          technicalFacts: ['Dedicated baffles isolate Power, WAN, LAN, and Wi-Fi band pips'],
          teardownStepNote: 'Check the front row of 6 SMD indicator LEDs and their snap-in acrylic light guide.',
          specs: [
            { label: 'Channels', value: 'Power · WAN · Wi-Fi Bands · WPS', basis: 'Illustrative Representation' },
            { label: 'Optics', value: 'Total-Internal-Reflection Guide', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.25, 0.95),
        factory
      )
    );
  }

  // 16. Mounting Brackets, Stiffener Plate & Feet
  {
    const group = new THREE.Group();
    group.position.set(0, -0.14, 0);

    const stiffPlate = new THREE.Mesh(
      createRoundedRectPlate(W - 0.55, 0.028, D - 0.55, 0.04, 0.002, 0.002),
      factory.metal(0x64748b, 0.32, 0.9)
    );
    group.add(stiffPlate);

    const footGeo = factory.trackDisposable(new THREE.CylinderGeometry(0.09, 0.1, 0.05, 16));
    const footMat = factory.rubber(0x090b10, 0.94);
    const feet: InstanceTransform[] = [
      { x: -1.15, y: -0.14, z: -0.78 },
      { x: 1.15, y: -0.14, z: -0.78 },
      { x: -1.15, y: -0.14, z: 0.78 },
      { x: 1.15, y: -0.14, z: 0.78 },
    ];
    group.add(buildInstancedMesh(footGeo, footMat, feet));

    parts.push(
      finalizePart(
        {
          id: 'rtr-brackets-feet',
          layerIndex: 16,
          name: 'Bottom Steel Stiffener Plate, Feet & Fasteners',
          category: 'Thermal Mass & Stability',
          parentAssembly: 'Lower Chassis',
          material: 'Stamped Galvanized Steel Weight/Shield Plate + 4× Rubber Feet',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Lowers center-of-gravity so 4 external antennas never tip the router backward, reflects underside RF downward, and absorbs bottom PCB heat.',
          workingPrinciple:
            'Heavy stamped steel plate pairs with high-friction silicone feet (covering hidden corner screws) to anchor stiff Ethernet patch cords.',
          connectedTo:
            'Screws between the bottom ABS cover slots and the underside of the main router PCB.',
          engineeringImportance:
            'Without a weighted base plate, thick Cat6A patch cables easily pull lightweight routers off shelves.',
          realWorldApplications: ['Weighted network desktop bases', 'Underside thermal ground planes'],
          engineeringExplanation:
            'Peeling back the 4 corner rubber bumpons reveals the primary Philips assembly screws.',
          failureModes: [
            'Torn adhesive on rubber foot pads during teardown',
            'Stripped plastic case bosses',
          ],
          technicalFacts: ['Corner chassis screws sit hidden neatly beneath the 4 non-slip rubber feet'],
          teardownStepNote: 'Remove the 4 corner rubber feet, assembly screws, and stamped steel bottom weight plate.',
          specs: [
            { label: 'Core Plate', value: 'Weighted Galvanized Steel', basis: 'Illustrative Representation' },
            { label: 'Isolation', value: '4× Concealed-Screw Rubber Feet', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.72, 0),
        factory
      )
    );
  }

  return {
    id: 'router',
    name: 'Wi-Fi 6/6E Router',
    subtitle: '16 Component Groups · 4×4 MIMO Dipoles · Tri-Band RF & Finned Heatsink',
    classification: {
      modelClass: 'Quad-Stream Dual/Tri-Band Wireless Router Assembly',
      representationNotice: '16 separately selectable enclosure, MIMO antenna, RF shield, silicon, and Ethernet switch modules.',
      approximateDimensions: 'Representative ~260 × 180 × 52 mm desktop chassis (excluding vertical paddles).',
      verifiedStandards: 'IEEE 802.11ax, IEEE 802.3ab/bz (1G/2.5G RJ45 8P8C), 50 Ω Coax RF, UL94-V0 Enclosure.',
      illustrativeNote: 'Tri-band RF shield compartments and full-board finned aluminum spreader reflect high-throughput fanless hardware.',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.55, 3.35, 3.85),
    defaultCameraTarget: new THREE.Vector3(0, 1.9, 0),
    dispose: () => factory.disposeAll(),
  };
}
