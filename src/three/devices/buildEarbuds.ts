import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createEarbudHeadGeometry,
  createEarbudTipGeometry,
  createRoundedRectPlate,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import {
  createBatteryLabelTexture,
  createPcbTexture,
} from '../textures';

export function buildEarbuds(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 1.85, 0);

  const parts: BuiltPart[] = [];
  const shellMat = factory.mattePlastic(0xe2e8f0, 0.24);
  const tipMat = factory.rubber(0xf8fafc, 0.72);
  const darkMetal = factory.metal(0x334155, 0.28, 0.9);
  const goldMat = factory.metal(0xfbbf24, 0.18, 0.96);
  const copperMat = factory.metal(0xd97706, 0.24, 0.92);

  // Helper to orient earbuds docked above case
  const leftPos = new THREE.Vector3(-0.62, 1.05, 0.05);
  const rightPos = new THREE.Vector3(0.62, 1.05, 0.05);

  // 1. Left Earbud Outer Shell & Tip (Shell)
  {
    const group = new THREE.Group();
    group.position.copy(leftPos);

    const head = new THREE.Mesh(
      factory.trackDisposable(createEarbudHeadGeometry()),
      shellMat
    );
    group.add(head);

    const opticalSensor = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.052, 0.052, 0.02, 16)),
      factory.mattePlastic(0x090d14, 0.25)
    );
    opticalSensor.rotation.x = Math.PI / 2;
    opticalSensor.position.set(0.02, 0.02, -0.23);
    group.add(opticalSensor);

    const stem = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.088, 0.068, 0.68, 20)),
      shellMat
    );
    stem.position.set(0.05, -0.42, 0);
    stem.rotation.z = 0.16;
    group.add(stem);

    const stemTouchFlat = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.03, 0.34, 0.08)),
      factory.mattePlastic(0xcbd5e1, 0.32)
    );
    stemTouchFlat.position.set(0.01, -0.38, 0.04);
    stemTouchFlat.rotation.z = 0.16;
    group.add(stemTouchFlat);

    const tip = new THREE.Mesh(
      factory.trackDisposable(createEarbudTipGeometry()),
      tipMat
    );
    tip.rotation.z = -Math.PI / 2;
    tip.position.set(0.32, 0.02, 0.02);
    group.add(tip);

    parts.push(
      finalizePart(
        {
          id: 'buds-left-shell',
          layerIndex: 1,
          name: 'Left Earbud Acoustic Shell & Silicone Tip',
          category: 'Wearable Acoustics',
          parentAssembly: 'Left Earbud',
          material: 'Gloss Polycarbonate Shells + Medical-Grade Silicone Ear Tip',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Seals comfortably inside the left concha bowl while cradling the dynamic driver, battery, and antenna stem.',
          workingPrinciple:
            'Oval-profile silicone ear tip seals the ear canal passively to block >18 dB high-frequency noise before ANC engages.',
          connectedTo:
            'Ultrasonically welded clamshell encloses all left-side audio, silicon, and battery internals.',
          engineeringImportance:
            'Passive seal quality directly governs low-frequency bass response and active noise-cancellation headroom.',
          realWorldApplications: ['Passive acoustic sealing', 'Conformal in-ear ergonomics'],
          engineeringExplanation:
            'Scaled ~2.5× in studio space so tiny sub-millimeter internal acoustic grilles remain clearly inspectable.',
          failureModes: [
            'Wax clogging outer stainless acoustic tip mesh',
            'Torn silicone ear-tip retention lip',
          ],
          technicalFacts: ['Hydrophobic acoustic mesh inside tip nozzle guards against earwax/sweat'],
          teardownStepNote: 'Pull off the left silicone ear tip and crack the ultrasonic weld along the left shell seam.',
          specs: [
            { label: 'Nozzle Seal', value: 'Passive Acoustic Silicone', basis: 'Illustrative Representation' },
            { label: 'Scale Note', value: '~2.5× Studio Inspection Scale', basis: 'Approximate Dimension' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(-0.78, 1.35, 0.45),
        factory
      )
    );
  }

  // 2. Right Earbud Outer Shell & Tip (Shell)
  {
    const group = new THREE.Group();
    group.position.copy(rightPos);

    const headGeo = factory.trackDisposable(createEarbudHeadGeometry());
    headGeo.scale(-1, 1, 1);
    const head = new THREE.Mesh(headGeo, shellMat);
    group.add(head);

    const opticalSensor = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.052, 0.052, 0.02, 16)),
      factory.mattePlastic(0x090d14, 0.25)
    );
    opticalSensor.rotation.x = Math.PI / 2;
    opticalSensor.position.set(-0.02, 0.02, -0.23);
    group.add(opticalSensor);

    const stem = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.088, 0.068, 0.68, 20)),
      shellMat
    );
    stem.position.set(-0.05, -0.42, 0);
    stem.rotation.z = -0.16;
    group.add(stem);

    const stemTouchFlat = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.03, 0.34, 0.08)),
      factory.mattePlastic(0xcbd5e1, 0.32)
    );
    stemTouchFlat.position.set(-0.01, -0.38, 0.04);
    stemTouchFlat.rotation.z = -0.16;
    group.add(stemTouchFlat);

    const tip = new THREE.Mesh(
      factory.trackDisposable(createEarbudTipGeometry()),
      tipMat
    );
    tip.rotation.z = Math.PI / 2;
    tip.position.set(-0.32, 0.02, 0.02);
    group.add(tip);

    parts.push(
      finalizePart(
        {
          id: 'buds-right-shell',
          layerIndex: 2,
          name: 'Right Earbud Acoustic Shell & Silicone Tip',
          category: 'Wearable Acoustics',
          parentAssembly: 'Right Earbud',
          material: 'Gloss Polycarbonate Shells + Medical-Grade Silicone Ear Tip',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Mirrors ergonomic right ear geometry, housing independent Bluetooth sync, right driver, battery, and stem force pad.',
          workingPrinciple:
            'Independent right-bud transceiver syncs stereo clock frames via BLE Audio / proprietary relay with microsecond phase accuracy.',
          connectedTo:
            'Nests magnetically into the right well of the clamshell charging case.',
          engineeringImportance:
            'Matched left/right acoustic back-volume guarantees centered stereo vocal imaging.',
          realWorldApplications: ['True-wireless independent buds', 'Symmetric ear-canal acoustics'],
          engineeringExplanation:
            'Tiny dark optical skin-detect window inside the head pauses playback automatically when either bud leaves the ear.',
          failureModes: [
            'Blocked outer decompression vent causing plugged occlusion pressure',
            'Split ultrasonic shell seam after drops',
          ],
          technicalFacts: ['Internal skin-detect sensor distinguishes skin vs pocket/table placement'],
          teardownStepNote: 'Remove the right silicone tip and open the right earbud shell halves.',
          specs: [
            { label: 'Channel Role', value: 'Independent Right Stereo Node', basis: 'Verified Standard' },
            { label: 'Ingress Class', value: 'IPX4 Sweat Resistant Class', basis: 'Approximate Dimension' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0.78, 1.35, 0.45),
        factory
      )
    );
  }

  // 3. Left Speaker Driver
  {
    const group = new THREE.Group();
    group.position.set(leftPos.x + 0.1, leftPos.y, leftPos.z + 0.04);

    const basket = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 22)),
      darkMetal
    );
    basket.rotation.z = Math.PI / 2;
    group.add(basket);

    const coilRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.14, 0.025, 10, 24)),
      copperMat
    );
    coilRing.rotation.y = Math.PI / 2;
    group.add(coilRing);

    parts.push(
      finalizePart(
        {
          id: 'buds-left-driver',
          layerIndex: 3,
          name: 'Left 11 mm High-Excursion Dynamic Driver',
          category: 'Electro-Acoustics',
          parentAssembly: 'Left Earbud',
          material: 'N52 Neodymium Magnet + Polymer Diaphragm + Copper Voice Coil',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Converts amplified audio + anti-noise DSP currents into clean high-excursion acoustic pressure waves (20 Hz – 20 kHz).',
          workingPrinciple:
            'Audio signal AC inside the light copper voice coil interacts with the stationary N52 neodymium field to piston the compliant dome.',
          connectedTo:
            'Bonded to the forward left nozzle baffle and soldered to the stem audio amplifier pads.',
          engineeringImportance:
            'High-excursion suspension delivers deep bass AND leaves headroom for anti-noise phase cancellation.',
          realWorldApplications: ['Wideband ANC ear drivers', 'Micro dynamic transducers'],
          engineeringExplanation:
            'Lightweight liquid-crystal-polymer domes stay rigid at high frequencies without cone breakup harshness.',
          failureModes: [
            'Distorted buzzing bass from creased delicate cone diaphragm',
            'Open micro-hairline voice coil solder wire',
          ],
          technicalFacts: ['High-flux N52 neodymium ring magnet maximizes SPL per milliwatt'],
          teardownStepNote: 'Desolder the 2 fine enamel voice-coil wires and extract the left 11 mm dynamic driver.',
          specs: [
            { label: 'Driver Type', value: 'N52 Dynamic Transducer', basis: 'Illustrative Representation' },
            { label: 'Diaphragm Class', value: '~10–11 mm Polymer Dome', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.32, 1.0, 0.8),
        factory
      )
    );
  }

  // 4. Right Speaker Driver
  {
    const group = new THREE.Group();
    group.position.set(rightPos.x - 0.1, rightPos.y, rightPos.z + 0.04);

    const basket = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 22)),
      darkMetal
    );
    basket.rotation.z = Math.PI / 2;
    group.add(basket);

    const coilRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.14, 0.025, 10, 24)),
      copperMat
    );
    coilRing.rotation.y = Math.PI / 2;
    group.add(coilRing);

    parts.push(
      finalizePart(
        {
          id: 'buds-right-driver',
          layerIndex: 4,
          name: 'Right 11 mm High-Excursion Dynamic Driver',
          category: 'Electro-Acoustics',
          parentAssembly: 'Right Earbud',
          material: 'N52 Neodymium Magnet + Matched Dome + Copper Voice Coil',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Pairs matched frequency response with the left transducer for crisp spatial stereo and active noise cancellation.',
          workingPrinciple:
            'Adaptive EQ microphones continuously compare ear-canal output vs digital audio source to trim midrange timbre in real time.',
          connectedTo:
            'Mounted in the right nozzle cone behind the stainless earwax mesh.',
          engineeringImportance:
            'Driver sensitivity pairing within ±1 dB avoids stereo stage drifting left or right.',
          realWorldApplications: ['Matched stereo transducers', 'Closed-loop Adaptive EQ'],
          engineeringExplanation:
            'Copper-clad aluminum voice coils reduce moving coil mass for extended crisp upper treble detail.',
          failureModes: [
            'Reduced volume from clogged rear driver breathing vent',
            'Voice coil rub after water damage',
          ],
          technicalFacts: ['Factory laser impedance & SPL sweeps match L/R drivers tightly'],
          teardownStepNote: 'Detach the right dynamic transducer capsule from its nozzle seating ring.',
          specs: [
            { label: 'Driver Type', value: 'N52 Dynamic Transducer', basis: 'Illustrative Representation' },
            { label: 'Channel Match', value: 'Adaptive EQ Paired', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.32, 1.0, 0.8),
        factory
      )
    );
  }

  // 5. Acoustic Chambers and Vents
  {
    const group = new THREE.Group();
    group.position.set(0, leftPos.y, leftPos.z);

    for (const bx of [leftPos.x, rightPos.x]) {
      const ventGrille = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 18)),
        factory.metal(0x64748b, 0.38, 0.85)
      );
      ventGrille.rotation.z = Math.PI / 2;
      ventGrille.position.set(bx + (bx < 0 ? -0.24 : 0.24), 0.06, -0.04);
      group.add(ventGrille);

      const baffle = new THREE.Mesh(
        factory.trackDisposable(new THREE.TorusGeometry(0.19, 0.02, 8, 22)),
        factory.mattePlastic(0x0f172a, 0.6)
      );
      baffle.rotation.y = Math.PI / 2;
      baffle.position.set(bx, 0, 0);
      group.add(baffle);
    }

    parts.push(
      finalizePart(
        {
          id: 'buds-acoustic-vents',
          layerIndex: 5,
          name: 'Dual Acoustic Chambers & Pressure Relief Vents',
          category: 'Acoustic Tuning',
          parentAssembly: 'Earbud Pair',
          material: 'Laser-Etched Stainless Wind Mesh + Tuned Ported Baffles',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Equalizes inner-ear barometric pressure so steps/chewing do not thump, while letting speaker cones breathe freely.',
          workingPrinciple:
            'Precision laser-perforated stainless mesh screens act as calibrated acoustic resistors suppressing wind turbulence across microphones.',
          connectedTo:
            'Ultrasonically welded inside the forward/rear vents of both left and right shells.',
          engineeringImportance:
            'Blocked vents instantly degrade bass and cause painful eardrum suction.',
          realWorldApplications: ['Pressure-equalized IEM vents', 'Wind-shielded mic ports'],
          engineeringExplanation:
            'Rear acoustic chambers form Helmholtz cavities behind each driver to shape 80–200 Hz punch.',
          failureModes: [
            'Skin oils sealing micro-mesh pores and weakening ANC',
            'Broken internal baffle adhesive causing rattle',
          ],
          technicalFacts: ['Acoustic relief vents prevent sealed occlusion thump while jogging'],
          teardownStepNote: 'Inspect the precision stainless acoustic mesh vents and tuned back-volume baffles.',
          specs: [
            { label: 'Mesh Construction', value: 'Micro-Perforated Stainless', basis: 'Illustrative Representation' },
            { label: 'Acoustic Function', value: 'Barometric + Bass Tuning', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.55, -0.45),
        factory
      )
    );
  }

  // 6. Left Earbud PCB
  {
    const group = new THREE.Group();
    group.position.set(leftPos.x + 0.03, leftPos.y - 0.36, leftPos.z);

    const pcbTex = createPcbTexture(maxAnisotropy, '#093424', '#16a34a', '#fbbf24');
    const flexPcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.11, 0.56, 0.04)),
      factory.texturedPbr(pcbTex, 0.4, 0.2)
    );
    flexPcb.rotation.z = 0.16;
    group.add(flexPcb);

    parts.push(
      finalizePart(
        {
          id: 'buds-left-pcb',
          layerIndex: 6,
          name: 'Left Folded Rigid-Flex Audio SoC PCB',
          category: 'Wearable Silicon',
          parentAssembly: 'Left Earbud',
          material: '6-Layer Rigid-Flex Polyimide + Bluetooth Audio SoC + Laser Antenna',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Executes real-time Bluetooth 5.x decoding, active noise cancellation FIR/IIR filtering, and power management inside the left stem.',
          workingPrinciple:
            'Wrapped rigid-flex origami ribbons allow chips, mic pads, and battery traces to pack vertically inside an 8 mm tube.',
          connectedTo:
            'Runs along the left stem linking the coin battery, top driver, microphones, and bottom pogo contacts.',
          engineeringImportance:
            'Sub-millisecond hardware ANC DSP latency cancels high-frequency cabin and street noise effectively.',
          realWorldApplications: ['Folded rigid-flex wearables', 'Ultra-low-latency ANC DSP'],
          engineeringExplanation:
            'Flexible polyimide sections bend tightly around circular battery capsules without breaking copper conductors.',
          failureModes: [
            'Torn polyimide neck crease during battery extraction',
            'Sweat ingress corrosion on unsealed board pads',
          ],
          technicalFacts: ['Folded 3D origami rigid-flex saves >40% internal bud volume'],
          teardownStepNote: 'Carefully unfold and withdraw the left rigid-flex SoC PCB out of the stem tube.',
          specs: [
            { label: 'Board Format', value: 'Origami Rigid-Flex Polyimide', basis: 'Illustrative Representation' },
            { label: 'Wireless Radio', value: 'Bluetooth 5.x Audio SoC', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.9, 0.62, 0.25),
        factory
      )
    );
  }

  // 7. Right Earbud PCB
  {
    const group = new THREE.Group();
    group.position.set(rightPos.x - 0.03, rightPos.y - 0.36, rightPos.z);

    const pcbTex = createPcbTexture(maxAnisotropy, '#093424', '#16a34a', '#fbbf24');
    const flexPcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.11, 0.56, 0.04)),
      factory.texturedPbr(pcbTex, 0.4, 0.2)
    );
    flexPcb.rotation.z = -0.16;
    group.add(flexPcb);

    parts.push(
      finalizePart(
        {
          id: 'buds-right-pcb',
          layerIndex: 7,
          name: 'Right Folded Rigid-Flex Audio SoC PCB',
          category: 'Wearable Silicon',
          parentAssembly: 'Right Earbud',
          material: '6-Layer Rigid-Flex Polyimide + Bluetooth Audio SoC + MEMS IMU',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Processes right-channel ANC, spatial audio head tracking via integrated IMU, and voice mic uplink.',
          workingPrinciple:
            'Fuses 6-axis head orientation data with left/right timing offsets to lock spatial soundstages smoothly relative to the user’s phone.',
          connectedTo:
            'Runs vertically down the right stem between the coin cell, speaker, and charging tip.',
          engineeringImportance:
            'Independent processing lets users wear either single bud solo while the other charges.',
          realWorldApplications: ['Spatial audio IMU earbuds', 'Mono hands-free headset mode'],
          engineeringExplanation:
            'Tiny ceramic/LDS Bluetooth antenna trace sits near the lower stem tip clear of head tissue absorption.',
          failureModes: [
            'Failed IMU spatial calibration after hard drop',
            'Broken mic trace on thin flex',
          ],
          technicalFacts: ['Dedicated head-tracking accelerometer/gyroscope enables spatial audio anchoring'],
          teardownStepNote: 'Withdraw the right rigid-flex audio PCB assembly from the right earbud stem.',
          specs: [
            { label: 'Board Format', value: 'Origami Rigid-Flex Polyimide', basis: 'Illustrative Representation' },
            { label: 'Extra Sensor', value: 'Integrated Head-Track IMU', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.9, 0.62, 0.25),
        factory
      )
    );
  }

  // 8. Earbud Batteries
  {
    const group = new THREE.Group();
    group.position.set(0, leftPos.y - 0.1, leftPos.z - 0.06);

    const cellMat = factory.metal(0xcbd5e1, 0.18, 0.96);
    for (const bx of [leftPos.x, rightPos.x]) {
      const coin = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.135, 0.135, 0.11, 22)),
        cellMat
      );
      coin.rotation.x = Math.PI / 2;
      coin.position.set(bx, 0, 0);
      group.add(coin);
    }

    parts.push(
      finalizePart(
        {
          id: 'buds-earbud-batteries',
          layerIndex: 8,
          name: 'Twin Miniature Coin / Pin Li-Ion Cells',
          category: 'Micro Energy Storage',
          parentAssembly: 'Earbud Pair',
          material: 'Stainless-Can Rechargeable Li-Ion Button Cells (~55 mAh Each)',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Stores energy inside each earbud to sustain 5–7 hours of ANC music and voice calls per charge cycle.',
          workingPrinciple:
            'Laser-welded stainless coin cans resist swelling far better than soft foil pouches in cramped curved cavities.',
          connectedTo:
            'Spot-welded nickel tabs connect each miniature cell to the stem rigid-flex BMS.',
          engineeringImportance:
            'Fast 10-minute rapid charge inside the case yields >1 hour playback due to low-impedance chemistry.',
          realWorldApplications: ['Coin-cell rechargeable wearables', 'Hearing aids & true wireless buds'],
          engineeringExplanation:
            'Rigid steel button cans keep outer earbud thickness sleek without risk of soft-pack bulging.',
          failureModes: [
            'Severe capacity fade after 400–600 deep daily discharge cycles',
            'Spot-weld tab snap on aggressive extraction',
          ],
          technicalFacts: ['Typical ~0.18–0.25 Wh miniature rechargeable coin/cylindrical Li-Ion cells'],
          teardownStepNote: 'Inspect the stainless-can miniature Li-Ion coin cells tucked behind each driver.',
          specs: [
            { label: 'Cell Packaging', value: 'Rigid Stainless Coin Can', basis: 'Illustrative Representation' },
            { label: 'Capacity Class', value: '~50–60 mAh Each (3.7 V)', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.35, -0.7),
        factory
      )
    );
  }

  // 9. Microphones (ANC & Voice)
  {
    const group = new THREE.Group();
    group.position.set(0, leftPos.y, leftPos.z);

    const micMat = factory.metal(0xd4af37, 0.2, 0.94);
    for (const bx of [leftPos.x, rightPos.x]) {
      for (const my of [-0.15, 0.16]) {
        const mic = new THREE.Mesh(
          factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.08, 0.05)),
          micMat
        );
        mic.position.set(bx, my, 0.2);
        group.add(mic);
      }
    }

    parts.push(
      finalizePart(
        {
          id: 'buds-mics',
          layerIndex: 9,
          name: 'Hybrid ANC & Beamforming Voice MEMS Microphones',
          category: 'Acoustic Sensing',
          parentAssembly: 'Earbud Pair',
          material: 'Dual Feedforward + Feedback + Voice Beamforming MEMS Capsules',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Samples external ambient street roar, internal ear-canal sound, and speech vibrations for Hybrid Active Noise Cancellation and clear calls.',
          workingPrinciple:
            'Feedforward exterior mics predict incoming noise while inward feedback mics verify error inside the ear canal in real time.',
          connectedTo:
            'Soldered directly to the stem and upper head flex pads behind wind-baffled grilles.',
          engineeringImportance:
            'Dual-mic spatial beamforming rejects nearby background chatter toward the user’s mouth.',
          realWorldApplications: ['Hybrid ANC headphones', 'Voice-isolating comms buds'],
          engineeringExplanation:
            'Adding an inward ear-canal mic enables automatic seal fit tests and live Adaptive Transparency.',
          failureModes: [
            'Whistling feedback squeal when external ANC mesh clogs with debris',
            'Moisture saturating sensitive MEMS diaphragm',
          ],
          technicalFacts: ['Three MEMS mics per bud (Feedforward, Feedback, Voice) are common in ANC models'],
          teardownStepNote: 'Locate the dual gold-canned MEMS microphones positioned at top head and lower stem ports.',
          specs: [
            { label: 'ANC Topology', value: 'Hybrid Feedforward + Feedback', basis: 'Verified Standard' },
            { label: 'Mic Tech', value: 'Digital PDM MEMS Array', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.15, 0.95),
        factory
      )
    );
  }

  // 10. Touch / Force Control Sensor
  {
    const group = new THREE.Group();
    group.position.set(0, leftPos.y - 0.38, leftPos.z + 0.08);

    const padMat = factory.metal(0x38bdf8, 0.25, 0.85);
    const lStrip = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.05, 0.28, 0.02)),
      padMat
    );
    lStrip.position.set(leftPos.x - 0.05, 0, 0);
    lStrip.rotation.z = 0.16;
    const rStrip = lStrip.clone();
    rStrip.position.set(rightPos.x + 0.05, 0, 0);
    rStrip.rotation.z = -0.16;
    group.add(lStrip, rStrip);

    parts.push(
      finalizePart(
        {
          id: 'buds-touch-sensor',
          layerIndex: 10,
          name: 'Stem Capacitive Touch & Force-Pinch Sensors',
          category: 'User Control',
          parentAssembly: 'Earbud Stems',
          material: 'Capacitive Copper Flex Foil + Strain-Gauge Force Pad',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Registers deliberate stem pinches for pause/skip and vertical thumb swipes for volume adjustment without jamming buds deeper into ears.',
          workingPrinciple:
            'Piezo-resistive strain foil detects micro-deflection pinch while interleaved capacitive pads sense finger swipe direction.',
          connectedTo:
            'Laminated inside flat outer stem walls and wired onto the stem rigid-flex PCB.',
          engineeringImportance:
            'Stem force-sensing avoids accidental pauses when adjusting earbud fit or resting on a pillow.',
          realWorldApplications: ['Zero-thump stem pinch controls', 'Capacitive swipe sliders'],
          engineeringExplanation:
            'A tiny internal speaker chirp synthesizes tactile click feedback instantaneously when a force pinch crosses threshold.',
          failureModes: [
            'Lost swipe sensitivity from hair moisture wetting stem capacitance',
            'Creased sensor trace after stem squeeze trauma',
          ],
          technicalFacts: ['Combines strain-gauge force pinch + capacitive swipe detection'],
          teardownStepNote: 'Examine the thin stem capacitive swipe and force-pinch flex strips inside both stems.',
          specs: [
            { label: 'Control Modes', value: 'Force Pinch + Capacitive Swipe', basis: 'Illustrative Representation' },
            { label: 'Placement', value: 'Outer Recessed Stem Flat', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.65, 0.9),
        factory
      )
    );
  }

  // 11. Earbud Charging Contacts
  {
    const group = new THREE.Group();
    group.position.set(0, 0.56, 0.05);

    for (const cx of [-0.54, 0.54]) {
      const capRing = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 16)),
        goldMat
      );
      capRing.position.set(cx, 0.14, 0);
      group.add(capRing);

      for (const px of [-0.04, 0.04]) {
        const pin = new THREE.Mesh(
          factory.trackDisposable(new THREE.CylinderGeometry(0.018, 0.018, 0.08, 10)),
          goldMat
        );
        pin.position.set(cx + px, -0.34, 0);
        group.add(pin);
      }
    }

    parts.push(
      finalizePart(
        {
          id: 'buds-charging-contacts',
          layerIndex: 11,
          name: 'Gold Stem Rings & Spring-Loaded Case Pogo Pins',
          category: 'Electrical Contact',
          parentAssembly: 'Charging Interface',
          material: 'Rhodium/Gold-Plated Brass Stem Rings + Spring Pogo Pins',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Transfers DC charging current and 1-wire UART case battery status automatically whenever buds drop into the case.',
          workingPrinciple:
            'Case well magnets pull each stem tightly down onto twin spring-loaded gold pogo pins contacting split concentric bottom stem rings.',
          connectedTo:
            'Bottom of both bud stems mate directly with dual spring pogo headers on the charging case PCB.',
          engineeringImportance:
            'Thick gold-over-nickel/rhodium plating resists corrosive human sweat acids inside damp wells.',
          realWorldApplications: ['Sweat-resistant pogo interconnects', 'Magnetic blind docking'],
          engineeringExplanation:
            'Voltage pulses across the 2 contacts carry bidirectional serial data so the phone pops up accurate bud + case percentages.',
          failureModes: [
            'Green copper salt oxidation bridging or blocking pin contact in left/right wells',
            'Stuck collapsed spring pogo pin inside bottom of case well',
          ],
          technicalFacts: ['Same 2-pin electrical path multiplexes DC charge current + UART telemetry'],
          teardownStepNote: 'Check the split stem contact rings and bottom-well spring-loaded pogo pins.',
          specs: [
            { label: 'Plating', value: 'Gold / Rhodium Sweat-Resistant', basis: 'Illustrative Representation' },
            { label: 'Pin Count', value: '2 Contacts Per Earbud', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.35, 0.5),
        factory
      )
    );
  }

  // 12. Charging Case Outer Housing & Lid (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.22, 0);

    const caseBody = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(1.98, 1.15, 0.82, 0.36, 0.06, 0.06)),
      shellMat
    );
    group.add(caseBody);

    // Molded inner well deck closing top of clamshell body cleanly
    const wellDeck = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(1.76, 0.14, 0.62, 0.24, 0.02, 0.02)),
      factory.mattePlastic(0xf1f5f9, 0.35)
    );
    wellDeck.position.set(0, 0.52, 0);
    group.add(wellDeck);

    // Hinged lid pivoted cleanly on the rear stainless spring hinge axis (z = -0.34, y = 0.56)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.56, -0.34);
    lidPivot.rotation.x = -0.28;
    const caseLid = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(1.98, 0.48, 0.82, 0.36, 0.06, 0.05)),
      shellMat
    );
    caseLid.position.set(0, 0.22, 0.34);
    lidPivot.add(caseLid);
    group.add(lidPivot);

    const ledDot = new THREE.Mesh(
      factory.trackDisposable(new THREE.SphereGeometry(0.028, 12, 12)),
      factory.emissive(0x10b981, 0x34d399, 1.4)
    );
    ledDot.position.set(0, 0.25, 0.42);
    group.add(ledDot);

    parts.push(
      finalizePart(
        {
          id: 'buds-case-housing',
          layerIndex: 12,
          name: 'Clamshell Charging Case Outer Shell & Lid',
          category: 'Case Enclosure',
          parentAssembly: 'Charging Case',
          material: 'Gloss Double-Wall Polycarbonate + Inner Well Liner + RGB Light Pipe',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Shields internal Li-Po pack and electronics from pocket coins/keys while providing instant snap-open one-handed access.',
          workingPrinciple:
            'Double-wall molded tray cradles left and right stems over charging pogo pins; a flush acrylic light-pipe relays charge status.',
          connectedTo:
            'Encloses the case PCB, battery, rear Qi coil, and dual-well inner insert around the hinged lid.',
          engineeringImportance:
            'Rounded pebble profile resists pocket snagging and survives repeated drop impacts.',
          realWorldApplications: ['Portable pocket power cradles', 'Double-wall molded enclosures'],
          engineeringExplanation:
            'A small flush rear pairing button lets users force Bluetooth discovery across new host devices.',
          failureModes: [
            'Cracked inner liner neck from drop while lid open',
            'Permanent pocket-lint discoloration inside hinge gaps',
          ],
          technicalFacts: ['Front optical light-pipe guides internal SMD RGB status LED flush to outer surface'],
          teardownStepNote: 'Separate the outer pebble clamshell case body and hinged top lid from the inner well assembly.',
          specs: [
            { label: 'Case Envelope', value: '~60 × 45 × 21 mm Class', basis: 'Approximate Dimension' },
            { label: 'Polymer', value: 'Double-Wall Gloss PC', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, -0.5, 0.85),
        factory
      )
    );
  }

  // 13. Charging Case PCB
  {
    const group = new THREE.Group();
    group.position.set(0, -0.35, 0.08);

    const pcbTex = createPcbTexture(maxAnisotropy, '#092e20', '#16a34a', '#fbbf24');
    const casePcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.42, 0.54, 0.04)),
      factory.texturedPbr(pcbTex, 0.4, 0.25)
    );
    group.add(casePcb);

    const usbc = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.12, 0.22)),
      factory.metal(0xcbd5e1, 0.2, 0.94)
    );
    usbc.position.set(0, -0.3, 0);
    group.add(usbc);

    parts.push(
      finalizePart(
        {
          id: 'buds-case-pcb',
          layerIndex: 13,
          name: 'Case BMS Motherboard & USB-C Charging Port',
          category: 'Case Power & Control',
          parentAssembly: 'Charging Case',
          material: 'FR-4 BMS PCB + 5V Boost Converter + Stainless USB-C Socket',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Manages USB-C / Qi battery charging, steps 3.7V up to 5V for earbud wells, and detects lid Hall-effect open/close events.',
          workingPrinciple:
            'When a tiny lid magnet pulls away from the board’s Hall sensor IC, the MCU wakes Bluetooth and broadcasts instant pairing popups.',
          connectedTo:
            'Screwed behind the front shell and connected to case Li-Po battery, Qi coil, bottom USB-C, and pogo pins.',
          engineeringImportance:
            'Over-voltage & thermistor protections prevent overheating during fast Qi + wired top-ups.',
          realWorldApplications: ['Smart portable BMS docks', 'Hall-effect lid wake triggers'],
          engineeringExplanation:
            'Bidirectional buck-boost converters seamlessly recharge the internal battery AND feed independent constant current to both buds.',
          failureModes: [
            'Failed USB-C ESD protection diode blocking wired charge',
            'Broken Hall lid sensor leaving buds connected inside closed pocket',
          ],
          technicalFacts: ['Hall-effect lid sensor triggers instant host wake on cover flip'],
          teardownStepNote: 'Unfasten the case PCB, inspect the bottom stainless USB-C socket, and unplug battery/Qi leads.',
          specs: [
            { label: 'Wired Input', value: 'USB Type-C (5 V Standard)', basis: 'Verified Standard' },
            { label: 'Lid Sensing', value: 'Hall-Effect Magnet Trigger', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.95, 0.45),
        factory
      )
    );
  }

  // 14. Charging Case Battery
  {
    const group = new THREE.Group();
    group.position.set(0, -0.25, -0.04);

    const battTex = createBatteryLabelTexture(
      maxAnisotropy,
      'CASE Li-PO 3.8V',
      '520 mAh · 1.98 Wh',
      'MULTI-CHARGE RESERVOIR',
      '#38bdf8'
    );
    const cell = new THREE.Mesh(
      createRoundedRectPlate(1.02, 0.72, 0.16, 0.05, 0.01, 0.01),
      factory.texturedPbr(battTex, 0.42, 0.12)
    );
    group.add(cell);

    parts.push(
      finalizePart(
        {
          id: 'buds-case-battery',
          layerIndex: 14,
          name: 'Charging Case Li-Polymer Battery Cell',
          category: 'Case Energy Storage',
          parentAssembly: 'Charging Case',
          material: 'Prismatic Li-Po Pouch Cell (~500–600 mAh) + NTC Lead',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Stores roughly 4× full recharge cycles for both earbuds (~24–30 total listening hours away from outlets).',
          workingPrinciple:
            'Central prismatic cell sits snug between the twin bud stem tubes inside the inner well structure.',
          connectedTo:
            'Plugged/soldered into the charging case BMS motherboard.',
          engineeringImportance:
            'Provides >8× the energy reservoir of both individual earbud coin cells combined.',
          realWorldApplications: ['Portable multi-cycle charging docks', 'Pocket Li-Po reservoirs'],
          engineeringExplanation:
            'Sandwiched tightly between the left and right bud charging wells to waste zero internal volume.',
          failureModes: [
            'Degraded charge retention after 2–3 years of constant top-off trickle charging',
            'Thermal swelling cracking outer plastic shell seams',
          ],
          technicalFacts: ['Provides ~3–4 complete earbud recharge cycles on the go'],
          teardownStepNote: 'Withdraw the central rectangular Li-Po battery cell nestled between both bud wells.',
          specs: [
            { label: 'Capacity Class', value: '~520 mAh (~2.0 Wh)', basis: 'Approximate Dimension' },
            { label: 'Recharge Cycles', value: '~3–4× Bud Refills', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.65, -0.45),
        factory
      )
    );
  }

  // 15. Case Wireless Charging Coil
  {
    const group = new THREE.Group();
    group.position.set(0, -0.25, -0.24);

    const coil = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.32, 0.036, 10, 32)),
      copperMat
    );
    group.add(coil);

    const ferrite = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.75, 0.72, 0.02)),
      factory.mattePlastic(0x111827, 0.7)
    );
    ferrite.position.z = 0.03;
    group.add(ferrite);

    parts.push(
      finalizePart(
        {
          id: 'buds-case-qi',
          layerIndex: 15,
          name: 'Case Qi Wireless Charging Coil & Ferrite Pad',
          category: 'Wireless Power',
          parentAssembly: 'Charging Case',
          material: 'Flat Spiral Litz Copper Winding + Sintered Ferrite Shield',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Enables cable-free Qi and magnetic puck wireless charging directly through the rear case wall.',
          workingPrinciple:
            'Induces 5W regulated power via resonant electromagnetic coupling while the ferrite sheet shields the adjacent Li-Po cell.',
          connectedTo:
            'Adhered inside the rear case shell wall and wired to the case BMS wireless receiver IC.',
          engineeringImportance:
            'Shielding prevents eddy currents from heating up the central lithium pouch.',
          realWorldApplications: ['Qi wireless charging pads', 'Compact inductive power links'],
          engineeringExplanation:
            'Pairs with rear alignment magnets inside the case back so magnetic watch chargers snap concentrically.',
          failureModes: [
            'Cracked ferrite shield reducing coupling efficiency and raising heat',
            'Detached copper coil ribbon pad',
          ],
          technicalFacts: ['Compatible with Qi WPC inductive charging transmitters'],
          teardownStepNote: 'Peel the spiral Qi wireless charging coil and black ferrite backing off the rear case shell.',
          specs: [
            { label: 'Standard', value: 'Qi Inductive Wireless (WPC)', basis: 'Verified Standard' },
            { label: 'Shielding', value: 'Sintered Ferrite Sheet', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.35, -1.05),
        factory
      )
    );
  }

  // 16. Hinge and Magnetic Lid Mechanism
  {
    const group = new THREE.Group();
    group.position.set(0, 0.34, -0.34);

    const hingePlate = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.88, 0.14, 0.12)),
      factory.metal(0xcbd5e1, 0.18, 0.95)
    );
    group.add(hingePlate);

    const springBar = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.035, 0.035, 0.72, 16)),
      darkMetal
    );
    springBar.rotation.z = Math.PI / 2;
    group.add(springBar);

    const magGeo = factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.06, 0.08));
    const magTransforms: InstanceTransform[] = [
      { x: -0.68, y: 0, z: 0.45 },
      { x: 0.68, y: 0, z: 0.45 },
      { x: -0.56, y: -0.22, z: 0.25 },
      { x: 0.56, y: -0.22, z: 0.25 },
    ];
    group.add(buildInstancedMesh(magGeo, factory.metal(0x94a3b8, 0.22, 0.94), magTransforms));

    parts.push(
      finalizePart(
        {
          id: 'buds-hinge-magnets',
          layerIndex: 16,
          name: 'Spring Clamshell Hinge & Neodymium Lid/Bud Magnets',
          category: 'Precision Mechanics',
          parentAssembly: 'Charging Case',
          material: 'MIM Stainless Steel Hinge + Helical Over-Center Spring + N52 Magnets',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Delivers crisp one-handed snap-open/snap-close lid bistability and pulls earbuds cleanly into charging pin alignment.',
          workingPrinciple:
            'An over-center torsion leaf/coil spring toggles between open detent and closed latch; opposing rim N52 magnets snap the lid shut cleanly.',
          connectedTo:
            'Anchored across the rear upper spine of the charging case body and top lid.',
          engineeringImportance:
            'Precision stainless MIM hinge survival rate exceeds 50,000 satisfying fidget flips.',
          realWorldApplications: ['Bistable over-center hinges', 'Self-aligning magnetic wells'],
          engineeringExplanation:
            'Even when shaken upside down, paired N52 magnets inside each bud stem and well keep earbuds securely pinned.',
          failureModes: [
            'Wobbly loose lid from worn stainless hinge pin tolerance',
            'Broken over-center spring leaf making lid flop freely',
          ],
          technicalFacts: ['Metal-Injection-Molded (MIM) stainless hinge resists torsion twisting'],
          teardownStepNote: 'Inspect the precision stainless clamshell spring hinge and N52 magnetic latch array.',
          specs: [
            { label: 'Hinge Metallurgy', value: 'MIM Stainless Steel', basis: 'Illustrative Representation' },
            { label: 'Magnets', value: 'N52 Lid + Bud Dock Array', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.45, -0.95),
        factory
      )
    );
  }

  return {
    id: 'earbuds',
    name: 'Wireless Earbuds & Charging Case',
    subtitle: '16 Component Groups · Hybrid ANC Buds · Origami Rigid-Flex & Qi Case',
    classification: {
      modelClass: 'True-Wireless ANC Earbuds & Charging Case System',
      representationNotice: '16 separately selectable left/right earbud acoustic, silicon, battery, and clamshell case modules.',
      approximateDimensions: 'Scaled ~2.5× studio clarity for sub-millimeter drivers, rigid-flex stems, and coin cells.',
      verifiedStandards: 'Bluetooth 5.x Audio, USB Type-C 5V Input, Qi Inductive Wireless Charging, Hybrid ANC.',
      illustrativeNote: 'Origami stem rigid-flex, MIM spring hinge, and 11 mm dynamic transducers illustrate modern TWS design.',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.1, 2.75, 4.1),
    defaultCameraTarget: new THREE.Vector3(0, 1.85, 0),
    dispose: () => factory.disposeAll(),
  };
}
