import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createRoundedRectPlate,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import { createPcbTexture } from '../textures';

export function buildPrinter3d(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 0.15, 0);

  const parts: BuiltPart[] = [];
  const aluDark = factory.metal(0x1e293b, 0.36, 0.88);
  const steelMat = factory.metal(0xcbd5e1, 0.18, 0.96);
  const brassMat = factory.metal(0xd4af37, 0.2, 0.95);
  const plasticMat = factory.mattePlastic(0x0f172a, 0.55);

  // 1. Main Gantry Frame (Vertical 2040/2020 Extrusions + Top Beam) (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 1.85, -0.15);

    for (const gx of [-1.22, 1.22]) {
      const col = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.14, 2.74, 0.24)),
        aluDark
      );
      col.position.set(gx, -0.065, 0);
      group.add(col);

      // CNC L-corner gussets & M5 hex bolts joining gantry solidly to base & top beam
      for (const gy of [-1.29, 1.15]) {
        const gusset = new THREE.Mesh(
          factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.14, 0.28)),
          factory.metal(0x334155, 0.3, 0.88)
        );
        gusset.position.set(gx, gy, 0);
        group.add(gusset);
      }

      // Top V-slot ABS end cap
      const endCap = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.145, 0.025, 0.245)),
        plasticMat
      );
      endCap.position.set(gx, 1.36, 0);
      group.add(endCap);
    }
    const topBar = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(2.62, 0.14, 0.18)),
      aluDark
    );
    topBar.position.set(0, 1.28, 0);
    group.add(topBar);

    parts.push(
      finalizePart(
        {
          id: 'p3d-gantry-frame',
          layerIndex: 1,
          name: '2040 Aluminum T-Slot Vertical Gantry Frame',
          category: 'Structural Frame',
          parentAssembly: 'Cartesian Frame',
          material: 'Black Anodized 6063-T5 Extruded Aluminum V-Slot Profiles',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Forms the orthogonal Z-axis tower supporting the X carriage bridge, top filament spool, and dual Z leadscrew bearings.',
          workingPrinciple:
            'Precision V-groove extrusion channels act directly as dual linear guideways for POM V-rollers while T-slots accept M5 hammer nuts anywhere.',
          connectedTo:
            'Bolts perpendicularly onto the heavy H-frame extrusion base via M5 hex socket bolts and corner gussets.',
          engineeringImportance:
            'Vertical frame squareness (90.0° ±0.1°) prevents tall prints from skewing along Z.',
          realWorldApplications: ['OpenBuilds V-Slot kinematics', 'Modular T-slot automation'],
          engineeringExplanation:
            'Extruded 2040 profiles double rigidity along the Y bending axis compared to 2020 single beams.',
          failureModes: [
            'Out-of-square gantry leaning forward or backward under X carriage weight',
            'Loose M5 frame bolts inducing ringing artifacts on print walls',
          ],
          technicalFacts: ['20×40 mm metric aluminum T/V-slot profile standard'],
          teardownStepNote: 'Unbolt the bottom M5 corner bolts to lift the vertical 2040 gantry tower upward.',
          specs: [
            { label: 'Extrusion Standard', value: '2040 / 2020 V-Slot Metric', basis: 'Verified Standard' },
            { label: 'Fasteners', value: 'M5 Socket Cap Bolts', basis: 'Verified Standard' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 1.15, -0.55),
        factory
      )
    );
  }

  // 2. Base Frame and Enclosure
  {
    const group = new THREE.Group();
    group.position.set(0, 0.42, 0);

    for (const bx of [-1.22, 1.22]) {
      const rail = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.18, 2.55)),
        aluDark
      );
      rail.position.set(bx, 0, 0);
      group.add(rail);

      for (const ez of [-1.285, 1.285]) {
        const cap = new THREE.Mesh(
          factory.trackDisposable(new THREE.BoxGeometry(0.185, 0.185, 0.025)),
          plasticMat
        );
        cap.position.set(bx, 0, ez);
        group.add(cap);

        const foot = new THREE.Mesh(
          factory.trackDisposable(new THREE.CylinderGeometry(0.08, 0.095, 0.1, 14)),
          factory.rubber(0x0b0e14, 0.92)
        );
        foot.position.set(bx, -0.13, ez * 0.88);
        group.add(foot);
      }
    }
    const cross = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(2.44, 0.18, 0.24)),
      aluDark
    );
    group.add(cross);

    const elecBox = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(1.25, 0.28, 1.9, 0.04, 0.008, 0.008)),
      factory.mattePlastic(0x111827, 0.65)
    );
    elecBox.position.set(-0.45, -0.18, 0);
    group.add(elecBox);

    parts.push(
      finalizePart(
        {
          id: 'p3d-base-frame',
          layerIndex: 2,
          name: 'Base H-Frame & Electronics Lower Bay',
          category: 'Chassis Foundation',
          parentAssembly: 'Cartesian Frame',
          material: 'Anodized 4040 Base Extrusions + Sheet Steel Lower Enclosure',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Anchors the entire printer footprint flat on anti-vibration feet and encloses the mainboard, PSU cables, and Y-axis rail.',
          workingPrinciple:
            'Wide H-beam stance lowers center of mass so rapid Y-bed accelerations do not rock the gantry.',
          connectedTo:
            'Supports the vertical gantry towers, Y-axis extrusion rail, front LCD bracket, and lower electronics tray.',
          engineeringImportance:
            'Coplanar base rails eliminate desk wobble ("rocking horse frame") before bed tramming begins.',
          realWorldApplications: ['Cartesian bed-slinger frames', 'Desktop CNC router bases'],
          engineeringExplanation:
            'Lower sheet-steel shroud shields mains wiring and cooling mainboard fans cleanly beneath the Y-axis.',
          failureModes: [
            'Twisted base H-frame causing persistent first-layer corner tilt',
            'Blocked bottom electronics intake vents',
          ],
          technicalFacts: ['4040 side base beams resist dynamic bed-reversal yaw vibration'],
          teardownStepNote: 'Inspect the lower H-frame extrusion foundation and sheet-steel electronics shroud.',
          specs: [
            { label: 'Footprint Class', value: '~420 × 440 mm Base', basis: 'Approximate Dimension' },
            { label: 'Beam Profile', value: '4040 Extruded Aluminum', basis: 'Verified Standard' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, -0.85, 0),
        factory
      )
    );
  }

  // 3. Print Bed
  {
    const group = new THREE.Group();
    group.position.set(0, 0.88, 0.05);

    const peiPlate = new THREE.Mesh(
      createRoundedRectPlate(1.62, 0.035, 1.62, 0.03, 0.002, 0.002),
      factory.metal(0xd97706, 0.35, 0.85)
    );
    group.add(peiPlate);

    const magSheet = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.6, 0.025, 1.6)),
      factory.rubber(0x0b0e14, 0.88)
    );
    magSheet.position.y = -0.035;
    group.add(magSheet);

    parts.push(
      finalizePart(
        {
          id: 'p3d-print-bed',
          layerIndex: 3,
          name: 'Removable Textured PEI Spring-Steel Print Bed',
          category: 'Build Surface',
          parentAssembly: 'Y-Axis Print Stage',
          material: 'Flexible Spring Steel + Powder-Coated PEI + Magnetic Sticker',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Provides strong heated adhesion during 60–110 °C printing, then flexes gently once cool to pop finished parts off effortlessly.',
          workingPrinciple:
            'Polyetherimide (PEI) polymer grips molten PLA/PETG/ABS tightly when hot and releases cleanly as differential thermal contraction occurs.',
          connectedTo:
            'Clings magnetically onto the flexible magnetic sticker bonded atop the aluminum heater plate.',
          engineeringImportance:
            'Eliminates razor scraping damage and speeds part turnaround between sequential print jobs.',
          realWorldApplications: ['220×220 mm FFF build plates', 'Magnetic flex removal plates'],
          engineeringExplanation:
            'Dual front pull tabs keep fingerprints off the build zone (skin oils weaken first-layer bed adhesion).',
          failureModes: [
            'Nozzle gouges from mis-calibrated Z-offset scratching PEI coat',
            'Lost magnetic grip above ~120 °C prolonged soak',
          ],
          technicalFacts: ['Standard desktop 220 × 220 mm / 235 × 235 mm flexible plate class'],
          teardownStepNote: 'Flex and lift the golden magnetic PEI spring-steel sheet cleanly off the heater bed.',
          specs: [
            { label: 'Build Area Class', value: '~220 × 220 mm Standard', basis: 'Approximate Dimension' },
            { label: 'Surface Coating', value: 'Textured PEI Spring Steel', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.52, 0.95),
        factory
      )
    );
  }

  // 4. Bed Heating Element
  {
    const group = new THREE.Group();
    group.position.set(0, 0.78, 0.05);

    const aluPlate = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.62, 0.04, 1.62)),
      steelMat
    );
    group.add(aluPlate);

    const tracePad = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.42, 0.015, 1.42)),
      factory.metal(0xc2410c, 0.35, 0.85)
    );
    tracePad.position.y = -0.025;
    group.add(tracePad);

    const springMat = factory.metal(0xfbbf24, 0.25, 0.9);
    for (const [sx, sz] of [
      [-0.68, -0.68],
      [0.68, -0.68],
      [-0.68, 0.68],
      [0.68, 0.68],
    ]) {
      const wheel = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.11, 0.11, 0.035, 18)),
        plasticMat
      );
      wheel.position.set(sx, -0.14, sz);
      group.add(wheel);

      const spring = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.032, 0.032, 0.1, 10)),
        springMat
      );
      spring.position.set(sx, -0.07, sz);
      group.add(spring);
    }

    parts.push(
      finalizePart(
        {
          id: 'p3d-bed-heater',
          layerIndex: 4,
          name: '24V Aluminum Bed Heater, Thermistor & Leveling Springs',
          category: 'Thermal Platform',
          parentAssembly: 'Y-Axis Print Stage',
          material: '3 mm Cast Aluminum Plate + Etched Foil Resistance Heater + 100k NTC',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Heats the build surface uniformly up to 100–110 °C to prevent bottom-corner print warping while providing closed-loop PID temp sensing.',
          workingPrinciple:
            'High-current 24V PWM power passes through serpentine etched copper PCB traces bonded underneath; a center 100 kΩ NTC thermistor feeds PID loop control.',
          connectedTo:
            'Floats on 4 corner leveling springs/knobs above the Y-carriage and wires via relieved flex bundle to the mainboard MOSFET.',
          engineeringImportance:
            'Thermal insulation + strain-relief clamps keep flexing heater wires from fatigue-shorting across thousands of Y sweeps.',
          realWorldApplications: ['PID-controlled thermal platens', 'Silicone/PCB heated beds'],
          engineeringExplanation:
            'Silicone bed spacers or stiff yellow compression springs preserve level tramming longer than soft wire springs.',
          failureModes: [
            'Broken thermistor wire from bed strain causing MINTEMP thermal runaway error',
            'Warped thin stamped bed dish under high 100 °C heat',
          ],
          technicalFacts: ['24 V DC heater bus halves wire current compared to legacy 12 V printers'],
          teardownStepNote: 'Unscrew the 4 corner leveling wheels and remove the 24V heated bed + thermistor plate.',
          specs: [
            { label: 'Supply Bus', value: '24 V DC (~220W Class)', basis: 'Approximate Dimension' },
            { label: 'Temp Sensor', value: '100 kΩ NTC Thermistor', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.25, 0.65),
        factory
      )
    );
  }

  // 5. Z-Axis Rods and Leadscrews
  {
    const group = new THREE.Group();
    group.position.set(0, 1.85, -0.15);

    for (const zx of [-1.06, 1.06]) {
      const lead = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.032, 0.032, 2.48, 14)),
        steelMat
      );
      lead.position.set(zx, -0.07, 0.06);
      group.add(lead);

      const nut = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.068, 0.068, 0.06, 16)),
        brassMat
      );
      nut.position.set(zx, -0.1, 0.06);
      group.add(nut);

      const topBearing = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.16, 0.08, 0.14)),
        factory.metal(0x334155, 0.3, 0.88)
      );
      topBearing.position.set(zx, 1.18, 0.06);
      group.add(topBearing);
    }

    parts.push(
      finalizePart(
        {
          id: 'p3d-z-leadscrews',
          layerIndex: 5,
          name: 'Dual Z-Axis TR8×8 Leadscrews & Brass Nuts',
          category: 'Vertical Kinematics',
          parentAssembly: 'Z-Axis Drive',
          material: 'Rolled Stainless Steel TR8×8 Trapezoidal Screws + Brass Nuts',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Lifts the entire X-axis gantry accurately in tiny 0.04–0.2 mm layer steps without back-driving under gravity.',
          workingPrinciple:
            'An 8 mm-lead trapezoidal ACME screw converts motor shaft steps into fine axial lifting motion through low-friction brass flanged nuts.',
          connectedTo:
            'Clamped via flexible aluminum shaft couplers onto the twin Z stepper motors and fixed to X-end plates.',
          engineeringImportance:
            'Dual synchronized Z screws eliminate right-side X-gantry droop common on single-leadscrew machines.',
          realWorldApplications: ['TR8×8 leadscrew actuators', 'Micron layer-stepping Z towers'],
          engineeringExplanation:
            'Anti-backlash or slightly loose brass flange screws compensate minor bent-rod runout without binding X-gantry height.',
          failureModes: [
            'Dry/gritty leadscrews causing uneven Z-banding horizontal waves on prints',
            'Out-of-sync left vs right Z height skewing first layers',
          ],
          technicalFacts: ['TR8×8 (4-start, 2 mm pitch, 8 mm lead per revolution) = 0.04 mm full-step Z quantum'],
          teardownStepNote: 'Loosen the flexible shaft couplers and unthread both TR8×8 stainless Z leadscrews.',
          specs: [
            { label: 'Screw Standard', value: 'TR8×8 Metric Trapezoidal', basis: 'Verified Standard' },
            { label: 'Lead Per Turn', value: '8.0 mm / Rev', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.65, -0.35),
        factory
      )
    );
  }

  // 6. X-Axis Carriage Rail & Belt
  {
    const group = new THREE.Group();
    group.position.set(0, 1.75, -0.05);

    const xBeam = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(2.38, 0.14, 0.14)),
      aluDark
    );
    group.add(xBeam);

    const gt2Belt = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(2.2, 0.032, 0.035)),
      factory.rubber(0x0b0e14, 0.85)
    );
    gt2Belt.position.set(0, 0, 0.085);
    group.add(gt2Belt);

    const carriagePlate = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.34, 0.05)),
      factory.metal(0x334155, 0.35, 0.85)
    );
    carriagePlate.position.set(0, 0, 0.12);
    group.add(carriagePlate);

    parts.push(
      finalizePart(
        {
          id: 'p3d-x-axis',
          layerIndex: 6,
          name: 'X-Axis Extruded Carriage Bridge & GT2 Timing Belt',
          category: 'Horizontal Kinematics',
          parentAssembly: 'X-Axis Bridge',
          material: '2020 V-Slot Bridge + Fiberglass-Cord GT2 Belt + POM V-Rollers',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Carries the printhead left and right smoothly at high accelerations with zero backlash.',
          workingPrinciple:
            'A toothed GT2 2 mm-pitch polyurethane/fiberglass timing belt loops around a 20-tooth X stepper pulley and right-end tensioner.',
          connectedTo:
            'Rides vertically along both Z gantry columns via triangular 3-wheel V-roller brackets.',
          engineeringImportance:
            'Proper GT2 belt tension removes ringing ("ghosting") echoes next to sharp 90° print corners.',
          realWorldApplications: ['GT2 zero-backlash linear drives', 'High-speed toolhead bridges'],
          engineeringExplanation:
            'Eccentric hex spacer nuts on the bottom V-roller calibrate preload snugly into V-slots without flat-spotting POM wheels.',
          failureModes: [
            'Slack belt causing oval circles and layer shifting',
            'Over-tightened eccentric nut grinding black POM dust',
          ],
          technicalFacts: ['GT2 2.0 mm tooth pitch timing belt standard'],
          teardownStepNote: 'Slack the right belt tensioner knob, unclip the GT2 belt, and lift the X carriage bridge.',
          specs: [
            { label: 'Belt Standard', value: 'GT2 (2 mm Pitch, 6 mm Wide)', basis: 'Verified Standard' },
            { label: 'Guide Bearings', value: '3× POM V-Wheels + Eccentric', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.35, 0.45),
        factory
      )
    );
  }

  // 7. Y-Axis Bed Rail & Rollers
  {
    const group = new THREE.Group();
    group.position.set(0, 0.56, 0.05);

    const yRail = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.14, 2.35)),
      aluDark
    );
    group.add(yRail);

    const yCarriage = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.18, 0.04, 1.18)),
      factory.metal(0x334155, 0.36, 0.85)
    );
    yCarriage.position.y = 0.12;
    group.add(yCarriage);

    const wheelGeo = factory.trackDisposable(new THREE.CylinderGeometry(0.08, 0.08, 0.055, 16));
    const wheels: InstanceTransform[] = [
      { x: -0.18, y: 0.06, z: -0.35, rz: Math.PI / 2 },
      { x: 0.18, y: 0.06, z: -0.35, rz: Math.PI / 2 },
      { x: -0.18, y: 0.06, z: 0.35, rz: Math.PI / 2 },
      { x: 0.18, y: 0.06, z: 0.35, rz: Math.PI / 2 },
    ];
    group.add(buildInstancedMesh(wheelGeo, plasticMat, wheels));

    parts.push(
      finalizePart(
        {
          id: 'p3d-y-axis',
          layerIndex: 7,
          name: 'Y-Axis Bed Rail, Carriage & V-Roller Assembly',
          category: 'Bed Translation',
          parentAssembly: 'Y-Axis Print Stage',
          material: '4040 Center Extrusion Rail + Stamped Y-Carriage + 4× V-Wheels',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Translates the entire heated build bed fore and aft cleanly along the center axis with low rolling resistance.',
          workingPrinciple:
            'Four opposing POM V-wheels ride inside precision-machined 4040 grooves driven by a central GT2 belt underneath.',
          connectedTo:
            'Bolted atop the base crossbeam beneath the 4 bed leveling springs and aluminum heater bed.',
          engineeringImportance:
            'Any play in Y-carriage wheels causes bed tilt ("Y-wobble") and inconsistent first layers.',
          realWorldApplications: ['4-wheel bed-slinger carriages', 'V-groove linear motion'],
          engineeringExplanation:
            'Front rotary knob tensions the Y belt quickly without dismantling the lower housing.',
          failureModes: [
            'Flat spots worn into POM wheels from sitting stationary overly tightened',
            'Worn Y-axis microswitch limit switch trigger',
          ],
          technicalFacts: ['2× eccentric hex nuts on right-side wheels adjust rolling preload'],
          teardownStepNote: 'Unfasten the Y carriage belt ends and slide the stamped carriage plate off the 4040 center rail.',
          specs: [
            { label: 'Rail Profile', value: '4040 Central V-Slot', basis: 'Verified Standard' },
            { label: 'Roller Count', value: '4× Sealed Bearing V-Wheels', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.35, 0.85),
        factory
      )
    );
  }

  // 8. Stepper Motors (4× NEMA 17)
  {
    const group = new THREE.Group();
    group.position.set(0, 0, 0);

    const motorCoords: Array<[number, number, number]> = [
      [-1.06, 0.65, -0.09], // Z Left
      [1.06, 0.65, -0.09],  // Z Right
      [-1.22, 1.75, -0.22], // X Motor
      [0.0, 0.56, -1.18],   // Y Motor
    ];
    for (const [mx, my, mz] of motorCoords) {
      const box = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.28, 0.28, 0.28)),
        plasticMat
      );
      box.position.set(mx, my, mz);
      group.add(box);

      const collar = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.285, 0.08, 0.285)),
        steelMat
      );
      collar.position.set(mx, my, mz);
      group.add(collar);
    }

    parts.push(
      finalizePart(
        {
          id: 'p3d-steppers',
          layerIndex: 8,
          name: '4× NEMA 17 Bipolar Stepper Motors (X, Y, Dual Z)',
          category: 'Electromechanical Motion',
          parentAssembly: 'Motion Actuators',
          material: 'Laminated Silicon Steel Stator + Copper Windings + Permanent Rotor',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Executes precise open-loop angular positioning across X, Y, and dual Z axes at 200 full steps per revolution.',
          workingPrinciple:
            'Two quadrature stator phases energize magnetic teeth sequentially; 1/16 or 1/256 microstepping drivers interpolate smooth motion between detents.',
          connectedTo:
            'Bolted directly to axis brackets via standard 31 mm M3 patterns and wired via 4-pin JST-XH leads to TMC stepper drivers.',
          engineeringImportance:
            '1.8° native step angle plus microstepping hits ~0.0125 mm XY theoretical resolution.',
          realWorldApplications: ['Desktop 3D printers & CNC mills', 'Open-loop precision robotics'],
          engineeringExplanation:
            'WARNING: Never unplug a stepper motor cable while the mainboard is powered on—inductive kickback voltage can blow TMC drivers instantly.',
          failureModes: [
            'Skipped steps from loose belt pulleys or excessive print acceleration',
            'Broken JST motor wire flexing repeatedly inside cable drag chain',
          ],
          technicalFacts: ['NEMA 17 standard specifies 42.3 mm faceplate and 31.0 mm M3 bolt circle'],
          teardownStepNote: 'Unplug the 4-pin JST harnesses and unbolt the four NEMA 17 frame motors.',
          specs: [
            { label: 'Frame Standard', value: 'NEMA 17 (42.3 mm Square)', basis: 'Verified Standard' },
            { label: 'Step Angle', value: '1.8° (200 Steps/Rev)', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.75, 0, -0.75),
        factory
      )
    );
  }

  // 9. Extruder Assembly (Direct-Drive Dual Gear + E Stepper)
  {
    const group = new THREE.Group();
    group.position.set(0, 1.88, 0.2);

    const eMotor = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 20)),
      plasticMat
    );
    eMotor.rotation.x = Math.PI / 2;
    eMotor.position.set(-0.08, 0.08, -0.02);
    group.add(eMotor);

    const gearBox = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.24, 0.16)),
      factory.metal(0x334155, 0.35, 0.85)
    );
    gearBox.position.set(0.06, 0.04, 0.02);
    group.add(gearBox);

    const lever = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.16, 0.08)),
      factory.mattePlastic(0x0284c7, 0.45)
    );
    lever.position.set(0.16, 0.1, 0.04);
    group.add(lever);

    parts.push(
      finalizePart(
        {
          id: 'p3d-extruder',
          layerIndex: 9,
          name: 'Direct-Drive Dual-Gear Extruder Assembly',
          category: 'Filament Feed',
          parentAssembly: 'X Toolhead',
          material: 'Hardened Steel Dual Hobbed Gears + Pancake Stepper + Tension Arm',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Grips 1.75 mm thermoplastic filament from both sides and meters precise volumetric flow directly into the hotend throat.',
          workingPrinciple:
            'A spring-loaded idler pinches filament between twin meshed hardened-steel concave gears with a ~3:1/7:1 planetary torque reduction.',
          connectedTo:
            'Mounted right atop the hotend assembly on the X-carriage toolhead.',
          engineeringImportance:
            'Direct-drive proximity (<30 mm path to melt zone) feeds soft flexible TPU filament without Bowden tube buckling.',
          realWorldApplications: ['Flexible TPU direct extrusion', 'High-precision retraction metering'],
          engineeringExplanation:
            'Short filament path reduces pressure advance / retraction distance down below 0.8 mm.',
          failureModes: [
            'Filament dust clogging concave hobbed teeth causing under-extrusion',
            'Over-cranked tension spring flattening soft filament into ovals',
          ],
          technicalFacts: ['Direct-drive toolhead feeds 1.75 mm filament directly downward into thermal heatbreak'],
          teardownStepNote: 'Release the spring tension lever and unbolt the pancake motor + dual-gear extruder box.',
          specs: [
            { label: 'Filament Size', value: '1.75 mm Standard', basis: 'Verified Standard' },
            { label: 'Drive Type', value: 'Direct Dual-Gear Reduction', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.85, 0.65),
        factory
      )
    );
  }

  // 10. Hotend & Thermal Assembly
  {
    const group = new THREE.Group();
    group.position.set(0, 1.56, 0.22);

    const finGeo = factory.trackDisposable(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 18));
    const fins: InstanceTransform[] = [];
    for (let i = 0; i < 6; i++) {
      fins.push({ x: 0, y: 0.02 + i * 0.032, z: 0 });
    }
    group.add(buildInstancedMesh(finGeo, factory.metal(0xef4444, 0.25, 0.9), fins));

    const heatbreak = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.024, 0.024, 0.08, 12)),
      steelMat
    );
    heatbreak.position.y = -0.04;
    group.add(heatbreak);

    const heaterBlock = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.09, 0.14)),
      factory.metal(0xcbd5e1, 0.24, 0.94)
    );
    heaterBlock.position.y = -0.1;
    group.add(heaterBlock);

    parts.push(
      finalizePart(
        {
          id: 'p3d-hotend',
          layerIndex: 10,
          name: 'All-Metal Finned Hotend, Heatbreak & Heater Block',
          category: 'Thermal Melt Zone',
          parentAssembly: 'X Toolhead',
          material: 'Red Anodized Aluminum Sink + Bi-Metal Titanium Heatbreak + Heater Block',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Maintains an abrupt sharp thermal boundary: solid 1.75 mm cold zone above the heatbreak, 200–300 °C molten plastic inside the heater block below.',
          workingPrinciple:
            'A 40–60W cartridge heater warms the aluminum/copper block monitored by a glass thermistor while low-conductivity titanium prevents upward "heat creep".',
          connectedTo:
            'Clamped below the extruder exit and threaded onto the brass print nozzle underneath.',
          engineeringImportance:
            'Crisp thermal separation prevents molten plastic from expanding upward and jamming inside cold fins.',
          realWorldApplications: ['High-temp 300 °C polymer printing', 'Bi-metal thermal breaks'],
          engineeringExplanation:
            'Copper-titanium bi-metal heatbreaks marry ultra-low heat conduction through a thin titanium neck with fast heat dissipation up top.',
          failureModes: [
            'Filament heat-creep jam when axial heatsink cooling fan stalls',
            'Melted plastic blob leaking if nozzle isn’t hot-tightened cleanly against heatbreak',
          ],
          technicalFacts: ['Bi-metal titanium neck slashes conductive heat climb into cold end by >60%'],
          teardownStepNote: 'Unplug cartridge heater & thermistor leads and drop the finned hotend + heater block.',
          specs: [
            { label: 'Max Melt Temp', value: 'Up to ~280–300 °C All-Metal', basis: 'Approximate Dimension' },
            { label: 'Heater Element', value: '24 V Cartridge + Thermistor', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.35, 0.85),
        factory
      )
    );
  }

  // 11. Nozzle
  {
    const group = new THREE.Group();
    group.position.set(0, 1.38, 0.22);

    const nozzleBody = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.042, 0.042, 0.06, 6)),
      brassMat
    );
    group.add(nozzleBody);

    const tip = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.01, 0.036, 0.05, 16)),
      brassMat
    );
    tip.position.y = -0.055;
    group.add(tip);

    parts.push(
      finalizePart(
        {
          id: 'p3d-nozzle',
          layerIndex: 11,
          name: 'Machined 0.4 mm Brass Extrusion Nozzle',
          category: 'Precision Orifice',
          parentAssembly: 'X Toolhead',
          material: 'CNC-Turned C360 Free-Machining Brass (M6 Thread)',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Shapes molten polymer into calibrated 0.4 mm ribbons laid layer-by-layer onto the build bed.',
          workingPrinciple:
            'High-conductivity brass (~115 W/m·K) keeps molten polymer isothermal right down to the beveled 0.4 mm capillary exit.',
          connectedTo:
            'Threads via standard M6 × 1.0 pitch into the bottom face of the hotend heater block.',
          engineeringImportance:
            'A clean flat orifice tip irons each newly extruded trace smoothly against previous perimeter walls.',
          realWorldApplications: ['Precision micro-orifice extrusion', 'Wear-resistant nozzle tooling'],
          engineeringExplanation:
            'Always torque brass nozzles at operating temperature (~240 °C) against the internal heatbreak face to guarantee a leak-proof seal.',
          failureModes: [
            'Enlarged worn orifice (>0.5 mm) after abrasive carbon-fiber/glow filament',
            'Partially clogged 0.4 mm capillary tip from carbonized filament residue',
          ],
          technicalFacts: ['M6 × 1.0 thread standard allows fast swap across 0.2 / 0.4 / 0.6 / 0.8 mm tips'],
          teardownStepNote: 'Grip the heater block with pliers and unscrew the heated M6 0.4 mm brass nozzle.',
          specs: [
            { label: 'Orifice Diameter', value: '0.4 mm Standard', basis: 'Verified Standard' },
            { label: 'Thread Spec', value: 'M6 × 1.0 Hex Brass', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, -0.05, 1.05),
        factory
      )
    );
  }

  // 12. Cooling Fans and Ducts
  {
    const group = new THREE.Group();
    group.position.set(0, 1.66, 0.24);

    const shroud = new THREE.Mesh(
      createRoundedRectPlate(0.46, 0.42, 0.26, 0.04, 0.008, 0.008),
      factory.mattePlastic(0x0284c7, 0.45)
    );
    shroud.position.set(0, -0.05, 0.08);
    group.add(shroud);

    const blower = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 18)),
      plasticMat
    );
    blower.rotation.z = Math.PI / 2;
    blower.position.set(0.24, -0.08, 0.04);
    group.add(blower);

    parts.push(
      finalizePart(
        {
          id: 'p3d-cooling-fans',
          layerIndex: 12,
          name: 'Axial Hotend Fan, Radial Part Blower & Airflow Ducts',
          category: 'Toolhead Thermal Control',
          parentAssembly: 'X Toolhead',
          material: '4010 Axial Heatsink Fan + Dual-Duct 5015 Radial Blower + ABS Shroud',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Keeps the upper red heatsink fins cool continuously while directing high-velocity cool air onto freshly laid molten plastic below the nozzle.',
          workingPrinciple:
            'Two separate cooling paths run independently: 100% constant axial flow cools the heatbreak; software PWM radial ducts freeze bridges/overhangs fast.',
          connectedTo:
            'Snap-bolts directly around the hotend carrier and feeds two curved air nozzles aimed right under the brass nozzle tip.',
          engineeringImportance:
            'Balanced part cooling allows dramatic 60° overhangs and crisp mid-air bridges without sagging.',
          realWorldApplications: ['Toolhead dual-fan cooling ducts', 'Selective convective part freezing'],
          engineeringExplanation:
            'Duct outlets aim 2 mm below the nozzle tip rather than directly onto the heater block so heater temperatures remain stable.',
          failureModes: [
            'Melted plastic duct tips drooping onto parts',
            'Broken fan blades from snagging loose filament purge strands',
          ],
          technicalFacts: ['Heatsink fan runs permanently >50 °C while part blower varies 0–100% via G-code M106'],
          teardownStepNote: 'Unscrew the front toolhead fan shroud to inspect the heatsink axial fan and part blower.',
          specs: [
            { label: 'Cooling Topology', value: 'Axial Sink + PWM Radial Part', basis: 'Illustrative Representation' },
            { label: 'G-Code Control', value: 'M106 PWM Fan Speed', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.45, 0.45, 1.05),
        factory
      )
    );
  }

  // 13. Filament Spool & Feed Bracket
  {
    const group = new THREE.Group();
    group.position.set(-0.62, 3.35, -0.15);

    const arm = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.12, 0.38, 0.48)),
      plasticMat
    );
    arm.position.set(0, -0.14, 0.14);
    group.add(arm);

    const clampFoot = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.24, 0.08, 0.26)),
      factory.metal(0x334155, 0.32, 0.86)
    );
    clampFoot.position.set(0, -0.18, 0);
    group.add(clampFoot);

    const spoolFlangeMat = factory.mattePlastic(0x1e293b, 0.55);
    for (const sz of [-0.14, 0.14]) {
      const disc = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.38, 0.38, 0.03, 28)),
        spoolFlangeMat
      );
      disc.rotation.x = Math.PI / 2;
      disc.position.set(0, 0.08, 0.25 + sz);
      group.add(disc);
    }

    const filament = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 24)),
      factory.mattePlastic(0x38bdf8, 0.45)
    );
    filament.rotation.x = Math.PI / 2;
    filament.position.set(0, 0.08, 0.25);
    group.add(filament);

    parts.push(
      finalizePart(
        {
          id: 'p3d-filament-spool',
          layerIndex: 13,
          name: 'Top Spool Holder Bracket & 1 kg Filament Reel',
          category: 'Feedstock Supply',
          parentAssembly: 'Top Gantry',
          material: '1.75 mm Thermoplastic Polymer Spool + Molded Cantilever Arm',
          accuracyTag: 'Approximate Dimension',
          evidenceStatus: 'APPROXIMATE',
          engineeringFunction:
            'Stores 1 kg of coiled 1.75 mm polymer feedstock (PLA/PETG/ABS) and feeds smoothly downward into the extruder without tangles.',
          workingPrinciple:
            'Overhead cantilevered roller arm lets the extruder unspool filament gently with minimal drag resistance.',
          connectedTo:
            'T-nuts clamp the spool bracket onto the top 2020 cross-extrusion.',
          engineeringImportance:
            'Moisture-sealed dry storage keeps hygroscopic polymers (PETG, Nylon, TPU) free of steam popping bubbles.',
          realWorldApplications: ['1 kg thermoplastic filament reels', 'Additive feedstock delivery'],
          engineeringExplanation:
            'A simple filament runout optical/mechanical switch before the extruder pauses long prints safely before running dry.',
          failureModes: [
            'Cross-over knot tangle jamming extruder mid-print',
            'Brittle snap from absorbed ambient moisture in old PLA',
          ],
          technicalFacts: ['1 kg nominal spool yields roughly ~330 meters of 1.75 mm PLA'],
          teardownStepNote: 'Slide the 1 kg filament spool off the top cantilever pin and unbolt the T-slot bracket.',
          specs: [
            { label: 'Spool Weight', value: '1.0 kg Class Reel', basis: 'Approximate Dimension' },
            { label: 'Diameter Spec', value: '1.75 mm ±0.05 mm', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.75, 1.15, 0),
        factory
      )
    );
  }

  // 14. Main Controller Board
  {
    const group = new THREE.Group();
    group.position.set(-0.45, 0.32, 0.05);

    const pcbTex = createPcbTexture(maxAnisotropy, '#090d16', '#1e293b', '#fbbf24');
    const mobo = new THREE.Mesh(
      createRoundedRectPlate(1.05, 0.036, 0.85, 0.03, 0.002, 0.002),
      factory.texturedPbr(pcbTex, 0.4, 0.25)
    );
    group.add(mobo);

    const drvMat = factory.metal(0x475569, 0.25, 0.9);
    for (let i = 0; i < 4; i++) {
      const sink = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.08, 0.14)),
        drvMat
      );
      sink.position.set(-0.3 + i * 0.2, 0.05, -0.2);
      group.add(sink);
    }

    parts.push(
      finalizePart(
        {
          id: 'p3d-mainboard',
          layerIndex: 14,
          name: '32-Bit Silent TMC Stepper Main Controller Board',
          category: 'Motion & Thermal Compute',
          parentAssembly: 'Electronics Lower Bay',
          material: '32-Bit ARM MCU + 4× StealthChop Stepper Drivers + Bed/Hotend MOSFETs',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Parses SD/USB G-code toolpaths into synchronized 4-axis motion pulses and closed-loop PID heater switching.',
          workingPrinciple:
            'Silent 256-microstep interpolation (StealthChop) modulates stepper coil sine currents smoothly to drop motor whine below ambient room levels.',
          connectedTo:
            'Screwed inside the bottom electronics bay wired to steppers, limit endstops, thermistors, heaters, PSU, and LCD.',
          engineeringImportance:
            'High-current power MOSFETs switch 24V bed and hotend heaters cleanly without overheating.',
          realWorldApplications: ['Real-time G-code motion planners', 'Silent 256-microstep motor control'],
          engineeringExplanation:
            'Dedicated cooling fan blows air constantly across the 4 aluminum stepper driver heatsinks.',
          failureModes: [
            'Blown TMC stepper driver from hot-unplugging motor cables',
            'Shorted thermistor input burning MCU ADC pin',
          ],
          technicalFacts: ['StealthChop2 256-microstep voltage PWM slashes stepper motor whine dramatically'],
          teardownStepNote: 'Open the lower bay cover, label all JST plugs, and unscrew the 32-bit mainboard.',
          specs: [
            { label: 'MCU Class', value: '32-Bit ARM Motion Planner', basis: 'Illustrative Representation' },
            { label: 'Motor Drivers', value: '4× Silent 256-Microstep', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.75, -0.75, 0.45),
        factory
      )
    );
  }

  // 15. Power Supply & Wiring Harness
  {
    const group = new THREE.Group();
    group.position.set(0.45, 0.34, -0.15);

    const psu = new THREE.Mesh(
      createRoundedRectPlate(0.65, 0.24, 1.45, 0.03, 0.006, 0.006),
      steelMat
    );
    group.add(psu);

    const ribbon = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.14, 0.85, 0.04)),
      plasticMat
    );
    ribbon.position.set(-0.32, 0.65, 0.25);
    group.add(ribbon);

    parts.push(
      finalizePart(
        {
          id: 'p3d-psu-wiring',
          layerIndex: 15,
          name: '350W 24V Switching Power Supply & Braided Harness',
          category: 'Power & Cabling',
          parentAssembly: 'Electronics Lower Bay',
          material: 'Enclosed 24V 14.6A SMPS + Silicone/PVC Ribbon Loom + Nylon Sleeving',
          accuracyTag: 'Verified Standard',
          evidenceStatus: 'VERIFIED',
          engineeringFunction:
            'Converts AC mains voltage into clean 24 V DC power for heated bed, hotend cartridge, and all 4 stepper motors.',
          workingPrinciple:
            'High-efficiency switching supply includes input AC switch selector, thermal cutout fan, and dual 24V heavy-gauge ferrule terminals.',
          connectedTo:
            'Bolted underneath the right base frame rail feeding 24V DC power straight to the mainboard screw blocks.',
          engineeringImportance:
            'Crimped wire ferrules prevent loose stranded heater wires from charring mainboard screw blocks.',
          realWorldApplications: ['Industrial 24V rail supplies', 'Continuous-duty heated automation'],
          engineeringExplanation:
            'Flex-rated silicone insulation sheaths prevent broken internal conductor strands inside moving X/Y drag chains.',
          failureModes: [
            'Loose un-ferruled tinned screw terminal wires overheating at 10 A bed load',
            'Switched 115V/230V AC selector mismatch',
          ],
          technicalFacts: ['Ferrule-crimped terminals eliminate solder cold-flow creep in high-current screw blocks'],
          teardownStepNote: 'Check the lower 24V 350W switching PSU, AC inlet switch, and braided toolhead harness.',
          specs: [
            { label: 'DC Rail Output', value: '24 V DC (~350W Class)', basis: 'Approximate Dimension' },
            { label: 'Safety Standard', value: 'Ferrule-Terminated Terminals', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.85, -0.75, -0.45),
        factory
      )
    );
  }

  // 16. Display & Control Panel
  {
    const group = new THREE.Group();
    group.position.set(1.05, 0.56, 1.08);
    group.rotation.x = -0.52;

    const bezel = new THREE.Mesh(
      createRoundedRectPlate(0.76, 0.48, 0.1, 0.04, 0.008, 0.008),
      plasticMat
    );
    group.add(bezel);

    const screen = new THREE.Mesh(
      factory.trackDisposable(new THREE.PlaneGeometry(0.56, 0.34)),
      factory.emissive(0x091322, 0x0284c7, 0.85)
    );
    screen.position.set(-0.04, 0, 0.052);
    group.add(screen);

    const knob = new THREE.Mesh(
      factory.trackDisposable(new THREE.CylinderGeometry(0.065, 0.065, 0.08, 18)),
      factory.metal(0xe2e8f0, 0.2, 0.94)
    );
    knob.rotation.x = Math.PI / 2;
    knob.position.set(0.28, -0.05, 0.08);
    group.add(knob);

    parts.push(
      finalizePart(
        {
          id: 'p3d-display-panel',
          layerIndex: 16,
          name: 'Front Angled LCD Control Interface & Rotary Knob',
          category: 'User Interface',
          parentAssembly: 'Front Base',
          material: 'Color TFT/LCD Panel + Quadrature Rotary Detent Push-Encoder',
          accuracyTag: 'Illustrative Representation',
          evidenceStatus: 'ILLUSTRATIVE',
          engineeringFunction:
            'Displays real-time nozzle/bed temperatures, Z-babystepping offset, and print progress while accepting SD print job selection.',
          workingPrinciple:
            'A tactile rotary encoder clicks cleanly through Marlin/Klipper menu items even with gloved hands; an integrated buzzer beeps completion.',
          connectedTo:
            'Bolts to the right front 4040 extrusion corner and plugs via 10-pin EXP ribbon into the mainboard.',
          engineeringImportance:
            'Live Z-babystepping lets operators tune first-layer squish cleanly in 0.02 mm steps while printing the skirt.',
          realWorldApplications: ['Embedded shop-floor HMIs', 'Rotary encoder UI panels'],
          engineeringExplanation:
            '45° angled aluminum mount puts text directly in eye-line from standing workbench height.',
          failureModes: [
            'Ribbon EMI crosstalk causing phantom menu clicks if routed beside heater lines',
            'Dusty rotary encoder contacts skipping detents',
          ],
          technicalFacts: ['10-pin IDC ribbon cable powers SPI display + encoder quadrature pulses'],
          teardownStepNote: 'Unplug the rear 10-pin IDC ribbon cable and unbolt the front angled LCD bracket.',
          specs: [
            { label: 'Control Input', value: 'Rotary Click Encoder', basis: 'Verified Standard' },
            { label: 'Interface Link', value: '10-Pin IDC Ribbon Bus', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0.75, 0.25, 1.15),
        factory
      )
    );
  }

  return {
    id: 'printer3d',
    name: 'FDM 3D Printer',
    subtitle: '16 Component Groups · V-Slot Gantry · Direct-Drive Hotend & Heated PEI Bed',
    classification: {
      modelClass: 'Cartesian FFF/FDM Desktop 3D Printer Architecture',
      representationNotice: '16 separately selectable gantry, extruder, hotend, nozzle, bed, stepper, and PSU component groups.',
      approximateDimensions: 'Scaled workbench view of a classic ~220 × 220 × 250 mm build-volume Cartesian printer.',
      verifiedStandards: '2040/4040 V-Slot Extrusions, NEMA 17 Motors, GT2 Belt Pitch, TR8×8 Z-Screw, M6 Brass 0.4 mm Nozzle, 100k NTC.',
      illustrativeNote: 'Direct-drive dual-gear extruder and PEI magnetic bed represent contemporary precision upgrades.',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(4.35, 3.25, 4.45),
    defaultCameraTarget: new THREE.Vector3(0, 1.75, 0),
    dispose: () => factory.disposeAll(),
  };
}
