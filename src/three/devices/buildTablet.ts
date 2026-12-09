import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createRoundedFrameGeometry,
  createRoundedRectPlate,
  createRoundedRectShape,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import {
  createBatteryLabelTexture,
  createLaptopDisplayTexture,
  createPcbTexture,
  createSiliconDieTexture,
  createTouchDigitizerTexture,
} from '../textures';

export function buildTablet(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 2.1, 0);

  const parts: BuiltPart[] = [];
  const W = 2.48;
  const H = 3.28;

  // 1. Front Protective Glass (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.122);

    const glass = new THREE.Mesh(
      factory.trackDisposable(
        createRoundedRectPlate(W - 0.065, H - 0.065, 0.022, 0.145, 0.008, 0.006)
      ),
      factory.glass(0xdbeafe, 0.24, 1.52)
    );
    group.add(glass);

    const maskBorder = new THREE.Mesh(
      factory.trackDisposable(
        createRoundedFrameGeometry(W - 0.065, H - 0.065, 0.145, 0.06, 0.008, 0.002, 0.002, 16)
      ),
      factory.mattePlastic(0x05070b, 0.22)
    );
    maskBorder.position.z = -0.008;
    group.add(maskBorder);

    parts.push(
      finalizePart(
        {
          id: 'tablet-glass',
          layerIndex: 1,
          name: 'Front Laminated Protective Cover Glass',
          category: 'Protective Exterior',
          parentAssembly: 'Display Stack',
          material: 'Aluminosilicate Cover Glass + Anti-Reflective Coating',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Protects the wide-gamut display from scratches and stylus abrasion while reducing ambient specular glare.',
          workingPrinciple:
            'Ion-exchanged compressive outer glass distributes point loads while an index-matched AR film trims surface reflection below 1.8%.',
          connectedTo:
            'Optically laminated (OCA) directly onto the capacitive ITO touch digitizer foil.',
          engineeringImportance:
            'Zero air gap between cover glass and display eliminates parallax error when sketching with a pressure-sensitive stylus.',
          realWorldApplications: ['Pro creative tablets', 'Field point-of-sale touch terminals'],
          engineeringExplanation:
            'Large thin cover glass spans (~11 in) depend on perimeter structural adhesive beads to prevent corner flex cracking.',
          failureModes: [
            'Spiderweb radial cracking from corner edge impact',
            'Anti-reflective & oleophobic coating wear in high-touch zones',
          ],
          technicalFacts: ['Full optical lamination bonds glass, digitizer, and TFT matrix into a rigid sandwich'],
          teardownStepNote: 'Warm the outer glass edges to 80 °C and slice the perimeter adhesive carefully.',
          specs: [
            { label: 'Diagonal Class', value: '~11.0 in Glass Panel', basis: 'Approximate Dimension' },
            { label: 'Bonding', value: 'Full OCA Lamination', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, 2.25),
        factory
      )
    );
  }

  // 2. Touch Digitizer
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.1);

    const digiTex = createTouchDigitizerTexture(maxAnisotropy);
    const digi = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(W - 0.16, H - 0.16)),
      factory.translucentTexture(digiTex, 0.78)
    );
    group.add(digi);

    const penCoilMat = factory.metal(0xd97706, 0.25, 0.9);
    const flexTab = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.12, 0.008)),
      penCoilMat
    );
    flexTab.position.set(0.35, -H / 2 + 0.18, -0.01);
    group.add(flexTab);

    parts.push(
      finalizePart(
        {
          id: 'tablet-digitizer',
          layerIndex: 2,
          name: 'Dual-Layer Capacitive Touch & Stylus Digitizer',
          category: 'Touch & Stylus Sensing',
          parentAssembly: 'Display Stack',
          material: 'Patterned Indium Tin Oxide (ITO) Diamond Grid + Copper Flex',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Tracks 10-finger multi-touch gestures at 120 Hz plus active stylus tilt and sub-millimeter coordinates at 240 Hz.',
          workingPrinciple:
            'Orthogonal row/column transparent ITO diamond traces measure localized mutual-capacitance drops from fingertips or active stylus nib emissions.',
          connectedTo:
            'Sandwiched between cover glass and display panel; terminates via copper COF ribbon onto the motherboard.',
          engineeringImportance:
            'High-SNR scanning isolates palm resting contacts from fine pen strokes simultaneously.',
          realWorldApplications: ['Multi-touch digital illustration tablets', 'Capacitive automotive cockpits'],
          engineeringExplanation:
            'Active stylus synchronization alternates between display refresh windows and stylus electrostatic uplink pulses to suppress LCD EMI noise.',
          failureModes: [
            'Dead horizontal or vertical touch bands from torn flex edge traces',
            'Ghost touches from cracked glass pressing unevenly onto ITO grid',
          ],
          technicalFacts: ['Transparent ITO traces achieve >88% visible light transmission'],
          teardownStepNote: 'Separate the transparent ITO capacitive digitizer layer and unclip its bottom COF ribbon.',
          specs: [
            { label: 'Scan Frequency', value: '120 Hz Touch / 240 Hz Stylus', basis: 'Approximate Dimension' },
            { label: 'Electrode Film', value: 'Transparent ITO Matrix', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 1.85),
        factory
      )
    );
  }

  // 3. Display Panel
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.078);

    const screenTex = createLaptopDisplayTexture(maxAnisotropy);
    const panel = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W - 0.18, H - 0.18, 0.018)),
      factory.texturedPbr(screenTex, 0.14, 0.08, 0.85)
    );
    group.add(panel);

    parts.push(
      finalizePart(
        {
          id: 'tablet-display',
          layerIndex: 3,
          name: 'ProMotion High-Refresh Display Panel',
          category: 'Visual Output',
          parentAssembly: 'Display Stack',
          material: 'Oxide-TFT Liquid Crystal / Tandem OLED Matrix + Polarizers',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Renders crisp 2388 × 1668 class DCI-P3 color imagery with adaptive 24–120 Hz variable refresh rates.',
          workingPrinciple:
            'Low-leakage IGZO thin-film transistors switch subpixel cells rapidly while conserving static-image refresh power.',
          connectedTo:
            'Optically sits in front of the Mini-LED backlight diffuser stack and plugs into the motherboard eDP/MIPI socket.',
          engineeringImportance:
            'Variable refresh drops static reading power consumption while preserving fluid stylus ink trails.',
          realWorldApplications: ['Color-calibrated mobile monitors', 'Digital darkroom slates'],
          engineeringExplanation:
            'Two crossed linear polarizing films sandwich the liquid-crystal cell to modulate polarized backlight pixel-by-pixel.',
          failureModes: [
            'Polarizer delamination creating yellow corner halos',
            'Vertical stuck pixel column from cracked perimeter COG driver',
          ],
          technicalFacts: ['100% DCI-P3 wide color gamut coverage'],
          teardownStepNote: 'Disconnect the display MIPI/eDP flex ribbon and lift the active TFT display sheet.',
          specs: [
            { label: 'Refresh Dynamic', value: '24–120 Hz Adaptive', basis: 'Approximate Dimension' },
            { label: 'Color Space', value: '100% DCI-P3', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 1.5),
        factory
      )
    );
  }

  // 4. Display Backlight Assembly
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.056);

    const diffuser = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W - 0.2, H - 0.2, 0.016)),
      factory.mattePlastic(0xe2e8f0, 0.28)
    );
    group.add(diffuser);

    const copperBacking = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W - 0.24, H - 0.24, 0.008)),
      factory.metal(0xc2410c, 0.28, 0.9)
    );
    copperBacking.position.z = -0.012;
    group.add(copperBacking);

    parts.push(
      finalizePart(
        {
          id: 'tablet-backlight',
          layerIndex: 4,
          name: 'Mini-LED Backlight & Optical Diffuser Stack',
          category: 'Illumination Optics',
          parentAssembly: 'Display Stack',
          material: 'Optical Prism Brightness Films + Copper Graphite Shield Foil',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Transforms discrete local-dimming Mini-LED zones into smooth, uniform 600–1000 nit HDR panel illumination.',
          workingPrinciple:
            'Multi-layer light-guide, quantum-dot, and crossed BEF prism sheets collimate diffuse photons forward while rear copper spreads LED heat.',
          connectedTo:
            'Rests directly behind the TFT cell and connects via dedicated backlight boost power flex to the motherboard.',
          engineeringImportance:
            'Local-dimming backlight arrays achieve deep cinema blacks without edge-light halo bleed.',
          realWorldApplications: ['HDR Mini-LED tablet displays', 'Slim studio reference panels'],
          engineeringExplanation:
            'A rear copper/graphite shield sheet doubles as EMI barrier preventing display noise from jamming nearby Wi-Fi/pencil coils.',
          failureModes: [
            'Failed boost inductor causing dim or dead half-backlight zone',
            'Moisture spots trapped inside diffuser prism sheets',
          ],
          technicalFacts: ['Multi-film prism stack boosts on-axis luminance by ~40% without extra LED watts'],
          teardownStepNote: 'Lift the white optical diffuser prism stack and copper-graphite rear backing plate.',
          specs: [
            { label: 'Optical Stack', value: 'Diffuser + BEF Prism + Copper', basis: 'Illustrative Representation' },
            { label: 'Peak Luminance', value: '~600–1,000 Nits Class', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 1.15),
        factory
      )
    );
  }

  // 5. Front Bezel / Perimeter Gasket
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.038);

    const outer = createRoundedRectShape(W - 0.06, H - 0.06, 0.14);
    outer.holes.push(createRoundedRectShape(W - 0.24, H - 0.24, 0.06));
    const bezelGeo = factory.trackDisposable(
      new THREE.ExtrudeGeometry(outer, { depth: 0.025, bevelEnabled: false, curveSegments: 14 })
    );
    bezelGeo.center();
    group.add(new THREE.Mesh(bezelGeo, factory.mattePlastic(0x0b0e14, 0.5)));

    parts.push(
      finalizePart(
        {
          id: 'tablet-bezel',
          layerIndex: 5,
          name: 'Front Bezel Gasket & Support Frame',
          category: 'Sealing & Alignment',
          parentAssembly: 'Chassis Midsection',
          material: 'Die-Cut Polycarbonate Carrier + Closed-Cell Foam Gasket',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Cushions display glass edges, centers optical sheets in the chassis, and seals the perimeter against dust.',
          workingPrinciple:
            'Compliant perimeter elastomer steps down tolerance gaps between CNC aluminum rails and delicate laminated glass edges.',
          connectedTo:
            'Seats inside the perimeter lip of the structural aluminum midframe.',
          engineeringImportance:
            'Prevents sharp aluminum chassis corners from transferring shock directly into display glass.',
          realWorldApplications: ['Precision display bezels', 'Dust-sealed glass carrier rings'],
          engineeringExplanation:
            'Uniform 8 mm perimeter margin cleanly houses front cameras, ambient light sensors, and Wi-Fi antenna windows.',
          failureModes: [
            'Broken plastic bezel retaining lip after rushed pry tool opening',
            'Debris preventing flush screen resealing',
          ],
          technicalFacts: ['Symmetrical slim bezel maintains space for landscape webcam and mic apertures'],
          teardownStepNote: 'Remove the perimeter polycarbonate bezel support frame from the midframe lip.',
          specs: [
            { label: 'Gasket Material', value: 'PC + Micro-Foam Seal', basis: 'Illustrative Representation' },
            { label: 'Edge Margin', value: '~8 mm Uniform Bezel', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 0.8),
        factory
      )
    );
  }

  // 6. Structural Mid-Frame
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.01);

    const frame = new THREE.Mesh(
      createRoundedRectPlate(W - 0.12, H - 0.12, 0.045, 0.12, 0.005, 0.005),
      factory.metal(0x64748b, 0.32, 0.9, 0.45)
    );
    group.add(frame);

    parts.push(
      finalizePart(
        {
          id: 'tablet-midframe',
          layerIndex: 6,
          name: 'Structural Aluminum Mid-Frame Plate',
          category: 'Internal Chassis',
          parentAssembly: 'Chassis Midsection',
          material: 'Stamped & CNC-Machined 6000-Series Aluminum Alloy',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Divides front display heat from the battery bays, provides torsional bending stiffness across the wide slate, and anchors the motherboard.',
          workingPrinciple:
            'Cross-ribbed pockets create isolated thermal and structural bays for the dual/quad battery packs and central motherboard spine.',
          connectedTo:
            'Screws directly onto internal bosses of the rear unibody housing.',
          engineeringImportance:
            'A thin 5.5 mm tablet relies on an internal stressed-skin aluminum midplate to resist bending in backpacks.',
          realWorldApplications: ['Ultra-thin slate midframes', 'Stressed-skin mobile structures'],
          engineeringExplanation:
            'Acts simultaneously as mechanical torsion web, motherboard ground plane, and heat spreader.',
          failureModes: [
            'Permanent chassis bow from sitting pressure',
            'Torn ground-finger EMI spring clips',
          ],
          technicalFacts: ['Dual-bay stamped cutouts isolate battery cells cleanly along left and right halves'],
          teardownStepNote: 'Unscrew the internal M1.4 midplate fasteners to expose the central spine and batteries.',
          specs: [
            { label: 'Alloy Class', value: '6000-Series Aluminum', basis: 'Illustrative Representation' },
            { label: 'Structure', value: 'Dual-Bay Stressed Frame', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 0.42),
        factory
      )
    );
  }

  // 7. Main Motherboard
  {
    const group = new THREE.Group();
    group.position.set(-0.08, 0, -0.02);

    const pcbTex = createPcbTexture(maxAnisotropy, '#092d26', '#16a34a', '#fbbf24');
    const mobo = new THREE.Mesh(
      createRoundedRectPlate(0.56, H - 0.56, 0.028, 0.03, 0.003, 0.003),
      factory.texturedPbr(pcbTex, 0.42, 0.25)
    );
    group.add(mobo);

    const shieldMat = factory.metal(0xcbd5e1, 0.22, 0.94);
    for (const sy of [-0.85, 0.85]) {
      const can = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.42, 0.46, 0.024)),
        shieldMat
      );
      can.position.set(0, sy, 0.02);
      group.add(can);
    }

    parts.push(
      finalizePart(
        {
          id: 'tablet-motherboard',
          layerIndex: 7,
          name: 'Central Spine Main Logic Motherboard',
          category: 'Core Electronics',
          parentAssembly: 'Main Electronics Spine',
          material: '10-Layer HDI FR-4 PCB + Soldered Nickel EMI Shield Cans',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Distributes regulated PMIC power rails and high-speed MIPI, USB4/PCIe, and I2S audio links down the center spine between batteries.',
          workingPrinciple:
            'Central vertical spine topology allows short balanced flex traces to top/bottom speaker pairs, side buttons, and center battery pads.',
          connectedTo:
            'Screwed down the vertical center axis between left and right battery banks.',
          engineeringImportance:
            'Symmetric spine keeps heavy battery cells outboard while dumping SoC heat evenly into rear aluminum.',
          realWorldApplications: ['Central-spine tablet logic boards', 'High-density HDI PCBs'],
          engineeringExplanation:
            'Shielded PMIC buck converters regulate multiple sub-1V rails for CPU, GPU, NPU, and DDR arrays.',
          failureModes: [
            'Shorted backlight/PMIC capacitor causing no-boot condition',
            'Flex-connector B2B pin damage during battery prying',
          ],
          technicalFacts: ['Dual-sided SMT placement packs >1,200 passive MLCC/inductor components'],
          teardownStepNote: 'Detach all B2B flex connectors along the central spine and lift the motherboard.',
          specs: [
            { label: 'Board Stackup', value: '10-Layer Central Spine HDI', basis: 'Illustrative Representation' },
            { label: 'EMI Control', value: 'Stamped Nickel RF Cans', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, -0.35),
        factory
      )
    );
  }

  // 8. Processor and Memory Package (SoC)
  {
    const group = new THREE.Group();
    group.position.set(-0.08, 0.08, 0.008);

    const dieTex = createSiliconDieTexture(maxAnisotropy, '#0284c7', '#4f46e5');
    const soc = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.32, 0.028)),
      factory.texturedPbr(dieTex, 0.12, 0.55, 0.75)
    );
    group.add(soc);

    const ihs = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.36, 0.36, 0.012)),
      factory.metal(0x94a3b8, 0.18, 0.94)
    );
    ihs.position.z = -0.014;
    group.add(ihs);

    parts.push(
      finalizePart(
        {
          id: 'tablet-soc',
          layerIndex: 8,
          name: 'Desktop-Class ARM Application SoC',
          category: 'Silicon Compute',
          parentAssembly: 'Main Electronics Spine',
          material: 'Monolithic 3nm–4nm Silicon Die + Flip-Chip Substrate + Heat Spreader',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Integrates high-performance CPU cores, multi-core GPU, neural accelerator, ISP, and unified memory controller on one die.',
          workingPrinciple:
            'Fanless passive conduction spreads 8–15 W transient bursts through copper foil into the aluminum rear unibody.',
          connectedTo:
            'BGA soldered to the central logic board spine directly beside unified memory packages.',
          engineeringImportance:
            'Unified memory architecture eliminates PCIe copy overhead between CPU rendering and GPU shaders.',
          realWorldApplications: ['Pro mobile video editing', 'On-device AI inference'],
          engineeringExplanation:
            'Tight copper heat spreaders and graphite TIM pads smooth thermal hotspots before skin temperatures rise.',
          failureModes: [
            'Thermal throttling under sustained 3D workloads in high ambient heat',
            'BGA ball cracking after severe chassis bend',
          ],
          technicalFacts: ['Passive fanless thermal envelope relies entirely on rear shell conduction'],
          teardownStepNote: 'Peel away the graphite TIM pad to inspect the central BGA Application SoC package.',
          specs: [
            { label: 'Cooling Mode', value: 'Passive Unibody Conduction', basis: 'Verified Standard' },
            { label: 'Architecture', value: 'Heterogeneous ARM + GPU + NPU', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.35, 0.25, -0.65),
        factory
      )
    );
  }

  // 9. RAM and Storage
  {
    const group = new THREE.Group();
    group.position.set(-0.08, -0.45, 0.008);

    const icMat = factory.mattePlastic(0x0f172a, 0.32);
    for (const [rx, ry] of [
      [-0.12, 0.14],
      [0.12, 0.14],
      [-0.12, -0.18],
      [0.12, -0.18],
    ]) {
      const chip = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.22, 0.022)),
        icMat
      );
      chip.position.set(rx, ry, 0);
      group.add(chip);
    }

    parts.push(
      finalizePart(
        {
          id: 'tablet-ram-nand',
          layerIndex: 9,
          name: 'LPDDR5 Unified RAM & NVMe NAND Flash Storage',
          category: 'Memory & Storage',
          parentAssembly: 'Main Electronics Spine',
          material: 'BGA Stacked LPDDR5 DRAM + 3D TLC NAND Dies + Epoxy Encapsulant',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Provides high-bandwidth unified RAM (>100 GB/s class) and non-volatile 3D NAND flash storage for OS, apps, and 4K media.',
          workingPrinciple:
            'Parallel wide LPDDR5 channels sit millimeters from the SoC die to minimize trace capacitance while 3D stacked charge-trap NAND stores terabytes.',
          connectedTo:
            'High-density length-matched PCB traces link directly to the adjacent Application SoC.',
          engineeringImportance:
            'Short trace routing slashes memory access energy per bit compared to socketed DIMM slots.',
          realWorldApplications: ['High-bandwidth mobile memory', 'Solid-state flash arrays'],
          engineeringExplanation:
            'Placing twin LPDDR5 packages flanking the SoC cuts trace length under 8 mm for clean gigabit signaling.',
          failureModes: [
            'NAND cell wear-out after heavy write amplification on nearly full storage',
            'Corrupted NAND controller FTL metadata after brownout',
          ],
          technicalFacts: ['Short PCB trace length (<10 mm) enables multi-GHz LPDDR5 signaling'],
          teardownStepNote: 'Examine the BGA LPDDR5 RAM and stacked 3D NAND storage packages flanking the SoC.',
          specs: [
            { label: 'Memory Class', value: 'LPDDR5 / LPDDR5X', basis: 'Verified Standard' },
            { label: 'Storage Media', value: '3D TLC NVMe Flash', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.35, -0.25, -0.65),
        factory
      )
    );
  }

  // 10. Battery Assembly (Quad-Cell Li-Po)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, -0.025);

    const battTex = createBatteryLabelTexture(
      maxAnisotropy,
      '3.82 V Li-PO',
      '28.6 Wh · QUAD-CELL',
      'PARALLEL BMS · NTC MONITOR',
      '#38bdf8'
    );
    const battMat = factory.texturedPbr(battTex, 0.44, 0.12);
    for (const [bx, by] of [
      [-0.72, 0.56],
      [0.64, 0.56],
      [-0.72, -0.56],
      [0.64, -0.56],
    ]) {
      const cell = new THREE.Mesh(
        createRoundedRectPlate(0.66, 1.02, 0.042, 0.04, 0.005, 0.005),
        battMat
      );
      cell.position.set(bx, by, 0);
      group.add(cell);
    }

    parts.push(
      finalizePart(
        {
          id: 'tablet-battery',
          layerIndex: 10,
          name: 'Quad-Cell Dual-Bank Li-Polymer Battery',
          category: 'Energy Storage',
          parentAssembly: 'Battery Bays',
          material: '4× Aluminum-Laminated Li-Po Pouch Cells + Shared BMS Busbar',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Delivers ~28–32 Wh all-day runtime across four slim cells arranged symmetrically around the central logic spine.',
          workingPrinciple:
            'Four matched pouch cells wire into a common parallel BMS busbar with dual fuel-gauge sensing and adhesive stretch-release strips.',
          connectedTo:
            'Bridges cleanly onto the central motherboard battery contact screw terminal.',
          engineeringImportance:
            'Quad-cell partitioning maximizes internal chassis volume utilization and distributes weight evenly in both hands.',
          realWorldApplications: ['All-day slate power banks', 'Slim tablet power architectures'],
          engineeringExplanation:
            'Pull-tab stretch adhesives allow replacing aged cells safely without prying sharply against soft lithium pouches.',
          failureModes: [
            'Swollen cell gas expansion lifting the screen off the midframe',
            'Torn stretch-release adhesive tabs during servicing',
          ],
          technicalFacts: ['Balanced left/right cell pairs prevent center-of-gravity wrist fatigue'],
          teardownStepNote: 'Pull the stretch-release adhesive strips smoothly at 30° to free all four Li-Po battery cells.',
          specs: [
            { label: 'Energy Rating', value: '~28.6 Wh Class (3.82 V)', basis: 'Approximate Dimension' },
            { label: 'Architecture', value: '4-Cell Parallel Dual Bank', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, -0.78),
        factory
      )
    );
  }

  // 11. Rear Camera
  {
    const group = new THREE.Group();
    group.position.set(-0.82, 1.24, -0.045);

    const housing = new THREE.Mesh(
      createRoundedRectPlate(0.48, 0.48, 0.075, 0.09, 0.01, 0.01),
      factory.metal(0x334155, 0.28, 0.9)
    );
    group.add(housing);

    for (const [cx, cy] of [
      [-0.1, 0.1],
      [-0.1, -0.1],
    ]) {
      const lens = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.085, 0.085, 0.085, 20)),
        factory.glass(0x1d4ed8, 0.35, 1.6)
      );
      lens.rotation.x = Math.PI / 2;
      lens.position.set(cx, cy, -0.02);
      group.add(lens);
    }

    const lidar = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.055, 0.055, 0.07, 16)),
      factory.mattePlastic(0x05070b, 0.3)
    );
    lidar.rotation.x = Math.PI / 2;
    lidar.position.set(0.11, -0.08, -0.02);
    group.add(lidar);

    parts.push(
      finalizePart(
        {
          id: 'tablet-rear-camera',
          layerIndex: 11,
          name: 'Rear Wide/Ultrawide Camera & LiDAR Scanner',
          category: 'Rear Optics',
          parentAssembly: 'Upper Chassis',
          material: 'Multi-Element Plastic/Glass Lenses + CMOS + VCSEL dToF Scanner',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Captures 4K document scans, wide photography, and 3D depth-map room meshes via Time-of-Flight LiDAR.',
          workingPrinciple:
            '940 nm VCSEL laser pulses bounce off room geometry back into SPAD photodiode arrays to compute sub-centimeter depth maps in real time.',
          connectedTo:
            'Seated in the upper-left corner pocket of the rear housing and linked to the motherboard via shielded MIPI cables.',
          engineeringImportance:
            'Provides instant augmented-reality room CAD scanning and low-light AF assist.',
          realWorldApplications: ['AR interior measurement', 'Mobile document scanning'],
          engineeringExplanation:
            'An anodized aluminum corner bump frames sapphire lens windows cleanly flush above the unibody.',
          failureModes: [
            'Cracked rear sapphire camera window allowing dust onto CMOS',
            'VCM autofocus jam after corner drop',
          ],
          technicalFacts: ['Direct Time-of-Flight LiDAR measures round-trip photon nanoseconds'],
          teardownStepNote: 'Unplug the upper-corner MIPI connectors and extract the rear camera + LiDAR pod.',
          specs: [
            { label: 'Depth Sensor', value: 'VCSEL dToF LiDAR', basis: 'Illustrative Representation' },
            { label: 'Optical Link', value: 'MIPI CSI-2 Interface', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.75, 0.75, -0.95),
        factory
      )
    );
  }

  // 12. Front Camera
  {
    const group = new THREE.Group();
    group.position.set(0.0, 1.48, 0.02);

    const bar = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.55, 0.09, 0.03)),
      factory.mattePlastic(0x0f172a, 0.4)
    );
    group.add(bar);

    for (const [fx, col] of [
      [-0.16, 0x38bdf8],
      [0, 0x1d4ed8],
      [0.16, 0xa855f7],
    ]) {
      const optic = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.032, 0.032, 0.035, 14)),
        factory.metal(col, 0.14, 0.7)
      );
      optic.rotation.x = Math.PI / 2;
      optic.position.set(fx, 0, 0.005);
      group.add(optic);
    }

    parts.push(
      finalizePart(
        {
          id: 'tablet-front-camera',
          layerIndex: 12,
          name: 'Front Ultra-Wide Camera & Depth Biometric Bar',
          category: 'Front Optics',
          parentAssembly: 'Upper Chassis',
          material: 'RGB CMOS + IR Dot Projector + Flood Illuminator Array',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Handles wide-angle Center-Stage video calls and secure 3D biometric face authentication.',
          workingPrinciple:
            'Projects >30,000 invisible 940 nm IR dots onto the user face, imaged by the IR sensor to verify 3D depth geometry.',
          connectedTo:
            'Seated along the top bezel channel and tied via paired flex to the motherboard Secure Enclave.',
          engineeringImportance:
            'True 3D depth mapping prevents photo or screen spoofing during device unlock.',
          realWorldApplications: ['3D biometric face unlock', 'Smart framing video calls'],
          engineeringExplanation:
            'Bezel clearance above the display stack aligns the optical triplet cleanly with IR windows on the front glass.',
          failureModes: [
            'Damaged flex disabling 3D biometric pairing',
            'Fogged inner lens after liquid ingress at top seam',
          ],
          technicalFacts: ['Operates safely using Class 1 eye-safe pulsed 940 nm infrared'],
          teardownStepNote: 'Unscrew the top sensor bracket and lift out the front camera & IR dot array.',
          specs: [
            { label: 'IR Wavelength', value: '940 nm Class-1 Safe', basis: 'Verified Standard' },
            { label: 'Field of View', value: '~122° Ultrawide', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.95, 0.45),
        factory
      )
    );
  }

  // 13. Speaker Assemblies (Quad Speakers)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, -0.025);

    const chamberMat = factory.mattePlastic(0x111827, 0.6);
    const magnetMat = factory.metal(0xcbd5e1, 0.2, 0.94);

    for (const [sx, sy] of [
      [-0.86, 1.38],
      [0.86, 1.38],
      [-0.86, -1.38],
      [0.86, -1.38],
    ]) {
      const box = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.42, 0.22, 0.045)),
        chamberMat
      );
      box.position.set(sx, sy, 0);
      group.add(box);

      const driver = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.068, 0.068, 0.048, 16)),
        magnetMat
      );
      driver.rotation.x = Math.PI / 2;
      driver.position.set(sx, sy, 0.004);
      group.add(driver);
    }

    parts.push(
      finalizePart(
        {
          id: 'tablet-speakers',
          layerIndex: 13,
          name: 'Quad Corner Acoustic Speaker Enclosures',
          category: 'Audio Transducers',
          parentAssembly: 'Corner Acoustic Bays',
          material: 'Micro-Bead Acoustic Chambers + 4× Neodymium Drivers',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Projects balanced stereo sound that dynamically shifts treble/bass routing regardless of portrait or landscape orientation.',
          workingPrinciple:
            'Expanded acoustic back-chambers filled with porous acoustic foam boost apparent enclosure volume to deepen low-mid frequency response.',
          connectedTo:
            'Mounted in all four corners of the rear shell with spring pads contacting motherboard amplifier traces.',
          engineeringImportance:
            'Quad-driver DSP crossovers steer upper frequencies toward whichever top edge faces the user.',
          realWorldApplications: ['Orientation-aware stereo tablets', 'Ultra-slim transducer chambers'],
          engineeringExplanation:
            'Molded zeolite/foam granules inside sealed speaker cavities absorb air compression heating to mimic larger enclosure compliance.',
          failureModes: [
            'Ferrous metal shavings clinging to exposed driver vents',
            'Voice coil thermal open after clipped max-volume playback',
          ],
          technicalFacts: ['Four independent corner enclosures fire through CNC-drilled perimeter grille holes'],
          teardownStepNote: 'Unscrew and remove all four corner acoustic speaker pods.',
          specs: [
            { label: 'Channel Topology', value: 'Quad Orientation-Adaptive', basis: 'Illustrative Representation' },
            { label: 'Vent Interface', value: 'CNC Edge Acoustic Grilles', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, -0.55),
        factory
      )
    );
  }

  // 14. USB Charging Port and Flex Cable
  {
    const group = new THREE.Group();
    group.position.set(0, -1.56, -0.02);

    const usbShell = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.14, 0.052)),
      factory.metal(0xcbd5e1, 0.2, 0.94)
    );
    group.add(usbShell);

    const flexRibbon = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.42, 0.01)),
      factory.metal(0xd97706, 0.3, 0.85)
    );
    flexRibbon.position.set(0, 0.26, 0.01);
    group.add(flexRibbon);

    parts.push(
      finalizePart(
        {
          id: 'tablet-usbc-flex',
          layerIndex: 14,
          name: 'Modular USB-C Port & Polyimide Flex Assembly',
          category: 'Power & Data I/O',
          parentAssembly: 'Lower Chassis',
          material: 'Stainless 24-Pin USB-C Receptacle + Kapton Polyimide Flex',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Supports reversible USB Power Delivery fast charging up to 35W+ and high-speed DisplayPort / Thunderbolt 40 Gbps data.',
          workingPrinciple:
            'Independent modular port screws into the bottom chassis and connects via shielded multi-lane Kapton ribbon so damaged ports swap cheaply.',
          connectedTo:
            'Anchored at the bottom center edge and snapped onto the lower end of the motherboard spine.',
          engineeringImportance:
            'Modular flex construction avoids replacing the entire motherboard when charging pins wear out.',
          realWorldApplications: ['USB-C PD fast charging', 'External 6K DisplayPort over USB4'],
          engineeringExplanation:
            'An EPDM lip gasket compressed around the stainless port snout resists dust/drip ingress.',
          failureModes: [
            'Bent center tongue pins from off-angle cable strain',
            'Oxidized VBUS pins from wet cable insertion',
          ],
          technicalFacts: ['Modular Type-C flex is independently replaceable without microsoldering'],
          teardownStepNote: 'Remove the 2 port retention screws and unplug the bottom USB-C Kapton ribbon.',
          specs: [
            { label: 'Interface Standard', value: 'USB Type-C (PD 3.0 + Alt DP)', basis: 'Verified Standard' },
            { label: 'Serviceability', value: 'Modular Unibody Flex', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -1.05, -0.35),
        factory
      )
    );
  }

  // 15. Antenna and Button Assemblies
  {
    const group = new THREE.Group();
    group.position.set(0, 0, -0.02);

    const copperMat = factory.metal(0xd97706, 0.25, 0.92);
    const btnMat = factory.metal(0x94a3b8, 0.22, 0.9);

    // Side inductive stylus coil + volume buttons
    const pencilCharger = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.035, 1.35, 0.035)),
      copperMat
    );
    pencilCharger.position.set(W / 2 - 0.1, 0, 0);
    group.add(pencilCharger);

    const volUp = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.04, 0.18, 0.03)),
      btnMat
    );
    volUp.position.set(W / 2 - 0.04, 1.15, 0);
    group.add(volUp);

    const volDn = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.04, 0.18, 0.03)),
      btnMat
    );
    volDn.position.set(W / 2 - 0.04, 0.92, 0);
    group.add(volDn);

    // Dual-band Wi-Fi / 5G side antennas
    for (const ax of [-W / 2 + 0.1, W / 2 - 0.1]) {
      const ant = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.04, 0.55, 0.02)),
        factory.mattePlastic(0x065f46, 0.5)
      );
      ant.position.set(ax, -1.05, 0);
      group.add(ant);
    }

    parts.push(
      finalizePart(
        {
          id: 'tablet-antenna-buttons',
          layerIndex: 15,
          name: 'Wi-Fi/5G Antennas, Stylus Charger & Side Buttons',
          category: 'RF & Edge Controls',
          parentAssembly: 'Perimeter Rails',
          material: 'LDS Plastic Antennas + Qi Stylus Coil + Tactile Dome Flex',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Transmits 2×2 MIMO Wi-Fi/5G signals across aluminum RF breaks, charges a magnetic stylus wirelessly, and reads volume/power clicks.',
          workingPrinciple:
            'Inductive Qi-like magnetic coil on the right rail couples 5V wireless energy into an attached digital stylus while side magnets snap alignment.',
          connectedTo:
            'Adhered inside the aluminum perimeter walls and routed via micro-coax & side flex to the motherboard.',
          engineeringImportance:
            'Injection-molded RF antenna splits prevent the solid CNC aluminum frame from blocking wireless reception.',
          realWorldApplications: ['Magnetic wireless stylus charging', 'MIMO tablet antenna diversity'],
          engineeringExplanation:
            'Bipolar neodymium magnets embedded beside the inductive coil pull styluses directly onto optimal coupling centers.',
          failureModes: [
            'Stuck volume button dome from side rail denting',
            'Interrupted inductive stylus charging from torn rail flex',
          ],
          technicalFacts: ['Magnetic inductive side rail both secures and charges active stylus'],
          teardownStepNote: 'Peel the side inductive stylus coil, perimeter antennas, and button flex harnesses.',
          specs: [
            { label: 'Wireless Charge', value: 'Magnetic Side Inductive', basis: 'Illustrative Representation' },
            { label: 'RF Diversity', value: 'Wi-Fi 6E / 5G MIMO Bands', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.95, 0, -0.35),
        factory
      )
    );
  }

  // 16. Rear Housing and Fasteners (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, -0.075);

    const shellMat = factory.metal(0x334155, 0.3, 0.92, 0.55);
    const aluShell = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(W, H, 0.055, 0.16, 0.015, 0.012)),
      shellMat
    );
    group.add(aluShell);

    // Continuous CNC unibody perimeter sidewall tub meeting the front glass lip flush
    const sideWallTub = new THREE.Mesh(
      factory.trackDisposable(createRoundedFrameGeometry(W, H, 0.16, 0.062, 0.215, 0.012, 0.012, 18)),
      shellMat
    );
    sideWallTub.position.z = 0.092;
    group.add(sideWallTub);

    // Quad speaker perimeter slots and dielectric antenna breaks
    const ventMat = factory.mattePlastic(0x020617, 0.45);
    for (const edgeY of [-H / 2 - 0.002, H / 2 + 0.002]) {
      for (const baseX of [-0.95, 0.65]) {
        for (let s = 0; s < 5; s++) {
          const slot = new THREE.Mesh(
            factory.trackDisposable(new THREE.CylinderGeometry(0.014, 0.014, 0.025, 8)),
            ventMat
          );
          slot.position.set(baseX + s * 0.065, edgeY, 0.09);
          group.add(slot);
        }
      }
    }

    const pogoMat = factory.metal(0xfbbf24, 0.18, 0.96);
    for (let i = -1; i <= 1; i++) {
      const dot = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 14)),
        pogoMat
      );
      dot.rotation.x = Math.PI / 2;
      dot.position.set(i * 0.09, -1.25, -0.028);
      group.add(dot);
    }

    const screwGeo = factory.trackDisposable(new THREE.CylinderGeometry(0.018, 0.018, 0.024, 8));
    const screwMat = factory.metal(0xe2e8f0, 0.2, 0.95);
    const screws: InstanceTransform[] = [];
    for (let i = 0; i < 6; i++) {
      screws.push({ x: -1.1 + i * 0.44, y: 1.54, z: 0.02, rx: Math.PI / 2 });
      screws.push({ x: -1.1 + i * 0.44, y: -1.54, z: 0.02, rx: Math.PI / 2 });
    }
    group.add(buildInstancedMesh(screwGeo, screwMat, screws));

    parts.push(
      finalizePart(
        {
          id: 'tablet-rear-housing',
          layerIndex: 16,
          name: 'Unibody Aluminum Rear Housing & Pogo Fasteners',
          category: 'Outer Unibody',
          parentAssembly: 'Rear Enclosure',
          material: 'CNC Recycled 6000-Series Aluminum + Gold Smart Pogo Pins + 12 Screws',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Protects all internal assemblies, dissipates processor heat passively, and powers magnetic keyboard folios via rear gold pogo contacts.',
          workingPrinciple:
            'Three gold rear pogo pads supply regulated 5V and bidirectional UART data directly to snap-on folio keyboards without Bluetooth pairing.',
          connectedTo:
            'Anchors the midframe, batteries, speaker enclosures, rear camera, and 12 internal M1.2–M1.4 fasteners.',
          engineeringImportance:
            'CNC-milled single-piece backplate achieves 5.5 mm class thinness while maintaining structural rigidity.',
          realWorldApplications: ['CNC aluminum unibody slates', 'Magnetic accessory pogo ecosystems'],
          engineeringExplanation:
            'Anodized oxide coating (~15 µm) electrically insulates the rear skin while remaining thermally conductive.',
          failureModes: [
            'Permanent chassis bend near central button cutout',
            'Oxidized gold rear smart connector contacts',
          ],
          technicalFacts: ['3-pin smart pogo bus carries power + bidirectional keyboard folio telemetry'],
          teardownStepNote: 'Inspect the rear CNC aluminum unibody tray, pogo dots, and 12 perimeter micro-screws.',
          specs: [
            { label: 'Smart Dock', value: '3-Pin Gold Pogo Connector', basis: 'Illustrative Representation' },
            { label: 'Fasteners', value: '12× Micro Precision Screws', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, -1.45),
        factory
      )
    );
  }

  return {
    id: 'tablet',
    name: 'Pro Tablet',
    subtitle: '16 Component Groups · Quad-Cell Battery · Central Spine & Mini-LED Stack',
    classification: {
      modelClass: '11-Inch Class Pro Tablet Reference Assembly',
      representationNotice: '16 separately selectable laminated display, silicon, quad-battery, and acoustic groups.',
      approximateDimensions: 'Representative ~248 × 178 × 5.9 mm unibody slate proportions.',
      verifiedStandards: 'USB Type-C PD 3.0 + Alt DP, LPDDR5 Memory Class, 100% DCI-P3, ITO Capacitive Matrix.',
      illustrativeNote: 'Central motherboard spine, 4-cell battery banks, and rear pogo bus follow flagship tablet engineering.',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.4, 2.75, 4.4),
    defaultCameraTarget: new THREE.Vector3(0, 2.1, 0),
    dispose: () => factory.disposeAll(),
  };
}
