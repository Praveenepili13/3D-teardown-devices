import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  createRoundedFrameGeometry,
  createRoundedRectPlate,
  createRoundedRectShape,
  createWatchLugGeometry,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import {
  createBatteryLabelTexture,
  createOledScreenTexture,
  createPcbTexture,
  createSiliconDieTexture,
  createTouchDigitizerTexture,
} from '../textures';

export function buildSmartwatch(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 2.0, 0);

  const parts: BuiltPart[] = [];
  const W = 1.72;
  const H = 2.04;

  // 1. Protective Screen Glass (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.27);

    const glass = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(W - 0.08, H - 0.08, 0.08, 0.34, 0.04, 0.03)),
      factory.glass(0xdbeafe, 0.25, 1.77)
    );
    group.add(glass);

    parts.push(
      finalizePart(
        {
          id: 'sw-glass',
          layerIndex: 1,
          name: 'Curved Sapphire / Ion-X Cover Crystal',
          category: 'Protective Exterior',
          parentAssembly: 'Display Module',
          material: '2.5D Curved Synthetic Sapphire / Ion-X Glass',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Provides high scratch resistance (9 Mohs sapphire or toughened aluminosilicate) while shedding underwater pressure.',
          workingPrinciple:
            'Dome-radius edges deflect side knocks and mate flush against precision waterproof adhesive gaskets.',
          connectedTo:
            'Optically bonded over the capacitive Force Touch / digitizer film.',
          engineeringImportance:
            'Wrists constantly strike doorframes and desks, making surface compressive strength essential.',
          realWorldApplications: ['Rugged outdoor smartwatches', 'Wearable optical crystals'],
          engineeringExplanation:
            'Thin curved glass reduces internal thickness while supporting 50 m (5 ATM) water-resistance seals.',
          failureModes: [
            'Chipped 2.5D curved edge glass after direct stone/tile hit',
            'Delaminated perimeter waterproof adhesive after years of heat/sweat',
          ],
          technicalFacts: ['Synthetic corundum sapphire rates 9 on Mohs hardness scale'],
          teardownStepNote: 'Apply controlled 80 °C heat around the curved glass perimeter and slice the gasket.',
          specs: [
            { label: 'Case Size Class', value: '~45 mm Wearable Envelope', basis: 'Approximate Dimension' },
            { label: 'Seal Rating', value: 'WR50 / 5 ATM Class', basis: 'Approximate Dimension' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, 2.2),
        factory
      )
    );
  }

  // 2. Touch Digitizer
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.22);

    const digiTex = createTouchDigitizerTexture(maxAnisotropy);
    const digi = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(W - 0.24, H - 0.24)),
      factory.translucentTexture(digiTex, 0.8)
    );
    group.add(digi);

    const gasketRing = new THREE.Mesh(
      factory.trackDisposable(
        createRoundedFrameGeometry(W - 0.11, H - 0.11, 0.31, 0.036, 0.025, 0.004, 0.004, 18)
      ),
      factory.rubber(0x0f172a, 0.9)
    );
    gasketRing.position.z = 0.012;
    group.add(gasketRing);

    parts.push(
      finalizePart(
        {
          id: 'sw-digitizer',
          layerIndex: 2,
          name: 'Capacitive Touch Digitizer & Seal Gasket',
          category: 'Touch & Pressure Sensing',
          parentAssembly: 'Display Module',
          material: 'ITO Capacitive Sensor Layer + Perimeter Force Gasket',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Detects wet-finger swipes, multi-touch pinches, and palm-cover screen sleep gestures cleanly on a tiny wrist screen.',
          workingPrinciple:
            'Water-rejection algorithms measure mutual-capacitance spikes to ignore rain droplets while tracking fingertip geometry.',
          connectedTo:
            'Sandwiched directly behind the curved crystal and routed down to the display driver flex.',
          engineeringImportance:
            'Reliable wet-screen tracking keeps swimmers and runners able to pause workouts.',
          realWorldApplications: ['Water-resistant wearables', 'Compact capacitive sensors'],
          engineeringExplanation:
            'Perimeter micro-gasket both seals moisture out and cushions glass edge deflection.',
          failureModes: [
            'Unresponsive corner touch from torn digitizer ribbon',
            'Moisture intrusion if perimeter seal tears during servicing',
          ],
          technicalFacts: ['Self-capacitance + mutual-capacitance hybrid scan rejects water film'],
          teardownStepNote: 'Separate the capacitive ITO sensor layer and perimeter seal gasket cleanly.',
          specs: [
            { label: 'Sensing Method', value: 'Hybrid Capacitive ITO', basis: 'Verified Standard' },
            { label: 'Seal Feature', value: 'Die-Cut Perimeter Gasket', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 1.8),
        factory
      )
    );
  }

  // 3. Display Panel
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.185);

    const screenTex = createOledScreenTexture(maxAnisotropy);
    const oled = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(W - 0.24, H - 0.24, 0.03, 0.24, 0.005, 0.005)),
      factory.texturedPbr(screenTex, 0.12, 0.1, 0.9)
    );
    group.add(oled);

    parts.push(
      finalizePart(
        {
          id: 'sw-display',
          layerIndex: 3,
          name: 'LTPO AMOLED Always-On Display Panel',
          category: 'Visual Output',
          parentAssembly: 'Display Module',
          material: 'Flexible Polyimide LTPO OLED Matrix + Copper Heat Backing',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Displays crisp always-on timepieces at 1 Hz ultra-low power and smooth 60 Hz UI animations up to 2,000 nits outdoors.',
          workingPrinciple:
            'Self-emissive organic pixels turn completely off for true black backgrounds while LTPO backplane drops refresh down to 1 Hz on standby.',
          connectedTo:
            'Clips onto the S-series main PCB via miniature locked display B2B flex connector.',
          engineeringImportance:
            '1 Hz standby refresh makes all-day Always-On watchfaces feasible on sub-1.5 Wh batteries.',
          realWorldApplications: ['Always-on wearable displays', 'High-nit outdoor sunlight UIs'],
          engineeringExplanation:
            'Because OLED requires zero backlight assembly, overall module stack thickness shrinks below 0.9 mm.',
          failureModes: [
            'Image retention burn-in on static high-brightness complications',
            'Creased flexible OLED ribbon causing green line defects',
          ],
          technicalFacts: ['LTPO hybrid backplane scales dynamically between 1 Hz and 60 Hz'],
          teardownStepNote: 'Swing the OLED panel carefully aside and unlatch the miniature display ZIF connector.',
          specs: [
            { label: 'Backplane Tech', value: 'LTPO OLED (1–60 Hz)', basis: 'Illustrative Representation' },
            { label: 'Peak Brightness', value: '~1,000–2,000 Nits Class', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 1.45),
        factory
      )
    );
  }

  // 4. Display Support Frame
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.135);

    const outer = createRoundedRectShape(W - 0.14, H - 0.14, 0.28);
    outer.holes.push(createRoundedRectShape(W - 0.36, H - 0.36, 0.18));
    const frameGeo = factory.trackDisposable(
      new THREE.ExtrudeGeometry(outer, { depth: 0.045, bevelEnabled: false, curveSegments: 16 })
    );
    frameGeo.center();
    group.add(new THREE.Mesh(frameGeo, factory.metal(0x64748b, 0.32, 0.88)));

    const antRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.65, 0.025)),
      factory.metal(0xd97706, 0.24, 0.92)
    );
    antRing.position.set(-W / 2 + 0.14, 0, 0);
    group.add(antRing);

    parts.push(
      finalizePart(
        {
          id: 'sw-display-frame',
          layerIndex: 4,
          name: 'Display Support Frame & BT/WLAN Antenna Collar',
          category: 'Structural Alignment & RF',
          parentAssembly: 'Chassis Midsection',
          material: 'Stamped Stainless Carrier Ring + Laser-Structured Antenna',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Seats the OLED module cleanly inside the watch mouth while routing Bluetooth/Wi-Fi/NFC antennas right beneath the dielectric crystal.',
          workingPrinciple:
            'Placing antennas along the upper bezel frame clears metallic watch case walls and avoids wrist tissue detuning.',
          connectedTo:
            'Pressed into the upper mouth of the watch housing above the battery and logic PCB.',
          engineeringImportance:
            'NFC tap-to-pay and dual-band Wi-Fi rely on unshielded bezel clearance around the glass perimeter.',
          realWorldApplications: ['Wearable NFC payments', 'Compact bezel-integrated antennas'],
          engineeringExplanation:
            'Doubles as both drop-cushion collar for the OLED stack and RF radiating perimeter.',
          failureModes: [
            'Deformed antenna spring pins breaking NFC/Bluetooth range',
            'Bent stainless display bezel ring preventing flat glass closure',
          ],
          technicalFacts: ['NFC 13.56 MHz loop + 2.4 GHz BLE radiator coexist around bezel perimeter'],
          teardownStepNote: 'Lift out the stainless display support frame and inspect the perimeter BT/WLAN antenna trace.',
          specs: [
            { label: 'RF Bands', value: 'BLE 2.4 GHz · NFC 13.56 MHz', basis: 'Verified Standard' },
            { label: 'Frame Role', value: 'Display Bed & RF Carrier', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 1.05),
        factory
      )
    );
  }

  // 5. Main Enclosure (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0.0);

    const caseMat = factory.metal(0x475569, 0.28, 0.94, 0.65);
    const outer = createRoundedRectShape(W, H, 0.36);
    outer.holes.push(createRoundedRectShape(W - 0.22, H - 0.22, 0.24));
    const caseGeo = factory.trackDisposable(
      new THREE.ExtrudeGeometry(outer, {
        depth: 0.44,
        bevelEnabled: true,
        bevelSize: 0.04,
        bevelThickness: 0.04,
        bevelSegments: 4,
        curveSegments: 20,
      })
    );
    caseGeo.center();
    group.add(new THREE.Mesh(caseGeo, caseMat));

    // Machined titanium crown bumper guard and strap lug shoulders
    const crownGuard = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(0.14, 0.48, 0.34, 0.05, 0.015, 0.015)),
      caseMat
    );
    crownGuard.position.set(W / 2 - 0.01, 0.34, 0);
    group.add(crownGuard);

    for (const [lx, ly] of [
      [-0.44, H / 2 + 0.02],
      [0.44, H / 2 + 0.02],
      [-0.44, -H / 2 - 0.02],
      [0.44, -H / 2 - 0.02],
    ]) {
      const lugShoulder = new THREE.Mesh(
        factory.trackDisposable(createWatchLugGeometry()),
        caseMat
      );
      lugShoulder.rotation.x = Math.PI / 2;
      lugShoulder.scale.set(0.85, 0.45, 0.65);
      lugShoulder.position.set(lx, ly, -0.02);
      group.add(lugShoulder);
    }

    parts.push(
      finalizePart(
        {
          id: 'sw-enclosure',
          layerIndex: 5,
          name: 'CNC Titanium / Aluminum Main Watch Enclosure',
          category: 'Outer Body',
          parentAssembly: 'Watch Case',
          material: 'CNC-Machined Grade-5 Titanium or Recycled 7000 Aluminum',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Protects densely packed micro-electronics against daily impact while machining recessed waterproof bores for crown, speaker, and strap lugs.',
          workingPrinciple:
            '5-axis CNC milling carves thin precision walls, undercut strap slot grooves, and acoustic vent channels out of a single billet.',
          connectedTo:
            'Outer structural chassis housing all 14 internal electronic and acoustic modules.',
          engineeringImportance:
            'Precision milled bore tolerances ensure O-ring waterproof seals around the rotating Digital Crown shaft.',
          realWorldApplications: ['Biometric wrist wearables', 'Precision 5-axis micro-CNC cases'],
          engineeringExplanation:
            'Internal undercut grooves lock interchangeable watch band lugs securely with zero protruding spring bars.',
          failureModes: [
            'Dented chamfer lips preventing waterproof display sealing',
            'Galvanic sweat pitting if anodization scratches down to bare alloy',
          ],
          technicalFacts: ['Precision 5-axis CNC machined from solid aerospace alloy billet'],
          teardownStepNote: 'Examine the 5-axis CNC alloy watch body housing after clearing internal hardware.',
          specs: [
            { label: 'Case Width/Height', value: '~38 × 45 mm Class', basis: 'Approximate Dimension' },
            { label: 'Fabrication', value: '5-Axis Billet CNC', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(-1.35, 0, 0),
        factory
      )
    );
  }

  // 6. Main PCB
  {
    const group = new THREE.Group();
    group.position.set(0, 0, -0.02);

    const pcbTex = createPcbTexture(maxAnisotropy, '#082f49', '#0ea5e9', '#fbbf24');
    const pcb = new THREE.Mesh(
      createRoundedRectPlate(1.22, 1.18, 0.04, 0.14, 0.004, 0.004),
      factory.texturedPbr(pcbTex, 0.4, 0.25)
    );
    group.add(pcb);

    parts.push(
      finalizePart(
        {
          id: 'sw-main-pcb',
          layerIndex: 6,
          name: 'Stacked Interconnect Main Logic PCB',
          category: 'Core Interconnect',
          parentAssembly: 'Core Electronics Stack',
          material: 'Ultra-Dense Any-Layer HDI Microvia Substrate',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Connects the SiP processor, battery, crown encoder, Taptic speaker, and rear optical heart-rate array inside millimeters of thickness.',
          workingPrinciple:
            'Any-layer stacked laser microvias route signals vertically straight from layer to layer with trace widths under 30 µm.',
          connectedTo:
            'Anchored below the battery compartment and above the Qi coil & rear biometric sensor PCB.',
          engineeringImportance:
            'Enables full wearable computing and wireless connectivity inside a ~25 mm² PCB footprint.',
          realWorldApplications: ['Any-layer HDI wearables', 'Ultra-miniature medical patches'],
          engineeringExplanation:
            'Paired rigid-flex boards fold cleanly around the Taptic haptic block to save vertical Z-height.',
          failureModes: [
            'Micro-fractured solder balls after hard pavement wrist drop',
            'Liquid corrosion bridging tiny 01005 capacitors',
          ],
          technicalFacts: ['Any-layer HDI laser microvias (<50 µm) eliminate traditional through-hole barrels'],
          teardownStepNote: 'Unplug all perimeter micro-B2B connectors and lift the stacked wearable main PCB.',
          specs: [
            { label: 'Board Tech', value: 'Any-Layer Microvia HDI', basis: 'Illustrative Representation' },
            { label: 'Passive Scale', value: '01005 / 0201 Micro-SMD', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 0.25),
        factory
      )
    );
  }

  // 7. Application Processor (SiP)
  {
    const group = new THREE.Group();
    group.position.set(-0.08, 0.08, 0.03);

    const dieTex = createSiliconDieTexture(maxAnisotropy, '#0284c7', '#4f46e5');
    const sip = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.68, 0.68, 0.06)),
      factory.texturedPbr(dieTex, 0.14, 0.55, 0.6)
    );
    group.add(sip);

    const emiCoat = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.72, 0.72, 0.02)),
      factory.metal(0x94a3b8, 0.2, 0.94)
    );
    emiCoat.position.z = 0.035;
    group.add(emiCoat);

    parts.push(
      finalizePart(
        {
          id: 'sw-soc',
          layerIndex: 7,
          name: 'S-Series System-in-Package (SiP) Processor',
          category: 'Wearable Silicon',
          parentAssembly: 'Main Logic PCB',
          material: 'Resin-Encapsulated Multi-Die SiP + Conformal Sputtered Shield',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Encapsulates dual-core low-power CPU, neural health engine, Ultra-Wideband radio, GPU, and PMIC in one sealed module.',
          workingPrinciple:
            'Multiple bare dies and tiny inductors sit side-by-side in an epoxy-potted mold sputtered with a micron-thin copper/nickel EMI coating.',
          connectedTo:
            'Center-soldered onto the main wearable logic PCB.',
          engineeringImportance:
            'Sputtered conformal EMI shielding protects the entire computer even against sweat humidity and magnetic interference.',
          realWorldApplications: ['Encapsulated wearable SiP modules', 'UWB precision proximity'],
          engineeringExplanation:
            'Combining >30 discrete chips into a single epoxy-sealed block eliminates separate shield-can wall bulk.',
          failureModes: [
            'Epoxy thermal crack under extreme overheating (exceedingly rare)',
            'Unrepairable monolithic encapsulation requiring whole-SiP swap',
          ],
          technicalFacts: ['Conformal sputtered metal coating forms a zero-gap EMI box around the SiP'],
          teardownStepNote: 'Inspect the encapsulated S-series System-in-Package block mounted centrally on the PCB.',
          specs: [
            { label: 'Packaging', value: 'Conformal Shielded Multi-Die SiP', basis: 'Illustrative Representation' },
            { label: 'Core Role', value: 'CPU + GPU + Neural + UWB', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.38, 0.38, 0.65),
        factory
      )
    );
  }

  // 8. Memory and Storage
  {
    const group = new THREE.Group();
    group.position.set(0.36, -0.24, 0.02);

    const dram = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.28, 0.04)),
      factory.mattePlastic(0x0f172a, 0.34)
    );
    group.add(dram);

    const nand = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.26, 0.32, 0.04)),
      factory.mattePlastic(0x1e293b, 0.38)
    );
    nand.position.set(-0.36, -0.14, 0);
    group.add(nand);

    parts.push(
      finalizePart(
        {
          id: 'sw-memory',
          layerIndex: 8,
          name: 'Ultra-Compact LPDDR Memory & Flash Storage ICs',
          category: 'Memory & Storage',
          parentAssembly: 'Main Logic PCB',
          material: 'Package-on-Package (PoP) DRAM + Embedded eMMC/NVMe NAND',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Stores watchOS firmware, offline music/maps, health history buffers, and fast active background app states.',
          workingPrinciple:
            'Low-leakage mobile DRAM retains active workout telemetry at micro-watt standby sleep currents.',
          connectedTo:
            'Direct short-trace BGA buses tie directly into the SiP memory controller.',
          engineeringImportance:
            'Low standby refresh current is critical for multi-day wearable battery longevity.',
          realWorldApplications: ['Ultra-low-power wearable memory', 'Offline telemetry logging'],
          engineeringExplanation:
            'Often stacked vertically directly atop the SoC die (Package-on-Package) to reclaim precious square millimeters.',
          failureModes: [
            'NAND block corruption if battery crashes mid-firmware flash',
            'Cold solder joint after drop impact',
          ],
          technicalFacts: ['32–64 GB class embedded flash fits in <10×10 mm footprint'],
          teardownStepNote: 'Examine the compact stacked DRAM and flash storage ICs adjacent to the SiP.',
          specs: [
            { label: 'Topology', value: 'PoP Low-Power DRAM + NAND', basis: 'Illustrative Representation' },
            { label: 'Capacity Class', value: '32–64 GB Wearable Flash', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.42, -0.35, 0.65),
        factory
      )
    );
  }

  // 9. Battery
  {
    const group = new THREE.Group();
    group.position.set(-0.1, 0.14, 0.07);

    const battTex = createBatteryLabelTexture(
      maxAnisotropy,
      '3.85 V Li-ION',
      '320 mAh · 1.24 Wh',
      'HIGH-DENSITY WEARABLE',
      '#34d399'
    );
    const cell = new THREE.Mesh(
      createRoundedRectPlate(1.05, 0.96, 0.12, 0.08, 0.01, 0.01),
      factory.texturedPbr(battTex, 0.42, 0.12)
    );
    group.add(cell);

    parts.push(
      finalizePart(
        {
          id: 'sw-battery',
          layerIndex: 9,
          name: '320 mAh Wearable Lithium-Ion Battery',
          category: 'Energy Storage',
          parentAssembly: 'Upper Cavity',
          material: 'Aluminum-Pouch Li-Ion Cell + Miniature BMS Flex',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Powers continuous optical PPG biometrics, LTE/BLE radios, GPS tracking, and OLED illumination for 18–36 hours.',
          workingPrinciple:
            'Step-shaped/rectangular high-energy pouch cell sits directly above the main PCB and charges safely via constant-current/voltage BMS.',
          connectedTo:
            'Snaps into a miniature press-fit connector on the main logic PCB.',
          engineeringImportance:
            'Every extra cubic millimeter carved around the bezel or speaker yields measurable hours of workout GPS tracking.',
          realWorldApplications: ['Miniaturized pouch cells', 'Wearable BMS safety circuits'],
          engineeringExplanation:
            'Warming the pouch cell gently loosens adhesive underneath so sharp metal tools never puncture the foil bag.',
          failureModes: [
            'Swollen battery lifting the OLED glass cleanly out of the titanium case',
            'Capacity drop below 80% after ~500–800 daily charge cycles',
          ],
          technicalFacts: ['~1.2–1.5 Wh typical wearable energy density'],
          teardownStepNote: 'Unplug the miniature battery connector and gently lever the Li-Ion pouch cell out.',
          specs: [
            { label: 'Energy Rating', value: '~1.24 Wh (3.85 V Class)', basis: 'Approximate Dimension' },
            { label: 'Chemistry', value: 'High-Density Li-Ion Pouch', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.25, 0.85),
        factory
      )
    );
  }

  // 10. Wireless Charging Coil
  {
    const group = new THREE.Group();
    group.position.set(0, 0, -0.14);

    const coil = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.46, 0.048, 12, 40)),
      factory.metal(0xd97706, 0.22, 0.94)
    );
    group.add(coil);

    const ferrite = new THREE.Mesh(
      factory.trackDisposable(new THREE.RingGeometry(0.32, 0.54, 36)),
      factory.mattePlastic(0x1e293b, 0.65)
    );
    ferrite.position.z = 0.03;
    group.add(ferrite);

    parts.push(
      finalizePart(
        {
          id: 'sw-qi-coil',
          layerIndex: 10,
          name: 'Inductive Qi Wireless Charging Copper Coil',
          category: 'Wireless Power',
          parentAssembly: 'Lower Back Stack',
          material: 'Multi-Turn Litz Copper Winding + Ferrite Shield Backing',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Receives alternating magnetic flux from magnetic charging pucks without exposed external metal pins that corrode in sweat.',
          workingPrinciple:
            'AC magnetic field from the charger puck induces AC voltage across the spiral coil; a sintered ferrite sheet prevents eddy-current heating on the PCB above.',
          connectedTo:
            'Seated directly inside the rear ceramic back around the heart-rate PCB and connected to the charge IC.',
          engineeringImportance:
            'Pinless inductive charging allows true hermetically sealed 50 m waterproof watch enclosures.',
          realWorldApplications: ['Sweat-proof medical wearables', 'Sealed magnetic charging pucks'],
          engineeringExplanation:
            'Central puck alignment magnets inside the charger and rear watch ring lock coupling efficiency cleanly.',
          failureModes: [
            'Cracked brittle ferrite backing sheet from rear crystal impact',
            'Thermal charging slow-down if ambient temperature exceeds 40 °C',
          ],
          technicalFacts: ['Ferrite sheet concentrates magnetic flux into copper turns while shielding the PCB'],
          teardownStepNote: 'Lift the flat copper inductive charging coil and ferrite ring off the optical sensor PCB.',
          specs: [
            { label: 'Shield Material', value: 'Sintered Ferrite Sheet', basis: 'Verified Standard' },
            { label: 'Coupling', value: 'Magnetic Inductive Coil', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, -0.65),
        factory
      )
    );
  }

  // 11. Heart-Rate Sensor Module
  {
    const group = new THREE.Group();
    group.position.set(0, 0, -0.2);

    const ringPcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.42, 0.42, 0.025, 28)),
      factory.mattePlastic(0x064e3b, 0.45)
    );
    ringPcb.rotation.x = Math.PI / 2;
    group.add(ringPcb);

    const greenLedMat = factory.emissive(0x10b981, 0x34d399, 1.45);
    const irLedMat = factory.emissive(0xef4444, 0xdc2626, 1.1);
    const pdMat = factory.mattePlastic(0x020617, 0.15);

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const led = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.08, 0.03)),
        i % 2 === 0 ? greenLedMat : irLedMat
      );
      led.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, -0.02);
      group.add(led);
    }
    const pd = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.16, 0.025)),
      pdMat
    );
    pd.position.z = -0.02;
    group.add(pd);

    parts.push(
      finalizePart(
        {
          id: 'sw-hr-sensor',
          layerIndex: 11,
          name: 'Optical PPG Heart-Rate & SpO2 Sensor PCB',
          category: 'Biometric Telemetry',
          parentAssembly: 'Rear Biometric Dome',
          material: 'Green (525 nm) + Red/IR LEDs + Central Photodiode Array',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Measures continuous beats per minute, heart rate variability, and blood oxygen saturation (SpO2) through skin capillaries.',
          workingPrinciple:
            'Photoplethysmography (PPG) pulses green 525 nm LEDs hundreds of times per second; hemoglobin absorbs green light proportionally to arterial blood volume waves.',
          connectedTo:
            'Rests centrally inside the rear cover ring and feeds raw analog photocurrents to the main analog front-end (AFE).',
          engineeringImportance:
            'Red and Infrared (660 nm / 940 nm) ratios differentiate oxygenated vs deoxygenated hemoglobin for SpO2 monitoring.',
          realWorldApplications: ['Optical PPG heart-rate watches', 'Clinical pulse oximetry'],
          engineeringExplanation:
            'Dark optical light-barrier gaskets encircle the central photodiode so LED beams must pass through tissue rather than leaking sideways.',
          failureModes: [
            'Loose wrist strap introducing motion-artifact optical noise',
            'Scratched or clouded rear optical window attenuating PPG SNR',
          ],
          technicalFacts: ['525 nm green light penetrates superficial wrist capillaries cleanly'],
          teardownStepNote: 'Detach the circular optical heart-rate flex PCB containing the LED emitters and photodiode.',
          specs: [
            { label: 'Wavelengths', value: '525 nm Green + 660/940 nm IR', basis: 'Verified Standard' },
            { label: 'Method', value: 'Optical PPG Photodiode', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, -0.95),
        factory
      )
    );
  }

  // 12. Optical Sensor Window
  {
    const group = new THREE.Group();
    group.position.set(0, 0, -0.235);

    const lensDome = new THREE.Mesh(
      factory.trackDisposable(new THREE.SphereGeometry(0.42, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42)),
      factory.glass(0xe2e8f0, 0.34, 1.77)
    );
    lensDome.rotation.x = -Math.PI / 2;
    group.add(lensDome);

    parts.push(
      finalizePart(
        {
          id: 'sw-optical-window',
          layerIndex: 12,
          name: 'Molded Optical Fresnel Sensor Crystal Window',
          category: 'Biometric Optics',
          parentAssembly: 'Rear Biometric Dome',
          material: 'Sapphire / Acrylic Molded Optical Lens + Light Baffles',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Collimates emitted green/IR beams downward into wrist dermis and concentrates returning scattered photons onto the central photodiode.',
          workingPrinciple:
            'Micro-Fresnel concentric steps bend angled off-axis scattered photons cleanly toward the central detector chip.',
          connectedTo:
            'Flush-bonded into the central aperture of the ceramic rear watch cover.',
          engineeringImportance:
            'A slightly convex domed profile presses lightly into the wrist skin to reduce ambient daylight leakage.',
          realWorldApplications: ['Biometric optical domes', 'Micro-Fresnel light collectors'],
          engineeringExplanation:
            'Opaque internal aperture masks eliminate cross-talk reflections directly inside the crystal glass.',
          failureModes: [
            'Cracked rear crystal allowing skin moisture inside optical chamber',
            'Micro-abrasions diffusing returning PPG photons',
          ],
          technicalFacts: ['Convex domed geometry ensures reliable skin contact during arm swing'],
          teardownStepNote: 'Inspect the domed rear optical Fresnel crystal window centered in the rear caseback.',
          specs: [
            { label: 'Geometry', value: 'Convex Micro-Fresnel Dome', basis: 'Illustrative Representation' },
            { label: 'Material', value: 'Synthetic Sapphire Crystal', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, -1.25),
        factory
      )
    );
  }

  // 13. Motion Sensor Module
  {
    const group = new THREE.Group();
    group.position.set(0.32, 0.3, 0.02);

    const imu = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.18, 0.04)),
      factory.mattePlastic(0x0284c7, 0.35)
    );
    group.add(imu);

    const baro = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.16, 0.045)),
      factory.metal(0xcbd5e1, 0.2, 0.94)
    );
    baro.position.set(0, -0.26, 0);
    group.add(baro);

    parts.push(
      finalizePart(
        {
          id: 'sw-motion-sensor',
          layerIndex: 13,
          name: '6-Axis MEMS IMU & Barometric Altimeter',
          category: 'Motion & Environmental Sensing',
          parentAssembly: 'Main Logic PCB',
          material: 'High-G Accelerometer/Gyro + Waterproof Gel-Filled Barometer',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Detects wrist-raise wake gestures, step cadence, swimming strokes, stairs climbed, and high-G impact fall emergencies.',
          workingPrinciple:
            'Silicon micro-springs sense ±16g/32g acceleration and Coriolis angular rate; a waterproof silicone-gel cap transfers air/water pressure to a piezo diaphragm.',
          connectedTo:
            'Surface-mounted on the main logic PCB with an atmospheric micro-port channel to the enclosure.',
          engineeringImportance:
            'Sensor fusion between accelerometer and PPG filters out arm-swing motion spikes during running.',
          realWorldApplications: ['Fall detection SOS alerts', 'Elevation & dive depth gauges'],
          engineeringExplanation:
            'Dielectric silicone gel inside the barometer metal lid transmits water depth pressure cleanly while blocking corrosive saltwater.',
          failureModes: [
            'Salt/soap crystals drying over the tiny barometric pressure vent',
            'High-impact shock zero-bias drift on accelerometer axis',
          ],
          technicalFacts: ['Always-on micro-power IMU runs independently while main CPU cores sleep'],
          teardownStepNote: 'Locate the 6-axis IMU and gel-filled metal-lid barometer sensor package on the PCB.',
          specs: [
            { label: 'Sensors', value: '6-Axis IMU + Barometer', basis: 'Illustrative Representation' },
            { label: 'Ingress Protection', value: 'Silicone-Gel Baro Seal', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.68, 0.48, 0.5),
        factory
      )
    );
  }

  // 14. Microphone and Speaker
  {
    const group = new THREE.Group();
    group.position.set(-0.48, -0.35, 0.04);

    const spkBox = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.45, 0.56, 0.14)),
      factory.mattePlastic(0x0f172a, 0.55)
    );
    group.add(spkBox);

    const taptic = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.65, 0.24, 0.12)),
      factory.metal(0x94a3b8, 0.28, 0.92)
    );
    taptic.position.set(0.62, -0.16, 0);
    group.add(taptic);

    const micPort = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.12, 0.14, 0.04)),
      factory.metal(0xd97706, 0.25, 0.9)
    );
    micPort.position.set(0.95, 0.2, 0);
    group.add(micPort);

    parts.push(
      finalizePart(
        {
          id: 'sw-mic-speaker',
          layerIndex: 14,
          name: 'Water-Ejecting Speaker, Taptic Engine & MEMS Mic',
          category: 'Audio & Haptics',
          parentAssembly: 'Lower Interior',
          material: 'Waterproof Acoustic Mesh Speaker + Linear Actuator + MEMS Mic',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Plays calls/chimes, pulses a specific low-frequency water-ejection tone after swimming, and taps the wrist silently.',
          workingPrinciple:
            'A hydrophobic ePTFE acoustic membrane lets air pressure waves vibrate freely while blocking 5 ATM water; linear tungsten weights tap cleanly.',
          connectedTo:
            'Screws against the left acoustic vent slots and plugs into the main PCB.',
          engineeringImportance:
            'Silent wrist-tap alerts deliver notifications clearly without audible disturbance.',
          realWorldApplications: ['Water-ejecting wearable acoustics', 'Silent linear haptic taps'],
          engineeringExplanation:
            'Oscillating the speaker cone at ~165 Hz after exiting water physically pumps trapped droplets out of the narrow acoustic port.',
          failureModes: [
            'Muffled speaker from dried lotion or pool minerals on ePTFE membrane',
            'Broken Taptic coil flex ribbon',
          ],
          technicalFacts: ['ePTFE hydrophobic membrane balances open acoustic SPL with 50 m water sealing'],
          teardownStepNote: 'Unscrew the left waterproof loudspeaker box, linear Taptic module, and side MEMS mic.',
          specs: [
            { label: 'Water Sealing', value: 'Hydrophobic ePTFE Membrane', basis: 'Illustrative Representation' },
            { label: 'Haptic Driver', value: 'Linear Resonant Taptic', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.75, -0.55, 0.55),
        factory
      )
    );
  }

  // 15. Side Button and Crown Assembly
  {
    const group = new THREE.Group();
    group.position.set(W / 2 + 0.04, 0, 0.02);

    const crown = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 24)),
      factory.metal(0xcbd5e1, 0.22, 0.94)
    );
    crown.rotation.z = Math.PI / 2;
    crown.position.set(0.04, 0.34, 0);
    group.add(crown);

    const sideBtn = new THREE.Mesh(
      createRoundedRectPlate(0.06, 0.44, 0.14, 0.025, 0.005, 0.005),
      factory.metal(0x64748b, 0.26, 0.9)
    );
    sideBtn.position.set(0, -0.3, 0);
    group.add(sideBtn);

    const btnFlex = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.02, 0.92, 0.18)),
      factory.metal(0xd97706, 0.3, 0.85)
    );
    btnFlex.position.set(-0.08, 0, 0);
    group.add(btnFlex);

    parts.push(
      finalizePart(
        {
          id: 'sw-crown-button',
          layerIndex: 15,
          name: 'Digital Crown Optical Encoder & Side Action Button',
          category: 'Mechanical Input',
          parentAssembly: 'Right Side Wall',
          material: 'Knurled Titanium Crown + Optical Encoder + Stainless Action Bar',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Scrolls long lists precisely via optical rotation tracking, reads tactile clicks, and couples skin ECG electrode contact.',
          workingPrinciple:
            'An optical pattern wheel beneath the Digital Crown translates rotation without leaky wiper contacts while dual Viton O-rings seal the shaft.',
          connectedTo:
            'Passes through CNC bore seals on the right housing edge onto a vertical button/encoder flex PCB.',
          engineeringImportance:
            'Allows wet-gloved scrolling without covering the small 45 mm screen.',
          realWorldApplications: ['Waterproof optical rotary encoders', '1-lead wearable ECG sensing'],
          engineeringExplanation:
            'Insulated titanium cap connects an electrode wire so touching the crown completes an ECG circuit across the heart to the rear watch case.',
          failureModes: [
            'Sugar/sunscreen gumming behind the rotating crown shaft',
            'Torn button flex switch after crown impact',
          ],
          technicalFacts: ['Optical rotary sensing + Viton O-ring seal maintains 5 ATM rating'],
          teardownStepNote: 'Unclip the internal E-ring retention clip and slide the Digital Crown & side button out.',
          specs: [
            { label: 'Encoder Type', value: 'Contactless Optical Wheel', basis: 'Illustrative Representation' },
            { label: 'Biometric Extra', value: 'Crown ECG Electrode Ring', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(1.15, 0, 0.15),
        factory
      )
    );
  }

  // 16. Rear Cover and Strap Connectors (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, -0.205);

    const ceramicBack = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(W - 0.12, H - 0.12, 0.11, 0.3, 0.028, 0.025)),
      factory.mattePlastic(0x0b0e14, 0.25)
    );
    group.add(ceramicBack);

    const strapMat = factory.rubber(0x1e293b, 0.88);
    const lugConnectorMat = factory.metal(0x64748b, 0.26, 0.92);
    const topAdapter = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.06, 0.06, 0.94, 16)),
      lugConnectorMat
    );
    topAdapter.rotation.z = Math.PI / 2;
    topAdapter.position.set(0, H / 2 - 0.03, 0.16);
    group.add(topAdapter);

    const botAdapter = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.06, 0.06, 0.94, 16)),
      lugConnectorMat
    );
    botAdapter.rotation.z = Math.PI / 2;
    botAdapter.position.set(0, -H / 2 + 0.03, 0.16);
    group.add(botAdapter);

    const topBand = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(0.96, 1.35, 0.12, 0.12, 0.02, 0.02)),
      strapMat
    );
    topBand.position.set(0, H / 2 + 0.52, 0.05);
    topBand.rotation.x = 0.2;
    group.add(topBand);

    const botBand = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(0.96, 1.35, 0.12, 0.12, 0.02, 0.02)),
      strapMat
    );
    botBand.position.set(0, -H / 2 - 0.52, 0.05);
    botBand.rotation.x = -0.2;
    group.add(botBand);

    parts.push(
      finalizePart(
        {
          id: 'sw-rear-strap',
          layerIndex: 16,
          name: 'Ceramic Rear Caseback & Quick-Release Watch Strap',
          category: 'Rear Enclosure & Band',
          parentAssembly: 'Watch Case',
          material: 'Zirconia Ceramic Rear Dome + Spring-Loaded Lug Catches + Fluoroelastomer Strap',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Seals the bottom of the watch comfortably against wrist skin while transmitting wireless power/RF waves and latching bands securely.',
          workingPrinciple:
            'RF-transparent zirconia ceramic allows both Qi charging flux and rear antennas to operate cleanly without metal shielding losses.',
          connectedTo:
            'Locked to the lower perimeter of the main titanium/aluminum enclosure; strap slides horizontally into CNC lug grooves.',
          engineeringImportance:
            'Hypoallergenic zirconia ceramic stays scratch-free and cool against skin.',
          realWorldApplications: ['RF-transparent ceramic casebacks', 'Quick-release wrist lug tracks'],
          engineeringExplanation:
            'Spring-loaded middle locking buttons in the fluoroelastomer strap snap into milled detents inside the lug grooves.',
          failureModes: [
            'Cracked ceramic rear dome after dropping watch back-first onto stone',
            'Stuck sand inside sliding strap lug groove',
          ],
          technicalFacts: ['Zirconia ceramic passes inductive magnetic flux without eddy heating'],
          teardownStepNote: 'Depress the rear strap release buttons, slide off both bands, and unfasten the ceramic back.',
          specs: [
            { label: 'Back Material', value: 'RF-Transparent Ceramic', basis: 'Illustrative Representation' },
            { label: 'Strap Latch', value: 'CNC Slide-Lug Detent', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, -1.65),
        factory
      )
    );
  }

  return {
    id: 'smartwatch',
    name: 'Smartwatch',
    subtitle: '16 Component Groups · LTPO OLED · Optical PPG & Digital Crown',
    classification: {
      modelClass: 'Wearable Biometric Smartwatch Reference Model',
      representationNotice: '16 separately selectable micro-scale display, SiP, biometric, haptic, and strap assemblies.',
      approximateDimensions: 'Scaled ~2× showcase preview representing a ~45 × 38 × 10.7 mm wearable chassis.',
      verifiedStandards: 'BLE 2.4 GHz, NFC 13.56 MHz, Optical PPG Wavelengths (525/660/940 nm), LTPO Display.',
      illustrativeNote: 'Conformal S-series SiP, ePTFE water-eject acoustic bay, and ceramic Qi rear dome illustrate flagship wearables.',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.1, 2.75, 4.15),
    defaultCameraTarget: new THREE.Vector3(0, 2.0, 0),
    dispose: () => factory.disposeAll(),
  };
}
