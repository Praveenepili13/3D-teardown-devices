import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createControllerBodyShape,
  createRoundedRectPlate,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import { createBatteryLabelTexture, createPcbTexture } from '../textures';

export function buildController(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 2.0, 0);

  const parts: BuiltPart[] = [];
  const bodyShape = createControllerBodyShape();

  // 1. Matte Top Faceplate Shell + Menu Pills (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.24, 0);

    const topGeo = factory.trackDisposable(
      new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.2,
        bevelEnabled: true,
        bevelSize: 0.06,
        bevelThickness: 0.06,
        bevelSegments: 4,
        curveSegments: 24,
      })
    );
    topGeo.rotateX(-Math.PI / 2);
    topGeo.center();
    group.add(new THREE.Mesh(topGeo, factory.mattePlastic(0xe2e8f0, 0.42)));

    const trimGeo = createRoundedRectPlate(0.95, 0.56, 0.05, 0.08, 0.01, 0.01);
    trimGeo.rotateX(-Math.PI / 2);
    const trimMesh = new THREE.Mesh(trimGeo, factory.mattePlastic(0x1e293b, 0.35));
    trimMesh.position.set(0, 0.14, -0.46);
    group.add(trimMesh);

    const ledStrip = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.76, 0.018, 0.03)),
      factory.emissive(0x38bdf8, 0x0ea5e9, 0.85)
    );
    ledStrip.position.set(0, 0.165, -0.18);
    group.add(ledStrip);

    // Create / Options micro-buttons & center Home emblem button
    const microMat = factory.mattePlastic(0x475569, 0.35);
    for (const bx of [-0.62, 0.62]) {
      const pill = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.04, 0.16)),
        microMat
      );
      pill.position.set(bx, 0.16, -0.58);
      group.add(pill);
    }

    const homeBtn = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 20)),
      factory.mattePlastic(0x0f172a, 0.28)
    );
    homeBtn.position.set(0, 0.15, 0.2);
    group.add(homeBtn);

    const ringMat = factory.metal(0x334155, 0.25, 0.85);
    for (const sx of [-0.62, 0.62]) {
      const ring = new THREE.Mesh(
        factory.trackDisposable(new THREE.TorusGeometry(0.28, 0.024, 12, 32)),
        ringMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(sx, 0.16, 0.24);
      group.add(ring);
    }

    parts.push(
      finalizePart(
        {
          id: 'ctrl-top-shell',
          layerIndex: 1,
          name: 'Ergonomic Top Faceplate',
          category: 'Exterior Shell',
          material: 'Matte ABS/Polycarbonate + Capacitive Touchpad',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Forms upper palm-rest contours, houses the capacitive touchpad and lightbar diffuser, and guides thumbsticks via POM anti-friction rings.',
          workingPrinciple:
            'Snap-fit polycarbonate clips interlock around a sculpted perimeter seam while low-friction POM gimbal collars prevent stick shaft galling.',
          connectedTo:
            'Mates flush onto the lower textured nylon housing and connects the touchpad module via an FFC flex cable to the main PCB.',
          engineeringImportance:
            'Provides palm ergonomic symmetry and seals internal Hall sensors against skin oils and dust.',
          failureModes: [
            'Broken snap-fit clips along handle horns during aggressive spudger prying',
            'Cracked touchpad flex ribbon when lifting shell past 45°',
          ],
          technicalFacts: [
            'Anti-friction POM rings wear far slower than painted ABS under circular stick sweeps',
            'Lightbar diffuser guides side-firing RGB LEDs around the capacitive pad gap',
          ],
          teardownStepNote:
            'Unclip the front decorative trim cover, remove hidden faceplate screws, and separate the upper shell carefully over the touchpad flex.',
          specs: [
            { label: 'Polymer', value: 'ABS + 15% Glass Fiber', basis: 'Verified Standard' },
            { label: 'Touchpad', value: '2-Point Capacitive', basis: 'Illustrative Representation' },
            { label: 'Surface Finish', value: 'VDI-24 Micro-Texture', basis: 'Verified Standard' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 1.8, 0),
        factory
      )
    );
  }

  // 2. Dual Hall-Effect Thumbsticks + Daughterboards + L3/R3 Tact Switches
  {
    const group = new THREE.Group();
    group.position.set(0, 0.16, 0.24);

    const rubberMat = factory.rubber(0x0f172a, 0.92);
    const domeMat = factory.mattePlastic(0x1e293b, 0.45);
    const gimbalMat = factory.metal(0x94a3b8, 0.28, 0.92);
    const sensorMat = factory.mattePlastic(0x0369a1, 0.35);
    const pinMat = factory.metal(0xfbbf24, 0.2, 0.96);

    const pinTransforms: InstanceTransform[] = [];

    for (const sx of [-0.62, 0.62]) {
      const stickUnit = new THREE.Group();
      stickUnit.position.set(sx, 0, 0);

      const dome = new THREE.Mesh(
        factory.trackDisposable(
          new THREE.SphereGeometry(0.22, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5)
        ),
        domeMat
      );
      dome.position.y = 0.04;
      stickUnit.add(dome);

      const shaft = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.065, 0.075, 0.24, 20)),
        domeMat
      );
      shaft.position.y = 0.22;
      stickUnit.add(shaft);

      const capRim = new THREE.Mesh(
        factory.trackDisposable(new THREE.TorusGeometry(0.18, 0.036, 12, 28)),
        rubberMat
      );
      capRim.rotation.x = Math.PI / 2;
      capRim.position.y = 0.34;
      stickUnit.add(capRim);

      const capCenter = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.17, 0.15, 0.04, 24)),
        rubberMat
      );
      capCenter.position.y = 0.33;
      stickUnit.add(capCenter);

      const gimbal = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.18, 0.32)),
        gimbalMat
      );
      gimbal.position.y = -0.05;
      stickUnit.add(gimbal);

      // Dual X/Y magnetic Hall sensor housings + L3/R3 click switch
      const hallX = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.06, 0.14, 0.18)),
        sensorMat
      );
      hallX.position.set(0.18, -0.05, 0);
      stickUnit.add(hallX);

      const hallY = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.14, 0.06)),
        sensorMat
      );
      hallY.position.set(0, -0.05, 0.18);
      stickUnit.add(hallY);

      const tactL3 = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.08, 0.08)),
        factory.metal(0xcbd5e1, 0.2, 0.9)
      );
      tactL3.position.set(-0.18, -0.08, -0.1);
      stickUnit.add(tactL3);

      // Gold solder pins underneath gimbal
      for (let p = 0; p < 6; p++) {
        pinTransforms.push({
          x: sx - 0.12 + (p % 3) * 0.12,
          y: -0.17,
          z: p < 3 ? -0.12 : 0.12,
        });
      }

      group.add(stickUnit);
    }

    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 8)),
        pinMat,
        pinTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'ctrl-thumbsticks',
          layerIndex: 2,
          name: 'Dual Hall-Effect Thumbsticks',
          category: 'Analog Input',
          material: 'TPE Overmold + Magnetic Hall Gimbals',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Tracks 360° dual-axis deflection contactlessly via neodymium magnets, dual X/Y Hall-effect sensors, L3/R3 tactile switches, and 12 gold solder pins.',
          workingPrinciple:
            'Pivoting the stick tilts diametric magnets past stationary X/Y Hall linear sensors, generating drift-free orthogonal voltage sine curves proportional to flux angle.',
          connectedTo:
            'Through-hole soldered via 12 gold pins directly onto the main controller PCB with L3/R3 vertical push click switches integrated on each frame.',
          engineeringImportance:
            'Eliminates wiper abrasion found in carbon-film potentiometers, permanently preventing progressive stick drift.',
          failureModes: [
            'Weakened torsion centering spring causing mechanical deadzone slop',
            'Worn TPE thumbcap rubber grip peeling after heavy thumb torsion',
          ],
          technicalFacts: [
            'Zero physical contact between magnet rotor and Hall IC enables >10M cycle durability',
            '12-bit ADC quantization yields 4,096 distinct positional counts per axis',
          ],
          teardownStepNote:
            'Pull the TPE mushroom caps straight off both gimbal shafts and inspect the dual orthogonal Hall sensors and soldered base pins.',
          specs: [
            { label: 'Resolution', value: '12-Bit (4,096 Steps)', basis: 'Verified Standard' },
            { label: 'Centering Spring', value: '~0.65 N Linear Return', basis: 'Approximate Dimension' },
            { label: 'Rated Life', value: '10M Full Cycles', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.25, 0.45),
        factory
      )
    );
  }

  // 3. Action Buttons, D-Pad, Silicone Conductive Membranes & Bumpers
  {
    const group = new THREE.Group();
    group.position.set(0, 0.24, -0.15);

    const buttonBaseMat = factory.mattePlastic(0x1e293b, 0.35);
    const dpadMat = factory.mattePlastic(0x0f172a, 0.38);
    const siliconeMat = factory.glass(0x94a3b8, 0.48, 1.42);

    const abxyOffsets: Array<[number, number, number]> = [
      [1.08, -0.18, 0x34d399],
      [1.28, -0.36, 0xf43f5e],
      [0.88, -0.36, 0x38bdf8],
      [1.08, -0.54, 0xfbbf24],
    ];

    for (const [bx, bz, accentHex] of abxyOffsets) {
      const cap = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 24)),
        buttonBaseMat
      );
      cap.position.set(bx, 0.12, bz);
      group.add(cap);

      const jewel = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 24)),
        factory.emissive(accentHex, accentHex, 0.35)
      );
      jewel.position.set(bx, 0.195, bz);
      group.add(jewel);
    }

    // Translucent silicone conductive dome membranes beneath ABXY & D-pad
    for (const mx of [-1.08, 1.08]) {
      const membrane = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.32, 0.34, 0.035, 24)),
        siliconeMat
      );
      membrane.position.set(mx, 0.01, -0.36);
      group.add(membrane);
    }

    const dpadH = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.48, 0.11, 0.16)),
      dpadMat
    );
    dpadH.position.set(-1.08, 0.12, -0.36);
    group.add(dpadH);

    const dpadV = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.11, 0.48)),
      dpadMat
    );
    dpadV.position.set(-1.08, 0.12, -0.36);
    group.add(dpadV);

    for (const side of [-1, 1]) {
      const bumper = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.74, 0.12, 0.22)),
        factory.mattePlastic(0x334155, 0.4)
      );
      bumper.position.set(side * 1.05, 0.04, -0.82);
      bumper.rotation.y = side * -0.18;
      group.add(bumper);
    }

    parts.push(
      finalizePart(
        {
          id: 'ctrl-buttons',
          layerIndex: 3,
          name: 'Action Buttons, D-Pad & Membranes',
          category: 'Digital Input',
          material: 'Double-Shot Polycarbonate + Silicone Domes',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Transmits crisp 0.7 mm actuation through translucent elastomer conductive dome membranes onto gold interdigitated PCB contacts.',
          workingPrinciple:
            'Depressing a keyed action plunger collapses a buckled silicone dome wall, pressing its conductive carbon pill onto interlaced gold PCB traces.',
          connectedTo:
            'Aligned by guide ribs in the midframe and presses directly against gold carbon-pill pads on the main logic PCB.',
          engineeringImportance:
            'Provides crisp snap-ratio tactile hysteresis while cushioning millions of thumb impacts silently.',
          failureModes: [
            'Torn silicone dome skirt causing mushy non-returning buttons',
            'Oxidized carbon pill dust increasing switch contact resistance',
          ],
          technicalFacts: [
            'Double-shot molding injects two polymer colors so legends never rub off',
            'Cross-shaped D-pad pivots on a central fulcrum ball to block accidental opposite-axis presses',
          ],
          teardownStepNote:
            'Lift the silicone conductive rubber dome membranes, the L1/R1 bumpers, and the keyed ABXY + D-pad button clusters.',
          specs: [
            { label: 'Actuation Force', value: '~55 gf Tactile Peak', basis: 'Approximate Dimension' },
            { label: 'Dome Material', value: 'Conductive Silicone', basis: 'Verified Standard' },
            { label: 'Legend Molding', value: 'Double-Shot Polycarbonate', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.95, -0.45),
        factory
      )
    );
  }

  // 4. Main Logic PCB + 40 Instanced SMD Passives + ZIF Ribbon Connectors + Screws
  {
    const group = new THREE.Group();
    group.position.set(0, 0.02, -0.12);

    const pcbTex = createPcbTexture(maxAnisotropy, '#0e2238', '#24588a', '#fbbf24');
    const pcbGeo = createRoundedRectPlate(2.4, 1.15, 0.036, 0.12, 0.004, 0.004);
    pcbGeo.rotateX(-Math.PI / 2);
    group.add(new THREE.Mesh(pcbGeo, factory.texturedPbr(pcbTex, 0.46, 0.18)));

    const chipMat = factory.mattePlastic(0x090d14, 0.28);
    const mcu = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.035, 0.32)),
      chipMat
    );
    mcu.position.set(0, 0.032, 0.05);
    group.add(mcu);

    const imu = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.026, 0.14)),
      chipMat
    );
    imu.position.set(-0.35, 0.028, 0.25);
    group.add(imu);

    const dac = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.15, 0.024, 0.15)),
      chipMat
    );
    dac.position.set(0.36, 0.028, 0.25);
    group.add(dac);

    const usbC = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.09, 0.2)),
      factory.metal(0xcbd5e1, 0.22, 0.94)
    );
    usbC.position.set(0, 0.045, -0.52);
    group.add(usbC);

    // 40 Instanced SMD ceramic caps & resistors around MCU
    const smdTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 40; i++) {
      const col = i % 10;
      const row = Math.floor(i / 10);
      smdTransforms.push({
        x: -0.55 + col * 0.12,
        y: 0.025,
        z: -0.32 + row * 0.1,
        ry: (i % 2) * (Math.PI / 2),
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.035, 0.015, 0.018)),
        factory.mattePlastic(0xb45309, 0.4),
        smdTransforms
      )
    );

    // 8 Instanced PCB mounting screws
    const screwTransforms: InstanceTransform[] = [
      { x: -1.08, y: 0.026, z: -0.45 },
      { x: 1.08, y: 0.026, z: -0.45 },
      { x: -1.08, y: 0.026, z: 0.45 },
      { x: 1.08, y: 0.026, z: 0.45 },
      { x: -0.42, y: 0.026, z: -0.48 },
      { x: 0.42, y: 0.026, z: -0.48 },
      { x: 0, y: 0.026, z: 0.46 },
      { x: 0, y: 0.026, z: -0.28 },
    ];
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.026, 0.026, 0.018, 12)),
        factory.metal(0xe2e8f0, 0.2, 0.95),
        screwTransforms
      )
    );

    const goldMat = factory.metal(0xfbbf24, 0.2, 0.96);
    for (const side of [-1.05, 1.05]) {
      const pad = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.16, 0.16, 0.012, 16)),
        goldMat
      );
      pad.position.set(side, 0.022, -0.18);
      group.add(pad);
    }

    parts.push(
      finalizePart(
        {
          id: 'ctrl-pcb',
          layerIndex: 4,
          name: 'Controller Main Logic PCB',
          category: 'Electronics & Wireless',
          material: '4-Layer FR-4 + ENIG Gold Pads',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Processes 1,000 Hz USB-C/Bluetooth telemetry, 6-axis gyro sensing, audio DAC output, and 40 SMD power/filtering micro-components.',
          workingPrinciple:
            'An ARM MCU polls button matrices, Hall ADCs, and the MEMS 6-axis gyroscope every millisecond, packetizing HID reports over USB-C or 2.4 GHz Bluetooth.',
          connectedTo:
            'Screwed across 8 mounting points in the midframe and bridged via solderless spring contacts / ZIF ribbons to triggers, motors, and battery.',
          engineeringImportance:
            'Consolidates low-latency wireless RF, audio codec, haptic DSP, and battery charging into one balanced central plane.',
          failureModes: [
            'Sheared USB-C SMD pads from cable tug during wired play',
            'Damaged charge IC (BQ-series) from non-compliant high-voltage fast chargers',
          ],
          technicalFacts: [
            'MEMS IMU fuses 3-axis angular velocity and 3-axis gravity vectors for gyro aim',
            'ENIG gold button contact fingers resist fretting corrosion over long idle storage',
          ],
          teardownStepNote:
            'Unscrew the 8 PCB retention screws, release the trigger ZIF ribbons, and lift the 4-layer logic board free.',
          specs: [
            { label: 'Polling Rate', value: 'Up to 1,000 Hz USB-C', basis: 'Verified Standard' },
            { label: 'Motion IMU', value: '6-Axis MEMS Gyro/Accel', basis: 'Verified Standard' },
            { label: 'Micro-Passives', value: '40× SMD + 8× Mount Screws', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.25, 0),
        factory
      )
    );
  }

  // 5. Asymmetric ERM Haptic Motors + Adaptive Trigger Worm-Gear Actuators
  {
    const group = new THREE.Group();
    group.position.set(0, -0.06, 0.42);

    const motorCanMat = factory.metal(0x94a3b8, 0.3, 0.92, 0.5);
    const brassWeightMat = factory.metal(0xd97706, 0.24, 0.95);
    const wireMat = factory.rubber(0xef4444, 0.8);

    const specs: Array<{ x: number; rotZ: number; rings: number }> = [
      { x: -1.25, rotZ: -0.35, rings: 5 },
      { x: 1.25, rotZ: 0.35, rings: 2 },
    ];

    for (const { x, rotZ, rings } of specs) {
      const motor = new THREE.Group();
      motor.position.set(x, 0, 0);
      motor.rotation.set(0.65, 0, rotZ);

      motor.add(
        new THREE.Mesh(
          factory.trackDisposable(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 24)),
          motorCanMat
        )
      );

      const shaft = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 12)),
        motorCanMat
      );
      shaft.position.y = -0.32;
      motor.add(shaft);

      const weight = new THREE.Mesh(
        factory.trackDisposable(
          new THREE.CylinderGeometry(0.21, 0.21, 0.045 * rings, 20, 1, false, 0, Math.PI)
        ),
        brassWeightMat
      );
      weight.position.y = -0.32;
      motor.add(weight);

      const lead = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 8)),
        wireMat
      );
      lead.position.set(0.05, 0.26, 0);
      motor.add(lead);

      group.add(motor);
    }

    // Dual Adaptive Trigger Micro-Gearboxes positioned behind shoulder triggers
    for (const side of [-1, 1]) {
      const gearbox = new THREE.Group();
      gearbox.position.set(side * 1.05, 0.06, -1.12);

      const housing = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.16, 0.24)),
        factory.mattePlastic(0x334155, 0.45)
      );
      gearbox.add(housing);

      const microMotor = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.065, 0.065, 0.2, 16)),
        motorCanMat
      );
      microMotor.rotation.z = Math.PI / 2;
      microMotor.position.set(side * -0.1, 0.04, 0.05);
      gearbox.add(microMotor);

      group.add(gearbox);
    }

    parts.push(
      finalizePart(
        {
          id: 'ctrl-motors',
          layerIndex: 5,
          name: 'ERM Rumble & Trigger Actuators',
          category: 'Haptic Feedback',
          material: 'Steel DC Cans + Brass Weights + Worm Gears',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Combines asymmetric low/high-frequency grip rumble motors with motorized worm-gear adaptive trigger resistance assemblies.',
          workingPrinciple:
            'Spinning eccentric semicircular brass counterweights create centrifugal grip vibrations, while tiny worm-gear DC motors drive cams against L2/R2 trigger springs.',
          connectedTo:
            'Nested inside sculpted grip pockets and driven by dual H-bridge MOSFET drivers via soldered red/black leads and trigger flexes.',
          engineeringImportance:
            'Asymmetric left/right mass sizes allow independent low-frequency explosions (18 g) and crisp high-frequency textures (7 g).',
          failureModes: [
            'Broken stranded motor wire solder joints inside vibrating grip shells',
            'Stripped polyacetal worm gear tooth on adaptive trigger block',
          ],
          technicalFacts: [
            'Worm gearing locks trigger resistance position mechanically without burning continuous coil current',
            'Encoder potentiometers track exact cam angle for variable recoil wall positions',
          ],
          teardownStepNote:
            'Desolder or unclip the left/right haptic motor leads and lift both grip rumble cans plus the upper adaptive trigger gearboxes.',
          specs: [
            { label: 'Left / Right Mass', value: '~18.4 g / ~7.2 g Asymmetric', basis: 'Approximate Dimension' },
            { label: 'Trigger Actuators', value: '2× Micro Worm-Gear DC', basis: 'Illustrative Representation' },
            { label: 'Drive Rail', value: '3.6 V H-Bridge PWM', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.45, 0.72),
        factory
      )
    );
  }

  // 6. Li-Po Battery Pack + Cradle
  {
    const group = new THREE.Group();
    group.position.set(0, -0.1, -0.05);

    const batTex = createBatteryLabelTexture(
      maxAnisotropy,
      'LI-PO CELL',
      '3.65V · 1,560 mAh',
      '5.70 Wh · JST-PH 3-PIN',
      '#fbbf24'
    );
    const cellMesh = new THREE.Mesh(
      createRoundedRectPlate(1.05, 0.65, 0.16, 0.05, 0.01, 0.01),
      factory.mattePlastic(0x1e293b, 0.48)
    );
    cellMesh.rotation.x = Math.PI / 2;
    group.add(cellMesh);

    const label = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.92, 0.54)),
      factory.texturedPbr(batTex, 0.4, 0.15)
    );
    label.rotation.x = -Math.PI / 2;
    label.position.y = 0.083;
    group.add(label);

    const jst = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.08, 0.14)),
      factory.mattePlastic(0xf8fafc, 0.4)
    );
    jst.position.set(0.32, 0.04, -0.38);
    group.add(jst);

    parts.push(
      finalizePart(
        {
          id: 'ctrl-battery',
          layerIndex: 6,
          name: '1,560 mAh Li-Po Battery Pack',
          category: 'Power Module',
          material: 'Hard-Shell Polymer Cell + JST-PH Harness',
          accuracyTag: 'Approximate Dimension',
          engineeringFunction:
            'Supplies up to 14 hours of wireless play and surge current to both grip motors and trigger gearboxes via a thermostatic 3-wire harness.',
          workingPrinciple:
            'Three-lead JST-PH wiring delivers +/- DC power alongside a 10 kΩ NTC thermistor signal that halts fast charging if cell temperature exceeds 45 °C.',
          connectedTo:
            'Rests in a molded midframe cradle above the PCB and plugs cleanly into a white 3-pin JST-PH PCB socket.',
          engineeringImportance:
            'Hard-shell plastic carrier prevents puncture damage from nearby motor vibrations and trigger linkage screws.',
          failureModes: [
            'Capacity fade (<50% runtime) after 500 full charge-discharge cycles',
            'Swollen internal cell pushing apart lower grip seam',
          ],
          technicalFacts: [
            'NTC thermistor third wire prevents thermal runaway when charging indoors',
            'Modular JST plug makes battery replacement a tool-free 2-minute swap once open',
          ],
          teardownStepNote:
            'Unplug the white 3-pin JST-PH battery connector vertically using plastic tweezers and lift out the encased Li-Po pack.',
          specs: [
            { label: 'Capacity', value: '~1,560 mAh / 5.7 Wh', basis: 'Approximate Dimension' },
            { label: 'Runtime', value: '12–14 Hours Class', basis: 'Illustrative Representation' },
            { label: 'Connector', value: '3-Pin JST-PH (NTC)', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.95, -0.35),
        factory
      )
    );
  }

  // 7. Bottom Housing, Triggers & 12 Brass Threaded Inserts (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.22, 0);

    const botGeo = factory.trackDisposable(
      new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelSize: 0.06,
        bevelThickness: 0.06,
        bevelSegments: 4,
        curveSegments: 24,
      })
    );
    botGeo.rotateX(-Math.PI / 2);
    botGeo.center();
    group.add(new THREE.Mesh(botGeo, factory.mattePlastic(0x1e293b, 0.65)));

    const triggerMat = factory.mattePlastic(0x0f172a, 0.36);
    for (const side of [-1, 1]) {
      const trig = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.56, 0.2, 0.34)),
        triggerMat
      );
      trig.position.set(side * 1.05, 0.08, -0.82);
      trig.rotation.x = -0.32;
      trig.rotation.y = side * -0.18;
      group.add(trig);
    }

    // 12 Instanced brass heat-set inserts + Torx housing screws
    const insertTransforms: InstanceTransform[] = [
      { x: -1.42, y: 0.1, z: -0.95 },
      { x: 1.42, y: 0.1, z: -0.95 },
      { x: -1.45, y: 0.1, z: -0.1 },
      { x: 1.45, y: 0.1, z: -0.1 },
      { x: -1.35, y: 0.1, z: 0.72 },
      { x: 1.35, y: 0.1, z: 0.72 },
      { x: -0.5, y: 0.1, z: 0.2 },
      { x: 0.5, y: 0.1, z: 0.2 },
      { x: -0.6, y: 0.1, z: -0.6 },
      { x: 0.6, y: 0.1, z: -0.6 },
      { x: 0, y: 0.1, z: 0.25 },
      { x: 0, y: 0.1, z: -0.7 },
    ];
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 12)),
        factory.metal(0xd97706, 0.25, 0.94),
        insertTransforms
      )
    );

    // Underside external Torx case screws + recessed firmware reset pinhole + regulatory badge
    const bottomBadge = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.9, 0.36)),
      factory.mattePlastic(0x0f172a, 0.48)
    );
    bottomBadge.rotation.x = Math.PI / 2;
    bottomBadge.position.set(0, -0.115, 0.04);
    group.add(bottomBadge);

    const resetHole = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 12)),
      factory.metal(0x94a3b8, 0.25, 0.9)
    );
    resetHole.position.set(0.32, -0.115, -0.22);
    group.add(resetHole);

    const rearScrews: InstanceTransform[] = [
      { x: -1.42, y: -0.115, z: -0.92 },
      { x: 1.42, y: -0.115, z: -0.92 },
      { x: -1.32, y: -0.115, z: 0.72 },
      { x: 1.32, y: -0.115, z: 0.72 },
    ];
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.025, 0.025, 0.014, 6)),
        factory.metal(0xcbd5e1, 0.22, 0.95),
        rearScrews
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'ctrl-bottom-shell',
          layerIndex: 7,
          name: 'Textured Lower Chassis & Triggers',
          category: 'Structural Enclosure',
          material: 'Micro-Textured Nylon + Brass Inserts',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Anchors the haptic motors, houses the rear firmware reset pinhole and Torx fasteners, and pivots the L2/R2 analog triggers.',
          workingPrinciple:
            'Threaded brass heat-set inserts absorb repeated assembly torque without stripping thermoplastic bosses while hinged triggers pivot smoothly over Hall magnets.',
          connectedTo:
            'Fastens upward into the faceplate and supports both grip rumble motors, battery tray, and L2/R2 return springs.',
          engineeringImportance:
            'Micro-textured grip contours prevent hand slip under high tension while rear reset access allows hardware MCU recovery.',
          failureModes: [
            'Snapped L2/R2 hinge axle pin from controller drop onto trigger corners',
            'Fatigued torsion return spring losing crisp trigger rebound',
          ],
          technicalFacts: [
            'Micro-dot surface molding increases dry palm friction without sticky rubber coatings',
            'Heat-set brass bosses withstand 4× higher clamp torque than self-tapping plastic screws',
          ],
          teardownStepNote:
            'Rotate to Bottom View to inspect the rear reset pinhole, regulatory plate, and 4 Torx shell screws holding the lower housing.',
          specs: [
            { label: 'Grip Pattern', value: 'Laser-Etched Micro-Dot', basis: 'Verified Standard' },
            { label: 'Trigger Travel', value: '~8.5 mm Linear Hall', basis: 'Approximate Dimension' },
            { label: 'Mounting Bosses', value: '12× Brass Heat-Set', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, -1.65, 0),
        factory
      )
    );
  }

  for (const p of parts) {
    root.add(p.group);
  }

  return {
    id: 'controller',
    name: 'Gaming Controller',
    subtitle: 'Dual-Haptic Ergonomic Architecture',
    classification: {
      modelClass: 'Wireless Haptic Gamepad Assembly',
      representationNotice: 'Illustrative engineering cutaway combining Hall-effect gimbals and adaptive triggers',
      approximateDimensions: 'Chassis ~160 × 106 × 66 mm',
      verifiedStandards: 'Hall-Effect Analog Sensing · USB-C 1 kHz HID · JST-PH 3-Pin NTC Battery',
      illustrativeNote: 'Internal trigger gearbox and SMD passives represent standard topology',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(2.8, 3.85, 4.15),
    defaultCameraTarget: new THREE.Vector3(0, 2.0, 0),
    dispose: () => factory.disposeAll(),
  };
}
