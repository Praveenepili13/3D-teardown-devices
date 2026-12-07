import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import { createControllerBodyShape, createRoundedRectPlate } from '../geometryHelpers';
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

  // 1. Matte Top Faceplate Shell (Shell)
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

    const shellMat = factory.mattePlastic(0xe2e8f0, 0.42);
    const shellMesh = new THREE.Mesh(topGeo, shellMat);
    group.add(shellMesh);

    // Dark center touchpad / lightbar trim
    const trimGeo = createRoundedRectPlate(0.95, 0.56, 0.05, 0.08, 0.01, 0.01);
    trimGeo.rotateX(-Math.PI / 2);
    const trimMesh = new THREE.Mesh(trimGeo, factory.mattePlastic(0x1e293b, 0.35));
    trimMesh.position.set(0, 0.14, -0.46);
    group.add(trimMesh);

    // Subtle cyan LED status strip
    const ledStrip = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.76, 0.018, 0.03)),
      factory.emissive(0x38bdf8, 0x0ea5e9, 0.85)
    );
    ledStrip.position.set(0, 0.165, -0.18);
    group.add(ledStrip);

    // Anti-friction thumbstick bezel rings
    const ringMat = factory.metal(0x334155, 0.25, 0.85);
    const leftRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.28, 0.024, 12, 32)),
      ringMat
    );
    leftRing.rotation.x = Math.PI / 2;
    leftRing.position.set(-0.62, 0.16, 0.24);
    group.add(leftRing);

    const rightRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.28, 0.024, 12, 32)),
      ringMat
    );
    rightRing.rotation.x = Math.PI / 2;
    rightRing.position.set(0.62, 0.16, 0.24);
    group.add(rightRing);

    parts.push(
      finalizePart(
        {
          id: 'ctrl-top-shell',
          layerIndex: 1,
          name: 'Ergonomic Top Faceplate',
          category: 'Exterior Shell',
          material: 'Matte ABS/Polycarbonate + Capacitive Touchpad',
          engineeringFunction:
            'Forms the upper palm-rest contours, houses the capacitive central touchpad, and guides thumbstick travel via POM anti-friction rings.',
          specs: [
            { label: 'Polymer', value: 'ABS + 15% Glass Fiber' },
            { label: 'Touchpad', value: '2-Point Capacitive' },
            { label: 'Surface Finish', value: 'VDI-24 Fine Texture' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 1.8, 0),
        factory
      )
    );
  }

  // 2. Dual Hall-Effect Thumbsticks
  {
    const group = new THREE.Group();
    group.position.set(0, 0.16, 0.24);

    const rubberMat = factory.rubber(0x0f172a, 0.92);
    const domeMat = factory.mattePlastic(0x1e293b, 0.45);
    const gimbalMat = factory.metal(0x94a3b8, 0.28, 0.92);
    const sensorMat = factory.mattePlastic(0x0369a1, 0.35);

    const stickPositions = [-0.62, 0.62];
    for (const sx of stickPositions) {
      const stickUnit = new THREE.Group();
      stickUnit.position.set(sx, 0, 0);

      // Dome base
      const dome = new THREE.Mesh(
        factory.trackDisposable(new THREE.SphereGeometry(0.22, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5)),
        domeMat
      );
      dome.position.y = 0.04;
      stickUnit.add(dome);

      // Shaft
      const shaft = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.065, 0.075, 0.24, 20)),
        domeMat
      );
      shaft.position.y = 0.22;
      stickUnit.add(shaft);

      // Textured concave rubber cap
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

      // Hall-Effect gimbal module box underneath
      const gimbal = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.18, 0.32)),
        gimbalMat
      );
      gimbal.position.y = -0.05;
      stickUnit.add(gimbal);

      const hallSensorX = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.06, 0.14, 0.18)),
        sensorMat
      );
      hallSensorX.position.set(0.18, -0.05, 0);
      stickUnit.add(hallSensorX);

      group.add(stickUnit);
    }

    parts.push(
      finalizePart(
        {
          id: 'ctrl-thumbsticks',
          layerIndex: 2,
          name: 'Dual Hall-Effect Thumbsticks',
          category: 'Analog Input',
          material: 'TPE Overmold + Magnetic Hall Gimbals',
          engineeringFunction:
            'Tracks 360° dual-axis deflection contactlessly via neodymium magnets and Hall-effect sensors, eliminating potentiometer drift.',
          specs: [
            { label: 'Resolution', value: '12-Bit (4096 steps)' },
            { label: 'Centering Spring', value: '0.65 N Linear Return' },
            { label: 'Rated Life', value: '10M Full Cycles' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.25, 0.45),
        factory
      )
    );
  }

  // 3. Action Buttons, D-Pad & Bumpers
  {
    const group = new THREE.Group();
    group.position.set(0, 0.24, -0.15);

    const buttonBaseMat = factory.mattePlastic(0x1e293b, 0.35);
    const dpadMat = factory.mattePlastic(0x0f172a, 0.38);

    // 4 Face action buttons (colored accent rings + glossy caps)
    const abxyOffsets: Array<[number, number, number]> = [
      [1.08, -0.18, 0x34d399], // Bottom / A
      [1.28, -0.36, 0xf43f5e], // Right / B
      [0.88, -0.36, 0x38bdf8], // Left / X
      [1.08, -0.54, 0xfbbf24], // Top / Y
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

    // Cross D-Pad on left side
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

    // Shoulder bumper paddles (L1 / R1)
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
          name: 'Tactile Action Buttons & D-Pad',
          category: 'Digital Input',
          material: 'Double-Shot Polycarbonate + Silicone Dome',
          engineeringFunction:
            'Transmits crisp 0.7 mm travel actuation to conductive carbon pills and Omron shoulder microswitches.',
          specs: [
            { label: 'Actuation Force', value: '55 gf ± 10 gf' },
            { label: 'Shoulder Switches', value: 'Tactile Microswitch' },
            { label: 'Legend Molding', value: 'Double-Shot Insert' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.95, -0.45),
        factory
      )
    );
  }

  // 4. Main Logic PCB
  {
    const group = new THREE.Group();
    group.position.set(0, 0.02, -0.12);

    const pcbTex = createPcbTexture(maxAnisotropy, '#0e2238', '#24588a', '#fbbf24');
    const pcbGeo = createRoundedRectPlate(2.4, 1.15, 0.036, 0.12, 0.004, 0.004);
    pcbGeo.rotateX(-Math.PI / 2);
    const pcbMesh = new THREE.Mesh(pcbGeo, factory.texturedPbr(pcbTex, 0.46, 0.18));
    group.add(pcbMesh);

    // Main MCU + Bluetooth SoC
    const chipMat = factory.mattePlastic(0x090d14, 0.28);
    const mcu = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.035, 0.32)),
      chipMat
    );
    mcu.position.set(0, 0.032, 0.05);
    group.add(mcu);

    // 6-axis IMU Gyro chip
    const imu = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.026, 0.14)),
      chipMat
    );
    imu.position.set(-0.35, 0.028, 0.25);
    group.add(imu);

    // USB-C top port connector
    const usbC = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.09, 0.2)),
      factory.metal(0xcbd5e1, 0.22, 0.94)
    );
    usbC.position.set(0, 0.045, -0.52);
    group.add(usbC);

    // Gold contact dome pads for D-pad and ABXY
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
          material: '4-Layer FR-4 + ENIG Gold Contact Pads',
          engineeringFunction:
            'Processes 1,000 Hz USB-C / Bluetooth 5.3 telemetry, 6-axis gyro motion sensing, and dual PWM haptic motor drivers.',
          specs: [
            { label: 'Polling Rate', value: '1,000 Hz Wired / BT' },
            { label: 'Motion IMU', value: '6-Axis Accelerometer/Gyro' },
            { label: 'Charging Port', value: 'USB 2.0 Type-C' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.25, 0),
        factory
      )
    );
  }

  // 5. Asymmetric Dual Vibration Motors
  {
    const group = new THREE.Group();
    group.position.set(0, -0.06, 0.42);

    const motorCanMat = factory.metal(0x94a3b8, 0.3, 0.92, 0.5);
    const brassWeightMat = factory.metal(0xd97706, 0.24, 0.95);
    const wireMat = factory.rubber(0xef4444, 0.8);

    const specs: Array<{ x: number; rotZ: number; rings: number }> = [
      { x: -1.25, rotZ: -0.35, rings: 5 }, // Left heavy motor
      { x: 1.25, rotZ: 0.35, rings: 2 },   // Right high-frequency motor
    ];

    for (const { x, rotZ, rings } of specs) {
      const motor = new THREE.Group();
      motor.position.set(x, 0, 0);
      motor.rotation.set(0.65, 0, rotZ);

      const can = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 24)),
        motorCanMat
      );
      motor.add(can);

      const shaft = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 12)),
        motorCanMat
      );
      shaft.position.y = -0.32;
      motor.add(shaft);

      // Eccentric semicircular brass counterweight plates
      const weightGeo = factory.trackDisposable(
        new THREE.CylinderGeometry(0.21, 0.21, 0.045 * rings, 20, 1, false, 0, Math.PI)
      );
      const weight = new THREE.Mesh(weightGeo, brassWeightMat);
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

    parts.push(
      finalizePart(
        {
          id: 'ctrl-motors',
          layerIndex: 5,
          name: 'Asymmetric ERM Haptic Motors',
          category: 'Haptic Feedback',
          material: 'Brushed Steel DC Cans + Brass Counterweights',
          engineeringFunction:
            'Generates low-frequency rumble in the heavy left 5-plate rotor and crisp high-frequency pulses in the lighter right 2-plate rotor.',
          specs: [
            { label: 'Left Rotor Mass', value: '18.4 g (Low-Freq)' },
            { label: 'Right Rotor Mass', value: '7.2 g (High-Freq)' },
            { label: 'Drive Voltage', value: '3.6 V PWM' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.45, 0.72),
        factory
      )
    );
  }

  // 6. High-Density Li-Po Battery Pack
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

    // 3-pin JST connector plug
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
          engineeringFunction:
            'Supplies up to 14 hours of wireless play and rapid surge current to both vibration motors via a thermostatic 3-wire harness.',
          specs: [
            { label: 'Capacity', value: '1,560 mAh / 5.7 Wh' },
            { label: 'Runtime', value: '12–14 Hours' },
            { label: 'Connector', value: '3-Pin JST-PH (NTC)' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.95, -0.35),
        factory
      )
    );
  }

  // 7. Textured Bottom Housing & Adaptive Triggers (Shell)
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

    const botMat = factory.mattePlastic(0x1e293b, 0.65);
    const botMesh = new THREE.Mesh(botGeo, botMat);
    group.add(botMesh);

    // L2 / R2 analog triggers protruding at rear shoulders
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

    parts.push(
      finalizePart(
        {
          id: 'ctrl-bottom-shell',
          layerIndex: 7,
          name: 'Textured Lower Chassis & Triggers',
          category: 'Structural Enclosure',
          material: 'Micro-Textured Nylon Composite + Magnetic Triggers',
          engineeringFunction:
            'Anchors the vibration motors in the grip cavities, supports the battery cradle, and pivots the L2/R2 Hall-effect analog triggers.',
          specs: [
            { label: 'Grip Pattern', value: 'Laser-Etched Micro-Dot' },
            { label: 'Trigger Travel', value: '8.5 mm Linear' },
            { label: 'Fasteners', value: '4× Torx T6 Screws' },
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
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(2.8, 3.85, 4.15),
    defaultCameraTarget: new THREE.Vector3(0, 2.0, 0),
    dispose: () => factory.disposeAll(),
  };
}
