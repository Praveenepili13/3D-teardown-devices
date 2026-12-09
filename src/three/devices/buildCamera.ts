import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createContouredCameraBodyGeometry,
  createRoundedRectPlate,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import {
  createBatteryLabelTexture,
  createPcbTexture,
  createSiliconDieTexture,
} from '../textures';

export function buildCamera(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 1.95, 0);

  const parts: BuiltPart[] = [];

  // 1. Front Lens Element (Shell)
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.05, 1.08);

    const glassGeo = factory.trackDisposable(
      new THREE.SphereGeometry(0.62, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.34)
    );
    const frontGlass = new THREE.Mesh(glassGeo, factory.glass(0x93c5fd, 0.32, 1.62));
    frontGlass.rotation.x = Math.PI / 2;
    frontGlass.position.z = -0.34;
    group.add(frontGlass);

    const filterRim = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.57, 0.036, 14, 48)),
      factory.metal(0x1e293b, 0.32, 0.85)
    );
    filterRim.position.z = 0.08;
    group.add(filterRim);

    const redRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.585, 0.014, 10, 48)),
      factory.mattePlastic(0xdc2626, 0.38)
    );
    redRing.position.z = 0.04;
    group.add(redRing);

    parts.push(
      finalizePart(
        {
          id: 'camera-front-lens',
          layerIndex: 1,
          name: 'Front Lens Element & Filter Rim',
          category: 'Optical Objective',
          parentAssembly: '50mm f/1.2 Prime Lens',
          material: 'Multi-Coated ED Crown Glass + Black Anodized Filter Ring',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Gathers wide-aperture light bundles, reduces chromatic aberration, and shields interior lens groups with a 77 mm filter thread.',
          workingPrinciple:
            'High-index convex glass bends off-axis rays toward the optical axis while multi-layer vapor-deposited AR coatings suppress flare below 0.2% reflectance.',
          connectedTo:
            'Threaded into the front retaining ring of the main lens barrel ahead of the aperture diaphragm.',
          engineeringImportance:
            'Controls corner sharpness, flare contrast, and mechanical dust sealing at the front optical entry.',
          realWorldApplications: ['Full-frame prime cinema & portrait lenses', 'Low-light mirrorless optics'],
          engineeringExplanation:
            'Large front meniscus glass minimizes spherical aberration at f/1.2 while the stepped aluminum retaining collar preserves concentric alignment.',
          failureModes: [
            'Anti-reflective coating scratches from abrasive cleaning',
            'Impacted filter thread ovalization preventing screw-in filters',
          ],
          technicalFacts: ['Multi-layer AR fluorite/magnesium-fluoride surface treatment'],
          teardownStepNote: 'Unscrew the front retaining nameplate ring to release the convex objective meniscus.',
          specs: [
            { label: 'Filter Thread Class', value: '77 mm Threaded Ring', basis: 'Approximate Dimension' },
            { label: 'Refractive Index', value: '~1.62 ED Glass', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, 1.95),
        factory
      )
    );
  }

  // 2. Lens Barrel (Shell)
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.05, 0.76);

    const barrelMat = factory.mattePlastic(0x141820, 0.65);
    const knurlMat = factory.rubber(0x090b10, 0.92);
    const chromeMat = factory.metal(0xe2e8f0, 0.16, 0.96, 0.55);
    const goldMat = factory.metal(0xd4af37, 0.22, 0.95);

    const outerTube = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.58, 0.54, 0.54, 42, 1, true)),
      barrelMat
    );
    outerTube.rotation.x = Math.PI / 2;
    group.add(outerTube);

    const rearCollar = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.54, 0.48, 0.22, 40)),
      barrelMat
    );
    rearCollar.rotation.x = Math.PI / 2;
    rearCollar.position.z = -0.3;
    group.add(rearCollar);

    const gripRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.588, 0.588, 0.22, 42)),
      knurlMat
    );
    gripRing.rotation.x = Math.PI / 2;
    gripRing.position.z = 0.04;
    group.add(gripRing);

    const bayonet = new THREE.Mesh(
      factory.trackDisposable(new THREE.RingGeometry(0.37, 0.49, 40)),
      chromeMat
    );
    bayonet.position.z = -0.415;
    group.add(bayonet);

    const switchPlate = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.2, 0.22)),
      factory.mattePlastic(0x0f172a, 0.55)
    );
    switchPlate.position.set(-0.56, 0.08, -0.08);
    group.add(switchPlate);

    const afSwitch = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.03, 0.06, 0.07)),
      factory.metal(0x94a3b8, 0.3, 0.85)
    );
    afSwitch.position.set(-0.6, 0.11, -0.08);
    group.add(afSwitch);

    const pinGeo = factory.trackDisposable(new THREE.BoxGeometry(0.02, 0.025, 0.015));
    const pins: InstanceTransform[] = [];
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI * 0.72 + i * 0.12;
      pins.push({ x: Math.cos(ang) * 0.38, y: Math.sin(ang) * 0.38, z: -0.365 });
    }
    group.add(buildInstancedMesh(pinGeo, goldMat, pins));

    parts.push(
      finalizePart(
        {
          id: 'camera-lens-barrel',
          layerIndex: 2,
          name: 'Lens Barrel & Stainless Bayonet Mount',
          category: 'Optical Housing',
          parentAssembly: '50mm f/1.2 Prime Lens',
          material: 'Polycarbonate Barrel + Stainless Steel Flange + Rubber Grip',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Maintains flange focal distance rigidity, houses AF/MF mode switches, and locks optically to the body via a steel bayonet.',
          workingPrinciple:
            'Spring-loaded bayonet tabs pull the lens flange tightly against body shims while gold leaf contacts pass I2C lens telemetry.',
          connectedTo:
            'Surrounds the aperture iris and focus actuator; locks onto the body lens-mount ring.',
          engineeringImportance:
            'Even 20 µm of tilt in the flange mount shifts edge focus plane across a wide-open f/1.2 frame.',
          realWorldApplications: ['Interchangeable lens camera ecosystems', 'Cinema PL/RF mounts'],
          engineeringExplanation:
            'Combines lightweight composite housing with a hardened stainless steel bayonet and weather-sealing lip around the camera body throat.',
          failureModes: [
            'Oxidized gold communication pins causing Err communication faults',
            'Drop-induced decentering or loose helicoid barrel play',
          ],
          technicalFacts: ['8-pin digital lens communication bus at bayonet throat'],
          teardownStepNote: 'Depress the lens release lock pin and rotate the barrel counter-clockwise.',
          specs: [
            { label: 'Mount Interface', value: 'Steel Bayonet (8-Pin)', basis: 'Verified Standard' },
            { label: 'Barrel Diameter', value: '~85 mm Class', basis: 'Approximate Dimension' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, 1.45),
        factory
      )
    );
  }

  // 3. Lens Aperture Assembly
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.05, 0.78);

    const housingRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.36, 0.028, 12, 36)),
      factory.metal(0x334155, 0.35, 0.88)
    );
    group.add(housingRing);

    const bladeGeo = factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.09, 0.008));
    const bladeMat = factory.metal(0x111827, 0.48, 0.78);
    const blades: InstanceTransform[] = [];
    for (let i = 0; i < 9; i++) {
      const ang = (i / 9) * Math.PI * 2;
      blades.push({
        x: Math.cos(ang) * 0.25,
        y: Math.sin(ang) * 0.25,
        z: (i % 2) * 0.006,
        rz: ang + 0.55,
      });
    }
    group.add(buildInstancedMesh(bladeGeo, bladeMat, blades));

    const actuatorArm = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.032, 0.032, 0.09, 14)),
      factory.metal(0xd97706, 0.3, 0.9)
    );
    actuatorArm.rotation.x = Math.PI / 2;
    actuatorArm.position.set(0.36, -0.1, 0);
    group.add(actuatorArm);

    parts.push(
      finalizePart(
        {
          id: 'camera-aperture',
          layerIndex: 3,
          name: '9-Blade Iris Aperture Assembly',
          category: 'Exposure Control',
          parentAssembly: '50mm f/1.2 Prime Lens',
          material: 'Teflon-Coated Spring Steel Blades + Stepper Actuator',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Modulates entrance pupil diameter from f/1.2 to f/16 to control exposure light flux and depth-of-field bokeh.',
          workingPrinciple:
            'A miniature stepping actuator rotates an internal cam ring, pivoting 9 curved overlapping blades simultaneously toward or away from the optical center.',
          connectedTo:
            'Mounted inside the middle optical cell of the lens barrel and driven via ribbon from the bayonet contacts.',
          engineeringImportance:
            'Curved multi-blade geometry maintains a nearly circular entrance pupil even when stopped down 2–3 stops.',
          realWorldApplications: ['Still photography aperture control', 'Stepless cinema T-stop irises'],
          engineeringExplanation:
            'Each thin matte-black blade pivots on brass pins inside two concentric cam plates to vary effective optical stop within milliseconds.',
          failureModes: [
            'Oil migration onto blades causing sticky slow iris closure',
            'Broken flex cable preventing aperture stop-down during exposure',
          ],
          technicalFacts: ['Odd 9-blade count minimizes harsh diffraction star spikes'],
          teardownStepNote: 'Extract the middle optical barrel to access the 9-blade electromagnetic diaphragm cell.',
          specs: [
            { label: 'Blade Count', value: '9 Curved Overlapping', basis: 'Illustrative Representation' },
            { label: 'Aperture Range', value: 'f/1.2 – f/16 Class', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 1.05),
        factory
      )
    );
  }

  // 4. Focus Mechanism
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.05, 0.62);

    const floatGlass = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.34, 0.34, 0.055, 32)),
      factory.glass(0x60a5fa, 0.34, 1.58)
    );
    floatGlass.rotation.x = Math.PI / 2;
    group.add(floatGlass);

    const usmStator = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.41, 0.045, 14, 42)),
      factory.metal(0xc2410c, 0.28, 0.92)
    );
    group.add(usmStator);

    const guideRodMat = factory.metal(0xe2e8f0, 0.14, 0.96);
    for (const ang of [0.4, 2.5, 4.6]) {
      const rod = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 10)),
        guideRodMat
      );
      rod.rotation.x = Math.PI / 2;
      rod.position.set(Math.cos(ang) * 0.38, Math.sin(ang) * 0.38, 0);
      group.add(rod);
    }

    parts.push(
      finalizePart(
        {
          id: 'camera-focus-mech',
          layerIndex: 4,
          name: 'Ultrasonic Focus Group & Guide Mechanism',
          category: 'Optical Actuation',
          parentAssembly: '50mm f/1.2 Prime Lens',
          material: 'Piezoelectric Copper Ring Stator + Precision Guide Rods',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Translates the internal floating focusing lens element axially along precision rails for high-speed silent autofocus.',
          workingPrinciple:
            'Traveling ultrasonic flexural waves in the piezoelectric stator drive the rotor via micro-friction, tracked by an optical GMR encoder strip.',
          connectedTo:
            'Mounted behind the aperture cell inside the lens barrel; powered from body bayonet pins.',
          engineeringImportance:
            'Sub-micron linear positioning accuracy enables fast eye-AF tracking at shallow f/1.2 depth of field.',
          realWorldApplications: ['Ring-USM / Nano-USM autofocus lenses', 'Precision optical stages'],
          engineeringExplanation:
            'Eliminates noisy reduction gears by coupling resonant piezoelectric vibrations directly into smooth rotational focus travel.',
          failureModes: [
            'Worn guide bushings causing binding or AF hunting',
            'Contaminated encoder strip causing erratic focus jumps',
          ],
          technicalFacts: ['Direct-drive silent piezo motor holds position when unpowered'],
          teardownStepNote: 'Lift out the rear optical focusing group and piezoelectric ring stator.',
          specs: [
            { label: 'Actuator Type', value: 'Ring Ultrasonic / Linear', basis: 'Illustrative Representation' },
            { label: 'Guide Rails', value: '3× Hardened Steel Shafts', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 0.72),
        factory
      )
    );
  }

  // 5. Image Sensor
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.05, 0.2);

    const carrier = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.64, 0.44, 0.025)),
      factory.mattePlastic(0x1e293b, 0.45)
    );
    group.add(carrier);

    const dieTex = createSiliconDieTexture(maxAnisotropy, '#059669', '#1d4ed8');
    const cmos = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.52, 0.34)),
      factory.texturedPbr(dieTex, 0.08, 0.35, 0.95)
    );
    cmos.position.z = 0.016;
    group.add(cmos);

    const coverGlass = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.56, 0.38, 0.008)),
      factory.glass(0x67e8f9, 0.28, 1.5)
    );
    coverGlass.position.z = 0.024;
    group.add(coverGlass);

    parts.push(
      finalizePart(
        {
          id: 'camera-sensor',
          layerIndex: 5,
          name: 'Full-Frame CMOS Image Sensor & IR Filter',
          category: 'Imaging Silicon',
          parentAssembly: 'Sensor Assembly',
          material: 'Back-Illuminated Monocrystalline Silicon + Piezo IR-Cut Glass',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Converts incoming optical photons into 14-bit digital pixel charges while blocking unwanted infrared wavelengths.',
          workingPrinciple:
            'Photodiodes beneath RGB Bayer microlenses generate electron-hole pairs proportional to photon flux, digitized by column-parallel ADCs.',
          connectedTo:
            'Bonded onto the 5-axis IBIS sensor carrier and connected via twin high-speed LVDS flex ribbons to the main DSP board.',
          engineeringImportance:
            'Determines dynamic range, ISO noise floor, readout rolling-shutter speed, and color fidelity.',
          realWorldApplications: ['Full-frame 35mm cinema & photography', 'Scientific astrophotography'],
          engineeringExplanation:
            'A 36 × 24 mm backside-illuminated die collects 2.3× more photons per unit area than APS-C sensors, topped with ultrasonic dust-shake glass.',
          failureModes: [
            'Laser damage burning permanent hot-pixel streaks into photodiodes',
            'Stubborn oil spots or scratches on the thin front optical low-pass glass',
          ],
          technicalFacts: ['35mm full-frame active imaging area measures 36.0 × 24.0 mm'],
          teardownStepNote: 'Unplug the sensor LVDS ribbons and separate the CMOS package from the IBIS carrier.',
          specs: [
            { label: 'Sensor Format', value: '36.0 × 24.0 mm (Full Frame)', basis: 'Verified Standard' },
            { label: 'Readout Bit Depth', value: '14-Bit Column ADC', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 0.42),
        factory
      )
    );
  }

  // 6. Sensor Mounting Assembly (5-Axis IBIS)
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.05, 0.14);

    const frame = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.84, 0.64, 0.03)),
      factory.metal(0x64748b, 0.34, 0.9)
    );
    group.add(frame);

    const coilMat = factory.metal(0xd97706, 0.26, 0.92);
    for (const [cx, cy] of [
      [-0.32, 0],
      [0.32, 0],
      [0, -0.24],
      [0, 0.24],
    ]) {
      const coil = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.11, 0.11, 0.025)),
        coilMat
      );
      coil.position.set(cx, cy, 0.02);
      group.add(coil);
    }

    const screwGeo = factory.trackDisposable(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 10));
    const studs: InstanceTransform[] = [
      { x: -0.38, y: 0.28, z: 0.01, rx: Math.PI / 2 },
      { x: 0.38, y: 0.28, z: 0.01, rx: Math.PI / 2 },
      { x: 0, y: -0.29, z: 0.01, rx: Math.PI / 2 },
    ];
    group.add(buildInstancedMesh(screwGeo, factory.metal(0xe2e8f0, 0.2, 0.95), studs));

    parts.push(
      finalizePart(
        {
          id: 'camera-ibis-stage',
          layerIndex: 6,
          name: '5-Axis IBIS Sensor Mounting Frame',
          category: 'Stabilization Mechanics',
          parentAssembly: 'Sensor Assembly',
          material: 'Stainless Suspension Plate + Copper Voice Coils + Ceramic Balls',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Suspends the full-frame CMOS sensor magnetically on frictionless ceramic bearings to cancel 5-axis hand shake.',
          workingPrinciple:
            'Lorentz forces generated by four copper coils opposing permanent rare-earth magnets counter pitch, yaw, roll, X, and Y motion in real time.',
          connectedTo:
            'Three spring-loaded calibration bolts attach the IBIS stage directly to the die-cast chassis flange plane.',
          engineeringImportance:
            'Delivers up to 7–8 stops of slow-shutter stabilization and enables high-resolution multi-shot pixel shift.',
          realWorldApplications: ['Handheld 5-axis video & still stabilization', 'Sensor-shift high-res imaging'],
          engineeringExplanation:
            'Hall-effect position sensors measure the floating plate micron-by-micron at >10 kHz to hold the sensor centered when stationary.',
          failureModes: [
            'De-calibrated 3-point tilt screws causing asymmetrical corner softness',
            'Voice-coil open circuit producing IBIS rattle error',
          ],
          technicalFacts: ['3-point spring-loaded studs set exact flange focal plane alignment'],
          teardownStepNote: 'Mark the 3 spring-tensioned calibration screws before unscrewing the IBIS chassis.',
          specs: [
            { label: 'Stabilization Axes', value: '5-Axis (X, Y, Pitch, Yaw, Roll)', basis: 'Illustrative Representation' },
            { label: 'Alignment Hardware', value: '3-Point Spring Calibrated Mount', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.35, 0, 0.25),
        factory
      )
    );
  }

  // 7. Shutter Mechanism
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.05, 0.3);

    const frame = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.74, 0.56, 0.036)),
      factory.mattePlastic(0x0f172a, 0.52)
    );
    group.add(frame);

    const curtainMat = factory.metal(0x334155, 0.45, 0.65);
    for (let i = 0; i < 5; i++) {
      const slat = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.54, 0.068, 0.008)),
        curtainMat
      );
      slat.position.set(-0.04, -0.14 + i * 0.072, 0.022);
      group.add(slat);
    }

    const solenoid = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 16)),
      factory.metal(0xb45309, 0.3, 0.9)
    );
    solenoid.position.set(0.32, 0, 0.02);
    group.add(solenoid);

    parts.push(
      finalizePart(
        {
          id: 'camera-shutter',
          layerIndex: 7,
          name: 'Dual-Curtain Focal-Plane Shutter',
          category: 'Mechanical Timing',
          parentAssembly: 'Optical Box',
          material: 'Carbon-Fiber Reinforced Slats + Coreless Charge Solenoids',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Meters physical exposure duration down to 1/8000 s by sweeping front and rear slatted curtains across the sensor.',
          workingPrinciple:
            'A coreless motor tensions curtain springs while electromagnets release front then rear blades with sub-millisecond slit separation.',
          connectedTo:
            'Bolted between the lens mirror box throat and the IBIS image sensor carrier.',
          engineeringImportance:
            'Eliminates electronic rolling-shutter distortion with flash sync speeds up to 1/250 s.',
          realWorldApplications: ['Mechanical focal-plane photography', 'High-speed strobe sync'],
          engineeringExplanation:
            'Ultra-light carbon slats travel 24 mm vertically in roughly 2.5–3.5 milliseconds with balanced counter-dampers to prevent bounce.',
          failureModes: [
            'Curtain slat buckling from physical finger contact or worn linkages after 200k cycles',
            'Sticky release electromagnet causing partial dark frame banding',
          ],
          technicalFacts: ['Rated mechanical life typically 200,000–500,000 actuation cycles'],
          teardownStepNote: 'Remove the 4 corner retaining screws to lift the focal-plane shutter box.',
          specs: [
            { label: 'Max Mechanical Speed', value: '1/8000 s Class', basis: 'Approximate Dimension' },
            { label: 'Actuation Life', value: '~300,000 Cycles', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.3, 0.35, 0.45),
        factory
      )
    );
  }

  // 8. Mirror Mechanism (Optional for DSLR Models)
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.05, 0.44);

    const mirrorBox = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.68, 0.52, 0.16)),
      factory.mattePlastic(0x0b0f17, 0.72)
    );
    group.add(mirrorBox);

    const mirrorGlass = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.46, 0.34, 0.012)),
      factory.metal(0xe2e8f0, 0.04, 0.98)
    );
    mirrorGlass.rotation.x = -Math.PI / 4;
    mirrorGlass.position.set(0, -0.02, 0.01);
    group.add(mirrorGlass);

    const camArm = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 12)),
      factory.metal(0x94a3b8, 0.28, 0.92)
    );
    camArm.rotation.x = Math.PI / 2;
    camArm.position.set(0.32, 0.15, 0);
    group.add(camArm);

    parts.push(
      finalizePart(
        {
          id: 'camera-mirror-box',
          layerIndex: 8,
          name: 'Reflex Mirror Mechanism (DSLR Models)',
          category: 'Optical Finder Path',
          parentAssembly: 'Optical Box (DSLR Configuration)',
          material: 'Half-Silvered Front-Surface Glass + Cam Sequencer',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Reflects 100% of incoming lens light upward to the optical viewfinder between shots, flipping clear during capture (omitted on mirrorless cameras).',
          workingPrinciple:
            'A geared spring cam snaps the 45° front-surface mirror upward against foam damper pads in ~40 ms while blocking stray viewfinder light.',
          connectedTo:
            'Sits directly behind the lens bayonet mount ahead of the focal-plane shutter.',
          engineeringImportance:
            'Enables zero-lag true-optical framing in DSLR bodies, though replaced by EVF feeds in mirrorless designs.',
          realWorldApplications: ['Traditional DSLR cameras', 'Optical phase-detect AF sub-mirror systems'],
          engineeringExplanation:
            'A semi-silvered zone at center lets ~30% of light pass onto a secondary 45° sub-mirror feeding phase-detect autofocus sensors in the floor.',
          failureModes: [
            'Degraded mirror-damper foam leaving gummy marks on mirror glass',
            'Mirror flip-motor gear breakage causing Err viewfinder blackout',
          ],
          technicalFacts: ['Present in DSLR architectures; mirrorless cameras route directly to EVF'],
          teardownStepNote: 'Detach the DSLR reflex mirror box assembly behind the bayonet throat (DSLR variant).',
          specs: [
            { label: 'Applicability', value: 'DSLR Optional Module', basis: 'Verified Standard' },
            { label: 'Reflex Angle', value: '45° Front-Silvered', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.35, -0.35, 0.6),
        factory
      )
    );
  }

  // 9. Viewfinder / EVF Module
  {
    const group = new THREE.Group();
    group.position.set(-0.22, 0.56, -0.05);

    const turret = new THREE.Mesh(
      createRoundedRectPlate(0.68, 0.42, 0.42, 0.08, 0.015, 0.015),
      factory.mattePlastic(0x161b25, 0.58)
    );
    turret.rotation.x = Math.PI / 2;
    group.add(turret);

    const evfOled = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.28, 0.2)),
      factory.emissive(0x0f172a, 0x38bdf8, 0.7)
    );
    evfOled.position.set(0, 0, -0.18);
    evfOled.rotation.y = Math.PI;
    group.add(evfOled);

    const eyecup = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.18, 0.04, 12, 28)),
      factory.rubber(0x0b0e14, 0.94)
    );
    eyecup.position.set(0, -0.02, -0.24);
    group.add(eyecup);

    parts.push(
      finalizePart(
        {
          id: 'camera-viewfinder',
          layerIndex: 9,
          name: 'EVF / Pentaprism Viewfinder Assembly',
          category: 'Optical Viewing',
          parentAssembly: 'Top Optical Deck',
          material: '0.5" Micro-OLED + Multi-Element Eyepiece + Silicone Eyecup',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Presents a real-time, lag-free high-DPI live exposure preview (EVF) or pentaprism optical reflection directly to the photographer eye.',
          workingPrinciple:
            'A 5.76M-dot micro-OLED panel projects magnified light through a diopter-adjustable triplet lens barrel triggered by an IR proximity sensor.',
          connectedTo:
            'Mounts under the top housing hump and connects via MIPI ribbon to the main image processor.',
          engineeringImportance:
            'Lets photographers judge focus peaking, histograms, and white balance accurately even in harsh midday sun.',
          realWorldApplications: ['Mirrorless EVF viewfinders', 'DSLR roof pentaprism optics'],
          engineeringExplanation:
            'Adjustable eyepiece glass compensates -4 to +2 diopters so near- or far-sighted shooters can view crisp viewfinder focus without glasses.',
          failureModes: [
            'OLED burn-in from bright status overlays over years',
            'Fogged inner eyepiece lens under humid condensation',
          ],
          technicalFacts: ['IR eye proximity sensor switches display automatically between EVF and rear LCD'],
          teardownStepNote: 'Unfasten the viewfinder housing from the top chassis deck and disconnect its MIPI ribbon.',
          specs: [
            { label: 'Refresh Rate', value: '120 Hz Micro-OLED Class', basis: 'Approximate Dimension' },
            { label: 'Magnification', value: '~0.78× Eyepiece', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.85, -0.15),
        factory
      )
    );
  }

  // 10. Main Image-Processing Board
  {
    const group = new THREE.Group();
    group.position.set(0.06, -0.04, -0.08);

    const pcbTex = createPcbTexture(maxAnisotropy, '#092e20', '#16a34a', '#fbbf24');
    const pcb = new THREE.Mesh(
      createRoundedRectPlate(1.48, 0.92, 0.036, 0.04, 0.004, 0.004),
      factory.texturedPbr(pcbTex, 0.42, 0.2)
    );
    group.add(pcb);

    const dieTex = createSiliconDieTexture(maxAnisotropy, '#1d4ed8', '#7c3aed');
    for (const ax of [-0.3, 0.22]) {
      const asic = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.24, 0.03)),
        factory.texturedPbr(dieTex, 0.14, 0.5, 0.65)
      );
      asic.position.set(ax, 0.06, 0.03);
      group.add(asic);
    }

    const cardCage = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.36, 0.055)),
      factory.metal(0xcbd5e1, 0.25, 0.92)
    );
    cardCage.position.set(0.55, -0.05, 0.035);
    group.add(cardCage);

    const ioPorts = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.26, 0.06)),
      factory.metal(0x94a3b8, 0.22, 0.9)
    );
    ioPorts.position.set(-0.7, 0.05, 0.035);
    group.add(ioPorts);

    parts.push(
      finalizePart(
        {
          id: 'camera-main-pcb',
          layerIndex: 10,
          name: 'Main Image-Processing Motherboard',
          category: 'Core Compute',
          parentAssembly: 'Main Electronics Stack',
          material: '12-Layer Copper HDI FR-4 + Dual Image DSP BGA + Card Cage',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Debayers 45 MP RAW frames, executes 4K/8K video compression, AI subject-tracking AF, and high-speed CFexpress/SD bursts.',
          workingPrinciple:
            'Dual dedicated ISP ASICs stream parallel sensor LVDS data into wide LPDDR5 ring buffers before writing encoded streams via PCIe/SD interfaces.',
          connectedTo:
            'Receives LVDS sensor lines, interfaces with the top control PCB, and drives the EVF, LCD, and I/O ports.',
          engineeringImportance:
            'High thermal dissipation directly behind the sensor drives continuous 4K60/8K recording limits.',
          realWorldApplications: ['Real-time RAW image pipelines', 'Edge AI autofocus subject detection'],
          engineeringExplanation:
            'Copper shield cans and graphite thermal pads sink several watts of DSP heat into the magnesium unibody wall.',
          failureModes: [
            'Bent memory card slot pins causing write failures',
            'BGA solder fatigue after sustained high-heat 8K video capture',
          ],
          technicalFacts: ['Dedicated hardware ISP handles demosaicing, noise reduction, and lens aberration lookup'],
          teardownStepNote: 'Detach all ZIF flex ribbons, SD door cables, and remove the main processing PCB.',
          specs: [
            { label: 'Board Stackup', value: '12-Layer HDI FR-4', basis: 'Illustrative Representation' },
            { label: 'I/O Interfaces', value: 'USB-C 3.2 · Full HDMI · CFexpress', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, -0.45),
        factory
      )
    );
  }

  // 11. Control PCB (Top Dials & Shutter Button)
  {
    const group = new THREE.Group();
    group.position.set(0.32, 0.56, 0.05);

    const ctrlBoard = new THREE.Mesh(
      createRoundedRectPlate(1.12, 0.032, 0.36, 0.04, 0.004, 0.004),
      factory.mattePlastic(0x064e3b, 0.5)
    );
    ctrlBoard.rotation.x = Math.PI / 2;
    group.add(ctrlBoard);

    const shutterBtn = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.085, 0.09, 0.08, 22)),
      factory.metal(0x94a3b8, 0.22, 0.92)
    );
    shutterBtn.position.set(0.36, 0.06, 0.16);
    group.add(shutterBtn);

    const modeDial = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 26)),
      factory.mattePlastic(0x0f172a, 0.45)
    );
    modeDial.position.set(-0.22, 0.06, -0.02);
    group.add(modeDial);

    const rearDial = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 22)),
      factory.metal(0x334155, 0.35, 0.85)
    );
    rearDial.position.set(0.24, 0.05, -0.1);
    group.add(rearDial);

    parts.push(
      finalizePart(
        {
          id: 'camera-ctrl-pcb',
          layerIndex: 11,
          name: 'Top-Deck Control PCB & Rotary Encoders',
          category: 'User Interface',
          parentAssembly: 'Top Control Deck',
          material: 'FR-4 PCB + Two-Stage Snap Dome + Optical Encoders',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Translates half-press AF trigger, full shutter release, PASM mode dial, and command wheel rotations into clean GPIO interrupts.',
          workingPrinciple:
            'A dual-dome stainless snap switch closes first at 40% travel for AF/AE lock and bottoms out cleanly for capture.',
          connectedTo:
            'Mounted inside the top magnesium deck and bridged to the main motherboard via a 24-pin FFC flex cable.',
          engineeringImportance:
            'Tactile debounce and weather-sealed rotary seals keep dust and rain out of top exposure controls.',
          realWorldApplications: ['Two-stage industrial triggers', 'Sealed rotary command encoders'],
          engineeringExplanation:
            'Gray-code quadrature encoders track wheel direction regardless of rotation speed without mechanical wiper wear.',
          failureModes: [
            'Salt/sweat corrosion on half-press dome causing shutter button failure',
            'Skippy command dial pulses from worn optical slots',
          ],
          technicalFacts: ['Two-stage shutter switch separates metering/AF engagement from capture trigger'],
          teardownStepNote: 'Unfasten the top deck plate to disconnect and lift the control dial PCB.',
          specs: [
            { label: 'Shutter Switch', value: '2-Stage Snap Dome', basis: 'Illustrative Representation' },
            { label: 'Dial Sensing', value: 'Quadrature Rotary Encoder', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.42, 0.72, 0),
        factory
      )
    );
  }

  // 12. LCD Display
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.08, -0.44);

    const lcdFrame = new THREE.Mesh(
      createRoundedRectPlate(1.02, 0.7, 0.042, 0.03, 0.005, 0.005),
      factory.mattePlastic(0x0f172a, 0.42)
    );
    group.add(lcdFrame);

    const screen = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.92, 0.6)),
      factory.emissive(0x091322, 0x1e3a8a, 0.45)
    );
    screen.position.z = -0.023;
    screen.rotation.y = Math.PI;
    group.add(screen);

    const hinge = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.032, 0.032, 0.36, 14)),
      factory.metal(0x94a3b8, 0.25, 0.92)
    );
    hinge.position.set(-0.54, 0, 0.01);
    group.add(hinge);

    parts.push(
      finalizePart(
        {
          id: 'camera-lcd',
          layerIndex: 12,
          name: 'Vari-Angle Touch LCD Display Module',
          category: 'Rear Display',
          parentAssembly: 'Rear Interface',
          material: '3.2" IPS TFT LCD + Capacitive Glass + Dual-Axis Hinge',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Displays menus, touch-to-focus selection, RGB histograms, and high-angle / vlog framing via an articulated hinge.',
          workingPrinciple:
            'A multi-axis hollow hinge routes backlight and MIPI video flex lines safely inside stainless torque sleeves.',
          connectedTo:
            'Bolted to the left rear body pocket and routed via reinforced hollow hinge flex to the main ISP PCB.',
          engineeringImportance:
            'Essential for waist-level framing, touch AF tracking, and playback exposure verification.',
          realWorldApplications: ['Articulated monitor hinges', 'Field production touchscreens'],
          engineeringExplanation:
            'A helical coaxial micro-flex inside the hinge withstands >50,000 tilt/flip cycles without conductor fatigue.',
          failureModes: [
            'Torn hinge flex cable causing blank or inverted rear display',
            'Touch digitizer delamination after impact',
          ],
          technicalFacts: ['Hollow 2-axis torque hinge rated for multi-angle articulation'],
          teardownStepNote: 'Swing open the vari-angle LCD and unfasten the hinge screws from the rear shell.',
          specs: [
            { label: 'Diagonal Class', value: '~3.2 in IPS Touch', basis: 'Approximate Dimension' },
            { label: 'Articulation', value: 'Dual-Axis 180°/270°', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, -1.05),
        factory
      )
    );
  }

  // 13. Battery Compartment & Tripod Base
  {
    const group = new THREE.Group();
    group.position.set(0.68, -0.22, 0.02);

    const sleeve = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.44, 0.64, 0.42)),
      factory.mattePlastic(0x1f2937, 0.72)
    );
    group.add(sleeve);

    const door = new THREE.Mesh(
      createRoundedRectPlate(0.46, 0.03, 0.44, 0.03, 0.004, 0.004),
      factory.mattePlastic(0x0b0e14, 0.68)
    );
    door.rotation.x = Math.PI / 2;
    door.position.set(0, -0.34, 0);
    group.add(door);

    const tripodBoss = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 20)),
      factory.metal(0xcbd5e1, 0.22, 0.94)
    );
    tripodBoss.position.set(-0.9, -0.34, 0);
    group.add(tripodBoss);

    parts.push(
      finalizePart(
        {
          id: 'camera-batt-bay',
          layerIndex: 13,
          name: 'Battery Compartment & 1/4"-20 Tripod Base',
          category: 'Structural Bay',
          parentAssembly: 'Lower Chassis',
          material: 'Glass-Filled Nylon Sleeve + Stainless 1/4"-20 Threaded Boss',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Guides and latches the removable Li-Ion pack inside the handgrip while anchoring heavy telephoto tripod loads into the base chassis.',
          workingPrinciple:
            'A spring-loaded sliding latch locks the hinged bottom door against an EPDM dust gasket; the ISO 1222 tripod socket distributes torque to the frame.',
          connectedTo:
            'Screwed into the bottom wall of the AZ91D magnesium unibody beneath the right handgrip.',
          engineeringImportance:
            'Prevents tripod plate twisting and anchors battery grip expansion pins securely.',
          realWorldApplications: ['Tripod quick-release plates', 'Camera cages & studio gimbals'],
          engineeringExplanation:
            'ISO 1222 1/4"-20 UNC stainless inserts avoid stripping soft magnesium threads under heavy gimbal mounts.',
          failureModes: [
            'Broken plastic battery door hinge pin from dropped camera',
            'Cross-threaded tripod boss on overtightened quick-release plates',
          ],
          technicalFacts: ['Standard 1/4"-20 UNC tripod mount defined by ISO 1222'],
          teardownStepNote: 'Flip open the bottom battery door and unscrew the lower grip compartment sleeve.',
          specs: [
            { label: 'Tripod Thread', value: '1/4"-20 UNC (ISO 1222)', basis: 'Verified Standard' },
            { label: 'Bay Structure', value: 'Spring-Latched Grip Sleeve', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.45, -0.65, 0),
        factory
      )
    );
  }

  // 14. Battery and Power Contacts
  {
    const group = new THREE.Group();
    group.position.set(0.68, -0.22, 0.02);

    const battTex = createBatteryLabelTexture(
      maxAnisotropy,
      '7.2 V Li-ION',
      '2,130 mAh · 16 Wh',
      'SMART SMBus · TEMP NTC',
      '#fbbf24'
    );
    const cell = new THREE.Mesh(
      createRoundedRectPlate(0.36, 0.56, 0.32, 0.04, 0.008, 0.008),
      factory.texturedPbr(battTex, 0.45, 0.12)
    );
    group.add(cell);

    const contactBlock = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.04, 0.08)),
      factory.mattePlastic(0x0f172a, 0.5)
    );
    contactBlock.position.set(0, 0.3, 0);
    group.add(contactBlock);

    const pinMat = factory.metal(0xfbbf24, 0.18, 0.96);
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.02, 0.045, 0.02)),
        pinMat
      );
      blade.position.set(-0.055 + i * 0.036, 0.32, 0);
      group.add(blade);
    }

    parts.push(
      finalizePart(
        {
          id: 'camera-battery',
          layerIndex: 14,
          name: 'Smart Li-Ion Battery & Gold Terminal Contacts',
          category: 'Power Supply',
          parentAssembly: 'Power Subsystem',
          material: '2S Dual Li-Ion Cells (7.2V) + Gold Beryllium-Copper Pins',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Supplies regulated 7.2 V dual-cell power for high-current shutter actuation, IBIS coils, and autofocus motors.',
          workingPrinciple:
            'Two series cylindrical/prismatic Li-Ion cells report real-time state of charge and NTC thermistor temperature via SMBus smart pins.',
          connectedTo:
            'Slides into the grip compartment and mates with the 4-pin spring-loaded terminal header.',
          engineeringImportance:
            '2S ~7.2V bus voltage halves current draw during simultaneous 20 fps bursts and USB-C charging.',
          realWorldApplications: ['Portable field cinema power', 'Smart dual-cell power packs'],
          engineeringExplanation:
            'Four recessed contacts isolate positive, ground, thermistor safety sensing, and encrypted fuel-gauge telemetry.',
          failureModes: [
            'High internal resistance after 500 cycles causing sudden cold-weather shutdowns',
            'Oxidized contact springs increasing voltage sag under continuous burst',
          ],
          technicalFacts: ['2-series 3.6 V nominal cells output 7.2 V (8.4 V peak charge)'],
          teardownStepNote: 'Release the blue retention clip and slide the 7.2 V Li-Ion pack out of the grip.',
          specs: [
            { label: 'Nominal Voltage', value: '7.2 V (2S Li-Ion)', basis: 'Verified Standard' },
            { label: 'Energy Capacity', value: '~16 Wh Class', basis: 'Approximate Dimension' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.75, -0.95, 0.25),
        factory
      )
    );
  }

  // 15. Flash and Microphone Assemblies
  {
    const group = new THREE.Group();
    group.position.set(-0.22, 0.85, 0.06);

    const hotShoe = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.032, 0.3)),
      factory.metal(0xdbeafe, 0.16, 0.96)
    );
    group.add(hotShoe);

    const xenonCap = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.07, 0.07, 0.28, 16)),
      factory.mattePlastic(0x1e293b, 0.45)
    );
    xenonCap.rotation.z = Math.PI / 2;
    xenonCap.position.set(0.38, -0.14, 0.05);
    group.add(xenonCap);

    const flashLens = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.08, 0.05)),
      factory.glass(0xfef08a, 0.5, 1.49)
    );
    flashLens.position.set(0, 0.03, 0.2);
    group.add(flashLens);

    for (const mx of [-0.28, 0.28]) {
      const mic = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 12)),
        factory.metal(0x94a3b8, 0.32, 0.9)
      );
      mic.position.set(mx, -0.02, 0.22);
      group.add(mic);
    }

    parts.push(
      finalizePart(
        {
          id: 'camera-flash-mic',
          layerIndex: 15,
          name: 'ISO Hot-Shoe, Xenon Flash & Stereo Mic Array',
          category: 'Auxiliary Illumination & Audio',
          parentAssembly: 'Top Control Deck',
          material: 'Stainless ISO 518 Shoe + Xenon Tube Capacitor + MEMS Microphones',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Triggers external speedlights/transceivers via standardized multi-function pins and captures dual-channel stereo audio.',
          workingPrinciple:
            'High-voltage step-up charging charges a 330V flash capacitor; dual acoustic-port MEMS mics sample stereo ambient audio.',
          connectedTo:
            'Sits atop the viewfinder bridge and connects via shielded HV/audio flex to the main board.',
          engineeringImportance:
            'Provides standard mechanical/electrical trigger compatibility with global flash triggers and shotgun mics.',
          realWorldApplications: ['Studio wireless TTL flash triggers', 'Vlogging on-camera audio'],
          engineeringExplanation:
            'Remember to discharge the high-voltage flash electrolytic capacitor safely before handling the top flash PCB.',
          failureModes: [
            'High-voltage xenon capacitor discharge hazard during repair',
            'Moisture corrosion on exposed top hot-shoe pins',
          ],
          technicalFacts: ['Conforms to ISO 518 accessory shoe dimensional standard'],
          teardownStepNote: 'Unscrew the stainless hot-shoe spring rails and safely discharge the flash capacitor.',
          specs: [
            { label: 'Accessory Mount', value: 'ISO 518 Hot-Shoe', basis: 'Verified Standard' },
            { label: 'Audio Array', value: 'Dual Stereo MEMS', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 1.15, 0.1),
        factory
      )
    );
  }

  // 16. Outer Housing and Mounting Screws (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.04, 0);

    const bodyMat = factory.metal(0x161a24, 0.56, 0.45);
    const gripMat = factory.rubber(0x0b0e14, 0.94);

    const mainBody = new THREE.Mesh(
      factory.trackDisposable(createContouredCameraBodyGeometry(0.72)),
      bodyMat
    );
    mainBody.position.x = 0.03;
    group.add(mainBody);

    // Vulcanite ergonomic elastomer grip sheath hugging the right contoured handle
    const gripCover = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(0.46, 1.18, 0.34, 0.16, 0.035, 0.035)),
      gripMat
    );
    gripCover.position.set(0.84, -0.04, 0.25);
    group.add(gripCover);

    // Machined stainless camera body bayonet throat ring mating flush with lens barrel
    const bodyMountRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.51, 0.53, 0.06, 40)),
      factory.metal(0xcbd5e1, 0.18, 0.96)
    );
    bodyMountRing.rotation.x = Math.PI / 2;
    bodyMountRing.position.set(-0.22, -0.01, 0.365);
    group.add(bodyMountRing);

    // Sculpted pentaprism bridge collar connecting EVF turret cleanly to body deck
    const evfBaseCollar = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(0.76, 0.16, 0.48, 0.06, 0.02, 0.02)),
      bodyMat
    );
    evfBaseCollar.position.set(-0.22, 0.52, -0.04);
    group.add(evfBaseCollar);

    const screwGeo = factory.trackDisposable(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 8));
    const screwMat = factory.metal(0x64748b, 0.3, 0.9);
    const screws: InstanceTransform[] = [];
    for (const [sx, sy] of [
      [-0.95, 0.58],
      [0.95, 0.58],
      [-0.95, -0.62],
      [0.95, -0.62],
      [0, -0.64],
      [-0.5, 0.62],
      [0.5, 0.62],
    ]) {
      screws.push({ x: sx, y: sy, z: -0.37, rx: Math.PI / 2 });
      screws.push({ x: sx, y: sy, z: 0.37, rx: Math.PI / 2 });
    }
    group.add(buildInstancedMesh(screwGeo, screwMat, screws));

    parts.push(
      finalizePart(
        {
          id: 'camera-housing',
          layerIndex: 16,
          name: 'AZ91D Magnesium Unibody Shell & Fasteners',
          category: 'Structural Chassis',
          parentAssembly: 'Main Body Enclosure',
          material: 'Thixomolded AZ91D Magnesium Alloy + Elastomer Grip + 14 Screws',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Provides high-rigidity EMI shielding, weather sealing, ergonomic grip support, and heat dissipation for the entire optical stack.',
          workingPrinciple:
            'Die-cast magnesium shells bolt together around perimeter nitrile O-rings to form an environmental seal with high strength-to-weight.',
          connectedTo:
            'Anchors the bayonet, sensor IBIS mount, main PCB, battery compartment, and top viewfinder deck.',
          engineeringImportance:
            'Prevents frame flex under heavy telephoto lenses while shielding sensitive CMOS readout traces from RF interference.',
          realWorldApplications: ['Ruggedized weather-sealed camera bodies', 'Aerospace magnesium castings'],
          engineeringExplanation:
            'Magnesium AZ91D is roughly 33% lighter than aluminum while maintaining high vibration damping during rapid shutter actuations.',
          failureModes: [
            'Peeling rubberized vulcanite grip leatherette',
            'Compromised seam gaskets after impact',
          ],
          technicalFacts: ['14 micro Torx/cross fasteners secure front, rear, and base chassis plates'],
          teardownStepNote: 'Remove the 14 perimeter body fasteners to split the rear and front magnesium shells.',
          specs: [
            { label: 'Chassis Alloy', value: 'AZ91D Magnesium', basis: 'Illustrative Representation' },
            { label: 'Fasteners', value: '14× M1.7 Body Screws', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 0, -0.65),
        factory
      )
    );
  }

  return {
    id: 'camera',
    name: 'DSLR / Mirrorless Camera',
    subtitle: '16 Component Groups · Full-Frame Optics · IBIS & Shutter Stack',
    classification: {
      modelClass: 'Interchangeable-Lens Digital Camera Reference Assembly',
      representationNotice: '16 interactive optical, mechanical, sensor, and electronic component groups.',
      approximateDimensions: 'Representative ~138 × 98 × 74 mm body envelope + 50mm prime barrel.',
      verifiedStandards: 'Full-Frame 36 × 24 mm Format, ISO 1222 1/4"-20 Tripod Thread, ISO 518 Hot-Shoe.',
      illustrativeNote: 'Includes optional DSLR reflex mirror module alongside mirrorless EVF topology for comparison.',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.4, 2.75, 4.35),
    defaultCameraTarget: new THREE.Vector3(0, 1.95, 0.1),
    dispose: () => factory.disposeAll(),
  };
}
