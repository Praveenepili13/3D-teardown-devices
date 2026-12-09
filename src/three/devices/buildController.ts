import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createControllerBodyShape,
  createSpiralSpringGeometry,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import {
  createBatteryLabelTexture,
  createPcbTexture,
  createSiliconDieTexture,
} from '../textures';

export function buildController(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 2.0, 0);
  root.rotation.x = -0.35;

  const parts: BuiltPart[] = [];
  const bodyShape = createControllerBodyShape();

  // 1. Front Faceplate Shell (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.11, 0);

    const topGeo = factory.trackDisposable(
      new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.18,
        bevelEnabled: true,
        bevelSize: 0.055,
        bevelThickness: 0.045,
        bevelSegments: 4,
        curveSegments: 22,
      })
    );
    topGeo.rotateX(Math.PI / 2);
    topGeo.center();

    const shellMat = factory.mattePlastic(0xe2e8f0, 0.34);
    const topMesh = new THREE.Mesh(topGeo, shellMat);
    group.add(topMesh);

    const accentTrim = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.15, 0.045, 0.68)),
      factory.mattePlastic(0x0f172a, 0.5)
    );
    accentTrim.position.set(0, 0.115, -0.08);
    group.add(accentTrim);

    const lightbar = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.86, 0.018, 0.04)),
      factory.emissive(0x0284c7, 0x38bdf8, 1.35)
    );
    lightbar.position.set(0, 0.14, -0.4);
    group.add(lightbar);

    parts.push(
      finalizePart(
        {
          id: 'ctrl-front-shell',
          layerIndex: 1,
          name: 'Front Faceplate & Lightbar Shell',
          category: 'Protective Exterior',
          parentAssembly: 'Outer Enclosure',
          material: 'Two-Tone ABS Polycarbonate + Acrylic Light Diffuser',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Forms the contoured player-facing grip shell, aligns button wells, and diffuses RGB player status light.',
          workingPrinciple:
            'Precision-molded internal bosses guide action cap vertical travel while snap clips mate seamlessly to the lower grip shell.',
          connectedTo:
            'Latches into the rear grip shell and midframe tray via perimeter clips and lower screws.',
          engineeringImportance:
            'Ergonomic contour curvature minimizes wrist pronation fatigue during extended play sessions.',
          realWorldApplications: ['Dual-grip consumer controllers', 'Drone ground-station remotes'],
          engineeringExplanation:
            'Polished perimeter parting lines hide screw heads beneath the rear shell so front grip surfaces remain completely smooth.',
          failureModes: [
            'Snap-clip fatigue cracks after repeated disassembly',
            'Gloss wear along sweat-exposed palm seams',
          ],
          technicalFacts: ['Lightbar waveguide disperses 2 side LEDs evenly across top touchpad border'],
          teardownStepNote: 'Unclip the lower trim ring and gently pry apart the front faceplate seams.',
          specs: [
            { label: 'Body Material', value: 'Injection-Molded ABS/PC', basis: 'Illustrative Representation' },
            { label: 'Grip Span', value: '~160 mm Width', basis: 'Approximate Dimension' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 1.15, 0),
        factory
      )
    );
  }

  // 2. Rear Shell and Grips (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.12, 0);

    const bottomGeo = factory.trackDisposable(
      new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelSize: 0.055,
        bevelThickness: 0.045,
        bevelSegments: 4,
        curveSegments: 22,
      })
    );
    bottomGeo.rotateX(Math.PI / 2);
    bottomGeo.center();

    const rearShell = new THREE.Mesh(bottomGeo, factory.mattePlastic(0x161b26, 0.78));
    group.add(rearShell);

    // Matte mid-chassis perimeter bumper skirt closing the handle parting seam cleanly
    const seamSkirtGeo = factory.trackDisposable(
      new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.06,
        bevelEnabled: true,
        bevelSize: 0.06,
        bevelThickness: 0.015,
        bevelSegments: 2,
        curveSegments: 22,
      })
    );
    seamSkirtGeo.rotateX(Math.PI / 2);
    seamSkirtGeo.center();
    const seamSkirt = new THREE.Mesh(seamSkirtGeo, factory.mattePlastic(0x090d14, 0.68));
    seamSkirt.position.y = 0.12;
    group.add(seamSkirt);

    const gripTex = factory.rubber(0x0b0e14, 0.94);
    for (const gx of [-1.25, 1.25]) {
      const pad = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.42, 0.06, 0.76)),
        gripTex
      );
      pad.position.set(gx, -0.135, 0.36);
      pad.rotation.y = gx > 0 ? -0.35 : 0.35;
      group.add(pad);
    }

    const resetRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 16)),
      factory.metal(0x64748b, 0.35, 0.8)
    );
    resetRing.position.set(0.35, -0.165, -0.22);
    group.add(resetRing);

    parts.push(
      finalizePart(
        {
          id: 'ctrl-rear-shell',
          layerIndex: 2,
          name: 'Rear Grip Shell & Reset Housing',
          category: 'Lower Exterior',
          parentAssembly: 'Outer Enclosure',
          material: 'Micro-Textured Nylon/ABS + TPE Grip Overmold',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Supports the palm handles, cradles the rumble motors in lower cavities, and houses the recessed hardware reset pinhole.',
          workingPrinciple:
            'Micro-molded diamond grip texture improves palm friction without trapping debris; acoustic ports vent rear speaker pressure.',
          connectedTo:
            'Fastened directly to the midframe chassis and front faceplate via hidden rear grip screws.',
          engineeringImportance:
            'Rigid handle ribs prevent squeaking or torsion twist under heavy dual-motor vibration.',
          realWorldApplications: ['Textured handheld grips', 'Industrial field pendant housings'],
          engineeringExplanation:
            'Twin curved cavities along the left and right lower handles isolate eccentric rumble weight vibrations straight into palm tissue.',
          failureModes: [
            'TPE rubber grip peeling near thumb-rest seams',
            'Broken rear trigger hinge pillars from drops',
          ],
          technicalFacts: ['Dedicated pinhole guides a pin directly onto the PCB hardware reset tact switch'],
          teardownStepNote: 'Remove the rear screws and separate the textured lower palm housing.',
          specs: [
            { label: 'Grip Finish', value: 'Micro-Textured TPE/ABS', basis: 'Illustrative Representation' },
            { label: 'Reset Feature', value: 'Recessed Pinhole Guide', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, -1.1, 0),
        factory
      )
    );
  }

  // 3. Action Buttons (ABXY / Menu Caps)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.2, 0);

    const capColors = [
      { pos: [1.05, 0, -0.02], color: 0x10b981 },
      { pos: [1.24, 0, -0.21], color: 0xef4444 },
      { pos: [1.05, 0, -0.4], color: 0xec4899 },
      { pos: [0.86, 0, -0.21], color: 0x38bdf8 },
    ];
    for (const btn of capColors) {
      const cap = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.088, 0.088, 0.11, 22)),
        factory.mattePlastic(0x0f172a, 0.35)
      );
      cap.position.set(btn.pos[0], btn.pos[1], btn.pos[2]);
      group.add(cap);

      const dot = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.045, 0.045, 0.015, 16)),
        factory.emissive(btn.color, btn.color, 0.65)
      );
      dot.position.set(btn.pos[0], btn.pos[1] + 0.056, btn.pos[2]);
      group.add(dot);
    }

    const menuMat = factory.mattePlastic(0x334155, 0.4);
    for (const mx of [-0.46, 0.46]) {
      const pill = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.07, 0.16)),
        menuMat
      );
      pill.position.set(mx, 0.02, -0.44);
      group.add(pill);
    }
    const homeBtn = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 20)),
      factory.mattePlastic(0x1e293b, 0.32)
    );
    homeBtn.position.set(0, 0.01, 0.12);
    group.add(homeBtn);

    parts.push(
      finalizePart(
        {
          id: 'ctrl-abxy-buttons',
          layerIndex: 3,
          name: 'Action Buttons (ABXY & Menu Caps)',
          category: 'Tactile Input',
          parentAssembly: 'Front Controls',
          material: 'Double-Shot Clear Polycarbonate Caps + Silicone Conductive Pads',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Transmits fast thumb keystrokes to carbon-pill silicone domes on the main logic PCB.',
          workingPrinciple:
            'Keyed anti-rotation tabs around each cylinder keep legend orientation locked while elastomer domes return the cap in <15 ms.',
          connectedTo:
            'Drops into front faceplate sleeves and presses directly on right-side main PCB carbon traces.',
          engineeringImportance:
            'Consistent actuation force (~65 gf) and clear travel bottom-out enable rhythmic combo inputs.',
          realWorldApplications: ['Consumer gamepads', 'Medical hand pendant keypads'],
          engineeringExplanation:
            'Each of the 4 face buttons features unique perimeter key-slot notches so buttons cannot be inserted into the wrong hole during assembly.',
          failureModes: [
            'Torn silicone dome skirt making A/X buttons feel mushy or stuck',
            'Dust/soda buildup increasing dome contact resistance',
          ],
          technicalFacts: ['Rated >2 million presses per conductive elastomer dome'],
          teardownStepNote: 'Lift the keyed ABXY button caps and silicone contact membrane off the front shell.',
          specs: [
            { label: 'Actuation Force', value: '~65 gf Dome Collapse', basis: 'Approximate Dimension' },
            { label: 'Button Count', value: '4 Face + 3 System', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.45, 0.9, 0.1),
        factory
      )
    );
  }

  // 4. Directional Pad (D-pad)
  {
    const group = new THREE.Group();
    group.position.set(-1.02, 0.21, -0.2);

    const armA = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.36, 0.08, 0.125)),
      factory.mattePlastic(0x0f172a, 0.38)
    );
    const armB = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.125, 0.08, 0.36)),
      factory.mattePlastic(0x0f172a, 0.38)
    );
    const pivot = new THREE.Mesh(
      factory.trackDisposable(new THREE.SphereGeometry(0.06, 16, 12)),
      factory.metal(0x94a3b8, 0.25, 0.9)
    );
    pivot.position.y = -0.05;
    group.add(armA, armB, pivot);

    parts.push(
      finalizePart(
        {
          id: 'ctrl-dpad',
          layerIndex: 4,
          name: 'Directional Pad (D-Pad) & Pivot Rocker',
          category: 'Tactile Input',
          parentAssembly: 'Front Controls',
          material: 'Molded Cross Polycarbonate + Central Fulcrum Pivot',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Allows clean 4-way cardinal and 8-way diagonal thumb rocking while physically blocking simultaneous opposite Up+Down inputs.',
          workingPrinciple:
            'A central spherical fulcrum elevates the cross off the PCB so rocking one arm compresses its dome without tilting the opposite edge downward.',
          connectedTo:
            'Seated over the left-side silicone rubber dome pad on the main PCB.',
          engineeringImportance:
            'Crisp pivot clearance prevents false diagonal inputs in platformers and fighting games.',
          realWorldApplications: ['Precision directional input pads', 'Handheld console controls'],
          engineeringExplanation:
            'The rounded central post acts as a seesaw fulcrum, guaranteeing positive tactile snap whether pressing straight cardinals or rolling diagonals.',
          failureModes: [
            'Worn fulcrum pivot allowing opposite directions to trigger simultaneously',
            'Cracked silicone cross web losing tactile return click',
          ],
          technicalFacts: ['Central ball pivot prevents accidental Up+Down or Left+Right shorting'],
          teardownStepNote: 'Slide the 4-way directional cross rocker and its silicone switch dome out of the left recess.',
          specs: [
            { label: 'Mechanism', value: 'Central Fulcrum Rocker', basis: 'Illustrative Representation' },
            { label: 'Directions', value: '8-Way Input Capable', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.45, 0.9, 0.1),
        factory
      )
    );
  }

  // 5. Thumbsticks and Sensors
  {
    const group = new THREE.Group();
    group.position.set(0, 0.14, 0);

    const stemMat = factory.mattePlastic(0x0f172a, 0.42);
    const capMat = factory.rubber(0x1f2937, 0.88);
    const gimbalMat = factory.metal(0x94a3b8, 0.28, 0.88);
    const hallMat = factory.mattePlastic(0x0284c7, 0.38);

    for (const [sx, sz] of [
      [-0.56, 0.22],
      [0.56, 0.22],
    ]) {
      const box = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.18, 0.32)),
        gimbalMat
      );
      box.position.set(sx, -0.06, sz);
      group.add(box);

      const sensorX = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.05, 0.14, 0.18)),
        hallMat
      );
      sensorX.position.set(sx + 0.18, -0.06, sz);
      group.add(sensorX);

      const sensorY = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.14, 0.05)),
        hallMat
      );
      sensorY.position.set(sx, -0.06, sz + 0.18);
      group.add(sensorY);

      const dome = new THREE.Mesh(
        factory.trackDisposable(new THREE.SphereGeometry(0.13, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2)),
        stemMat
      );
      dome.position.set(sx, 0.04, sz);
      group.add(dome);

      const stalk = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.052, 0.065, 0.14, 16)),
        stemMat
      );
      stalk.position.set(sx, 0.14, sz);
      group.add(stalk);

      const topCap = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.185, 0.16, 0.07, 24)),
        capMat
      );
      topCap.position.set(sx, 0.22, sz);
      group.add(topCap);
    }

    parts.push(
      finalizePart(
        {
          id: 'ctrl-thumbsticks',
          layerIndex: 5,
          name: 'Dual Hall-Effect Thumbsticks & Gimbal Sensors',
          category: 'Analog Proportional Input',
          parentAssembly: 'Analog Input Modules',
          material: 'POM Gimbal Cages + Hall-Effect Magnetic ICs + TPE Caps',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Tracks 2-axis 360° analog thumb deflection plus axial L3/R3 click without mechanical potentiometer wear.',
          workingPrinciple:
            'Permanent magnets mounted on the X/Y gimbal yokes sweep past stationary Hall-effect ICs, outputting drift-free analog voltage proportional to field angle.',
          connectedTo:
            'Gimbal modules solder through-hole onto the main logic PCB underneath both removable mushroom thumb caps.',
          engineeringImportance:
            'Contactless Hall magnetic sensing eliminates wiper abrasion ("stick drift") caused by traditional carbon-film pots.',
          realWorldApplications: ['Drift-resistant flight & game controllers', 'Industrial crane joysticks'],
          engineeringExplanation:
            'A preloaded internal coil spring returns both axes smoothly to center deadzone while a dome switch beneath the cage detects L3/R3 click.',
          failureModes: [
            'Worn rubber grip texture on mushroom thumb caps',
            'Weakened gimbal return spring enlarging center deadzone',
          ],
          technicalFacts: ['Contactless Hall-effect sensors avoid resistive carbon track abrasion'],
          teardownStepNote: 'Pull the dual mushroom thumb caps off their shafts and desolder the 2 Hall gimbal cages.',
          specs: [
            { label: 'Sensing Technology', value: 'Contactless Dual-Axis Hall', basis: 'Illustrative Representation' },
            { label: 'Click Switch', value: 'Integrated L3 / R3 Tactile', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.72, 0.45),
        factory
      )
    );
  }

  // 6. Triggers and Shoulder Buttons
  {
    const group = new THREE.Group();
    group.position.set(0, 0.14, -0.78);

    const trigMat = factory.mattePlastic(0x0f172a, 0.38);
    const springMat = factory.metal(0xe2e8f0, 0.16, 0.96);

    for (const sx of [-1.05, 1.05]) {
      const bumper = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.56, 0.11, 0.16)),
        trigMat
      );
      bumper.position.set(sx, 0.12, 0.04);
      group.add(bumper);

      const trigger = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.48, 0.18, 0.24)),
        trigMat
      );
      trigger.position.set(sx, -0.05, -0.04);
      trigger.rotation.x = 0.28;
      group.add(trigger);

      const springGeo = factory.trackDisposable(createSpiralSpringGeometry(2.5, 0.025, 0.055, 0.008));
      const spring = new THREE.Mesh(springGeo, springMat);
      spring.rotation.z = Math.PI / 2;
      spring.position.set(sx, -0.04, 0.08);
      group.add(spring);
    }

    parts.push(
      finalizePart(
        {
          id: 'ctrl-triggers',
          layerIndex: 6,
          name: 'L1/R1 Bumpers & Analog L2/R2 Trigger Assemblies',
          category: 'Proportional & Shoulder Input',
          parentAssembly: 'Shoulder Mechanisms',
          material: 'Glass-Filled Nylon Paddles + Steel Torsion Return Springs',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Provides instant digital L1/R1 shoulder switches and smooth progressive 0–255 analog trigger pull on L2/R2.',
          workingPrinciple:
            'Pivoting L2/R2 paddles rotate against a steel torsion spring while sweeping an internal magnet across a Hall trigger sensor.',
          connectedTo:
            'Pivots on the midframe shoulder axles directly above the adaptive trigger motor modules and bumper PCB.',
          engineeringImportance:
            'Linear spring resistance lets racing and shooter players feather throttle and brake inputs accurately.',
          realWorldApplications: ['Progressive throttle triggers', 'Handheld shoulder controls'],
          engineeringExplanation:
            'Each shoulder module isolates the digital bumper lever from the longer hinged analog trigger shaft via shared stainless hinge pins.',
          failureModes: [
            'Snapped steel torsion return spring making trigger limp',
            'Fractured trigger pivot ear after corner drop',
          ],
          technicalFacts: ['8-bit to 12-bit analog trigger travel resolved via linear magnetic sensor'],
          teardownStepNote: 'Slide out the stainless hinge pins to detach both L1/R1 bumpers and L2/R2 trigger springs.',
          specs: [
            { label: 'Channels', value: 'L1/R1 Digital + L2/R2 Analog', basis: 'Verified Standard' },
            { label: 'Return Element', value: 'Stainless Torsion Spring', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.65, -0.95),
        factory
      )
    );
  }

  // 7. Main Logic PCB
  {
    const group = new THREE.Group();
    group.position.set(0, -0.01, 0.02);

    const pcbTex = createPcbTexture(maxAnisotropy, '#093424', '#16a34a', '#d4af37');
    const pcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(2.35, 0.045, 1.05)),
      factory.texturedPbr(pcbTex, 0.42, 0.22)
    );
    group.add(pcb);

    const ribbonLatch = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.46, 0.03, 0.09)),
      factory.mattePlastic(0xf8fafc, 0.4)
    );
    ribbonLatch.position.set(0, 0.036, -0.34);
    group.add(ribbonLatch);

    parts.push(
      finalizePart(
        {
          id: 'ctrl-main-pcb',
          layerIndex: 7,
          name: 'Main Controller Logic PCB',
          category: 'Core Electronics',
          parentAssembly: 'Main Electronics Stack',
          material: '4-Layer FR-4 Copper Board + ENIG Gold Contact Fingers',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Interconnects every face button, Hall thumbstick, trigger ribbon, haptic driver, speaker, and battery regulator.',
          workingPrinciple:
            'Low-resistance ENIG gold interlocking fingers close when pressed by conductive carbon silicone pills, pulling debounced MCU inputs low.',
          connectedTo:
            'Rests on the internal midframe chassis with solder leads running to the rumble motors, battery, and bumper daughterboard.',
          engineeringImportance:
            'Tight ground planes isolate noisy PWM rumble-motor currents away from sensitive analog stick and microphone traces.',
          realWorldApplications: ['Low-latency HID gaming boards', 'Mixed-signal embedded PCBs'],
          engineeringExplanation:
            'Split star-ground routing keeps high-current H-bridge rumble switching spikes from inducing jitter on Hall ADC measurements.',
          failureModes: [
            'Lifted solder pads near thumbstick through-hole pins during DIY swap',
            'Liquid corrosion bridging ENIG button pads',
          ],
          technicalFacts: ['ENIG (Electroless Nickel Immersion Gold) prevents contact pad oxidation'],
          teardownStepNote: 'Unlatch ZIF flex ribbons and lift the green 4-layer main PCB off the midframe.',
          specs: [
            { label: 'PCB Construction', value: '4-Layer FR-4 ENIG Gold', basis: 'Illustrative Representation' },
            { label: 'Polling Bus', value: 'USB HID / BLE 1000 Hz Class', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.15, 0),
        factory
      )
    );
  }

  // 8. Control / Bumper Daughter PCB
  {
    const group = new THREE.Group();
    group.position.set(0, 0.08, -0.66);

    const subPcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(2.25, 0.032, 0.18)),
      factory.mattePlastic(0x065f46, 0.46)
    );
    group.add(subPcb);

    const swMat = factory.metal(0xdbeafe, 0.25, 0.85);
    for (const sx of [-1.05, 1.05]) {
      const microSw = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.075, 0.1)),
        swMat
      );
      microSw.position.set(sx, 0.05, -0.02);
      group.add(microSw);
    }

    parts.push(
      finalizePart(
        {
          id: 'ctrl-ctrl-pcb',
          layerIndex: 8,
          name: 'Shoulder & Trigger Control Sub-PCB',
          category: 'Secondary Electronics',
          parentAssembly: 'Main Electronics Stack',
          material: 'Rigid FR-4 Bridge PCB + Sealed Tactile Micro-Switches',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Carries left and right bumper micro-switches, trigger Hall sensors, and adaptive trigger motor headers along the upper shoulder spine.',
          workingPrinciple:
            'Crisp metal-dome micro-switches deliver short 0.3 mm travel clicks when L1 or R1 paddles press against the upper edge.',
          connectedTo:
            'Mounted atop the midframe shoulder shelf and bridged to the main PCB via board-to-board FFC ribbons.',
          engineeringImportance:
            'Modular sub-PCB simplifies shoulder micro-switch replacement without touching the primary SoC motherboard.',
          realWorldApplications: ['Modular shoulder input PCBs', 'Industrial bumper micro-switch bars'],
          engineeringExplanation:
            'Separating shoulder buttons onto an elevated rail guarantees direct perpendicular force transfer from curved bumper paddles.',
          failureModes: [
            'Collapsed micro-switch dome causing double-clicks on L1/R1',
            'Flex ribbon tear during careless trigger teardown',
          ],
          technicalFacts: ['Independent modular daughterboard spares main MCU from shoulder shock loads'],
          teardownStepNote: 'Detach the shoulder bridge FFC ribbon and lift the upper tactile control PCB.',
          specs: [
            { label: 'Switch Type', value: 'Sealed Tactile Dome', basis: 'Illustrative Representation' },
            { label: 'Positioning', value: 'Upper Shoulder Bridge', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.42, -0.7),
        factory
      )
    );
  }

  // 9. Microcontroller and Motion Chip
  {
    const group = new THREE.Group();
    group.position.set(0, 0.01, -0.02);

    const dieTex = createSiliconDieTexture(maxAnisotropy, '#0284c7', '#4f46e5');
    const mcu = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.04, 0.28)),
      factory.texturedPbr(dieTex, 0.18, 0.5, 0.55)
    );
    group.add(mcu);

    const imu = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.11, 0.026, 0.11)),
      factory.mattePlastic(0x111827, 0.36)
    );
    imu.position.set(-0.32, -0.004, 0.1);
    group.add(imu);

    const xtal = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.1, 0.025, 0.06)),
      factory.metal(0xe2e8f0, 0.18, 0.94)
    );
    xtal.position.set(0.26, -0.004, -0.1);
    group.add(xtal);

    parts.push(
      finalizePart(
        {
          id: 'ctrl-mcu-imu',
          layerIndex: 9,
          name: 'ARM Microcontroller & 6-Axis Motion IMU',
          category: 'Logic & Telemetry',
          parentAssembly: 'Main Controller Logic PCB',
          material: 'ARM Cortex MCU QFN + 6-Axis MEMS Gyro/Accel + Crystal Oscillator',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Samples analog sticks, buttons, and gyro telemetry at up to 1000 Hz, running sensor fusion and wireless packet encoding.',
          workingPrinciple:
            'A 32-bit ARM core polls 12-bit ADCs and fuses 6-axis Coriolis gyroscope/accelerometer data via SPI before transmitting over USB or Bluetooth.',
          connectedTo:
            'Surface-mounted centrally on the main logic PCB alongside a 24 MHz quartz crystal clock.',
          engineeringImportance:
            'Provides sub-millisecond input responsiveness and crisp motion-aim gyro smoothing.',
          realWorldApplications: ['Low-latency gamepads', 'Motion-tracked VR wands'],
          engineeringExplanation:
            'MEMS Coriolis vibrating proof-masses inside the 3×3 mm IMU measure angular velocity in degrees per second without drift.',
          failureModes: [
            'Corrupted firmware state requiring hardware reset switch',
            'ESD surge on USB lines damaging controller transceiver',
          ],
          technicalFacts: ['Integrated 6-axis IMU combines 3-axis MEMS gyroscope + 3-axis accelerometer'],
          teardownStepNote: 'Inspect the central ARM QFN MCU package, crystal clock, and adjacent MEMS gyro IC.',
          specs: [
            { label: 'Core Class', value: '32-Bit ARM + 6-Axis IMU', basis: 'Illustrative Representation' },
            { label: 'Report Rate', value: '250–1000 Hz Polling', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.45, 0.2),
        factory
      )
    );
  }

  // 10. Battery Pack
  {
    const group = new THREE.Group();
    group.position.set(0, -0.075, -0.06);

    const battTex = createBatteryLabelTexture(
      maxAnisotropy,
      '3.65 V Li-ION',
      '1,560 mAh · 5.7 Wh',
      '1S PACK · JST-PH 3-PIN',
      '#34d399'
    );
    const cell = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.15, 0.1, 0.72)),
      factory.texturedPbr(battTex, 0.42, 0.12)
    );
    group.add(cell);

    const cradle = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.22, 0.035, 0.78)),
      factory.mattePlastic(0x0f172a, 0.65)
    );
    cradle.position.y = -0.055;
    group.add(cradle);

    parts.push(
      finalizePart(
        {
          id: 'ctrl-battery',
          layerIndex: 10,
          name: '1,560 mAh Li-Ion Battery Assembly',
          category: 'Power Subsystem',
          parentAssembly: 'Lower Chassis',
          material: '1S Li-Ion Pouch Cell + Polycarbonate Cradle + 3-Pin JST-PH',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Stores ~5.7 Wh of energy inside a protective plastic tray to drive wireless radios, LEDs, and high-pulse rumble motors.',
          workingPrinciple:
            'Lithium-ion pouch cell outputs 3.0–4.2 V via a protection circuit module (PCM) and thermistor lead into a 3-pin JST header.',
          connectedTo:
            'Snaps onto the midframe tray above the main PCB and plugs into a keyed 3-pin battery receptacle.',
          engineeringImportance:
            'High pulse discharge rating sustains brief multi-amp current spikes when both rumble motors and haptics fire together.',
          realWorldApplications: ['Wireless peripherals power', 'Protected 1S rechargeable packs'],
          engineeringExplanation:
            'Sitting centrally between the grips balances controller center-of-mass right under the user’s middle fingers.',
          failureModes: [
            'Reduced wireless runtime after 400+ recharge cycles',
            'Thermal swelling pressing against rear reset shell',
          ],
          technicalFacts: ['3-wire JST harness provides +V, GND, and NTC temperature safety monitoring'],
          teardownStepNote: 'Unplug the 3-pin JST battery connector and lift the battery cradle off the main board.',
          specs: [
            { label: 'Nominal Pack', value: '3.65 V / ~5.7 Wh Class', basis: 'Approximate Dimension' },
            { label: 'Connector', value: 'Keyed 3-Pin JST Header', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.5, -0.25),
        factory
      )
    );
  }

  // 11. Vibration Motors
  {
    const group = new THREE.Group();
    group.position.set(0, -0.14, 0.45);

    const motorMat = factory.metal(0x94a3b8, 0.26, 0.92);
    const weightMat = factory.metal(0x475569, 0.35, 0.94);

    for (const [mx, rotY, heavy] of [
      [-1.34, 0.38, true],
      [1.34, -0.38, false],
    ] as const) {
      const mGroup = new THREE.Group();
      mGroup.position.set(mx, 0, 0);
      mGroup.rotation.y = rotY;
      mGroup.rotation.x = Math.PI / 2;

      const can = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.14, 0.14, 0.32, 20)),
        motorMat
      );
      mGroup.add(can);

      const discCount = heavy ? 5 : 2;
      for (let w = 0; w < discCount; w++) {
        const semi = new THREE.Mesh(
          factory.trackDisposable(new THREE.CylinderGeometry(0.17, 0.17, 0.036, 16, 1, false, 0, Math.PI)),
          weightMat
        );
        semi.position.y = 0.22 + w * 0.04;
        mGroup.add(semi);
      }
      group.add(mGroup);
    }

    parts.push(
      finalizePart(
        {
          id: 'ctrl-rumble-motors',
          layerIndex: 11,
          name: 'Asymmetric ERM Vibration Motors',
          category: 'Haptic Feedback',
          parentAssembly: 'Lower Grips',
          material: 'Brushed DC Motor Cans + Tungsten-Alloy Eccentric Weights',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Generates broad-spectrum tactile explosions and engine rumble inside both left and right palm grips.',
          workingPrinciple:
            'Spinning off-center semi-circular weights produce F = m·r·ω² centrifugal vibration forces; left uses 5 weights for low bass, right uses 2 for crisp chatter.',
          connectedTo:
            'Cradled in rubberized pockets of the lower grip shell and wired directly to H-bridge driver outputs on the main PCB.',
          engineeringImportance:
            'Asymmetric left/right mass distribution lets developers layer heavy low-frequency impacts over high-frequency road texture.',
          realWorldApplications: ['Asymmetric tactile feedback', 'Alert buzzers'],
          engineeringExplanation:
            'Using two different rotor inertias prevents phase cancellation and produces unmistakable tactile bandwidth between 40 Hz and 220 Hz.',
          failureModes: [
            'Broken fine motor lead wires after drop impacts',
            'Worn commutator brushes causing weak or stalled rumble',
          ],
          technicalFacts: ['Heavy 5-lamination left weight vs light 2-lamination right weight widens tactile frequency range'],
          teardownStepNote: 'Desolder or unplug the twin asymmetric rumble motors and lift them from the palm grips.',
          specs: [
            { label: 'Motor Type', value: 'Dual Asymmetric ERM', basis: 'Illustrative Representation' },
            { label: 'Frequency Band', value: '~40–220 Hz Tactile', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.78, 0.65),
        factory
      )
    );
  }

  // 12. Haptic Actuators
  {
    const group = new THREE.Group();
    group.position.set(0, 0.04, -0.52);

    for (const ax of [-1.05, 1.05]) {
      const box = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.42, 0.22, 0.26)),
        factory.mattePlastic(0x1e293b, 0.5)
      );
      box.position.set(ax, 0, 0);
      group.add(box);

      const wormGear = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 16)),
        factory.metal(0xd97706, 0.26, 0.9)
      );
      wormGear.rotation.z = Math.PI / 2;
      wormGear.position.set(ax, 0.04, -0.06);
      group.add(wormGear);
    }

    parts.push(
      finalizePart(
        {
          id: 'ctrl-haptic-actuators',
          layerIndex: 12,
          name: 'Adaptive Trigger Haptic Actuator Modules',
          category: 'Active Force Feedback',
          parentAssembly: 'Shoulder Mechanisms',
          material: 'Coreless DC Motor + Brass Worm Gear + Optical Potentiometer',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Actively adjusts L2/R2 trigger pull resistance to simulate bowstring tension, ABS brake pulses, or weapon trigger walls.',
          workingPrinciple:
            'A miniature high-torque motor drives a spiral cam gear against the trigger stop, while a feedback potentiometer monitors stop-cam position.',
          connectedTo:
            'Seated directly behind each L2/R2 trigger paddle and wired via ribbon to the main PCB motor drivers.',
          engineeringImportance:
            'Transforms passive springs into software-programmable mechanical resistance profiles.',
          realWorldApplications: ['Programmable trigger stops', 'Force-feedback simulator controls'],
          engineeringExplanation:
            'Self-locking brass worm gearing holds physical resistance walls without drawing continuous motor stall current.',
          failureModes: [
            'Stripped plastic helical cam teeth under forceful trigger pulling',
            'Broken return wire snapping haptic resistance feedback',
          ],
          technicalFacts: ['Independent left/right closed-loop motorized resistance cams'],
          teardownStepNote: 'Unfasten the left and right adaptive trigger actuator pods behind L2/R2.',
          specs: [
            { label: 'Transmission', value: 'Worm Gear + Helical Cam', basis: 'Illustrative Representation' },
            { label: 'Count', value: '2 Independent Trigger Modules', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.35, -0.55),
        factory
      )
    );
  }

  // 13. Speaker and Audio Jack
  {
    const group = new THREE.Group();
    group.position.set(0, -0.1, 0.22);

    const chamber = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.18, 0.16, 0.09, 24)),
      factory.mattePlastic(0x0f172a, 0.55)
    );
    chamber.position.set(0, 0.12, -0.15);
    group.add(chamber);

    const magnet = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 18)),
      factory.metal(0xcbd5e1, 0.22, 0.94)
    );
    magnet.position.set(0, 0.09, -0.15);
    group.add(magnet);

    const jackBarrel = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.12, 0.22)),
      factory.mattePlastic(0x111827, 0.45)
    );
    jackBarrel.position.set(0, -0.02, 0.14);
    group.add(jackBarrel);

    const sleeveRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16)),
      factory.metal(0xd4af37, 0.18, 0.96)
    );
    sleeveRing.rotation.x = Math.PI / 2;
    sleeveRing.position.set(0, -0.02, 0.25);
    group.add(sleeveRing);

    parts.push(
      finalizePart(
        {
          id: 'ctrl-audio',
          layerIndex: 13,
          name: 'Controller Speaker & 3.5 mm TRRS Audio Jack',
          category: 'Audio Subsystem',
          parentAssembly: 'Midframe Audio Bay',
          material: 'Neodymium 1W Speaker + CTIA Gold-Plated 3.5 mm Socket',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Plays localized gameplay audio cues directly from the controller and routes low-latency wired stereo + mic audio.',
          workingPrinciple:
            'Spring-finger contacts inside the PCB-less floating speaker press onto gold mainboard pads; CTIA TRRS contacts carry L/R/GND/Mic.',
          connectedTo:
            'Mounted centrally between the thumbsticks above the lower bridge.',
          engineeringImportance:
            '3.5 mm CTIA headset output guarantees zero-compression wireless-free game chat and spatial audio.',
          realWorldApplications: ['Wired headset audio', 'Handheld acoustic chimes'],
          engineeringExplanation:
            'Spring-finger contacts eliminate delicate solder wires on the speaker transducer for tool-free modular servicing.',
          failureModes: [
            'Crackling 3.5 mm jack from bent tip/ring internal spring leaves',
            'Rattling speaker cone from metal debris stuck to neodymium magnet',
          ],
          technicalFacts: ['Follows 3.5 mm 4-pole CTIA pinout (L, R, GND, Mic)'],
          teardownStepNote: 'Lift out the spring-contact mono speaker capsule and 3.5 mm headset jack.',
          specs: [
            { label: 'Headset Interface', value: '3.5 mm 4-Pole CTIA TRRS', basis: 'Verified Standard' },
            { label: 'Speaker Transducer', value: 'Spring-Contact Neodymium', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.45, 0.45),
        factory
      )
    );
  }

  // 14. USB-C Charging Port
  {
    const group = new THREE.Group();
    group.position.set(0, 0.02, -0.58);

    const shroud = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.085, 0.22)),
      factory.metal(0xcbd5e1, 0.2, 0.94)
    );
    group.add(shroud);

    const tongue = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.11, 0.022, 0.14)),
      factory.mattePlastic(0x0f172a, 0.4)
    );
    tongue.position.z = -0.02;
    group.add(tongue);

    parts.push(
      finalizePart(
        {
          id: 'ctrl-usbc-port',
          layerIndex: 14,
          name: 'USB Type-C Receptacle & Charge IC',
          category: 'Power & Data I/O',
          parentAssembly: 'Main Controller Logic PCB',
          material: 'Stainless Steel Seam-Welded Shell + LCP Tongue + 24-Pin Pins',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Delivers reversible 5V USB-C charging power and low-latency wired USB HID telemetry to PC or console.',
          workingPrinciple:
            'Dual CC configuration resistors negotiate 5V 1.5A charging while D+/D- differential lines carry high-speed USB 2.0 HID packets.',
          connectedTo:
            'Through-hole anchored along the upper rear edge of the main logic PCB.',
          engineeringImportance:
            'Heavy 4-leg stainless through-hole shields resist torque stress from accidental cable yanks.',
          realWorldApplications: ['Reversible wired HID controllers', 'USB-C portable charging'],
          engineeringExplanation:
            'An adjacent dedicated PMIC manages constant-current/constant-voltage Li-Ion battery charging while isolating system play current.',
          failureModes: [
            'Cracked solder joints from plugged-in drops bending the USB-C port',
            'Lint packed inside socket blocking full plug latch',
          ],
          technicalFacts: ['Standard 24-pin USB Type-C reversible mechanical footprint'],
          teardownStepNote: 'Inspect the upper mid-mount USB-C steel shell and 4 structural through-hole anchor tabs.',
          specs: [
            { label: 'Connector Standard', value: 'USB Type-C (Reversible)', basis: 'Verified Standard' },
            { label: 'Charge Profile', value: '5 V CC/CV Managed', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.1, -0.75),
        factory
      )
    );
  }

  // 15. Internal Wireless Antenna
  {
    const group = new THREE.Group();
    group.position.set(0.32, 0.12, 0.05);

    const antPcb = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.38, 0.02, 0.12)),
      factory.mattePlastic(0x065f46, 0.45)
    );
    group.add(antPcb);

    const copperTrace = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.008, 0.06)),
      factory.metal(0xd97706, 0.22, 0.94)
    );
    copperTrace.position.y = 0.014;
    group.add(copperTrace);

    const coax = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.014, 0.014, 0.26, 8)),
      factory.mattePlastic(0x111827, 0.7)
    );
    coax.rotation.z = Math.PI / 2;
    coax.position.set(-0.24, 0, -0.02);
    group.add(coax);

    parts.push(
      finalizePart(
        {
          id: 'ctrl-antenna',
          layerIndex: 15,
          name: '2.4 GHz Bluetooth / RF Antenna Module',
          category: 'Wireless RF',
          parentAssembly: 'Main Electronics Stack',
          material: 'Etched Meandered Copper PCB Trace + Micro-Coax Jumper',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Radiates and receives 2.4 GHz Bluetooth Classic / BLE control and audio streams at minimal latency.',
          workingPrinciple:
            'A quarter-wavelength inverted-F PCB copper trace resonates at 2.45 GHz in free clearance away from the battery ground plane.',
          connectedTo:
            'Mounted high inside the center shell and fed from the main MCU RF matching network.',
          engineeringImportance:
            'Clearance above steel battery shields prevents body attenuation and input drops across living-room distances.',
          realWorldApplications: ['Low-latency wireless gamepads', '2.4 GHz ISM-band transceivers'],
          engineeringExplanation:
            'Routing the antenna outside the metal chassis shadow preserves omnidirectional radiation even when gripped tightly in both hands.',
          failureModes: [
            'Detached U.FL micro-coax snap reducing wireless range to 1 meter',
            'De-tuned trace from unauthorized metallic shell wraps',
          ],
          technicalFacts: ['Operates in 2.400–2.4835 GHz unlicensed ISM band'],
          teardownStepNote: 'Pop off the micro-coax U.FL plug and peel the inverted-F antenna paddle.',
          specs: [
            { label: 'Frequency Band', value: '2.4 GHz ISM (Bluetooth)', basis: 'Verified Standard' },
            { label: 'Topology', value: 'PCB Inverted-F Element', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.45, 0.45, 0.35),
        factory
      )
    );
  }

  // 16. Internal Supports and Screws
  {
    const group = new THREE.Group();
    group.position.set(0, -0.05, 0);

    const midframe = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(2.38, 0.08, 1.15)),
      factory.mattePlastic(0x334155, 0.65)
    );
    group.add(midframe);

    const screwGeo = factory.trackDisposable(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 10));
    const screwMat = factory.metal(0x94a3b8, 0.24, 0.92);
    const screws: InstanceTransform[] = [];
    for (const [sx, sz] of [
      [-1.35, 0.72],
      [1.35, 0.72],
      [-1.08, -0.58],
      [1.08, -0.58],
      [-0.45, -0.62],
      [0.45, -0.62],
      [-0.75, 0.25],
      [0.75, 0.25],
      [0, 0.42],
      [0, -0.42],
    ]) {
      screws.push({ x: sx, y: -0.22, z: sz });
    }
    group.add(buildInstancedMesh(screwGeo, screwMat, screws));

    parts.push(
      finalizePart(
        {
          id: 'ctrl-fasteners-frame',
          layerIndex: 16,
          name: 'Internal Midframe Skeleton & 10 Chassis Screws',
          category: 'Structural Frame',
          parentAssembly: 'Core Chassis',
          material: '20% Glass-Filled ABS Midframe + Carbon-Steel Thread Screws',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Binds triggers, rumble cavities, battery cradle, and main PCB into one rigid torsion-free structural bridge.',
          workingPrinciple:
            'Ribbed glass-filled nylon resists creep while 10 thread-forming steel screws clamp the two outer shells around internal components.',
          connectedTo:
            'Central mechanical backbone linking front faceplate, rear shell, triggers, and battery tray.',
          engineeringImportance:
            'Absorbs drop impact without transmitting shear stress to fragile PCB solder joints.',
          realWorldApplications: ['Precision structural midframes', 'Glass-reinforced polymer skeletons'],
          engineeringExplanation:
            'Internal stiffening ribs prevent the controller creaking sound common in hollow single-wall enclosures.',
          failureModes: [
            'Stripped plastic screw bosses from over-torquing during reassembly',
            'Cracked trigger axle pockets',
          ],
          technicalFacts: ['10 thread-forming steel fasteners hold front shell, midframe, and rear shell'],
          teardownStepNote: 'Remove the remaining internal midframe screws to separate the structural skeleton.',
          specs: [
            { label: 'Core Polymer', value: 'Glass-Filled ABS Frame', basis: 'Illustrative Representation' },
            { label: 'Fasteners', value: '10× Steel Case Screws', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.35, 0),
        factory
      )
    );
  }

  return {
    id: 'controller',
    name: 'Gaming Controller',
    subtitle: '16 Component Groups · Hall Thumbsticks · Adaptive Triggers & Haptics',
    classification: {
      modelClass: 'Modern Wireless Dual-Haptic Gamepad Assembly',
      representationNotice: '16 separately selectable mechanical, acoustic, RF, and silicon component groups.',
      approximateDimensions: 'Representative ~160 × 106 × 66 mm ergonomic twin-grip form factor.',
      verifiedStandards: 'USB Type-C 24-Pin Interface, 3.5 mm CTIA Audio Jack, 2.4 GHz ISM Radio Band.',
      illustrativeNote: 'Hall-effect gimbals, adaptive worm-gear triggers, and ERM weights illustrate modern multi-haptic gamepad designs.',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.15, 3.25, 3.85),
    defaultCameraTarget: new THREE.Vector3(0, 1.95, 0),
    dispose: () => factory.disposeAll(),
  };
}
