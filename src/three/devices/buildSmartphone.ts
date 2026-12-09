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
  createOledScreenTexture,
  createPcbTexture,
  createSiliconDieTexture,
  createTouchDigitizerTexture,
} from '../textures';

export function buildSmartphone(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 2.05, 0);

  const parts: BuiltPart[] = [];
  const W = 1.65;
  const H = 3.35;

  // 1. Ceramic Cover Glass & TrueDepth Optics (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.108);

    const glassGeo = factory.trackDisposable(
      createRoundedRectPlate(W - 0.04, H - 0.04, 0.018, 0.2, 0.008, 0.005)
    );
    group.add(new THREE.Mesh(glassGeo, factory.glass(0xdbeafe, 0.24, 1.52)));

    const outerShape = createRoundedRectShape(W - 0.04, H - 0.04, 0.2);
    const innerHole = createRoundedRectShape(W - 0.15, H - 0.15, 0.15);
    outerShape.holes.push(innerHole);
    const bezelGeo = factory.trackDisposable(
      new THREE.ExtrudeGeometry(outerShape, {
        depth: 0.006,
        bevelEnabled: false,
        curveSegments: 16,
      })
    );
    bezelGeo.center();
    const bezelFrame = new THREE.Mesh(bezelGeo, factory.mattePlastic(0x05070b, 0.22));
    bezelFrame.position.z = -0.006;
    group.add(bezelFrame);

    const island = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(0.48, 0.105, 0.012, 0.05, 0.002, 0.002)),
      factory.mattePlastic(0x030509, 0.18)
    );
    island.position.set(0, H / 2 - 0.24, -0.005);
    group.add(island);

    const opticMat = factory.metal(0x1d4ed8, 0.08, 0.45, 0);
    for (const [lx, r] of [
      [-0.16, 0.02],
      [-0.08, 0.024],
      [0.02, 0.026],
      [0.14, 0.032],
    ]) {
      const lens = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(r, r, 0.014, 20)),
        opticMat
      );
      lens.rotation.x = Math.PI / 2;
      lens.position.set(lx, H / 2 - 0.24, -0.005);
      group.add(lens);
    }

    const grille = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.3, 0.016, 0.008)),
      factory.metal(0x475569, 0.55, 0.75)
    );
    grille.position.set(0, H / 2 - 0.085, 0.005);
    group.add(grille);

    const gasketMat = factory.rubber(0x0f172a, 0.92);
    const gasketRing = new THREE.Mesh(
      factory.trackDisposable(
        createRoundedFrameGeometry(W - 0.075, H - 0.075, 0.185, 0.026, 0.012, 0.002, 0.002, 16)
      ),
      gasketMat
    );
    gasketRing.position.z = -0.012;
    group.add(gasketRing);

    parts.push(
      finalizePart(
        {
          id: 'phone-glass',
          layerIndex: 1,
          name: 'Ceramic Cover Glass & TrueDepth',
          category: 'Protective Exterior',
          material: 'Ion-Exchanged Ceramic Glass + IR Filter',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Forms the scratch-resistant exterior impact shield with an oleophobic nanocoating, black ceramic masking bezel, and IR-transparent TrueDepth window.',
          workingPrinciple:
            'Potassium ions replace smaller sodium ions in a molten salt bath to induce compressive surface stress (>800 MPa) while maintaining 92% optical transmission.',
          connectedTo:
            'Optically bonded (OCA) to the capacitive touch digitizer and sealed to the titanium midframe via die-cut waterproof PSA gaskets.',
          engineeringImportance:
            'Primary mechanical barrier against drops, ingress dust/moisture (IP68), and electrostatic discharge while aligning biometric IR emitters.',
          failureModes: [
            'Edge micro-fractures propagating across stressed glass under point impact',
            'PSA perimeter adhesive delamination allowing moisture ingress',
            'Oleophobic coating wear after prolonged abrasion',
          ],
          technicalFacts: [
            'Sub-surface compressive layer spans ~40–50 µm depth',
            'TrueDepth infrared window blocks visible light while passing 940 nm IR beams',
          ],
          teardownStepNote:
            'Apply controlled 80 °C heat around the display perimeter to soften the IP68 PSA gasket, then slice around the bezel edge with a thin suction pick.',
          specs: [
            { label: 'Glass Thickness', value: '~0.55 mm', basis: 'Approximate Dimension' },
            { label: 'Ingress Seal', value: 'IP68 Die-Cut PSA', basis: 'Verified Standard' },
            { label: 'Biometric Window', value: '940 nm IR Pass', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, 2.75),
        factory
      )
    );
  }

  // 2. Capacitive ITO Touch Digitizer Foil & Flex
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.088);

    const itoTex = createTouchDigitizerTexture(maxAnisotropy);
    const itoMesh = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(W - 0.15, H - 0.15)),
      factory.translucentTexture(itoTex, 0.78)
    );
    group.add(itoMesh);

    const touchIc = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.08, 0.012)),
      factory.mattePlastic(0x0f172a, 0.3)
    );
    touchIc.position.set(-0.22, -H / 2 + 0.24, -0.008);
    group.add(touchIc);

    const flexTail = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.28, 0.006)),
      factory.mattePlastic(0xd97706, 0.4)
    );
    flexTail.position.set(-0.22, -H / 2 + 0.14, -0.012);
    group.add(flexTail);

    parts.push(
      finalizePart(
        {
          id: 'phone-digitizer',
          layerIndex: 2,
          name: 'Capacitive Touch Digitizer & Controller',
          category: 'Touch Sensing',
          material: 'Indium Tin Oxide (ITO) Mesh on PET + Polyimide',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Detects multi-finger touch coordinates and palm rejection at 240 Hz sampling rate via a transparent diamond-grid electrode matrix.',
          workingPrinciple:
            'Measures femtofaraad mutual-capacitance shifts at X/Y ITO row-column intersections caused by a grounded conductive finger near the glass.',
          connectedTo:
            'Laminated between the ceramic cover glass and AMOLED polarizer; routes digitized touch packets via a bottom polyimide flex to the motherboard.',
          engineeringImportance:
            'Decouples human touch sensing from display pixel voltage swings using synchronized active noise cancellation.',
          failureModes: [
            'Ghost touches caused by micro-cracks in ITO traces or ground shorting',
            'Dead touch zones from fractured bottom flex ribbon during glass opening',
            'Moisture-induced mutual capacitance drift',
          ],
          technicalFacts: [
            'Mutual-capacitance sensing resolves up to 10 simultaneous touch points',
            'ITO film thickness is typically ~20–50 nanometers for >90% light transmittance',
          ],
          teardownStepNote:
            'Unlatch the secondary digitizer B2B connector before peeling the translucent ITO sensor foil away from the OLED stack.',
          specs: [
            { label: 'Touch Scan Rate', value: '240 Hz Mutual-Cap', basis: 'Illustrative Representation' },
            { label: 'Electrode Film', value: 'Nanoscale ITO Diamond Grid', basis: 'Verified Standard' },
            { label: 'Controller Bus', value: 'SPI / I2C High-Speed', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 2.2),
        factory
      )
    );
  }

  // 3. LTPO AMOLED Display Panel & COF Driver
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.068);

    const oledTex = createOledScreenTexture(maxAnisotropy);
    group.add(
      new THREE.Mesh(
        createRoundedRectPlate(W - 0.1, H - 0.1, 0.02, 0.17, 0.004, 0.004),
        factory.metal(0x1e293b, 0.45, 0.85)
      )
    );

    const oledFace = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(W - 0.16, H - 0.16)),
      factory.texturedPbr(oledTex, 0.14, 0.1, 0.8)
    );
    oledFace.position.z = 0.012;
    group.add(oledFace);

    const copperBacking = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(W - 0.24, H - 0.34, 0.006)),
      factory.metal(0xb87333, 0.35, 0.9, 0.5)
    );
    copperBacking.position.z = -0.014;
    group.add(copperBacking);

    const fpModule = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.24, 0.014)),
      factory.mattePlastic(0x0f172a, 0.3)
    );
    fpModule.position.set(0, -0.95, -0.02);
    group.add(fpModule);

    const ribbon = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.36, 0.38, 0.008)),
      factory.mattePlastic(0xd97706, 0.42)
    );
    ribbon.position.set(0.18, -H / 2 + 0.32, -0.022);
    group.add(ribbon);

    const cofPins: InstanceTransform[] = [];
    for (let i = 0; i < 24; i++) {
      cofPins.push({ x: 0.03 + i * 0.0125, y: -H / 2 + 0.16, z: -0.027 });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.006, 0.08, 0.004)),
        factory.metal(0xfbbf24, 0.18, 0.96),
        cofPins
      )
    );

    const ddic = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.26, 0.06, 0.014)),
      factory.mattePlastic(0x0f172a, 0.3)
    );
    ddic.position.set(0.18, -H / 2 + 0.28, -0.028);
    group.add(ddic);

    parts.push(
      finalizePart(
        {
          id: 'phone-oled',
          layerIndex: 3,
          name: 'LTPO AMOLED Panel & COF Driver',
          category: 'Optoelectronics',
          material: 'Flexible Polyimide OLED + Copper EMI Foil',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Renders HDR imagery across an organic self-emissive subpixel matrix while dissipating pixel heat through its rear copper foil sheet.',
          workingPrinciple:
            'LTPO thin-film transistors modulate DC current through individual red, green, and blue electroluminescent organic diodes, dynamically scaling refresh from 1 Hz to 120 Hz.',
          connectedTo:
            'Connects via a 24-pin Chip-on-Flex (COF) display driver IC to the MIPI-DSI lanes on the main motherboard.',
          engineeringImportance:
            'Accounts for 35–45% of total device power draw; dynamic 1 Hz LTPO idle scaling is essential for all-day battery life.',
          failureModes: [
            'Vertical green/pink line defects from cracked COF glass-to-polyimide bond',
            'Organic subpixel luminance burn-in under static high-brightness HUDs',
            'Moisture oxidation turning OLED emitters black ("ink bleed")',
          ],
          technicalFacts: [
            'Display driver flex wraps 180° behind the active matrix to achieve ultra-slim bottom chin bezels',
            'Copper backing prevents RF interference between logic antennas and TFT scan lines',
          ],
          teardownStepNote:
            'Disconnect the primary MIPI display flex connector from the logic board and lift the LTPO OLED panel free.',
          specs: [
            { label: 'Refresh Scaling', value: '1–120 Hz LTPO', basis: 'Illustrative Representation' },
            { label: 'Display Bus', value: 'MIPI DSI 4-Lane', basis: 'Verified Standard' },
            { label: 'Pixel Pitch', value: '~460 PPI Pentile Matrix', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 1.65),
        factory
      )
    );
  }

  // 4. Ejectable Dual Nano-SIM Tray & IP68 O-Ring
  {
    const group = new THREE.Group();
    group.position.set(-W / 2 - 0.01, -0.58, 0.0);

    const trayMetal = factory.metal(0x94a3b8, 0.2, 0.96);
    const sled = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.32, 0.036)),
      trayMetal
    );
    sled.position.x = 0.11;
    group.add(sled);

    const outerCap = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.03, 0.34, 0.055)),
      trayMetal
    );
    group.add(outerCap);

    // Orange silicone IP68 perimeter O-ring seal
    const seal = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.018, 0.33, 0.05)),
      factory.rubber(0xf97316, 0.78)
    );
    seal.position.x = 0.025;
    group.add(seal);

    // Nano-SIM gold contact card sitting in tray
    const simCard = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.22, 0.014)),
      factory.metal(0xfbbf24, 0.22, 0.95)
    );
    simCard.position.set(0.12, 0, 0.015);
    group.add(simCard);

    parts.push(
      finalizePart(
        {
          id: 'phone-simtray',
          layerIndex: 4,
          name: 'Dual Nano-SIM Tray & Seal',
          category: 'Subscriber Identity',
          material: 'MIM Stainless Steel + Fluorosilicone O-Ring',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Holds ISO/IEC 7810 4FF nano-SIM UICC cards in alignment with spring-loaded PCB reader pins while sealing the side slot against water.',
          workingPrinciple:
            'A SIM ejector pin depresses an internal spring lever inside the reader cage, ejecting the sled laterally out of the titanium frame.',
          connectedTo:
            'Mates with the 6-pin gold SIM card reader socket soldered to the logic board and seals flush against the titanium frame.',
          engineeringImportance:
            'Failure to remove the SIM tray before lifting the motherboard will shear off the surface-mounted reader pins.',
          failureModes: [
            'Torn fluorosilicone O-ring breaking IP68 water resistance',
            'Bent reader pins caused by forced upside-down tray insertion',
            'Jammed ejection lever from third-party cut SIM adapters',
          ],
          technicalFacts: [
            '4FF Nano-SIM dimensions are strictly standardized at 12.3 × 8.8 × 0.67 mm',
            'Dual-sided trays stack two 4FF cards back-to-back to save motherboard footprint',
          ],
          teardownStepNote:
            'Insert a SIM ejector tool into the side pinhole to extract the nano-SIM tray before removing internal boards.',
          specs: [
            { label: 'Form Factor', value: '4FF Nano-SIM (12.3×8.8mm)', basis: 'Verified Standard' },
            { label: 'Ingress Seal', value: 'Fluorosilicone O-Ring', basis: 'Verified Standard' },
            { label: 'Electrical Bus', value: 'ISO/IEC 7816 UICC', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-1.45, -0.58, 0.2),
        factory
      )
    );
  }

  // 5. Graphite & Sintered Copper Vapor Chamber Thermal Shield
  {
    const group = new THREE.Group();
    group.position.set(0, 0.02, 0.044);

    const copperMat = factory.metal(0xc26d2d, 0.24, 0.94, 0.6);
    const graphiteMat = factory.mattePlastic(0x1e293b, 0.42);

    const graphiteSheet = new THREE.Mesh(
      createRoundedRectPlate(W - 0.22, H - 0.28, 0.012, 0.12, 0.002, 0.002),
      graphiteMat
    );
    group.add(graphiteSheet);

    const vaporChamber = new THREE.Mesh(
      createRoundedRectPlate(0.92, 2.05, 0.016, 0.08, 0.004, 0.004),
      copperMat
    );
    vaporChamber.position.set(-0.08, 0.12, -0.008);
    group.add(vaporChamber);

    parts.push(
      finalizePart(
        {
          id: 'phone-thermal',
          layerIndex: 5,
          name: 'Copper Vapor Chamber & Graphite Shield',
          category: 'Thermal Management',
          material: 'Sintered Copper Micro-Wick + Pyrolytic Graphite',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Spreads concentrated 10+ W heat bursts from the 3nm SoC evenly across the chassis and shields the OLED from hot spots.',
          workingPrinciple:
            'Deionized working fluid inside a vacuum-sealed copper envelope vaporizes over the SoC, travels rapidly to cooler zones, condenses, and returns via sintered copper capillary wicks.',
          connectedTo:
            'Thermally coupled via silicone TIM pads to the SoC EMI shield and adhered to the midframe spine.',
          engineeringImportance:
            'Prevents thermal throttling during sustained 3D gaming or 4K60 video capture without requiring an active fan.',
          failureModes: [
            'Vacuum micro-puncture causing phase-change failure and rapid SoC throttling',
            'Dried thermal paste/TIM pad increasing junction-to-frame resistance',
          ],
          technicalFacts: [
            'Two-phase vapor chambers achieve >5,000 W/m·K effective planar conductivity (12× solid copper)',
            'Pyrolytic graphite sheets provide anisotropic heat spreading parallel to the screen',
          ],
          teardownStepNote:
            'Peel back the multi-layer graphite tape and copper vapor chamber spreader to reveal the EMI shields and midframe fasteners.',
          specs: [
            { label: 'Thermal Envelope', value: '0.4 mm Vacuum Copper', basis: 'Approximate Dimension' },
            { label: 'Effective k', value: '> 5,000 W/m·K Planar', basis: 'Illustrative Representation' },
            { label: 'Interface', value: 'Silicone TIM + Graphite', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.65, 0.15, 1.05),
        factory
      )
    );
  }

  // 6. EMI Shielding Covers, Retention Brackets & M1.2 Torx Screws
  {
    const group = new THREE.Group();
    group.position.set(-0.18, 0.22, 0.034);

    const shieldMat = factory.metal(0xcbd5e1, 0.22, 0.94, 0.4);
    const bracketMat = factory.metal(0x94a3b8, 0.2, 0.95);

    const rfCan = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.42, 0.56, 0.022)),
      shieldMat
    );
    rfCan.position.set(-0.1, -0.35, 0);
    group.add(rfCan);

    const pmicCan = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.36, 0.02)),
      shieldMat
    );
    pmicCan.position.set(0.24, 0.58, 0);
    group.add(pmicCan);

    // Steel B2B connector hold-down retention brackets
    for (const [bx, by, bw, bh] of [
      [0.2, -0.34, 0.22, 0.42],
      [-0.12, 0.72, 0.46, 0.12],
      [0.14, -1.45, 0.44, 0.1],
    ]) {
      const bracket = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(bw, bh, 0.014)),
        bracketMat
      );
      bracket.position.set(bx, by, 0.008);
      group.add(bracket);
    }

    const screwTransforms: InstanceTransform[] = [];
    for (let r = 0; r < 6; r++) {
      screwTransforms.push({ x: -0.45, y: -1.1 + r * 0.42, z: 0.012, rx: Math.PI / 2 });
      screwTransforms.push({ x: 0.42, y: -1.1 + r * 0.42, z: 0.012, rx: Math.PI / 2 });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.018, 0.018, 0.014, 10)),
        factory.metal(0xe2e8f0, 0.16, 0.96),
        screwTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'phone-shields',
          layerIndex: 6,
          name: 'EMI Shielding Covers, Brackets & Screws',
          category: 'RF Shielding & Retention',
          material: 'Nickel-Silver Alloy Cans + Stainless Brackets',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Forms Faraday cages over RF transceivers and power inductors while mechanically clamping B2B flex connectors under shock loads.',
          workingPrinciple:
            'Conductive nickel-silver sheet enclosures tied to PCB ground planes attenuate radiated electromagnetic interference and prevent flex connectors from popping loose on drops.',
          connectedTo:
            'Clipped or soldered over motherboard ground frames and anchored to threaded titanium midframe standoffs via 12 M1.2 fasteners.',
          engineeringImportance:
            'Without EMI cans, 5G cellular amplifiers and switching PMIC inductors would desensitize GPS/Wi-Fi receivers and audio lines.',
          failureModes: [
            'Loose B2B connector causing intermittent display/battery after drop if bracket screw is omitted',
            'Long screw damage if different-length fasteners are swapped during reassembly',
          ],
          technicalFacts: [
            'Stamped stainless retention brackets reduce warranty returns from drop-induced ribbon disconnects',
            'Micro-screw lengths vary by 0.2 mm steps and must be mapped on a magnetic mat',
          ],
          teardownStepNote:
            'Unfasten the 12 micro-screws and lift the stainless B2B retention brackets and stamped RF EMI shields off the motherboard.',
          specs: [
            { label: 'Shield Alloy', value: 'CuNi18Zn20 Nickel-Silver', basis: 'Verified Standard' },
            { label: 'Brackets', value: '3× Stamped Steel Plates', basis: 'Illustrative Representation' },
            { label: 'Fasteners', value: '12× M1.2 Micro-Torx', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.35, 0.25, 0.85),
        factory
      )
    );
  }

  // 7. 3nm Application Processor (SoC)
  {
    const group = new THREE.Group();
    group.position.set(-0.3, 0.45, 0.022);

    const substrate = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.38, 0.38, 0.018)),
      factory.mattePlastic(0x064e3b, 0.32)
    );
    group.add(substrate);

    const dieTex = createSiliconDieTexture(maxAnisotropy, '#0e7490', '#1e1b4b');
    const socDie = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.28, 0.014)),
      factory.texturedPbr(dieTex, 0.08, 0.72, 1.0)
    );
    socDie.position.z = 0.016;
    group.add(socDie);

    // Micro decoupling caps around SoC substrate
    const capTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 16; i++) {
      const side = Math.floor(i / 4);
      const pos = -0.11 + (i % 4) * 0.072;
      capTransforms.push({
        x: side === 0 ? -0.16 : side === 1 ? 0.16 : pos,
        y: side === 2 ? -0.16 : side === 3 ? 0.16 : pos,
        z: 0.014,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.02, 0.012, 0.01)),
        factory.mattePlastic(0xd97706, 0.38),
        capTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'phone-soc',
          layerIndex: 7,
          name: '3nm Application Processor (SoC)',
          category: 'Core Silicon',
          material: 'Monocrystalline Silicon + FCBGA Substrate',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Executes all OS, neural NPU inference, GPU shaders, ISP camera computational photography, and secure enclave cryptography on one die.',
          workingPrinciple:
            'Tens of billions of FinFET/GAAFET nanoscale transistors switch at GHz frequencies across heterogeneous performance/efficiency cores and matrix accelerators.',
          connectedTo:
            'BGA-soldered onto the upper interposer motherboard with PoP LPDDR5X DRAM stacked directly overhead and TIM linked to the vapor chamber.',
          engineeringImportance:
            'System-on-Chip integration minimizes trace capacitance between CPU, GPU, ISP, and memory, enabling mobile wattage efficiency.',
          failureModes: [
            'Thermal solder ball fatigue ("BGA micro-fracture") from extreme heat cycling',
            'PMIC over-voltage transient damaging core power rails',
          ],
          technicalFacts: [
            'Modern 3nm mobile SoCs pack >19 billion transistors within ~105 mm² of silicon',
            'On-die ISP pipelines process billions of pixels per second for multi-frame HDR',
          ],
          teardownStepNote:
            'Inspect the flagship SoC package centrally mounted on the upper logic board (permanently BGA-reflowed in production units).',
          specs: [
            { label: 'Lithography', value: '3 nm Class FinFET', basis: 'Illustrative Representation' },
            { label: 'Packaging', value: 'FCBGA PoP Interposer', basis: 'Verified Standard' },
            { label: 'Decoupling', value: '16× On-Package MLCCs', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-1.05, 0.55, 0.55),
        factory
      )
    );
  }

  // 8. LPDDR5X RAM & UFS 4.0 Flash Storage Chips
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.14, 0.018);

    const icMat = factory.mattePlastic(0x090d14, 0.28);
    const labelGold = factory.metal(0xfbbf24, 0.25, 0.9);

    // Stacked LPDDR5X PoP RAM Package
    const ram = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.32, 0.022)),
      icMat
    );
    ram.position.set(-0.08, 0.3, 0.018);
    group.add(ram);

    // UFS 4.0 NVMe NAND Flash Die Stack
    const nand = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.34, 0.42, 0.028)),
      icMat
    );
    nand.position.set(-0.08, -0.18, 0);
    group.add(nand);

    const nandPad = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.04, 0.004)),
      labelGold
    );
    nandPad.position.set(-0.08, -0.18, 0.016);
    group.add(nandPad);

    // Power Management IC (PMIC) + UWB/NFC Secure Element
    const pmic = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.22, 0.24, 0.02)),
      icMat
    );
    pmic.position.set(0.22, 0.14, 0);
    group.add(pmic);

    parts.push(
      finalizePart(
        {
          id: 'phone-memory',
          layerIndex: 8,
          name: 'LPDDR5X RAM & UFS 4.0 Storage',
          category: 'Memory & Non-Volatile Storage',
          material: 'Epoxy Mold Compound + Multi-Die Stacked Silicon',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Provides high-bandwidth volatile RAM for active apps/AI models and high-speed non-volatile 3D-NAND flash for OS and media storage.',
          workingPrinciple:
            'LPDDR5X uses low-voltage differential signaling up to 8.5 Gbps/pin; UFS 4.0 stacks 200+ layer 3D TLC NAND dies over dual-lane MIPI M-PHY.',
          connectedTo:
            'LPDDR5X sits in Package-on-Package (PoP) topology directly above the SoC; UFS NAND connects via high-speed differential motherboard lanes.',
          engineeringImportance:
            'Dual-channel memory bandwidth feeds GPU/NPU textures while UFS 4.0 sequential read (>4 GB/s) keeps app launches instant.',
          failureModes: [
            'Interposer delamination between stacked PoP RAM and SoC after severe flex impact',
            'NAND wear-leveling exhaustion or controller firmware corruption',
          ],
          technicalFacts: [
            'UFS 4.0 delivers up to 4,200 MB/s read bandwidth at 46% better power efficiency than UFS 3.1',
            '16-die stacked NAND packages fit inside a 1.0 mm z-height profile',
          ],
          teardownStepNote:
            'Examine the PoP RAM and multi-die UFS 4.0 NAND packages positioned adjacent to the SoC on the logic board.',
          specs: [
            { label: 'Volatile RAM', value: 'LPDDR5X PoP (8.5 Gbps)', basis: 'Verified Standard' },
            { label: 'Flash Storage', value: 'UFS 4.0 3D-NAND', basis: 'Verified Standard' },
            { label: 'Power Control', value: 'Multi-Rail PMIC', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.95, -0.08, 0.45),
        factory
      )
    );
  }

  // 9. 10-Layer Stacked Logic Board (Motherboard)
  {
    const group = new THREE.Group();
    group.position.set(-0.22, 0.2, 0.0);

    const pcbTex = createPcbTexture(maxAnisotropy, '#0b2922', '#22745d', '#eab308');
    const pcbMat = factory.texturedPbr(pcbTex, 0.48, 0.15);

    group.add(
      new THREE.Mesh(createRoundedRectPlate(0.92, 1.78, 0.036, 0.05, 0.003, 0.003), pcbMat)
    );
    const wingPcb = new THREE.Mesh(
      createRoundedRectPlate(0.42, 0.56, 0.036, 0.04, 0.003, 0.003),
      pcbMat
    );
    wingPcb.position.set(0.32, 0.58, 0);
    group.add(wingPcb);

    const smdCaps: InstanceTransform[] = [];
    for (let i = 0; i < 60; i++) {
      smdCaps.push({
        x: -0.38 + (i % 10) * 0.042,
        y: 0.48 + Math.floor(i / 10) * 0.055,
        z: 0.024,
        rz: (i % 2) * (Math.PI / 2),
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.026, 0.013, 0.012)),
        factory.mattePlastic(0xb45309, 0.38),
        smdCaps
      )
    );

    const inductors: InstanceTransform[] = [];
    for (let i = 0; i < 16; i++) {
      inductors.push({
        x: 0.14 + (i % 4) * 0.068,
        y: 0.05 - Math.floor(i / 4) * 0.075,
        z: 0.025,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.045, 0.045, 0.02)),
        factory.mattePlastic(0x1f2937, 0.55),
        inductors
      )
    );

    const goldMat = factory.metal(0xfbbf24, 0.2, 0.96);
    for (let i = 0; i < 6; i++) {
      const conn = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.15, 0.04, 0.018)),
        goldMat
      );
      conn.position.set(0.22, -0.22 - i * 0.105, 0.025);
      group.add(conn);
    }

    parts.push(
      finalizePart(
        {
          id: 'phone-motherboard',
          layerIndex: 9,
          name: '10-Layer HDI Logic Board (Motherboard)',
          category: 'Core Interconnect',
          material: 'FR-4 High-Tg HDI + ENIG Gold Micro-Vias',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Distributes regulated power, impedance-matched RF, and gigabit MIPI/PCIe buses across 10 stacked copper planes and 76 SMD passives.',
          workingPrinciple:
            'Laser-drilled blind and buried micro-vias route hundreds of differential pairs across dual-stacked sandwich boards without signal crosstalk.',
          connectedTo:
            'Interfaces via 6 gold B2B mezzanine sockets to the OLED, cameras, battery BMS, lower USB-C sub-PCB, and 5G antennas.',
          engineeringImportance:
            'Dual-stacking halves motherboard X-Y footprint so larger batteries and periscope optics fit inside the phone.',
          failureModes: [
            'Inter-board sandwich solder pad tear during extreme chassis bending',
            'Liquid corrosion bridging low-voltage I2C lines and 0201 MLCC caps',
          ],
          technicalFacts: [
            'Substrate-like PCB (SLP) trace widths approach 25–30 micrometers',
            '0201 SMD ceramic capacitors measure just 0.6 × 0.3 mm each',
          ],
          teardownStepNote:
            'Lift the L-shaped 10-layer motherboard clear of the midframe standoffs after confirming all B2B flexes and coax leads are released.',
          specs: [
            { label: 'Stackup', value: '10–12 Layer SLP HDI', basis: 'Illustrative Representation' },
            { label: 'SMD Passives', value: '60× 0201 Caps + 16× Inductors', basis: 'Illustrative Representation' },
            { label: 'Sockets', value: '6× Gold Mezzanine B2B', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.78, 0.25, 0.15),
        factory
      )
    );
  }

  // 10. Triple-Lens Periscope Camera Array & Lenses
  {
    const group = new THREE.Group();
    group.position.set(-0.34, 1.08, -0.045);

    group.add(
      new THREE.Mesh(
        createRoundedRectPlate(0.7, 0.74, 0.12, 0.09, 0.008, 0.008),
        factory.metal(0x1f2937, 0.38, 0.88)
      )
    );

    const lensPositions: Array<[number, number, number]> = [
      [-0.14, 0.17, 0.14],
      [-0.14, -0.17, 0.13],
      [0.16, 0.0, 0.135],
    ];

    const ringMat = factory.metal(0x94a3b8, 0.16, 0.96);
    const barrelMat = factory.mattePlastic(0x090d14, 0.22);
    const opticMat = factory.glass(0x3b82f6, 0.55, 1.75);
    const copperCoilMat = factory.metal(0xc26d2d, 0.28, 0.92);

    for (const [lx, ly, r] of lensPositions) {
      const bezelRing = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(r, r, 0.055, 28)),
        ringMat
      );
      bezelRing.rotation.x = Math.PI / 2;
      bezelRing.position.set(lx, ly, -0.05);
      group.add(bezelRing);

      const vcm = new THREE.Mesh(
        factory.trackDisposable(new THREE.TorusGeometry(r * 0.95, 0.013, 8, 24)),
        copperCoilMat
      );
      vcm.position.set(lx, ly, 0.038);
      group.add(vcm);

      const innerBarrel = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.06, 28)),
        barrelMat
      );
      innerBarrel.rotation.x = Math.PI / 2;
      innerBarrel.position.set(lx, ly, -0.052);
      group.add(innerBarrel);

      const opticGlass = new THREE.Mesh(
        factory.trackDisposable(
          new THREE.SphereGeometry(r * 0.65, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.4)
        ),
        opticMat
      );
      opticGlass.rotation.x = -Math.PI / 2;
      opticGlass.position.set(lx, ly, -0.072);
      group.add(opticGlass);
    }

    const prism = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.18, 0.12)),
      factory.glass(0x93c5fd, 0.42, 1.65)
    );
    prism.position.set(0.16, 0, 0.01);
    group.add(prism);

    const flash = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 20)),
      factory.emissive(0xfef3c7, 0xfde68a, 0.4)
    );
    flash.rotation.x = Math.PI / 2;
    flash.position.set(0.16, 0.22, -0.052);
    group.add(flash);

    const lidar = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 20)),
      factory.mattePlastic(0x020617, 0.15)
    );
    lidar.rotation.x = Math.PI / 2;
    lidar.position.set(0.16, -0.22, -0.052);
    group.add(lidar);

    parts.push(
      finalizePart(
        {
          id: 'phone-camera',
          layerIndex: 10,
          name: 'Triple-Lens Periscope Camera & Lenses',
          category: 'Imaging Assembly',
          material: 'Titanium Rings + Tetraprism + Copper VCM',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Captures wide, ultra-wide, and 5× optical telephoto scenes with sensor-shift OIS stabilization, TrueTone LED flash, and LiDAR depth mapping.',
          workingPrinciple:
            'Electromagnetic Lorentz forces in copper VCM coils micro-shift the lens group and CMOS sensor at 10,000 adjustments/sec while a folded glass prism extends telephoto focal path.',
          connectedTo:
            'Streams 12-bit RAW frames over three MIPI-CSI flex ribbons to the motherboard ISP and aligns flush with the rear camera sapphire rings.',
          engineeringImportance:
            'Achieves DSLR-grade low-light dynamic range and optical zoom inside an 8 mm smartphone thickness budget.',
          failureModes: [
            'OIS voice-coil suspension spring wear from high-frequency handlebar vibration',
            'Dust specks trapped on sensor IR filter during unsealed lens repair',
          ],
          technicalFacts: [
            'Tetraprism glass bounces light 4 times internally before hitting the telephoto sensor',
            'LiDAR VCSEL array projects 576 infrared laser points for instant low-light autofocus',
          ],
          teardownStepNote:
            'Unclip the three camera MIPI ribbons and remove the triple-camera module bracket to lift the entire optical block.',
          specs: [
            { label: 'Main Sensor', value: '48 MP Quad-Pixel Class', basis: 'Illustrative Representation' },
            { label: 'Telephoto', value: '5× Folded Tetraprism', basis: 'Illustrative Representation' },
            { label: 'Image Bus', value: 'MIPI CSI-2 D-PHY', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.78, 0.68, -0.88),
        factory
      )
    );
  }

  // 11. L-Shaped Li-Ion Pouch Battery + Stretch-Release Tabs
  {
    const group = new THREE.Group();
    group.position.set(0.14, -0.28, -0.02);

    const batTex = createBatteryLabelTexture(
      maxAnisotropy,
      'LI-ION POLYMER',
      '3.89V · 4,422 mAh',
      '17.20 Wh · 1S1P',
      '#38bdf8'
    );
    const darkWrapMat = factory.mattePlastic(0x161b24, 0.55);

    group.add(
      new THREE.Mesh(createRoundedRectPlate(0.76, 1.75, 0.09, 0.04, 0.01, 0.01), darkWrapMat)
    );

    const labelPlane = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.68, 1.28)),
      factory.texturedPbr(batTex, 0.42, 0.18)
    );
    labelPlane.position.z = 0.047;
    group.add(labelPlane);

    const wingCell = new THREE.Mesh(
      createRoundedRectPlate(0.56, 0.58, 0.09, 0.04, 0.01, 0.01),
      darkWrapMat
    );
    wingCell.position.set(-0.5, -0.58, 0);
    group.add(wingCell);

    const pullTabMat = factory.mattePlastic(0xf8fafc, 0.45);
    for (const [px, py] of [
      [-0.2, -0.9],
      [0.2, -0.9],
      [-0.5, -0.9],
      [0.15, 0.9],
    ]) {
      const tab = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.12, 0.008)),
        pullTabMat
      );
      tab.position.set(px, py, -0.04);
      group.add(tab);
    }

    const bms = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.46, 0.06, 0.03)),
      factory.mattePlastic(0xd97706, 0.35)
    );
    bms.position.set(-0.18, 0.89, 0.01);
    group.add(bms);

    parts.push(
      finalizePart(
        {
          id: 'phone-battery',
          layerIndex: 11,
          name: 'L-Shaped Li-Ion Pouch Battery',
          category: 'Power System',
          material: 'Aluminum-Laminated Pouch + NMC Cell + BMS',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Stores chemical energy for the entire phone while monitoring cell temperature, coulomb count, and over-current cutoff via its integrated BMS.',
          workingPrinciple:
            'Lithium ions intercalate reversibly between a graphite/silicon-oxide anode and cobalt/NMC cathode across a microporous polymer separator.',
          connectedTo:
            'Secured to the chassis with 4 stretch-release PSA strips and connected to the motherboard via a high-current gold B2B flex.',
          engineeringImportance:
            'The L-shaped geometry reclaims unused void around the narrower lower motherboard to boost capacity by ~15%.',
          failureModes: [
            'Electrolyte outgassing / pouch swelling after 800+ high-temperature cycles',
            'Thermal runaway if aluminum-laminate pouch is punctured by sharp metal pry tools',
          ],
          technicalFacts: [
            'Stretch-release polymer tabs lose shear tackiness instantly when pulled parallel at 15°',
            'Integrated fuel-gauge IC reports impedance and state-of-health over I2C',
          ],
          teardownStepNote:
            'Pull the four white stretch-release adhesive tabs slowly at a shallow angle to release the pouch battery without bending the cell.',
          specs: [
            { label: 'Class Capacity', value: '~4,422 mAh / 17.2 Wh', basis: 'Approximate Dimension' },
            { label: 'Cell Chemistry', value: 'Lithium-Ion Polymer 1S', basis: 'Verified Standard' },
            { label: 'Removal System', value: '4× Stretch-Release PSA', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.68, -0.25, -0.35),
        factory
      )
    );
  }

  // 12. USB-C Charging Port & Lower Sub-PCB
  {
    const group = new THREE.Group();
    group.position.set(0, -1.48, 0.0);

    const pcbTex = createPcbTexture(maxAnisotropy, '#0b2922', '#22745d', '#eab308');
    const subPcb = new THREE.Mesh(
      createRoundedRectPlate(0.62, 0.24, 0.028, 0.03, 0.003, 0.003),
      factory.texturedPbr(pcbTex, 0.46, 0.18)
    );
    group.add(subPcb);

    const usbShell = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.19, 0.095)),
      factory.metal(0xcbd5e1, 0.2, 0.96)
    );
    usbShell.position.set(0, -0.08, 0);
    group.add(usbShell);

    // Internal dark port cavity & gold 24-pin USB-C tongue visible from bottom view!
    const cavity = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.23, 0.04, 0.068)),
      factory.mattePlastic(0x020617, 0.2)
    );
    cavity.position.set(0, -0.16, 0);
    group.add(cavity);

    const tongue = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.05, 0.016)),
      factory.metal(0xfbbf24, 0.18, 0.96)
    );
    tongue.position.set(0, -0.15, 0);
    group.add(tongue);

    // Waterproof silicone collar gasket
    const collar = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.3, 0.03, 0.105)),
      factory.rubber(0xef4444, 0.78)
    );
    collar.position.set(0, -0.13, 0);
    group.add(collar);

    parts.push(
      finalizePart(
        {
          id: 'phone-usbc',
          layerIndex: 12,
          name: 'USB-C Charging Port & Sub-PCB',
          category: 'Power & Data I/O',
          material: 'Stainless Type-C Shell + 24-Pin Gold Tongue',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Negotiates USB Power Delivery fast charging (up to 27–45 W), 10 Gbps USB 3.2 data transfer, and DisplayPort Alt-Mode video out.',
          workingPrinciple:
            'Dual Configuration Channel (CC1/CC2) pins detect cable orientation and negotiate voltage/current profiles with the charger PD controller.',
          connectedTo:
            'Bolted to the bottom titanium chin behind an IP68 silicone collar and linked via a main flex ribbon to the motherboard.',
          engineeringImportance:
            'Modular sub-PCB placement allows replacing a worn charging port without replacing the expensive main logic board.',
          failureModes: [
            'Compacted pocket lint blocking complete plug latching',
            'Liquid-induced galvanic corrosion across VBUS and CC pins',
            'Mechanical fatigue on solder joints from angled cable stress',
          ],
          technicalFacts: [
            'Reversible 24-pin symmetrical Type-C pinout supports up to 10 Gbps SuperSpeed+ lanes',
            'Moisture sensors monitor impedance across CC pins and disable charging if wet',
          ],
          teardownStepNote:
            'Inspect from the Bottom View camera angle, then remove the two retention screws securing the USB-C port collar to the chin.',
          specs: [
            { label: 'Interface', value: 'USB 3.2 Gen 2 (10 Gbps)', basis: 'Verified Standard' },
            { label: 'Power Protocol', value: 'USB-PD 3.0 PPS', basis: 'Verified Standard' },
            { label: 'Ingress Seal', value: 'Silicone Collar Gasket', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -1.35, 0.45),
        factory
      )
    );
  }

  // 13. Taptic Engine Linear Resonant Actuator (LRA)
  {
    const group = new THREE.Group();
    group.position.set(-0.46, -1.24, 0.0);

    const lraBody = new THREE.Mesh(
      createRoundedRectPlate(0.56, 0.24, 0.085, 0.03, 0.005, 0.005),
      factory.metal(0x475569, 0.28, 0.92)
    );
    group.add(lraBody);

    const lraCoil = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.14, 0.022)),
      factory.metal(0xc26d2d, 0.24, 0.95)
    );
    lraCoil.position.z = 0.05;
    group.add(lraCoil);

    const tungstenMass = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.16, 0.04)),
      factory.metal(0x1e293b, 0.35, 0.9)
    );
    tungstenMass.position.set(0.14, 0, 0.01);
    group.add(tungstenMass);

    parts.push(
      finalizePart(
        {
          id: 'phone-taptic',
          layerIndex: 13,
          name: 'Taptic Engine Linear Vibration Motor',
          category: 'Haptic Feedback',
          material: 'CNC Stainless Housing + Tungsten Mass + Copper Coil',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Generates crisp single-cycle tactile clicks, keyboard keystroke pulses, and alert vibrations in under 10 milliseconds.',
          workingPrinciple:
            'Alternating drive waveforms energize a stationary copper voice coil that oscillates a spring-suspended high-density tungsten neodymium mass linearly along the X-axis.',
          connectedTo:
            'Driven by a dedicated closed-loop haptic amplifier IC via the lower interconnect flex and bolted solidly to the rigid titanium frame.',
          engineeringImportance:
            'Unlike slow eccentric rotating mass (ERM) motors, LRAs stop instantaneously via active reverse-polarity braking for sharp haptics.',
          failureModes: [
            'Loose mounting screw causing audible metallic rattle during vibration',
            'Leaf-spring fatigue after severe repeated shock impacts',
          ],
          technicalFacts: [
            'Tungsten alloy mass maximizes momentum inside minimal vertical height (<3.2 mm)',
            'Resonant drive frequency locks near ~160 Hz via back-EMF sensing',
          ],
          teardownStepNote:
            'Unscrew the two mounting tabs fastening the Taptic Engine LRA beside the USB-C sub-assembly.',
          specs: [
            { label: 'Actuator Type', value: 'X-Axis Linear Resonant', basis: 'Verified Standard' },
            { label: 'Resonance', value: '~160 Hz Closed-Loop', basis: 'Approximate Dimension' },
            { label: 'Rise / Brake', value: '< 10 ms Active Braking', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.95, -1.1, 0.35),
        factory
      )
    );
  }

  // 14. Stereo Acoustic Speaker Modules & Dual MEMS Microphones
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.01);

    const boxMat = factory.mattePlastic(0x0f172a, 0.55);
    const coneMat = factory.metal(0x94a3b8, 0.25, 0.9);
    const micGold = factory.metal(0xfbbf24, 0.2, 0.96);

    // Lower acoustic bass chamber
    const spkBox = new THREE.Mesh(
      createRoundedRectPlate(0.56, 0.3, 0.085, 0.04, 0.005, 0.005),
      boxMat
    );
    spkBox.position.set(0.44, -1.32, 0);
    group.add(spkBox);

    const spkCone = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.11, 0.13, 0.026, 20)),
      coneMat
    );
    spkCone.rotation.x = Math.PI / 2;
    spkCone.position.set(0.44, -1.32, 0.046);
    group.add(spkCone);

    // Upper earpiece stereo driver
    const earBox = new THREE.Mesh(
      createRoundedRectPlate(0.44, 0.16, 0.065, 0.03, 0.004, 0.004),
      boxMat
    );
    earBox.position.set(0, H / 2 - 0.14, 0.01);
    group.add(earBox);

    // Dual MEMS microphones (Bottom primary call mic + Rear camera audio zoom mic)
    for (const [mx, my, mz] of [
      [-0.3, -H / 2 + 0.12, 0.01],
      [0.24, 1.15, -0.02],
    ]) {
      const mic = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.06, 0.032)),
        micGold
      );
      mic.position.set(mx, my, mz);
      group.add(mic);
    }

    parts.push(
      finalizePart(
        {
          id: 'phone-audio',
          layerIndex: 14,
          name: 'Stereo Speakers & Dual MEMS Microphones',
          category: 'Acoustics & Voice Capture',
          material: 'Acoustic Polymer Chamber + N52 Driver + MEMS Silicon',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Produces balanced stereo audio with foam-extended bass resonance while capturing beamforming voice and spatial video audio.',
          workingPrinciple:
            'Zeolite/foam-bead acoustic back-volumes lower resonant air stiffness to boost bass output; MEMS microphones convert sound pressure into capacitance changes across etched silicon membranes.',
          connectedTo:
            'Sealed via acoustic mesh gaskets to bottom chin and top earpiece ports and wired to smart amplifier ICs on the motherboard.',
          engineeringImportance:
            'Acoustic sealing prevents internal air leaks ("buzzing") and ensures clear noise-cancelled voice calls in windy environments.',
          failureModes: [
            'Fine dust/oil clogging hydrophobic acoustic ePTFE mesh grilles',
            'Torn speaker diaphragm or coil burn from liquid exposure',
          ],
          technicalFacts: [
            'Hydrophobic ePTFE acoustic membranes pass sound waves freely while blocking liquid water at 6 m depth',
            'Micro-foam beads inside the lower cavity increase apparent enclosure volume by up to 30%',
          ],
          teardownStepNote:
            'Remove the lower loudspeaker acoustic box and inspect the upper earpiece driver and gold-canned MEMS microphones.',
          specs: [
            { label: 'Speaker Setup', value: 'Dual Stereo (Earpiece + Chin)', basis: 'Illustrative Representation' },
            { label: 'Microphones', value: '2× Bottom/Rear MEMS Cans', basis: 'Verified Standard' },
            { label: 'Ingress Barrier', value: 'ePTFE Acoustic Mesh', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.88, -0.88, 0.55),
        factory
      )
    );
  }

  // 15. 5G Antenna Modules, Coax Leads & Interconnect Flex Cables
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.0);

    const fpcMat = factory.mattePlastic(0xd97706, 0.42);
    const antMat = factory.metal(0x64748b, 0.3, 0.85);
    const coaxMat = factory.rubber(0x0284c7, 0.65);

    // 5G mmWave & Sub-6 perimeter LCP antenna modules
    const mmWave = new THREE.Mesh(
      createRoundedRectPlate(0.12, 0.68, 0.036, 0.02, 0.003, 0.003),
      antMat
    );
    mmWave.position.set(W / 2 - 0.14, 0.25, 0);
    group.add(mmWave);

    const upperAnt = new THREE.Mesh(
      createRoundedRectPlate(0.75, 0.14, 0.03, 0.02, 0.003, 0.003),
      antMat
    );
    upperAnt.position.set(0.28, H / 2 - 0.22, 0);
    group.add(upperAnt);

    // Main logic-to-charging-port & power button FPC flex cables
    const mainTrunkFlex = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.16, 1.55, 0.01)),
      fpcMat
    );
    mainTrunkFlex.position.set(-0.28, -0.62, 0.012);
    group.add(mainTrunkFlex);

    const sideBtnFlex = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.72, 0.008)),
      fpcMat
    );
    sideBtnFlex.position.set(-W / 2 + 0.14, 0.42, 0.012);
    group.add(sideBtnFlex);

    for (let c = 0; c < 2; c++) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.34 + c * 0.08, -0.42, 0.024),
        new THREE.Vector3(-0.38 + c * 0.08, -0.85, 0.024),
        new THREE.Vector3(-0.18 + c * 0.08, -1.25, 0.02),
      ]);
      group.add(
        new THREE.Mesh(
          factory.trackDisposable(new THREE.TubeGeometry(curve, 16, 0.011, 8, false)),
          coaxMat
        )
      );
    }

    parts.push(
      finalizePart(
        {
          id: 'phone-antennas',
          layerIndex: 15,
          name: '5G Antenna Modules & FPC Flex Cables',
          category: 'RF & Interconnects',
          material: 'Liquid Crystal Polymer (LCP) + Polyimide FPC',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Routes Sub-6/mmWave cellular, Wi-Fi 6E/7, and GNSS signals via low-loss antennas and carries power/data across internal sub-assemblies.',
          workingPrinciple:
            'Phased dipole/patch arrays steer millimeter-wave beams through RF-transparent frame windows while micro-coaxial jumpers preserve 50 Ω impedance.',
          connectedTo:
            'Snaps onto motherboard RF U.FL receptacles and routes along the inner titanium perimeter rails.',
          engineeringImportance:
            'Without dedicated RF flex tuning and dielectric frame splits, a metal smartphone enclosure behaves as a signal-blocking Faraday shield.',
          failureModes: [
            'Crushed micro-coax U.FL connector causing "No Service" or weak cellular bars',
            'Creased polyimide FPC ribbon breaking side-button or charging traces',
          ],
          technicalFacts: [
            'Liquid Crystal Polymer (LCP) flexes maintain ultra-low dielectric loss at 28–39 GHz mmWave frequencies',
            'Miniature 50-ohm coaxial cables measure under 0.8 mm outer diameter',
          ],
          teardownStepNote:
            'Pop up the two blue RF coaxial U.FL connectors with a plastic spudger and lift the FPC flex ribbons and antenna arrays.',
          specs: [
            { label: 'RF Impedance', value: '50 Ω Micro-Coax', basis: 'Verified Standard' },
            { label: 'Flex Substrate', value: 'LCP + Polyimide FPC', basis: 'Verified Standard' },
            { label: 'Bands', value: 'Sub-6 + mmWave / GNSS', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.95, 0.35, -0.45),
        factory
      )
    );
  }

  // 16. Titanium Midframe Rails, Side Buttons & Bottom Ports (Structural Spine)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.0);

    const titaniumMat = factory.metal(0x64748b, 0.24, 0.94, 0.75);
    const alSpineMat = factory.metal(0x334155, 0.36, 0.85, 0.5);
    const btnMat = factory.metal(0x94a3b8, 0.2, 0.96);
    const bandMat = factory.mattePlastic(0x1e293b, 0.45);

    // Structural aluminum spine + outer titanium rail ring
    group.add(
      new THREE.Mesh(
        factory.trackDisposable(
          createRoundedRectPlate(W - 0.14, H - 0.14, 0.038, 0.18, 0.005, 0.005)
        ),
        alSpineMat
      )
    );

    const railGeo = factory.trackDisposable(
      createRoundedFrameGeometry(W, H, 0.22, 0.075, 0.21, 0.012, 0.012, 18)
    );
    const railMesh = new THREE.Mesh(railGeo, titaniumMat);
    group.add(railMesh);

    // Side tactile buttons (Power, Action, Vol+, Vol-)
    const powerBtn = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.032, 0.34, 0.045)),
      btnMat
    );
    powerBtn.position.set(W / 2 + 0.012, 0.35, 0);
    group.add(powerBtn);

    for (const [py, ph] of [
      [0.86, 0.14],
      [0.55, 0.24],
      [0.22, 0.24],
    ]) {
      const btn = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.032, ph, 0.045)),
        btnMat
      );
      btn.position.set(-W / 2 - 0.012, py, 0);
      group.add(btn);
    }

    // Dielectric antenna split bands on left/right/top/bottom rails
    for (const [bx, by, bw, bh] of [
      [-W / 2, 1.25, 0.05, 0.035],
      [W / 2, 1.25, 0.05, 0.035],
      [-W / 2, -1.25, 0.05, 0.035],
      [W / 2, -1.25, 0.05, 0.035],
    ]) {
      const band = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(bw, bh, 0.2)),
        bandMat
      );
      band.position.set(bx, by, 0);
      group.add(band);
    }

    // Bottom edge precision ports (visible from Bottom View!): Pentalobe screws, speaker holes, mic hole
    const darkHoleMat = factory.mattePlastic(0x020617, 0.3);
    for (let h = 0; h < 5; h++) {
      const spkHole = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.016, 0.016, 0.04, 10)),
        darkHoleMat
      );
      spkHole.position.set(0.28 + h * 0.055, -H / 2 - 0.004, 0);
      group.add(spkHole);
    }
    const micHole = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.015, 0.015, 0.04, 10)),
      darkHoleMat
    );
    micHole.position.set(-0.32, -H / 2 - 0.004, 0);
    group.add(micHole);

    for (const px of [-0.19, 0.19]) {
      const pentalobe = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 10)),
        factory.metal(0xe2e8f0, 0.16, 0.96)
      );
      pentalobe.position.set(px, -H / 2 - 0.008, 0);
      group.add(pentalobe);
    }

    parts.push(
      finalizePart(
        {
          id: 'phone-midframe',
          layerIndex: 16,
          name: 'Titanium Midframe, Buttons & Bottom Ports',
          category: 'Structural Chassis',
          material: 'Grade-5 Titanium Rails + 6061 Aluminum Core',
          accuracyTag: 'Approximate Dimension',
          engineeringFunction:
            'Forms the rigid torsional exoskeleton housing tactile buttons, dielectric antenna breaks, SIM slot, and bottom pentalobe/USB-C/speaker apertures.',
          workingPrinciple:
            'Solid-state diffusion bonding fuses outer titanium perimeter bands onto an internal CNC-machined recycled aluminum heat-dissipating core.',
          connectedTo:
            'Supports every internal sub-assembly via threaded standoffs and clamps both front display and rear glass shells.',
          engineeringImportance:
            'Provides high strength-to-weight stiffness while splitting the perimeter frame electrically into tuned antenna elements.',
          failureModes: [
            'Corner frame denting pinching display edge glass and preventing flush resealing',
            'Stripped bottom pentalobe screw heads from improper driver bit engagement',
          ],
          technicalFacts: [
            'Use the Bottom View preset to inspect the recessed USB-C chin aperture, dual pentalobe screws, and 5-hole speaker grille',
            'Grade-5 Ti-6Al-4V rails offer ~3× the yield strength of standard 6061 aluminum',
          ],
          teardownStepNote:
            'Inspect the bare titanium-aluminum midframe spine, side switches, antenna splits, and machined bottom acoustic/charging ports.',
          specs: [
            { label: 'Frame Dimensions', value: '~146 × 71 × 8.2 mm', basis: 'Approximate Dimension' },
            { label: 'Outer Band', value: 'Ti-6Al-4V Grade 5', basis: 'Illustrative Representation' },
            { label: 'Chin Fasteners', value: '2× Pentalobe Bottom Screws', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, -0.75),
        factory
      )
    );
  }

  // 17. Frosted Rear Glass, Qi2 Wireless Coil & MagSafe Array (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, -0.108);

    const glassMat = factory.glass(0x94a3b8, 0.34, 1.52);
    group.add(
      new THREE.Mesh(
        factory.trackDisposable(createRoundedRectPlate(W - 0.04, H - 0.04, 0.022, 0.2, 0.008, 0.006)),
        glassMat
      )
    );

    const rearGasket = new THREE.Mesh(
      factory.trackDisposable(
        createRoundedFrameGeometry(W - 0.075, H - 0.075, 0.185, 0.024, 0.012, 0.002, 0.002, 16)
      ),
      factory.rubber(0x0f172a, 0.9)
    );
    rearGasket.position.z = 0.012;
    group.add(rearGasket);

    // Stepped precision titanium camera plateau bezel framing the triple-lens module flush
    const camPlateau = new THREE.Mesh(
      factory.trackDisposable(
        createRoundedFrameGeometry(0.76, 0.80, 0.11, 0.045, 0.042, 0.008, 0.008, 16)
      ),
      factory.metal(0x475569, 0.26, 0.92, 0.65)
    );
    camPlateau.position.set(-0.34, 1.08, -0.018);
    group.add(camPlateau);

    const plateauGlass = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(0.72, 0.76, 0.018, 0.10, 0.004, 0.004)),
      factory.glass(0x334155, 0.28, 1.54)
    );
    plateauGlass.position.set(-0.34, 1.08, -0.012);
    group.add(plateauGlass);

    const coilMat = factory.metal(0xc2783a, 0.28, 0.92, 0.6);
    for (let r = 0; r < 6; r++) {
      const ring = new THREE.Mesh(
        factory.trackDisposable(new THREE.TorusGeometry(0.2 + r * 0.032, 0.011, 10, 42)),
        coilMat
      );
      ring.position.set(0, -0.06, 0.022);
      group.add(ring);
    }

    const magTransforms: InstanceTransform[] = [];
    for (let m = 0; m < 36; m++) {
      const a = (m / 36) * Math.PI * 2;
      magTransforms.push({
        x: Math.cos(a) * 0.49,
        y: -0.06 + Math.sin(a) * 0.49,
        z: 0.022,
        rz: a,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.04, 0.052, 0.012)),
        factory.metal(0xcbd5e1, 0.2, 0.95),
        magTransforms
      )
    );

    const alignMagnet = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.05, 0.22, 0.012)),
      factory.metal(0xcbd5e1, 0.2, 0.95)
    );
    alignMagnet.position.set(0, -0.76, 0.022);
    group.add(alignMagnet);

    parts.push(
      finalizePart(
        {
          id: 'phone-rearglass',
          layerIndex: 17,
          name: 'Rear Ceramic Glass, Qi2 & MagSafe Ring',
          category: 'Rear Enclosure & Inductive Power',
          material: 'Color-Infused Satin Glass + Copper Coil + 36× N52',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Allows RF and 15 W magnetic inductive charging energy to pass cleanly into the chassis while magnetically locking Qi2 accessories.',
          workingPrinciple:
            'An alternating magnetic field from a charging puck induces current across the 6-turn copper coil while 36 N52 magnets enforce sub-millimeter coil centering.',
          connectedTo:
            'Adheres to the rear titanium frame perimeter and connects its copper Qi2 flex pad to the motherboard wireless charger IC.',
          engineeringImportance:
            'Non-conductive glass rear panels are mandatory because metallic backs induce eddy currents that block wireless charging.',
          failureModes: [
            'Spiderweb shattering of rear glass from corner impact',
            'Damaged Qi2 copper coil windings during improper back-glass prying',
          ],
          technicalFacts: [
            'Qi2 Magnetic Power Profile (MPP) standardizes 15 W magnetic alignment across ecosystems',
            'Ferrite shielding behind the coil prevents inductive eddy heating inside the battery pouch',
          ],
          teardownStepNote:
            'Heat and separate the rear glass assembly, taking care not to nick the Qi2 copper charging flex ribbon.',
          specs: [
            { label: 'Wireless Standard', value: '15 W Qi2 MPP', basis: 'Verified Standard' },
            { label: 'Magnet Array', value: '36× N52 + Alignment Bar', basis: 'Illustrative Representation' },
            { label: 'Shielding', value: 'Nanocrystalline Ferrite Film', basis: 'Verified Standard' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, -2.55),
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
    subtitle: '17-Component Flagship Architecture',
    classification: {
      modelClass: 'Flagship Candybar Smartphone (6.7" Class)',
      representationNotice: 'Illustrative Engineering Representation',
      approximateDimensions: '~146 × 71 × 8.2 mm scaled proportions',
      verifiedStandards: 'USB 3.2 Gen 2 (USB-C), Qi2 MPP, ISO 4FF Nano-SIM, MIPI DSI/CSI, 50 Ω Coax',
      illustrativeNote:
        'Internal board routing, passives count, and silicon layouts represent typical flagship dual-stacked smartphone engineering rather than a proprietary CAD dump.',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.45, 2.85, 5.1),
    defaultCameraTarget: new THREE.Vector3(0, 2.05, 0),
    dispose: () => factory.disposeAll(),
  };
}
