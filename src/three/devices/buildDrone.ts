import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createPropellerBladeGeometry,
  createRoundedRectPlate,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import {
  createBatteryLabelTexture,
  createCarbonFiberTexture,
  createPcbTexture,
} from '../textures';

const MOTOR_COORDS: Array<[number, number, number]> = [
  [-1.35, -1.35, 1],
  [1.35, -1.35, -1],
  [-1.35, 1.35, -1],
  [1.35, 1.35, 1],
];

export function buildDrone(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 2.05, 0);

  const parts: BuiltPart[] = [];
  const carbonTex = createCarbonFiberTexture(maxAnisotropy);
  const carbonMat = factory.texturedPbr(carbonTex, 0.36, 0.25, 0.45);

  // 1. Tri-Blade Propellers (4x) + Serrated Lock Nuts
  {
    const group = new THREE.Group();
    group.position.set(0, 0.42, 0);

    const bladeGeo = factory.trackDisposable(createPropellerBladeGeometry(0.92, 0.18));
    const bladeMat = factory.mattePlastic(0x1e293b, 0.34);
    const tipMat = factory.emissive(0xf97316, 0xea580c, 0.25);
    const hubMat = factory.metal(0x94a3b8, 0.22, 0.94);
    const nutMat = factory.metal(0xef4444, 0.2, 0.92);

    for (const [mx, mz, dir] of MOTOR_COORDS) {
      const prop = new THREE.Group();
      prop.position.set(mx, 0, mz);
      prop.rotation.y = mx * mz > 0 ? 0.4 : -0.4;

      prop.add(
        new THREE.Mesh(
          factory.trackDisposable(new THREE.CylinderGeometry(0.09, 0.11, 0.1, 20)),
          hubMat
        )
      );

      const nut = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.04, 0.06, 0.06, 6)),
        nutMat
      );
      nut.position.y = 0.07;
      prop.add(nut);

      for (let b = 0; b < 3; b++) {
        const arm = new THREE.Group();
        arm.rotation.y = (b * Math.PI * 2) / 3;
        const blade = new THREE.Mesh(bladeGeo, bladeMat);
        if (dir < 0) blade.scale.z = -1;
        arm.add(blade);

        const tip = new THREE.Mesh(
          factory.trackDisposable(new THREE.BoxGeometry(0.11, 0.018, 0.06)),
          tipMat
        );
        tip.position.set(0.88, 0.01, 0);
        arm.add(tip);

        prop.add(arm);
      }
      group.add(prop);
    }

    parts.push(
      finalizePart(
        {
          id: 'drone-propellers',
          layerIndex: 1,
          name: 'Quick-Release Tri-Blade Propellers (×4)',
          category: 'Aerodynamics',
          material: 'Glass-Reinforced Polyamide + Anodized Lock Nuts',
          engineeringFunction:
            'Matched CW/CCW counter-rotating 5.1" pitched airfoils cancel yaw torque while serrated M5 nylon-insert nuts lock securely under thrust.',
          specs: [
            { label: 'Diameter × Pitch', value: '5.1" × 4.3"' },
            { label: 'Blade Count', value: '3-Blade Low-Noise' },
            { label: 'Lock Mechanism', value: 'M5 Serrated Flanged Nut' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.95, 0),
        factory
      )
    );
  }

  // 2. Aerodynamic Upper Canopy Shell + GPS Patch Module (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.22, 0);

    const canopyGeo = createRoundedRectPlate(0.98, 1.85, 0.24, 0.26, 0.05, 0.05);
    canopyGeo.rotateX(-Math.PI / 2);
    group.add(new THREE.Mesh(canopyGeo, carbonMat));

    const ventMat = factory.mattePlastic(0x090d14, 0.6);
    for (let v = 0; v < 3; v++) {
      const vent = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.56, 0.03, 0.08)),
        ventMat
      );
      vent.position.set(0, 0.125, -0.35 + v * 0.22);
      group.add(vent);
    }

    // Internal ceramic GPS/GLONASS patch antenna mounted under canopy
    const gpsPatch = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.05, 0.28)),
      factory.mattePlastic(0xfef3c7, 0.35)
    );
    gpsPatch.position.set(0, -0.09, 0.25);
    group.add(gpsPatch);

    const beacon = new THREE.Mesh(
      factory.trackDisposable(new THREE.SphereGeometry(0.06, 16, 12)),
      factory.emissive(0x38bdf8, 0x0ea5e9, 0.9)
    );
    beacon.position.set(0, 0.12, 0.68);
    group.add(beacon);

    parts.push(
      finalizePart(
        {
          id: 'drone-canopy',
          layerIndex: 2,
          name: 'Carbon Canopy & GPS Module',
          category: 'Aerodynamic Fairing',
          material: '3K Twill Carbon + Ceramic GNSS Patch',
          engineeringFunction:
            'Streamlines airflow over the avionics stack and houses the multi-constellation ceramic GNSS patch antenna beneath a low-loss carbon dome.',
          specs: [
            { label: 'Composite Layup', value: '3K Twill Prepreg' },
            { label: 'GNSS Receiver', value: 'GPS / Galileo / BeiDou' },
            { label: 'Drag Coeff.', value: 'Cd 0.34' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 1.32, 0),
        factory
      )
    );
  }

  // 3. 4x Brushless Motors with 48 Instanced Copper Stator Poles & 16 Hex Bolts
  {
    const group = new THREE.Group();
    group.position.set(0, 0.14, 0);

    const bellMat = factory.metal(0x475569, 0.22, 0.94, 0.6);
    const copperMat = factory.metal(0xc26d2d, 0.26, 0.92);
    const shaftMat = factory.metal(0xe2e8f0, 0.15, 0.98);

    const poleTransforms: InstanceTransform[] = [];
    const boltTransforms: InstanceTransform[] = [];

    for (const [mx, mz] of MOTOR_COORDS) {
      const motor = new THREE.Group();
      motor.position.set(mx, 0, mz);

      const flange = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 24)),
        bellMat
      );
      flange.position.y = -0.06;
      motor.add(flange);

      const core = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.11, 0.11, 0.11, 18)),
        bellMat
      );
      core.position.y = 0.02;
      motor.add(core);

      const bell = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.21, 0.21, 0.08, 24)),
        bellMat
      );
      bell.position.y = 0.1;
      motor.add(bell);

      const shaft = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.036, 0.036, 0.18, 16)),
        shaftMat
      );
      shaft.position.y = 0.18;
      motor.add(shaft);

      group.add(motor);

      // 12 individual copper stator teeth windings per motor (48 total!)
      for (let p = 0; p < 12; p++) {
        const a = (p / 12) * Math.PI * 2;
        poleTransforms.push({
          x: mx + Math.cos(a) * 0.14,
          y: 0.02,
          z: mz + Math.sin(a) * 0.14,
          ry: -a,
        });
      }

      // 4 M3 mounting bolts beneath flange
      for (let b = 0; b < 4; b++) {
        const ba = (b / 4) * Math.PI * 2 + Math.PI / 4;
        boltTransforms.push({
          x: mx + Math.cos(ba) * 0.16,
          y: -0.09,
          z: mz + Math.sin(ba) * 0.16,
        });
      }
    }

    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.055, 0.09, 0.036)),
        copperMat,
        poleTransforms
      )
    );
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6)),
        shaftMat,
        boltTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'drone-motors',
          layerIndex: 3,
          name: '2306 Brushless Motors (48-Pole Stators)',
          category: 'Propulsion',
          material: '7075-T6 Rotor Bells + Oxygen-Free Copper',
          engineeringFunction:
            '1950KV 12N14P permanent-magnet synchronous outrunners featuring 48 exposed copper-wound stator poles and 16 M3 titanium mounting bolts.',
          specs: [
            { label: 'Stator Config', value: '12N14P (48 Coils Total)' },
            { label: 'Magnet Arc', value: 'N52SH Curved Neodymium' },
            { label: 'Peak Thrust', value: '1.42 kgf per Motor' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.72, 0),
        factory
      )
    );
  }

  // 4. Flight Controller & 4-in-1 ESC Stack + 36 Instanced SMD Filter Caps + Dampers
  {
    const group = new THREE.Group();
    group.position.set(0, 0.04, 0);

    const pcbTex = createPcbTexture(maxAnisotropy, '#141e30', '#386fa4', '#f59e0b');
    const pcbMat = factory.texturedPbr(pcbTex, 0.42, 0.2);

    const escGeo = createRoundedRectPlate(0.66, 0.78, 0.035, 0.05, 0.004, 0.004);
    escGeo.rotateX(-Math.PI / 2);
    const escBoard = new THREE.Mesh(escGeo, pcbMat);
    escBoard.position.y = -0.05;
    group.add(escBoard);

    const fcGeo = createRoundedRectPlate(0.58, 0.58, 0.03, 0.05, 0.004, 0.004);
    fcGeo.rotateX(-Math.PI / 2);
    const fcBoard = new THREE.Mesh(fcGeo, pcbMat);
    fcBoard.position.y = 0.05;
    group.add(fcBoard);

    const chipMat = factory.mattePlastic(0x090d14, 0.28);
    const mcu = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.025, 0.18)),
      chipMat
    );
    mcu.position.set(0, 0.075, 0);
    group.add(mcu);

    // 12 MOSFET power stages + 36 Instanced MLCC Ceramic Capacitors
    const mosfetMat = factory.mattePlastic(0x1e293b, 0.35);
    for (let i = 0; i < 6; i++) {
      for (const side of [-0.26, 0.26]) {
        const fet = new THREE.Mesh(
          factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.022, 0.08)),
          mosfetMat
        );
        fet.position.set(side, -0.025, -0.28 + i * 0.11);
        group.add(fet);
      }
    }

    const mlccTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 36; i++) {
      mlccTransforms.push({
        x: -0.2 + (i % 9) * 0.05,
        y: -0.025,
        z: -0.28 + Math.floor(i / 9) * 0.18,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.028, 0.016, 0.016)),
        factory.mattePlastic(0xd97706, 0.38),
        mlccTransforms
      )
    );

    // 4 Silicone stack isolation bobbins
    const rubberMat = factory.rubber(0x06b6d4, 0.8);
    for (const [gx, gz] of [
      [-0.24, -0.24],
      [0.24, -0.24],
      [-0.24, 0.24],
      [0.24, 0.24],
    ]) {
      const bobbin = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.036, 0.036, 0.08, 12)),
        rubberMat
      );
      bobbin.position.set(gx, 0, gz);
      group.add(bobbin);
    }

    const cap = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 20)),
      factory.metal(0x1d4ed8, 0.3, 0.6)
    );
    cap.rotation.x = Math.PI / 2;
    cap.position.set(0, -0.03, -0.46);
    group.add(cap);

    parts.push(
      finalizePart(
        {
          id: 'drone-fc',
          layerIndex: 4,
          name: 'Flight Controller & 4-in-1 ESC Stack',
          category: 'Avionics & Power Control',
          material: '2oz Copper 6-Layer PCB + STM32H7',
          engineeringFunction:
            'Executes 8 kHz PID attitude loops on silicone vibration bobbins and switches 55 A per motor across 12 MOSFETs and 36 MLCC filter capacitors.',
          specs: [
            { label: 'Processor', value: '480 MHz STM32H743' },
            { label: 'ESC Stage', value: '12× MOSFET + 36× MLCC' },
            { label: 'Isolation', value: '4× Silicone Bobbins' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.14, 0),
        factory
      )
    );
  }

  // 5. 4S Smart LiPo Flight Battery
  {
    const group = new THREE.Group();
    group.position.set(0, -0.06, -0.18);

    const batTex = createBatteryLabelTexture(
      maxAnisotropy,
      '4S SMART LIPO',
      '15.4V · 3,850 mAh',
      '59.3 Wh · HIGH-DISCHARGE 45C',
      '#34d399'
    );
    const body = new THREE.Mesh(
      createRoundedRectPlate(0.68, 1.32, 0.24, 0.06, 0.015, 0.015),
      factory.mattePlastic(0x1e293b, 0.48)
    );
    body.rotation.x = Math.PI / 2;
    group.add(body);

    const label = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.56, 1.05)),
      factory.texturedPbr(batTex, 0.35, 0.15)
    );
    label.rotation.x = -Math.PI / 2;
    label.position.y = 0.123;
    group.add(label);

    const xt60 = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.09, 0.14)),
      factory.mattePlastic(0xf59e0b, 0.4)
    );
    xt60.position.set(0, 0.02, 0.68);
    group.add(xt60);

    // 4-LED Fuel Gauge Strip
    for (let l = 0; l < 4; l++) {
      const led = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.04, 0.015, 0.02)),
        factory.emissive(0x34d399, 0x10b981, 0.8)
      );
      led.position.set(-0.09 + l * 0.06, 0.125, -0.56);
      group.add(led);
    }

    parts.push(
      finalizePart(
        {
          id: 'drone-battery',
          layerIndex: 5,
          name: '4S High-Discharge Flight Battery',
          category: 'Energy Storage',
          material: 'High-Rate LiHV Pouch + Flame-Retardant Case',
          engineeringFunction:
            'Delivers sustained 45C discharge current through gold XT60 blades with cell-balancing BMS telemetry and a 4-LED charge gauge.',
          specs: [
            { label: 'Configuration', value: '4S1P 15.4 V LiHV' },
            { label: 'Energy', value: '59.3 Wh (3,850 mAh)' },
            { label: 'Flight Time', value: '28 Minutes Hover' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.52, -1.1),
        factory
      )
    );
  }

  // 6. Carbon-Fiber X-Frame Chassis + 20 Instanced Titanium Screws (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.02, 0);

    const plateGeo = createRoundedRectPlate(0.92, 1.78, 0.05, 0.16, 0.008, 0.008);
    plateGeo.rotateX(-Math.PI / 2);
    group.add(new THREE.Mesh(plateGeo, carbonMat));

    for (const [mx, mz] of MOTOR_COORDS) {
      const arm = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.055, 1.85)),
        carbonMat
      );
      arm.position.set(mx * 0.5, 0.02, mz * 0.5);
      arm.rotation.y = Math.atan2(mx, mz);
      group.add(arm);

      const foot = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.06, 0.08, 0.22, 14)),
        factory.rubber(0x0f172a, 0.9)
      );
      foot.position.set(mx, -0.1, mz);
      group.add(foot);
    }

    const standoffMat = factory.metal(0xef4444, 0.24, 0.9);
    const screwTransforms: InstanceTransform[] = [];
    for (const [sx, sz] of [
      [-0.36, -0.68],
      [0.36, -0.68],
      [-0.36, 0.68],
      [0.36, 0.68],
      [-0.36, 0],
      [0.36, 0],
    ]) {
      const post = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 12)),
        standoffMat
      );
      post.position.set(sx, 0.14, sz);
      group.add(post);

      screwTransforms.push({ x: sx, y: -0.035, z: sz });
    }

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      screwTransforms.push({ x: Math.cos(a) * 0.34, y: 0.03, z: Math.sin(a) * 0.52 });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 6)),
        factory.metal(0xe2e8f0, 0.2, 0.96),
        screwTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'drone-frame',
          layerIndex: 6,
          name: 'True-X Carbon-Fiber Airframe',
          category: 'Structural Airframe',
          material: '5mm Aerospace Carbon + Titanium Hardware',
          engineeringFunction:
            'Forms a resonant-damped rigid X-geometry chassis secured by 6 anodized standoffs and 18 titanium countersunk fasteners.',
          specs: [
            { label: 'Wheelbase', value: '245 mm Diagonal' },
            { label: 'Arm Thickness', value: '5.0 mm Unibody' },
            { label: 'Fasteners', value: '18× M3 Titanium Hex' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, -1.0, 0),
        factory
      )
    );
  }

  // 7. 3-Axis 4K Camera Gimbal + Silicone Damper Balls
  {
    const group = new THREE.Group();
    group.position.set(0, -0.18, 0.88);

    const darkAlum = factory.metal(0x1e293b, 0.3, 0.9);
    const motorMat = factory.metal(0x64748b, 0.22, 0.94);
    const opticMat = factory.glass(0x60a5fa, 0.45, 1.72);

    const dampPlate = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.42, 0.04, 0.36)),
      darkAlum
    );
    dampPlate.position.y = 0.14;
    group.add(dampPlate);

    for (const [bx, bz] of [
      [-0.16, -0.13],
      [0.16, -0.13],
      [-0.16, 0.13],
      [0.16, 0.13],
    ]) {
      const ball = new THREE.Mesh(
        factory.trackDisposable(new THREE.SphereGeometry(0.038, 12, 10)),
        factory.rubber(0x0f172a, 0.85)
      );
      ball.position.set(bx, 0.18, bz);
      group.add(ball);
    }

    const yawMotor = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 20)),
      motorMat
    );
    yawMotor.position.y = 0.08;
    group.add(yawMotor);

    const arm = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.06, 0.24, 0.12)),
      darkAlum
    );
    arm.position.set(-0.2, -0.02, 0);
    group.add(arm);

    const pitchMotor = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 20)),
      motorMat
    );
    pitchMotor.rotation.z = Math.PI / 2;
    pitchMotor.position.set(-0.2, -0.12, 0);
    group.add(pitchMotor);

    const camBox = new THREE.Mesh(
      createRoundedRectPlate(0.32, 0.26, 0.28, 0.04, 0.008, 0.008),
      darkAlum
    );
    camBox.position.set(0, -0.12, 0.04);
    group.add(camBox);

    const lensBarrel = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.11, 0.12, 0.12, 24)),
      factory.mattePlastic(0x090d14, 0.25)
    );
    lensBarrel.rotation.x = Math.PI / 2;
    lensBarrel.position.set(0, -0.12, 0.2);
    group.add(lensBarrel);

    const lensGlass = new THREE.Mesh(
      factory.trackDisposable(
        new THREE.SphereGeometry(0.085, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.42)
      ),
      opticMat
    );
    lensGlass.rotation.x = Math.PI / 2;
    lensGlass.position.set(0, -0.12, 0.23);
    group.add(lensGlass);

    parts.push(
      finalizePart(
        {
          id: 'drone-gimbal',
          layerIndex: 7,
          name: '3-Axis Stabilized 4K Camera Gimbal',
          category: 'Imaging Payload',
          material: 'CNC Magnesium Alloy + Silicone Isolators',
          engineeringFunction:
            'Decouples high-frequency airframe harmonics via 4 elastomeric damper balls and stabilizes pitch/roll/yaw within ±0.01°.',
          specs: [
            { label: 'Video Capture', value: '4K / 60 fps 10-Bit' },
            { label: 'Stabilization', value: '±0.01° Angular Precision' },
            { label: 'FOV', value: '84° f/2.8 Equivalent' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -1.35, 0.95),
        factory
      )
    );
  }

  for (const p of parts) {
    root.add(p.group);
  }

  return {
    id: 'drone',
    name: 'Quadcopter Drone',
    subtitle: 'Modular Aerial Robotics Platform',
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.45, 3.85, 4.35),
    defaultCameraTarget: new THREE.Vector3(0, 2.05, 0),
    dispose: () => factory.disposeAll(),
  };
}
