import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import {
  createPcbTexture,
  createSiliconDieTexture,
} from '../textures';

export function buildSpeaker(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 1.95, 0);

  const parts: BuiltPart[] = [];
  const R = 1.06;
  const H = 2.48;

  // 1. Outer Fabric / Plastic Housing (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0);

    const wrap = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(R, R * 1.03, H, 36, 1, true)),
      factory.rubber(0x1f2937, 0.94)
    );
    group.add(wrap);

    parts.push(
      finalizePart(
        {
          id: 'spk-outer-shell',
          layerIndex: 1,
          name: 'Acoustically Transparent Woven Outer Housing',
          category: 'Protective Exterior',
          parentAssembly: 'Outer Acoustic Skin',
          material: '3D-Knit Acoustic Polyester Mesh + Polymer Sleeve',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Conceals structural grilles and transducers cleanly while passing omnidirectional sound waves with minimal diffraction loss.',
          workingPrinciple:
            'Open-weave 3D knit fabric avoids standing-wave reflections above 8 kHz while protecting internal rubber surrounds from dust.',
          connectedTo:
            'Stretched cleanly over the inner perforated structural grille cage and tucked into top/bottom end caps.',
          engineeringImportance:
            'Loose or thick fabric attenuates high treble and blurs spatial clarity.',
          realWorldApplications: ['360° omnidirectional speakers', 'Acoustic studio fabric sleeves'],
          engineeringExplanation:
            'Ultrasonic edge welds lock the knit sock cleanly inside base grooves without visible stitching seams.',
          failureModes: [
            'Snagged weave pulls from sharp objects',
            'Trapped household dust matting acoustic transparency',
          ],
          technicalFacts: ['3D honeycomb knit provides <0.5 dB insertion loss up to 16 kHz'],
          teardownStepNote: 'Slide off the woven acoustically transparent outer mesh sleeve vertically.',
          specs: [
            { label: 'Envelope Class', value: '~145 mm Diameter × 190 mm', basis: 'Approximate Dimension' },
            { label: 'Acoustic Loss', value: '<0.5 dB Knit Sleeve', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(-1.55, 0.35, 0),
        factory
      )
    );
  }

  // 2. Inner Acoustic Grille (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0);

    const basket = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(R - 0.05, R - 0.03, H - 0.04, 32, 1, true)),
      factory.mattePlastic(0x0f172a, 0.65)
    );
    group.add(basket);

    // Top and bottom ABS structural retaining rings locking the 12 ribs
    for (const ry of [-(H / 2 - 0.06), H / 2 - 0.06]) {
      const ring = new THREE.Mesh(
        factory.trackDisposable(new THREE.TorusGeometry(R - 0.045, 0.032, 10, 36)),
        factory.mattePlastic(0x1e293b, 0.55)
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      group.add(ring);
    }

    const ribGeo = factory.trackDisposable(new THREE.BoxGeometry(0.05, H - 0.1, 0.05));
    const ribMat = factory.metal(0x334155, 0.45, 0.6);
    const ribs: InstanceTransform[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ribs.push({ x: Math.cos(a) * (R - 0.045), y: 0, z: Math.sin(a) * (R - 0.045), ry: -a });
    }
    group.add(buildInstancedMesh(ribGeo, ribMat, ribs));

    parts.push(
      finalizePart(
        {
          id: 'spk-grille-cage',
          layerIndex: 2,
          name: 'Perforated Inner Structural Acoustic Grille',
          category: 'Protective Skeleton',
          parentAssembly: 'Outer Acoustic Skin',
          material: 'Glass-Reinforced ABS Honeycomb Ribbed Cage',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Protects soft passive radiator membranes and downward tweeter waveguides against finger pokes while clamping top/bottom covers.',
          workingPrinciple:
            'Vertical load-bearing pillars carry drop compression force straight to the base ring without squishing the internal speaker chamber.',
          connectedTo:
            'Screwed between the weighted rubber base assembly and the upper top-cap collar.',
          engineeringImportance:
            'Stiff vertical ribs prevent cabinet buzzing at resonant 80–120 Hz bass notes.',
          realWorldApplications: ['Structural open-grille speaker cores', 'Honeycomb drop cages'],
          engineeringExplanation:
            'Open cutouts directly align with side passive radiators and omnidirectional acoustic reflectors.',
          failureModes: [
            'Cracked cage ribs after countertop drop',
            'Broken plastic snap hooks locking upper control cap',
          ],
          technicalFacts: ['Dual-shell design decouples fabric grip from rigid load-bearing grille pillars'],
          teardownStepNote: 'Unscrew the base perimeter bolts and lift the ribbed structural acoustic grille cage.',
          specs: [
            { label: 'Structure', value: '12-Rib Honeycomb Skeleton', basis: 'Illustrative Representation' },
            { label: 'Polymer', value: 'Glass-Filled ABS', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(1.55, 0.35, 0),
        factory
      )
    );
  }

  // 3. Top Control Surface
  {
    const group = new THREE.Group();
    group.position.set(0, H / 2 + 0.025, 0);

    const capMat = factory.mattePlastic(0x0b0e14, 0.35);
    const cap = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(R - 0.03, R + 0.008, 0.085, 36)),
      capMat
    );
    group.add(cap);

    const bezelLip = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(R - 0.015, 0.026, 12, 42)),
      capMat
    );
    bezelLip.rotation.x = Math.PI / 2;
    bezelLip.position.y = -0.025;
    group.add(bezelLip);

    parts.push(
      finalizePart(
        {
          id: 'spk-top-surface',
          layerIndex: 3,
          name: 'Top Matte Capacitive Touch Control Lid',
          category: 'User Interface Surface',
          parentAssembly: 'Top Control Deck',
          material: 'Satin-Etched Acrylic / Polycarbonate Dielectric Cover',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Forms a clean flush finger touch surface with pinpoint sound-port pinholes for the 6 far-field microphones beneath.',
          workingPrinciple:
            'Consistent ~1.5 mm polymer wall thickness maintains predictable capacitive finger coupling onto the touch PCB underneath.',
          connectedTo:
            'Adhered/clipped atop the circular touch/LED ring carrier above the upper audio PCB.',
          engineeringImportance:
            'Micro-ports around the top circumference provide clean zero-obstruction acoustic paths to MEMS mics.',
          realWorldApplications: ['Seamless capacitive touch lids', 'Dielectric top bezels'],
          engineeringExplanation:
            'Anti-fingerprint satin matte coating resists smudging from daily tap-to-pause and volume gestures.',
          failureModes: [
            'Dust-clogged pinhole mic ports reducing voice wake sensitivity',
            'Scratched satin acrylic surface',
          ],
          technicalFacts: ['Uniform dielectric wall allows touch capacitance sensing cleanly through cover'],
          teardownStepNote: 'Gently pry up the top satin-matte capacitive control cover lid.',
          specs: [
            { label: 'Cover Diameter', value: '~140 mm Class', basis: 'Approximate Dimension' },
            { label: 'Mic Apertures', value: 'Perimeter Acoustic Pinholes', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.55, 0),
        factory
      )
    );
  }

  // 4. Button and Touch Sensor Array
  {
    const group = new THREE.Group();
    group.position.set(0, H / 2 - 0.04, 0);

    const touchDisk = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(R - 0.14, R - 0.14, 0.03, 32)),
      factory.mattePlastic(0x064e3b, 0.45)
    );
    group.add(touchDisk);

    const padMat = factory.metal(0xd4af37, 0.2, 0.94);
    for (const [bx, bz] of [
      [-0.36, 0],
      [0.36, 0],
      [0, -0.36],
      [0, 0.36],
    ]) {
      const pad = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.02, 0.16)),
        padMat
      );
      pad.position.set(bx, 0.02, bz);
      group.add(pad);
    }

    parts.push(
      finalizePart(
        {
          id: 'spk-touch-array',
          layerIndex: 4,
          name: 'Capacitive Touch Pads & Hardware Mic-Mute Switch',
          category: 'Tactile & Capacitive Input',
          parentAssembly: 'Top Control Deck',
          material: 'Gold ENIG Capacitive Sensor Pads + Physical Mic Power Cut Switch',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Detects Volume +/-, Action, Play/Pause finger taps and electrically severs microphone bias power for hardware privacy mute.',
          workingPrinciple:
            'Four large capacitive electrode plates measure fingertip self-capacitance shifts while a physical latch disconnects MEMS mic Vdd cleanly.',
          connectedTo:
            'Seated right beneath the top plastic lid and plugged via top FFC ribbon onto the upper audio PCB.',
          engineeringImportance:
            'Hardware mic-bias disconnect ensures physical privacy mute independent of software bugs.',
          realWorldApplications: ['Privacy-hardware smart switches', 'Capacitive top keypads'],
          engineeringExplanation:
            'Spring contacts or copper-foil foam bridge sensor capacitance tight against the top cover lid with zero air gap.',
          failureModes: [
            'Foam pad compression causing missed Volume +/- taps',
            'Stuck mechanical mic-mute switch',
          ],
          technicalFacts: ['Dedicated hardware mic-mute switch cuts power trace physically to MEMS array'],
          teardownStepNote: 'Unplug the top FFC ribbon and lift the gold-padded capacitive sensor disc.',
          specs: [
            { label: 'Privacy Hardware', value: 'Physical Mic-Bias Disconnect', basis: 'Illustrative Representation' },
            { label: 'Controls', value: 'Vol+ · Vol- · Action · Mute', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.2, 0.45),
        factory
      )
    );
  }

  // 5. Speaker Driver (Woofer + Tweeter)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.18, 0);

    const wooferCone = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.68, 0.36, 0.35, 32)),
      factory.mattePlastic(0x0f172a, 0.55)
    );
    group.add(wooferCone);

    const magnet = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 28)),
      factory.metal(0xcbd5e1, 0.22, 0.94)
    );
    magnet.position.y = 0.28;
    group.add(magnet);

    const tweeter = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 24)),
      factory.metal(0xd97706, 0.25, 0.9)
    );
    tweeter.position.y = -0.32;
    group.add(tweeter);

    parts.push(
      finalizePart(
        {
          id: 'spk-drivers',
          layerIndex: 5,
          name: 'High-Excursion Woofer & 360° Waveguide Tweeter',
          category: 'Electro-Acoustics',
          parentAssembly: 'Central Transducer Stack',
          material: '4" Long-Throw Paper/Polymer Woofer + Silk-Dome Tweeter + Neodymium',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Reproduces rich low-end bass down to ~50 Hz alongside crisp 360° vocal highs radiated off a bottom acoustic cone.',
          workingPrinciple:
            'Downward-firing tweeter fires onto a contoured acoustic dispersion cone at the base to distribute high frequencies evenly across 360°.',
          connectedTo:
            'Bolted squarely inside the central sealed chamber frame and driven by Class-D amp channels.',
          engineeringImportance:
            'Splitting bass and treble across dedicated bi-amplified drivers eliminates intermodulation voice muddiness.',
          realWorldApplications: ['360° radial acoustic waveguides', 'Bi-amplified smart audio'],
          engineeringExplanation:
            'Long-throw butyl rubber surrounds let the compact cone move substantial air displacement cleanly.',
          failureModes: [
            'Rubbing voice coil from dropped magnet shift',
            'Dried cracked butyl rubber surround after years in sun',
          ],
          technicalFacts: ['360° acoustic dispersion cone spreads directional treble uniformly around rooms'],
          teardownStepNote: 'Unscrew the internal woofer & downward tweeter waveguide bolts and disconnect speaker spade leads.',
          specs: [
            { label: 'Driver Pair', value: 'Bi-Amped Woofer + Tweeter', basis: 'Illustrative Representation' },
            { label: 'Dispersion', value: '360° Conical Waveguide', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.75, -0.1, 0.65),
        factory
      )
    );
  }

  // 6. Passive Radiators (Dual Opposed)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.08, 0);

    const surroundMat = factory.rubber(0x0b0e14, 0.9);
    const weightMat = factory.metal(0x64748b, 0.3, 0.9);

    for (const side of [-1, 1]) {
      const pGroup = new THREE.Group();
      pGroup.position.set(side * 0.78, 0, 0);
      pGroup.rotation.z = Math.PI / 2;

      const membrane = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 26)),
        surroundMat
      );
      const massPlate = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 22)),
        weightMat
      );
      pGroup.add(membrane, massPlate);
      group.add(pGroup);
    }

    parts.push(
      finalizePart(
        {
          id: 'spk-passive-radiators',
          layerIndex: 6,
          name: 'Dual Opposed Force-Canceling Passive Radiators',
          category: 'Bass Augmentation',
          parentAssembly: 'Central Transducer Stack',
          material: 'Molded Silicone Surrounds + Steel Mass-Loaded Tuning Plates',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Replaces open bass-reflex ports in tight spaces to extend deep 50–80 Hz bass while force-canceling cabinet shake.',
          workingPrinciple:
            'Internal air pressure pumped by the active woofer drives two heavy steel-weighted membranes on opposite sides 180° symmetrically, canceling net reaction forces.',
          connectedTo:
            'Gasket-sealed tightly into opposing side openings of the central acoustic chamber.',
          engineeringImportance:
            'Dual opposed symmetry stops small cylindrical speakers from walking/buzzing across wooden tables.',
          realWorldApplications: ['Force-canceling bass chambers', 'Compact sealed bass radiators'],
          engineeringExplanation:
            'Steel disk mass tunes natural Helmholtz resonance cleanly without needing a long whistling air port tube.',
          failureModes: [
            'Air leak whistling around perimeter foam gasket screws',
            'Punctured outer passive rubber diaphragm',
          ],
          technicalFacts: ['Opposed equal-mass motion vectors cancel 1st-order table vibration'],
          teardownStepNote: 'Unscrew both side passive radiator retaining rings from the sealed inner chamber.',
          specs: [
            { label: 'Topology', value: 'Dual Opposed Force-Canceling', basis: 'Illustrative Representation' },
            { label: 'Tuning Element', value: 'Steel-Mass Silicone Diaphragm', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.95, 0, 0.55),
        factory
      )
    );
  }

  // 7. Acoustic Chamber Core
  {
    const group = new THREE.Group();
    group.position.set(0, -0.05, 0);

    const core = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.76, 0.78, 1.38, 28)),
      factory.mattePlastic(0x1e293b, 0.7)
    );
    group.add(core);

    parts.push(
      finalizePart(
        {
          id: 'spk-acoustic-chamber',
          layerIndex: 7,
          name: 'Sealed Ribbed Internal Acoustic Chamber Core',
          category: 'Enclosure Acoustics',
          parentAssembly: 'Central Transducer Stack',
          material: 'Thick-Wall Glass-Filled Polycarbonate + EPDM Airtight Gaskets',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Provides a rigid, air-tight acoustic compliance air-spring behind the woofer and passive radiators.',
          workingPrinciple:
            'Airtight volume couples woofer back-wave energy straight into the dual passive radiators without phase cancellation from front sound waves.',
          connectedTo:
            'Central core frame supporting the top logic bay, side passive radiators, woofer, and lower power bay.',
          engineeringImportance:
            'Even a tiny millimeter air leak destroys deep bass pressure and creates audible port chuffing.',
          realWorldApplications: ['Sealed acoustic sub-chambers', 'Glass-filled non-resonant baffles'],
          engineeringExplanation:
            'Synthetic acoustic batting inside absorbs mid-range standing waves so bass reads clean and tight.',
          failureModes: [
            'Cracked screw boss causing air-leak buzz at high volume',
            'Missing O-ring wire pass-through grommet',
          ],
          technicalFacts: ['Wired through airtight potted/grommeted pass-through seal into chamber'],
          teardownStepNote: 'Inspect the central sealed ribbed chamber linking transducers and logic decks.',
          specs: [
            { label: 'Sealing', value: 'Airtight EPDM Gaskets', basis: 'Illustrative Representation' },
            { label: 'Volume Class', value: '~1.2 Liter Acoustic Core', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, -0.55),
        factory
      )
    );
  }

  // 8. Main Audio & Control PCB
  {
    const group = new THREE.Group();
    group.position.set(0, H / 2 - 0.24, 0);

    const pcbTex = createPcbTexture(maxAnisotropy, '#093424', '#16a34a', '#fbbf24');
    const diskPcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.84, 0.84, 0.04, 32)),
      factory.texturedPbr(pcbTex, 0.4, 0.25)
    );
    group.add(diskPcb);

    parts.push(
      finalizePart(
        {
          id: 'spk-main-pcb',
          layerIndex: 8,
          name: 'Upper Circular Audio & Control Motherboard',
          category: 'Core Electronics',
          parentAssembly: 'Top Electronics Bay',
          material: 'Circular 6-Layer HDI FR-4 + Shielded RF/DSP Sections',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Hosts the audio SoC, memory, 6-mic beamforming array, Wi-Fi radio, and LED halo drivers neatly in the cool upper deck.',
          workingPrinciple:
            'Separating sensitive digital/mic electronics at the top cleanly isolates them away from high-voltage AC power switching below.',
          connectedTo:
            'Screwed atop the chamber bulkhead with vertical harness running down to the SMPS/Class-D lower board.',
          engineeringImportance:
            'Keeps microphone ADC noise floors crystal quiet even while heavy Class-D currents drive the woofer.',
          realWorldApplications: ['Circular smart-home PCBs', 'Dual-board vertical audio stacking'],
          engineeringExplanation:
            'Circular PCB perimeter matches cylindrical housing geometry while supporting perimeter mic ports.',
          failureModes: [
            'Spilled water dripping through top touch seam onto circular board',
            'Torn top-to-bottom interconnect ribbon',
          ],
          technicalFacts: ['Top/bottom board split isolates low-noise mic DSP from AC mains PSU'],
          teardownStepNote: 'Unplug the downward vertical power/audio harness and unscrew the circular top PCB.',
          specs: [
            { label: 'Board Shape', value: 'Circular Multi-Layer FR-4', basis: 'Illustrative Representation' },
            { label: 'Zone Isolation', value: 'Upper DSP / Lower SMPS Split', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.95, 0),
        factory
      )
    );
  }

  // 9. Processor / Audio DSP
  {
    const group = new THREE.Group();
    group.position.set(-0.08, H / 2 - 0.21, 0);

    const dieTex = createSiliconDieTexture(maxAnisotropy, '#0284c7', '#4f46e5');
    const dsp = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.04, 0.32)),
      factory.texturedPbr(dieTex, 0.14, 0.55, 0.6)
    );
    group.add(dsp);

    parts.push(
      finalizePart(
        {
          id: 'spk-dsp-soc',
          layerIndex: 9,
          name: 'Quad-Core Smart Audio DSP & Network SoC',
          category: 'Compute & DSP Silicon',
          parentAssembly: 'Upper Circular PCB',
          material: 'Quad-Core ARM SoC + Hardware Audio DSP Core',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Executes wake-word neural detection, multi-mic echo cancellation (AEC), room-EQ filters, and streaming audio codecs.',
          workingPrinciple:
            'Acoustic Echo Cancellation (AEC) subtracts known loud music playback cleanly from incoming mic signals so voice wakes work even at max volume.',
          connectedTo:
            'BGA soldered centrally onto the upper circular motherboard beneath a copper thermal slug.',
          engineeringImportance:
            'On-device wake-word processing keeps normal ambient room audio local until triggered.',
          realWorldApplications: ['Acoustic Echo Cancellation (AEC)', 'Low-power wake-word NPU'],
          engineeringExplanation:
            'Real-time dynamic loudness compressors guard the woofer against clipping spikes at 100% volume.',
          failureModes: [
            'Boot-loop firmware corruption after power interruption during OTA update',
            'Thermal throttling under direct sunlit window glass',
          ],
          technicalFacts: ['Hardware AEC isolates far-field voice commands over 90 dB music playback'],
          teardownStepNote: 'Inspect the central ARM/DSP SoC mounted in the heart of the circular top motherboard.',
          specs: [
            { label: 'Core DSP', value: 'AEC + Beamforming + Room EQ', basis: 'Illustrative Representation' },
            { label: 'Architecture', value: 'Quad-Core Embedded ARM', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.55, 0.85, 0.35),
        factory
      )
    );
  }

  // 10. Memory and Flash Storage
  {
    const group = new THREE.Group();
    group.position.set(0.34, H / 2 - 0.21, 0.14);

    const dram = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.22, 0.032, 0.18)),
      factory.mattePlastic(0x0b0e14, 0.34)
    );
    group.add(dram);

    const emmc = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.22, 0.032, 0.22)),
      factory.mattePlastic(0x1e293b, 0.38)
    );
    emmc.position.set(0, 0, -0.32);
    group.add(emmc);

    parts.push(
      finalizePart(
        {
          id: 'spk-memory-flash',
          layerIndex: 10,
          name: 'LPDDR4 RAM & eMMC Firmware Storage ICs',
          category: 'Memory & Storage',
          parentAssembly: 'Upper Circular PCB',
          material: 'BGA LPDDR4 DRAM + Embedded eMMC Flash Storage',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Stores embedded streaming OS, wake-word acoustic models, Matter credentials, and lossless audio streaming ring buffers.',
          workingPrinciple:
            'Audio stream packets cache ahead in RAM to mask temporary Wi-Fi congestion without stutter.',
          connectedTo:
            'Adjacent to the central Audio SoC on the upper circular PCB.',
          engineeringImportance:
            'Wear-leveled eMMC survives continuous OTA updates and diagnostic telemetry logs.',
          realWorldApplications: ['Embedded smart-appliance Linux', 'Jitter-free audio buffering'],
          engineeringExplanation:
            'Integrated flash retains pairing keys securely across wall power unplugs.',
          failureModes: [
            'eMMC flash cell wear-out on old always-on speakers',
            'Corrupted filesystem preventing cloud login',
          ],
          technicalFacts: ['eMMC embeds wear-leveling controller directly inside BGA flash package'],
          teardownStepNote: 'Locate the rectangular LPDDR4 DRAM and eMMC NAND ICs flanking the audio DSP.',
          specs: [
            { label: 'Memory Class', value: 'LPDDR4 + eMMC Flash', basis: 'Verified Standard' },
            { label: 'Role', value: 'Firmware & Lossless Buffering', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.65, 0.85, 0.35),
        factory
      )
    );
  }

  // 11. Microphone Array (6× Far-Field Beamforming Ring)
  {
    const group = new THREE.Group();
    group.position.set(0, H / 2 - 0.19, 0);

    const micGeo = factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.035, 0.06));
    const micMat = factory.metal(0xd4af37, 0.2, 0.94);
    const mics: InstanceTransform[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      mics.push({ x: Math.cos(a) * 0.68, y: 0, z: Math.sin(a) * 0.68, ry: -a });
    }
    group.add(buildInstancedMesh(micGeo, micMat, mics));

    parts.push(
      finalizePart(
        {
          id: 'spk-mic-array',
          layerIndex: 11,
          name: '6-Microphone Far-Field Beamforming Array',
          category: 'Spatial Voice Pickup',
          parentAssembly: 'Upper Circular PCB',
          material: '6× Bottom-Port Digital PDM MEMS Microphones + Silicone Boots',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Steers directional virtual pickup beams across 360° horizontally to capture quiet voice commands from across the room.',
          workingPrinciple:
            'Time-delay-of-arrival beamforming weights phase shifts across 6 known circular spacing radii, amplifying the speaker direction while nulling TV/AC noise.',
          connectedTo:
            'Spaced every 60° around the perimeter of the circular PCB under sealed rubber acoustic chimneys.',
          engineeringImportance:
            'Silicone acoustic boots prevent sound leaking inside the PCB housing from skewing TDOA phase math.',
          realWorldApplications: ['360° delay-and-sum beamforming', 'Conferencing speakerphones'],
          engineeringExplanation:
            'Matched mic sensitivity tolerances (<±1 dB) keep radial beam steering sharp across all directions.',
          failureModes: [
            'Cracked/unseated rubber acoustic chimneys causing phase echo errors',
            'Dust-blocked top lid pinholes',
          ],
          technicalFacts: ['60° radial spacing yields uniform 360° spatial beamforming coverage'],
          teardownStepNote: 'Inspect all 6 gold perimeter MEMS microphones and their silicone top-port gaskets.',
          specs: [
            { label: 'Array Topology', value: '6× Circular PDM MEMS (60°)', basis: 'Illustrative Representation' },
            { label: 'Signal Tech', value: 'Delay-and-Sum Beamforming', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.65, 0.85),
        factory
      )
    );
  }

  // 12. Amplifier Stage (Class-D)
  {
    const group = new THREE.Group();
    group.position.set(0, -H / 2 + 0.34, 0.14);

    const ampPcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.7, 0.7, 0.036, 28)),
      factory.mattePlastic(0x092e20, 0.45)
    );
    group.add(ampPcb);

    const ampIc = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.05, 0.22)),
      factory.mattePlastic(0x0f172a, 0.35)
    );
    ampIc.position.set(-0.18, 0.03, 0);
    group.add(ampIc);

    const indMat = factory.mattePlastic(0x475569, 0.5);
    for (const [ix, iz] of [
      [0.2, -0.15],
      [0.2, 0.15],
      [0.42, 0],
    ]) {
      const ind = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.1, 0.16)),
        indMat
      );
      ind.position.set(ix, 0.06, iz);
      group.add(ind);
    }

    parts.push(
      finalizePart(
        {
          id: 'spk-amplifier',
          layerIndex: 12,
          name: 'High-Efficiency Class-D Audio Amplifier & LC Filters',
          category: 'Audio Power Stage',
          parentAssembly: 'Lower Power Bay',
          material: 'Digital I2S Class-D Amplifier IC + Toroidal/Shielded LC Inductors',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Amplifies digital I2S audio pulses cleanly to tens of watts at >90% efficiency without large heavy linear heatsinks.',
          workingPrinciple:
            'Fast ~384 kHz PWM full-bridge MOSFETs switch DC rail across low-pass LC inductor/capacitor filters straight into the woofer & tweeter coils.',
          connectedTo:
            'Lower audio-power board driven via digital I2S from upper DSP and powered by the internal SMPS.',
          engineeringImportance:
            'Low thermal waste keeps sealed compact enclosures running safely without cooling fans.',
          realWorldApplications: ['Compact smart speaker amps', 'High-efficiency portable PA systems'],
          engineeringExplanation:
            'Shielded ferrite LC output inductors reconstruct clean analog audio waveforms while blocking RF switching noise.',
          failureModes: [
            'Shorted woofer coil tripping amplifier over-current thermal protection',
            'Dried output filter capacitors',
          ],
          technicalFacts: ['Digital I2S input eliminates analog preamp hiss prior to final Class-D PWM'],
          teardownStepNote: 'Inspect the lower Class-D amplifier IC and shielded output filter inductors.',
          specs: [
            { label: 'Topology', value: 'Bi-Amped Digital Class-D', basis: 'Verified Standard' },
            { label: 'Efficiency', value: '>90% Switching PWM', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.75, -0.65, 0.45),
        factory
      )
    );
  }

  // 13. Power Supply Module
  {
    const group = new THREE.Group();
    group.position.set(0, -H / 2 + 0.18, -0.04);

    const smpsPcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.74, 0.74, 0.036, 28)),
      factory.mattePlastic(0x1f2937, 0.5)
    );
    group.add(smpsPcb);

    const xfmr = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.22, 0.28)),
      factory.mattePlastic(0xfbbf24, 0.55)
    );
    xfmr.position.set(0, 0.12, 0);
    group.add(xfmr);

    const cap = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 16)),
      factory.metal(0x334155, 0.28, 0.85)
    );
    cap.position.set(-0.38, 0.12, 0.15);
    group.add(cap);

    parts.push(
      finalizePart(
        {
          id: 'spk-psu',
          layerIndex: 13,
          name: 'Isolated Switching Power Supply (SMPS) Board',
          category: 'Power Conversion',
          parentAssembly: 'Lower Power Bay',
          material: 'Flyback Isolation Transformer + Primary Capacitor + Optocoupler',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Converts AC mains or DC adapter rails into tightly isolated low-noise supply rails for Class-D amplifiers and 5V/3.3V DSP logic.',
          workingPrinciple:
            'High-frequency flyback transformer provides reinforced galvanic creepage isolation between primary energy input and user-touchable upper circuits.',
          connectedTo:
            'Mounted inside an insulating polycarbonate barrier above the bottom weighted base.',
          engineeringImportance:
            'Peak transient headroom supplies momentary dynamic drum bass hits cleanly without sagging.',
          realWorldApplications: ['Galvanically isolated flyback SMPS', 'Acoustic low-noise power rails'],
          engineeringExplanation:
            'Insulation shields wrap high-voltage primary capacitors cleanly; always verify capacitor discharge before service.',
          failureModes: [
            'Failed primary electrolytic capacitor causing standby humming or boot clicks',
            'Thermal fuse open from lightning/mains surge',
          ],
          technicalFacts: ['Optocoupler + Y-capacitor feedback preserves strict safety isolation across transformer'],
          teardownStepNote: 'Remove the insulating barrier above the lower SMPS power board and disconnect the rail plug.',
          specs: [
            { label: 'Topology', value: 'Isolated Flyback SMPS', basis: 'Verified Standard' },
            { label: 'Safety Design', value: 'Galvanic Opto Feedback', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.75, -0.85, -0.45),
        factory
      )
    );
  }

  // 14. Wireless Connectivity Module (Wi-Fi / BT / Thread)
  {
    const group = new THREE.Group();
    group.position.set(0.54, H / 2 - 0.34, -0.35);

    const antPcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.42, 0.025)),
      factory.mattePlastic(0x065f46, 0.45)
    );
    group.add(antPcb);

    const copper = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.32, 0.03)),
      factory.metal(0xd97706, 0.22, 0.94)
    );
    group.add(copper);

    parts.push(
      finalizePart(
        {
          id: 'spk-wireless',
          layerIndex: 14,
          name: 'Dual-Band Wi-Fi, Bluetooth & Thread/Matter Antenna',
          category: 'Wireless RF',
          parentAssembly: 'Upper Circular PCB',
          material: 'Vertical PCB Dipole Antenna + 2.4/5 GHz Coax + RF Shield',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Maintains persistent Wi-Fi lossless streaming, multi-room clock sync, Bluetooth audio, and Thread smart-home mesh routing.',
          workingPrinciple:
            'Mounted vertically near the upper polymer grille away from heavy steel speaker magnets to achieve clean 360° horizon gain.',
          connectedTo:
            'Clipped inside an upper grille rib and wired via micro-coax to the RF SoC on the top PCB.',
          engineeringImportance:
            'Separating antennas away from large neodymium woofer magnets keeps Wi-Fi throughput strong in far rooms.',
          realWorldApplications: ['Multi-room Wi-Fi audio', 'Matter / Thread smart-home border routers'],
          engineeringExplanation:
            'Sub-millisecond NTP/PTP Wi-Fi audio sync locks multiple speakers across rooms without audible echo.',
          failureModes: [
            'Detached coax snap causing weak Wi-Fi dropouts',
            'Oxidized antenna contact spring',
          ],
          technicalFacts: ['Supports 802.11 Wi-Fi, Bluetooth BLE, and 802.15.4 Thread smart-home radio'],
          teardownStepNote: 'Unclip the vertical dual-band Wi-Fi / Thread antenna paddle from the upper chassis rib.',
          specs: [
            { label: 'Standards', value: 'Wi-Fi · BLE · 802.15.4 Thread', basis: 'Verified Standard' },
            { label: 'Placement', value: 'Upper Magnet-Cleared Zone', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.95, 0.55, -0.55),
        factory
      )
    );
  }

  // 15. LED Indicator Ring
  {
    const group = new THREE.Group();
    group.position.set(0, H / 2 - 0.01, 0);

    const halo = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(R - 0.12, 0.032, 12, 42)),
      factory.emissive(0x0284c7, 0x38bdf8, 1.5)
    );
    halo.rotation.x = Math.PI / 2;
    group.add(halo);

    parts.push(
      finalizePart(
        {
          id: 'spk-led-ring',
          layerIndex: 15,
          name: '360° Diffused Addressable LED Status Halo Ring',
          category: 'Visual Feedback',
          parentAssembly: 'Top Control Deck',
          material: 'Milky Polycarbonate Light-Diffuser Ring + 12–24 RGB LEDs',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Indicates wake-listening direction (pointing beam glow toward speaker), volume arcs, mute red, and setup states.',
          workingPrinciple:
            'A frosted circular optical diffuser blends discrete RGB SMD emitters beneath the top PCB into a continuous liquid halo.',
          connectedTo:
            'Seated around the perimeter lip between the top lid cover and the touch PCB.',
          engineeringImportance:
            'Instant spatial cyan glow confirms voice wake reception from across noisy rooms without a screen.',
          realWorldApplications: ['360° beamforming visual cues', 'Frosted optical ring waveguides'],
          engineeringExplanation:
            'Beamforming DSP lights up the exact RGB arc sector pointing toward the user who spoke.',
          failureModes: [
            'Failed single LED segment leaving a dark gap on ring',
            'Unaligned diffuser gasket causing hotspots',
          ],
          technicalFacts: ['Pointing cyan arc matches active beamforming TDOA arrival angle'],
          teardownStepNote: 'Lift out the translucent frosted circular LED diffuser halo beneath the top lid.',
          specs: [
            { label: 'Visual Mode', value: 'Directional 360° RGB Halo', basis: 'Illustrative Representation' },
            { label: 'Optics', value: 'Frosted Polycarbonate Ring', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.4, -0.35),
        factory
      )
    );
  }

  // 16. Base Assembly
  {
    const group = new THREE.Group();
    group.position.set(0, -H / 2 - 0.025, 0);

    const footMat = factory.rubber(0x090b10, 0.94);
    const footRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(R * 1.036, R * 0.985, 0.13, 36)),
      footMat
    );
    group.add(footRing);

    const lipCollar = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(R * 1.028, 0.024, 12, 42)),
      factory.mattePlastic(0x111827, 0.5)
    );
    lipCollar.rotation.x = Math.PI / 2;
    lipCollar.position.y = 0.045;
    group.add(lipCollar);

    const dcPort = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 16)),
      factory.metal(0xcbd5e1, 0.25, 0.9)
    );
    dcPort.rotation.x = Math.PI / 2;
    dcPort.position.set(0, 0.01, -R + 0.12);
    group.add(dcPort);

    parts.push(
      finalizePart(
        {
          id: 'spk-base-assembly',
          layerIndex: 16,
          name: 'Weighted Non-Slip Rubber Base & Recessed Power Inlet',
          category: 'Acoustic Isolation & Base',
          parentAssembly: 'Lower Chassis',
          material: 'Silicone Elastomer Base Ring + Die-Cast Zinc Weight + Power Socket',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Decouples speaker cabinet vibrations away from wood furniture, hides base Torx assembly screws, and routes power cleanly out the rear.',
          workingPrinciple:
            'Soft viscoelastic silicone pads absorb residual cabinet hum while an internal ballast disc keeps center-of-mass planted.',
          connectedTo:
            'Forms the bottom closure plate bolted beneath the grille pillars and SMPS bay.',
          engineeringImportance:
            'Prevents muddy tabletop resonance coloration ("desk boom") and houses the recessed C8/barrel power inlet.',
          realWorldApplications: ['Viscoelastic acoustic isolation pads', 'Recessed cable channels'],
          engineeringExplanation:
            'Peeling back the adhesive non-slip silicone base ring exposes the primary vertical assembly screws.',
          failureModes: [
            'Silicone base plasticizer leaving faint oil rings on unfinished wood',
            'Damaged recessed power socket pins from tight wall cord bends',
          ],
          technicalFacts: ['Assembly Torx screws sit cleanly concealed beneath the silicone base ring'],
          teardownStepNote: 'Peel back the adhesive non-slip silicone base ring to expose the recessed base fasteners and power inlet.',
          specs: [
            { label: 'Isolation Pad', value: 'High-Friction Silicone Ring', basis: 'Illustrative Representation' },
            { label: 'Power Entry', value: 'Recessed Rear Socket', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -1.2, 0),
        factory
      )
    );
  }

  return {
    id: 'speaker',
    name: 'Smart Speaker',
    subtitle: '16 Component Groups · 6-Mic Far-Field Ring · Bi-Amped Woofer & Radiators',
    classification: {
      modelClass: '360° Far-Field Voice Smart Speaker Reference Assembly',
      representationNotice: '16 separately selectable knit outer shell, touch lid, mic ring, DSP, Class-D, SMPS, and transducer groups.',
      approximateDimensions: 'Representative ~145 mm diameter × 190 mm tall omnidirectional acoustic column.',
      verifiedStandards: 'Wi-Fi / BLE / IEEE 802.15.4 Thread, Digital I2S / Class-D PWM, PDM MEMS Microphone Array.',
      illustrativeNote: 'Dual opposed passive radiators, isolated upper DSP vs lower SMPS boards reflect modern acoustic layout.',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.35, 3.0, 4.1),
    defaultCameraTarget: new THREE.Vector3(0, 1.95, 0),
    dispose: () => factory.disposeAll(),
  };
}
