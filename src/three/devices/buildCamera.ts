import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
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
  root.position.set(0, 2.0, 0);

  const parts: BuiltPart[] = [];

  // 1. Multi-Element Prime Lens Assembly (Front +Z)
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.05, 0.72);

    const barrelMat = factory.metal(0x1e293b, 0.34, 0.85, 0.6);
    const knurlMat = factory.rubber(0x090d14, 0.88);
    const mountMat = factory.metal(0xe2e8f0, 0.16, 0.96);
    const redRingMat = factory.emissive(0xef4444, 0xdc2626, 0.35);
    const glassMat = factory.glass(0x93c5fd, 0.36, 1.72);

    // Outer stepped lens barrel via LatheGeometry
    const lensPts = [
      new THREE.Vector2(0.56, -0.45),
      new THREE.Vector2(0.68, -0.45),
      new THREE.Vector2(0.74, -0.25),
      new THREE.Vector2(0.76, 0.35),
      new THREE.Vector2(0.72, 0.55),
      new THREE.Vector2(0.58, 0.55),
    ];
    const barrelGeo = factory.trackDisposable(new THREE.LatheGeometry(lensPts, 48));
    barrelGeo.rotateX(Math.PI / 2);
    group.add(new THREE.Mesh(barrelGeo, barrelMat));

    // Knurled focus ring ribs (36 instanced grip ridges)
    const ridgeTransforms: InstanceTransform[] = [];
    for (let r = 0; r < 36; r++) {
      const a = (r / 36) * Math.PI * 2;
      ridgeTransforms.push({
        x: Math.cos(a) * 0.76,
        y: Math.sin(a) * 0.76,
        z: 0.1,
        rz: a,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.025, 0.04, 0.36)),
        knurlMat,
        ridgeTransforms
      )
    );

    // Signature anodized red optical ring
    const redRing = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.735, 0.016, 10, 48)),
      redRingMat
    );
    redRing.position.z = 0.42;
    group.add(redRing);

    // Brass/stainless bayonet mount flange + 8 gold lens contacts
    const bayonet = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.54, 0.045, 12, 36)),
      mountMat
    );
    bayonet.position.z = -0.46;
    group.add(bayonet);

    const contactTransforms: InstanceTransform[] = [];
    for (let c = 0; c < 8; c++) {
      const a = -0.6 + c * 0.17;
      contactTransforms.push({
        x: Math.sin(a) * 0.48,
        y: -Math.cos(a) * 0.48,
        z: -0.45,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.028, 0.04, 0.03)),
        factory.metal(0xfbbf24, 0.2, 0.96),
        contactTransforms
      )
    );

    // 3 Stacked internal optical glass elements + 9 aperture iris blades
    for (const [lz, rad] of [
      [-0.22, 0.42],
      [0.05, 0.48],
      [0.42, 0.56],
    ]) {
      const elem = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(rad, rad, 0.06, 32)),
        glassMat
      );
      elem.rotation.x = Math.PI / 2;
      elem.position.z = lz;
      group.add(elem);
    }

    const irisTransforms: InstanceTransform[] = [];
    for (let b = 0; b < 9; b++) {
      const a = (b / 9) * Math.PI * 2;
      irisTransforms.push({
        x: Math.cos(a) * 0.34,
        y: Math.sin(a) * 0.34,
        z: -0.06,
        rz: a + 0.55,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.12, 0.012)),
        factory.mattePlastic(0x0f172a, 0.4),
        irisTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'cam-lens',
          layerIndex: 1,
          name: '50mm f/1.2 Multi-Element Prime Lens',
          category: 'Precision Optics',
          material: 'Fluorite/ED Glass + 9-Blade Iris + Bayonet',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Focuses light through three low-dispersion glass elements and a 9-blade electromagnetic aperture diaphragm coupled via 8 gold bayonet pins.',
          workingPrinciple:
            'Floating optical groups shift axially via Nano ultrasonic piezoelectric linear actuators for silent autofocus while stepped iris blades control depth of field.',
          connectedTo:
            'Locks rotationally into the stainless camera body throat flange via a quarter-turn bayonet lug and bridges camera power/serial commands over 8 gold pogo pins.',
          engineeringImportance:
            'Low-dispersion fluorite and aspherical elements eliminate chromatic aberration and coma wide open at f/1.2.',
          failureModes: [
            'Internal fungal haze growth on cemented glass elements in humid climates',
            'Grinding aperture ribbon flex after heavy lens barrel impact',
            'Oxidized bayonet gold communication pins triggering Lens Error',
          ],
          technicalFacts: [
            'Odd-numbered 9 curved aperture blades keep out-of-focus specular bokeh highlights circular',
            'Fluorite glass exhibits anomalous partial dispersion to focus RGB wavelengths onto one plane',
          ],
          teardownStepNote:
            'Depress the lens release lock pin and twist the 50mm f/1.2 prime lens counter-clockwise off the stainless bayonet mount.',
          specs: [
            { label: 'Focal / Aperture', value: '50 mm f/1.2 Fast Prime', basis: 'Illustrative Representation' },
            { label: 'Iris Diaphragm', value: '9 Curved Aperture Blades', basis: 'Verified Standard' },
            { label: 'Bayonet Bus', value: '8× Gold Spring Pogo Pins', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, 1.95),
        factory
      )
    );
  }

  // 2. Top Control Deck, EVF Prism & Dials (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.72, 0);

    const deckMat = factory.metal(0x334155, 0.34, 0.88, 0.6);
    const dialMat = factory.metal(0x111827, 0.3, 0.85);

    const topPlate = new THREE.Mesh(
      createRoundedRectPlate(2.45, 0.68, 0.18, 0.12, 0.015, 0.015),
      deckMat
    );
    topPlate.rotation.x = Math.PI / 2;
    group.add(topPlate);

    // Central EVF Pentaprism hump + OLED eyepiece cup
    const evfHump = new THREE.Mesh(
      createRoundedRectPlate(0.72, 0.82, 0.34, 0.12, 0.02, 0.02),
      deckMat
    );
    evfHump.rotation.x = Math.PI / 2;
    evfHump.position.set(-0.22, 0.18, -0.05);
    group.add(evfHump);

    const eyecup = new THREE.Mesh(
      factory.trackDisposable(new THREE.TorusGeometry(0.18, 0.05, 12, 24)),
      factory.rubber(0x090d14, 0.9)
    );
    eyecup.position.set(-0.22, 0.18, -0.48);
    group.add(eyecup);

    // Hot-shoe stainless flash rail + 5 gold contacts
    const shoe = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.04, 0.32)),
      factory.metal(0xcbd5e1, 0.22, 0.94)
    );
    shoe.position.set(-0.22, 0.36, -0.02);
    group.add(shoe);

    // Mode dial, Exposure comp dial & Shutter button
    for (const [dx, dz, rad] of [
      [0.42, 0.05, 0.2],
      [0.92, -0.06, 0.15],
      [0.92, 0.22, 0.11],
    ]) {
      const dial = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(rad, rad, 0.12, 28)),
        dialMat
      );
      dial.position.set(dx, 0.12, dz);
      group.add(dial);
    }

    const shutterBtn = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.085, 0.085, 0.08, 20)),
      factory.metal(0xe2e8f0, 0.18, 0.96)
    );
    shutterBtn.position.set(0.92, 0.16, 0.22);
    group.add(shutterBtn);

    parts.push(
      finalizePart(
        {
          id: 'cam-topdeck',
          layerIndex: 2,
          name: 'Top Control Deck & 5.76M-Dot EVF',
          category: 'Controls & Viewfinder',
          material: 'Magnesium Alloy + 120 Hz OLED EVF',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Houses the high-magnification OLED electronic viewfinder, 5-pin ISO hot-shoe mount, knurled exposure dials, and two-stage shutter release.',
          workingPrinciple:
            'A real-time live sensor stream renders onto a micro-OLED eyepiece magnified through diopter optics while capacitive/detented rotary dials adjust shutter/ISO.',
          connectedTo:
            'Bolted downward onto the AZ91D magnesium unibody with silicone weather gaskets and wired via top-plate FFC ribbons to the image mainboard.',
          engineeringImportance:
            'Ergonomic top-deck dial clustering allows eye-level exposure adjustments without lowering the viewfinder.',
          failureModes: [
            'Two-stage shutter switch contact bounce failing half-press autofocus',
            'Bent hot-shoe flash trigger rails from heavy external speedlight torque',
          ],
          technicalFacts: [
            '5.76-million-dot OLED microdisplay achieves sub-5ms viewfinder refresh latency at 120 Hz',
            'ISO 518 hot-shoe mixes standard center X-sync pin with digital multi-interface audio/TTL pins',
          ],
          teardownStepNote:
            'Unfasten the perimeter screws beneath the grip rubber and hot-shoe cover, unplug the EVF ribbon, and lift the top deck off.',
          specs: [
            { label: 'Viewfinder', value: '5.76M-Dot OLED (120 fps)', basis: 'Illustrative Representation' },
            { label: 'Hot-Shoe', value: 'ISO 518 Multi-Interface', basis: 'Verified Standard' },
            { label: 'Shutter Button', value: '2-Stage Half/Full Tactile', basis: 'Verified Standard' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 1.55, 0),
        factory
      )
    );
  }

  // 3. Full-Frame BSI CMOS Sensor & 5-Axis IBIS Copper Actuator Frame
  {
    const group = new THREE.Group();
    group.position.set(-0.22, -0.05, 0.14);

    const frameMat = factory.metal(0x64748b, 0.26, 0.92);
    const copperMat = factory.metal(0xc26d2d, 0.25, 0.94);

    const ibisStage = new THREE.Mesh(
      createRoundedRectPlate(1.06, 0.82, 0.07, 0.06, 0.006, 0.006),
      frameMat
    );
    group.add(ibisStage);

    // 4 Electromagnetic voice-coil copper IBIS windings around sensor perimeter
    for (const [cx, cy, rw, rh] of [
      [-0.4, 0, 0.12, 0.42],
      [0.4, 0, 0.12, 0.42],
      [0, 0.3, 0.52, 0.12],
      [0, -0.3, 0.52, 0.12],
    ]) {
      const coil = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(rw, rh, 0.04)),
        copperMat
      );
      coil.position.set(cx, cy, 0.04);
      group.add(coil);
    }

    // 36mm × 24mm Full-Frame BSI CMOS Silicon Sensor Die
    const sensorTex = createSiliconDieTexture(maxAnisotropy, '#047857', '#1d4ed8');
    const sensorDie = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.62, 0.42, 0.03)),
      factory.texturedPbr(sensorTex, 0.08, 0.72, 1.0)
    );
    sensorDie.position.z = 0.045;
    group.add(sensorDie);

    // Optical low-pass / IR-cut filter cover glass
    const olpf = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.66, 0.46, 0.015)),
      factory.glass(0x67e8f9, 0.36, 1.52)
    );
    olpf.position.z = 0.07;
    group.add(olpf);

    parts.push(
      finalizePart(
        {
          id: 'cam-sensor',
          layerIndex: 3,
          name: '45MP Full-Frame CMOS & 5-Axis IBIS',
          category: 'Image Capture',
          material: 'Back-Illuminated Silicon + Copper VCM Stage',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Captures 14-bit RAW light across a 36×24 mm BSI sensor suspended on ceramic ball bearings and stabilized by 4 electromagnetic voice coils.',
          workingPrinciple:
            'Back-side illumination routes copper pixel wiring behind the photodiode wells so photons hit without obstruction, while Hall sensors & VCM coils counter hand shake on 5 axes.',
          connectedTo:
            'High-speed shielded ribbon links the floating CMOS carrier directly to the dual-ASIC image processor board while three tripod springs align flange focal distance.',
          engineeringImportance:
            'Up to 8 stops of in-body image stabilization allow sharp handheld low-light exposures without heavy tripods.',
          failureModes: [
            'Permanent IR-cut filter scratch from improper dry swab sensor cleaning',
            'Dust jam or coil ribbon fatigue locking the floating IBIS carriage off-center',
          ],
          technicalFacts: [
            'Full-frame 36 × 24 mm silicon die matches classic 35 mm Leica film gate geometry',
            'Three factory-shimmed calibration screws set flange focal distance accurate to micrometers',
          ],
          teardownStepNote:
            'Mark exact thread turns on the three IBIS calibration springs, unclip the sensor data flexes, and lift the CMOS/IBIS carriage.',
          specs: [
            { label: 'Sensor Format', value: '36 × 24 mm Full-Frame BSI', basis: 'Verified Standard' },
            { label: 'Stabilization', value: '5-Axis Copper VCM IBIS', basis: 'Verified Standard' },
            { label: 'Optical Filter', value: 'UV/IR-Cut Low-Pass Glass', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.25, 0.75),
        factory
      )
    );
  }

  // 4. Dual-Processor Image Mainboard + Card Slots + 36 SMD Passives
  {
    const group = new THREE.Group();
    group.position.set(0.05, -0.04, -0.14);

    const pcbTex = createPcbTexture(maxAnisotropy, '#0b2922', '#22745d', '#eab308');
    const pcbMesh = new THREE.Mesh(
      createRoundedRectPlate(2.05, 1.08, 0.036, 0.06, 0.004, 0.004),
      factory.texturedPbr(pcbTex, 0.46, 0.18)
    );
    group.add(pcbMesh);

    const chipMat = factory.mattePlastic(0x090d14, 0.28);
    // Dual Image ASIC Processors + LPDDR4 Buffer
    for (const [px, py] of [
      [-0.35, 0.14],
      [0.12, 0.14],
    ]) {
      const asic = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.32, 0.028)),
        chipMat
      );
      asic.position.set(px, py, -0.026);
      group.add(asic);
    }

    // Dual CFexpress / SD UHS-II metal card cages on grip edge
    const cageMat = factory.metal(0xcbd5e1, 0.24, 0.94);
    const cardCage = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.34, 0.62, 0.12)),
      cageMat
    );
    cardCage.position.set(0.78, -0.05, -0.06);
    group.add(cardCage);

    // 36 Instanced SMD Ceramic Capacitors
    const smdTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 36; i++) {
      smdTransforms.push({
        x: -0.78 + (i % 9) * 0.15,
        y: -0.35 + Math.floor(i / 9) * 0.16,
        z: -0.024,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.034, 0.018, 0.014)),
        factory.mattePlastic(0xb45309, 0.4),
        smdTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'cam-pcb',
          layerIndex: 4,
          name: 'Dual-ASIC Image Engine & Card Bus',
          category: 'Signal Processing',
          material: '10-Layer HDI PCB + Stainless Card Cages',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Processes 30 fps 45MP RAW bursts and 8K oversampled video via dual image ASICs, high-bandwidth DRAM, and dual CFexpress Type-B slots.',
          workingPrinciple:
            'Multi-channel 14-bit A/D sensor streams buffer through gigabyte DDR RAM into dual hardware ISPs performing demosaicing, AI subject tracking, and ProRes/RAW encoding.',
          connectedTo:
            'Receives high-speed LVDS sensor cables, power regulation from battery rails, and connects externally via USB-C 10Gbps, HDMI-A, and dual card slots.',
          engineeringImportance:
            'Continuous 8K readout generates ~8 W thermally, requiring conductive magnesium standoffs and copper foil to dump heat safely into the body.',
          failureModes: [
            'Bent CFexpress header pin inside card slot if inserted backwards',
            'Damaged full-size HDMI ESD protection diodes from hot-plugging studio monitors',
          ],
          technicalFacts: [
            'CFexpress Type-B runs over dual-lane PCIe 3.0 NVMe for >1,700 MB/s sustained RAW offload',
            'Thermal pads under both image ASICs bridge directly onto the magnesium chassis midframe',
          ],
          teardownStepNote:
            'Release all perimeter FFC flex locks, unbolt the board screws, and extract the dual-ASIC image processor PCB.',
          specs: [
            { label: 'Burst Buffer', value: 'Dual ISP ASIC + LPDDR', basis: 'Illustrative Representation' },
            { label: 'Storage Bus', value: 'Dual CFexpress Type-B (PCIe)', basis: 'Verified Standard' },
            { label: 'External I/O', value: 'USB-C 10Gbps + HDMI Type-A', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0, -0.75),
        factory
      )
    );
  }

  // 5. High-Capacity Camera Battery Pack
  {
    const group = new THREE.Group();
    group.position.set(0.92, -0.22, 0.08);

    const batTex = createBatteryLabelTexture(
      maxAnisotropy,
      'NP-PRO LITHIUM',
      '7.2V · 2,280 mAh',
      '16.4 Wh · DUAL-CELL INFO',
      '#38bdf8'
    );
    const cell = new THREE.Mesh(
      createRoundedRectPlate(0.42, 0.72, 0.28, 0.04, 0.008, 0.008),
      factory.mattePlastic(0x1e293b, 0.48)
    );
    group.add(cell);

    const label = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.36, 0.58)),
      factory.texturedPbr(batTex, 0.36, 0.15)
    );
    label.position.z = 0.143;
    group.add(label);

    parts.push(
      finalizePart(
        {
          id: 'cam-battery',
          layerIndex: 5,
          name: '2,280 mAh Dual-Cell Camera Battery',
          category: 'Power Module',
          material: 'Polycarbonate Shell + Twin 18500 Cells',
          accuracyTag: 'Approximate Dimension',
          engineeringFunction:
            'Powers the sensor, IBIS voice coils, dual ASICs, and lens USM actuators with real-time remaining-capacity chip telemetry.',
          workingPrinciple:
            'Twin series-connected cylindrical lithium cells supply 7.2 V nominal voltage, preventing voltage sag when ultrasonic lens focus motors draw peak inrush current.',
          connectedTo:
            'Slides into the vertical handgrip battery compartment and engages 4 gold spring leaf contacts wired to the main power regulator board.',
          engineeringImportance:
            'Hard-cased dual-cell geometry acts structurally within the right-hand grip while supporting in-camera USB-PD charging.',
          failureModes: [
            'Battery grip latch wear allowing spring-loaded battery ejection during shutter vibration',
            'Capacity drop in sub-freezing alpine shooting due to elevated electrolyte resistance',
          ],
          technicalFacts: [
            '7.2 V dual-cell pack delivers double the power per amp compared to single-cell smartphone batteries',
            'Four recessed terminal slots protect positive/negative tabs against accidental pocket key shorts',
          ],
          teardownStepNote:
            'Flip open the underside battery hatch, release the spring retention tab, and slide the dual-cell battery downward out of the grip.',
          specs: [
            { label: 'Capacity', value: '~2,280 mAh / 16.4 Wh', basis: 'Approximate Dimension' },
            { label: 'Nominal Voltage', value: '7.2 V Dual-Cell (2S1P)', basis: 'Verified Standard' },
            { label: 'Safety Protocol', value: 'Embedded Auth + NTC Chip', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(1.15, -0.45, 0.2),
        factory
      )
    );
  }

  // 6. Magnesium Alloy Unibody, Vulcanite Grip & Rear LCD Frame (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.05, -0.02);

    const bodyMat = factory.metal(0x1f2937, 0.48, 0.78, 0.4);
    const gripMat = factory.rubber(0x090d14, 0.92);

    const chassis = new THREE.Mesh(
      createRoundedRectPlate(2.45, 1.38, 0.72, 0.14, 0.025, 0.025),
      bodyMat
    );
    group.add(chassis);

    // Ergonomic protruding right-hand grip wrapped in rubberized vulcanite
    const grip = new THREE.Mesh(
      createRoundedRectPlate(0.62, 1.34, 0.56, 0.22, 0.04, 0.04),
      gripMat
    );
    grip.position.set(0.95, -0.02, 0.32);
    group.add(grip);

    // Rear 3.2" tilting LCD glass frame
    const lcd = new THREE.Mesh(
      createRoundedRectPlate(1.52, 0.98, 0.04, 0.05, 0.005, 0.005),
      factory.mattePlastic(0x020617, 0.12)
    );
    lcd.position.set(-0.22, -0.06, -0.37);
    group.add(lcd);

    // 10 Instanced stainless chassis assembly screws
    const screwTransforms: InstanceTransform[] = [
      { x: -1.1, y: 0.55, z: -0.36, rx: Math.PI / 2 },
      { x: 1.1, y: 0.55, z: -0.36, rx: Math.PI / 2 },
      { x: -1.1, y: -0.55, z: -0.36, rx: Math.PI / 2 },
      { x: 1.1, y: -0.55, z: -0.36, rx: Math.PI / 2 },
      { x: -0.22, y: -0.68, z: 0 },
      { x: 0.45, y: -0.68, z: 0 },
    ];
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 10)),
        factory.metal(0xcbd5e1, 0.2, 0.95),
        screwTransforms
      )
    );

    // Underside stainless 1/4"-20 UNC tripod mount socket + dark thread bore + battery latch plate
    const tripodPlate = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.18, 0.18, 0.024, 24)),
      factory.metal(0xcbd5e1, 0.22, 0.96)
    );
    tripodPlate.position.set(-0.22, -0.692, 0.02);
    group.add(tripodPlate);

    const tripodBore = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.068, 0.068, 0.028, 16)),
      factory.mattePlastic(0x020617, 0.2)
    );
    tripodBore.position.set(-0.22, -0.695, 0.02);
    group.add(tripodBore);

    const batteryDoor = new THREE.Mesh(
      createRoundedRectPlate(0.46, 0.34, 0.024, 0.03, 0.004, 0.004),
      factory.mattePlastic(0x0f172a, 0.42)
    );
    batteryDoor.rotation.x = Math.PI / 2;
    batteryDoor.position.set(0.92, -0.692, 0.08);
    group.add(batteryDoor);

    parts.push(
      finalizePart(
        {
          id: 'cam-body',
          layerIndex: 6,
          name: 'Magnesium Unibody & Articulating LCD',
          category: 'Structural Chassis',
          material: 'Thixomolded AZ91D Magnesium + Vulcanite',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Forms a weather-sealed monocoque chassis with elastomer handgrip, underside 1/4"-20 stainless tripod socket, battery door, and vari-angle touchscreen.',
          workingPrinciple:
            'Thixomolded magnesium shells provide steel-like rigidity at one-third the weight while anchoring a high-torque stainless 1/4"-20 UNC tripod boss aligned coaxially with the optical lens axis.',
          connectedTo:
            'Supports the front lens throat flange, IBIS chassis frame, rear articulated touchscreen hinge, and lower battery hatch.',
          engineeringImportance:
            'High stiffness-to-weight prevents heavy telephoto lenses from flexing the flange mount away from the sensor plane.',
          failureModes: [
            'Stripped tripod baseplate threads from over-tightened quick-release plates',
            'Peeling textured vulcanite thumb/palm rubber in hot humid environments',
            'Torn rear LCD vari-angle hinge flex after thousands of vlogging flips',
          ],
          technicalFacts: [
            '1/4"-20 UNC (ISO 1222) tripod threading has been the universal optical standard for over a century',
            'AZ91D magnesium offers high electromagnetic shielding alongside excellent thermal dissipation',
          ],
          teardownStepNote:
            'Rotate to Bottom View to inspect the optical-axis 1/4"-20 stainless tripod socket, battery door hatch, and bottom unibody screws.',
          specs: [
            { label: 'Chassis Alloy', value: 'AZ91D Magnesium Unibody', basis: 'Verified Standard' },
            { label: 'Tripod Mount', value: '1/4"-20 UNC ISO 1222', basis: 'Verified Standard' },
            { label: 'Rear Display', value: '3.2" Articulating LCD', basis: 'Approximate Dimension' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, -0.75, -1.55),
        factory
      )
    );
  }

  for (const p of parts) {
    root.add(p.group);
  }

  return {
    id: 'camera',
    name: 'Mirrorless Camera',
    subtitle: 'Full-Frame Optical & IBIS System',
    classification: {
      modelClass: 'Full-Frame Mirrorless Interchangeable-Lens Camera',
      representationNotice: 'Illustrative optical & IBIS cutaway modeled with real full-frame geometry',
      approximateDimensions: 'Body ~138 × 98 × 84 mm (excl. 50mm lens)',
      verifiedStandards: '36×24 mm Full-Frame CMOS · ISO 518 Hot-Shoe · ISO 1222 1/4"-20 Tripod · CFexpress-B',
      illustrativeNote: 'Internal ASIC chip layout and 3-element prime barrel simplify multi-group optics',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.35, 3.25, 4.45),
    defaultCameraTarget: new THREE.Vector3(0, 2.0, 0),
    dispose: () => factory.disposeAll(),
  };
}
