import type { DeviceId } from '../types/teardown';

export type CatalogCategoryFilter =
  | 'All'
  | 'Mobile & Wearables'
  | 'Compute & Systems'
  | 'Audio & Peripherals'
  | 'Optics & Maker';

export interface CatalogDeviceMeta {
  id: DeviceId;
  name: string;
  shortLabel: string;
  category: string;
  groupFilter: Exclude<CatalogCategoryFilter, 'All'>;
  layersCount: number;
  microPartsLabel: string;
  summary: string;
  highlights: string;
  learningModes: string[];
  accuracySummary: string;
  referenceImages: Array<{ src: string; caption: string }>;
  featured16Layer: boolean;
}

export const CATALOG_DEVICES_META: CatalogDeviceMeta[] = [
  {
    id: 'smartphone',
    name: 'Modern Smartphone',
    shortLabel: 'Smartphone',
    category: 'Mobile Compute',
    groupFilter: 'Mobile & Wearables',
    layersCount: 17,
    microPartsLabel: '180+ Micro-Parts',
    summary:
      'Ceramic cover glass, capacitive ITO digitizer, LTPO OLED, dual-SIM tray, vapor chamber, EMI brackets, 3nm SoC, RAM/UFS, USB-C, LRA, speakers & antennas.',
    highlights: '17 Individual Internals · 3nm SoC · Triple Periscope · Titanium Frame',
    learningModes: ['360° Teardown', '17-Layer Explorer', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified Bus Standards + Illustrative Internal Topology',
    referenceImages: [
      {
        src: '/assets/aistudio/image_7d9046f2.png',
        caption: '16-Layer Horizontal Stackup & Camera Orbit Reference',
      },
      {
        src: '/assets/aistudio/image_12d43863.png',
        caption: 'Exploded Mobile Architecture Reference Sheet',
      },
    ],
    featured16Layer: true,
  },
  {
    id: 'laptop',
    name: 'Workstation Laptop',
    shortLabel: 'Laptop',
    category: 'Mobile Workstation',
    groupFilter: 'Compute & Systems',
    layersCount: 16,
    microPartsLabel: '170+ Micro-Parts',
    summary:
      'Anodized QHD+ display lid, CNC torque hinges, scissor-switch keyboard, haptic trackpad, CPU + discrete GPU, dual DDR5, NVMe SSD, heatpipes, fans & 99.9 Wh battery.',
    highlights: '16 Individual Internals · CPU + dGPU · Dual Fans & Heatpipes · Thunderbolt 4',
    learningModes: ['360° Teardown', '16-Layer Explorer', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified Bus Standards + Illustrative Internal Topology',
    referenceImages: [
      {
        src: '/assets/aistudio/image_12d43863.png',
        caption: 'Workstation Laptop Layered Clamshell Reference',
      },
      {
        src: '/assets/aistudio/image_7d9046f2.png',
        caption: 'Exploded Thermal & Logic Layer Reference',
      },
    ],
    featured16Layer: true,
  },
  {
    id: 'tablet',
    name: 'Pro Tablet',
    shortLabel: 'Tablet',
    category: 'Mobile Compute',
    groupFilter: 'Mobile & Wearables',
    layersCount: 16,
    microPartsLabel: '165+ Micro-Parts',
    summary:
      'Laminated cover glass, capacitive ITO digitizer, Mini-LED display & optical diffuser stack, aluminum midframe, motherboard, SoC/LPDDR5, quad-cell Li-Po battery & quad speakers.',
    highlights: '16 Component Groups · Quad-Cell Battery · Pogo Connector · Magnetic Pencil Coil',
    learningModes: ['360° Teardown', '16-Layer Explorer', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified USB-C PD + Approximate 11" Form Factor + Illustrative Routing',
    referenceImages: [
      {
        src: '/assets/aistudio/image_aa597253.png',
        caption: 'Numbered 01–16 Tablet Layer Exploded Blueprint',
      },
      {
        src: '/assets/aistudio/image_e5177bb2.png',
        caption: 'Vertical Quad-Cell Battery & Logic Board Stackup',
      },
    ],
    featured16Layer: true,
  },
  {
    id: 'desktop',
    name: 'Desktop PC Tower',
    shortLabel: 'Desktop PC',
    category: 'Modular Workstation',
    groupFilter: 'Compute & Systems',
    layersCount: 16,
    microPartsLabel: '220+ Micro-Parts',
    summary:
      'Tempered glass panel, perforated ATX tower chassis, magnetic dust filters, modular PSU, ATX motherboard, LGA CPU, tower/AIO cooler, 4× DDR5, triple-fan GPU, NVMe & SATA storage.',
    highlights: '16 Component Groups · Full ATX Layout · GPU + M.2 + PSU · 360° Airflow',
    learningModes: ['360° Teardown', '16-Layer Explorer', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified ATX / PCIe 4.0 / M.2 Standards + Approximate Tower Dimensions',
    referenceImages: [
      {
        src: '/assets/aistudio/image_aa597253.png',
        caption: 'Numbered 01–16 Desktop ATX Exploded Architecture',
      },
      {
        src: '/assets/aistudio/image_9da1b87f.png',
        caption: 'Isometric Glass-Panel Liquid-Cooled Tower Layout',
      },
    ],
    featured16Layer: true,
  },
  {
    id: 'smartwatch',
    name: 'Smartwatch',
    shortLabel: 'Smartwatch',
    category: 'Wearable Telemetry',
    groupFilter: 'Mobile & Wearables',
    layersCount: 16,
    microPartsLabel: '125+ Micro-Parts',
    summary:
      'Curved sapphire glass, Force Touch digitizer, LTPO OLED, aluminum enclosure, stacked S-series PCB, SiP processor, Qi coil, optical heart-rate array, Digital Crown & strap.',
    highlights: '16 Component Groups · Optical PPG Sensor · Qi Coil · Digital Crown Encoder',
    learningModes: ['360° Teardown', '16-Layer Explorer', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified BLE/Qi Standards + Approximate 45 mm Wearable Envelope',
    referenceImages: [
      {
        src: '/assets/aistudio/image_2a59d241.png',
        caption: 'Labeled Smartwatch Vertical Layer Teardown Diagram',
      },
    ],
    featured16Layer: true,
  },
  {
    id: 'camera',
    name: 'DSLR / Mirrorless Camera',
    shortLabel: 'Camera',
    category: 'Precision Optics',
    groupFilter: 'Optics & Maker',
    layersCount: 16,
    microPartsLabel: '160+ Micro-Parts',
    summary:
      'Multi-element prime lens barrel, 9-blade iris aperture, USM focus actuator, full-frame CMOS sensor, 5-axis IBIS stage, focal-plane shutter, optional mirror box, EVF, dual PCBs & AZ91D shell.',
    highlights: '16 Component Groups · 9-Blade Iris · Full-Frame IBIS · EVF & Shutter Stack',
    learningModes: ['360° Teardown', '16-Layer Explorer', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified 35mm Full-Frame (36×24 mm) & 1/4"-20 Mount + Illustrative Optics',
    referenceImages: [
      {
        src: '/assets/aistudio/image_c9059e5f.png',
        caption: 'Horizontal Optical Barrel, Sensor, Shutter & Body Teardown',
      },
    ],
    featured16Layer: true,
  },
  {
    id: 'earbuds',
    name: 'Wireless Earbuds & Case',
    shortLabel: 'Earbuds & Case',
    category: 'Compact Acoustics',
    groupFilter: 'Audio & Peripherals',
    layersCount: 16,
    microPartsLabel: '130+ Micro-Parts',
    summary:
      'Dual left/right ANC acoustic shells & silicone tips, neodymium dynamic drivers, folded rigid-flex stem PCBs, coin Li-Ion cells, beamforming mics, case BMS PCB, Li-Po cell, Qi coil & spring hinge.',
    highlights: '16 Component Groups · L/R Buds + Charging Case · ANC Mics · Qi & Pogo Contacts',
    learningModes: ['360° Teardown', '16-Layer Explorer', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified USB-C / Qi Standards + Approximate Acoustic Cavity Geometry',
    referenceImages: [
      {
        src: '/assets/aistudio/image_d083c409.png',
        caption: 'Exploded Left/Right Earbuds & Clamshell Charging Case Architecture',
      },
    ],
    featured16Layer: true,
  },
  {
    id: 'controller',
    name: 'Gaming Controller',
    shortLabel: 'Controller',
    category: 'Haptic Peripherals',
    groupFilter: 'Audio & Peripherals',
    layersCount: 16,
    microPartsLabel: '145+ Micro-Parts',
    summary:
      'Front faceplate & rear shell, ABXY caps, D-pad, Hall-effect thumbsticks, L2/R2 coil-spring trigger assemblies, dual-PCB interconnect, ARM MCU/IMU, Li-Po battery, ERM motors, haptics & speaker.',
    highlights: '16 Component Groups · Hall Thumbsticks · Adaptive Triggers · Dual Haptic Motors',
    learningModes: ['360° Teardown', '16-Layer Explorer', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified USB-C HID / BLE + Illustrative Internal Haptic Topology',
    referenceImages: [
      {
        src: '/assets/aistudio/image_86adf69e.png',
        caption: 'Overhead Exploded Gamepad Shell, Gimbals, Triggers & Rumble Motors',
      },
    ],
    featured16Layer: true,
  },
  {
    id: 'router',
    name: 'Wi-Fi 6/6E Router',
    shortLabel: 'Wi-Fi Router',
    category: 'RF & Networking',
    groupFilter: 'Compute & Systems',
    layersCount: 16,
    microPartsLabel: '175+ Micro-Parts',
    summary:
      'Vented stealth top & bottom chassis, 4 articulated dual-band dipole antennas, network SoC motherboard, 3 RF MIMO front-end modules, DDR4/Flash, 4× LAN + 2.5G WAN RJ45 ports, EMI cans & finned heatsink.',
    highlights: '16 Component Groups · 4×4 MIMO Antennas · RJ45 Switch · RF Shielding & Fin Stack',
    learningModes: ['360° Teardown', '16-Layer Explorer', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified IEEE 802.11ax / RJ45 8P8C Standards + Illustrative RF Trace Layout',
    referenceImages: [
      {
        src: '/assets/aistudio/image_8735b881.png',
        caption: 'Vertical Stealth Cover, EMI Shields, Finned Heatsink & 4-Antenna Layout',
      },
    ],
    featured16Layer: true,
  },
  {
    id: 'printer3d',
    name: 'FDM 3D Printer',
    shortLabel: '3D Printer',
    category: 'Mechatronics',
    groupFilter: 'Optics & Maker',
    layersCount: 16,
    microPartsLabel: '210+ Micro-Parts',
    summary:
      'T-slot aluminum gantry frame, spring-steel PEI bed & heater, dual Z leadscrews, X/Y rails & GT2 belts, 4× NEMA 17 steppers, direct-drive extruder, finned hotend, 0.4 mm nozzle, PSU, MCU board & LCD.',
    highlights: '16 Component Groups · Gantry Kinematics · Hotend & Extruder · TMC Control Board',
    learningModes: ['360° Teardown', '16-Layer Explorer', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified NEMA 17 / GT2 / M5 Standards + Approximate 220 mm Bed Envelope',
    referenceImages: [
      {
        src: '/assets/aistudio/image_52c2800c.png',
        caption: 'Isometric Gantry Frame, Print Bed, Toolhead & Front LCD Reference',
      },
    ],
    featured16Layer: true,
  },
  {
    id: 'keyboard',
    name: 'Mechanical Keyboard',
    shortLabel: 'Keyboard',
    category: 'Input Hardware',
    groupFilter: 'Audio & Peripherals',
    layersCount: 16,
    microPartsLabel: '320+ Micro-Parts',
    summary:
      'CNC anodized top & bottom cases, 67 double-shot PBT keycaps, 67 translucent housings, POM tactile stems, progressive coil springs, screw-in stabilizers, brass plate, hot-swap PCB, QMK MCU, RGB LEDs, Poron foam & feet.',
    highlights: '16 Component Groups · 67 Switches & Springs · Gasket & Poron · Brass Weight',
    learningModes: ['360° Teardown', '16-Layer Explorer', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified 19.05 mm MX Pitch & USB-C + Illustrative Gasket Stackup',
    referenceImages: [
      {
        src: '/assets/aistudio/image_c4b0f3d5.png',
        caption: 'Labeled Exploded Keycaps, Switches, Plate, Poron Foam, PCB & Case Stack',
      },
    ],
    featured16Layer: true,
  },
  {
    id: 'speaker',
    name: 'Smart Speaker',
    shortLabel: 'Smart Speaker',
    category: 'Smart Acoustics',
    groupFilter: 'Audio & Peripherals',
    layersCount: 16,
    microPartsLabel: '140+ Micro-Parts',
    summary:
      'Acoustic fabric housing, perforated grille, capacitive touch lid, button array, long-throw woofer & tweeter, dual opposed passive radiators, sealed chamber, circular audio PCB, DSP, far-field mics, Class-D amp & SMPS.',
    highlights: '16 Component Groups · Woofer + Passive Radiators · Far-Field Mic Ring · LED Halo',
    learningModes: ['360° Teardown', '16-Layer Explorer', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified Wi-Fi/Matter & Class-D Topology + Approximate Acoustic Volume',
    referenceImages: [
      {
        src: '/assets/aistudio/image_e6a91648.png',
        caption: 'Cubic Exploded Speaker Touch Ring, Transducers & Amp PCB Reference',
      },
    ],
    featured16Layer: true,
  },
  {
    id: 'watch',
    name: 'Mechanical Wristwatch',
    shortLabel: 'Mech. Watch',
    category: 'Horology',
    groupFilter: 'Mobile & Wearables',
    layersCount: 7,
    microPartsLabel: '130+ Micro-Parts',
    summary:
      'Calibre 324 automatic movement with free-sprung balance wheel, Swiss lever pallet fork, ruby bearings, 22K gold rotor, and sapphire exhibition back.',
    highlights: 'Sapphire Bezel · Guilloché Dial · Live Escapement · Gear Train · 22K Rotor',
    learningModes: ['360° Teardown', 'Live Escapement', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified 28,800 vph Chronometer Kinematics + Illustrative Calibre Layout',
    referenceImages: [],
    featured16Layer: false,
  },
  {
    id: 'drone',
    name: 'Quadcopter Drone',
    shortLabel: 'Drone',
    category: 'Aerial Robotics',
    groupFilter: 'Optics & Maker',
    layersCount: 7,
    microPartsLabel: '140+ Micro-Parts',
    summary:
      '2306 brushless outrunner motors with 48 copper stator coils, 55A ESC stack, GNSS canopy, underside optical-flow TOF VPS, and 3-axis 4K gimbal.',
    highlights: 'Tri-Blade Props · Carbon Canopy · 48-Pole Motors · Belly TOF · 4K Gimbal',
    learningModes: ['360° Teardown', 'Propeller/Motor Inspector', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified BLDC Stator/ESC Architecture + Approximate 250 mm Wheelbase',
    referenceImages: [],
    featured16Layer: false,
  },
  {
    id: 'gpu',
    name: 'Desktop Graphics Card',
    shortLabel: 'Graphics Card',
    category: 'Silicon & Cooling',
    groupFilter: 'Compute & Systems',
    layersCount: 5,
    microPartsLabel: '150+ Micro-Parts',
    summary:
      'Triple-axial fan shroud, 42-fin copper heatpipe stack, 16-phase VRM PCB with 12 GDDR6X chips, exposed 4nm silicon die, and rear spring X-clamp.',
    highlights: 'Triple Fans · 6 Heatpipes · 16-Phase VRM · 4nm Silicon Die · Backplate',
    learningModes: ['360° Teardown', 'VRM & Die Inspector', 'Beginner/Adv AI Tutor', 'Reference Views'],
    accuracySummary: 'Verified PCIe x16 & 12VHPWR Standards + Illustrative VRM Phases',
    referenceImages: [],
    featured16Layer: false,
  },
];
