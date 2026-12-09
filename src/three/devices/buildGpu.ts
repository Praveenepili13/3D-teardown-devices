import * as THREE from 'three';
import type { BuiltDevice, BuiltPart } from '../../types/teardown';
import {
  buildInstancedMesh,
  createPropellerBladeGeometry,
  createRoundedRectPlate,
  type InstanceTransform,
} from '../geometryHelpers';
import { createMaterialFactory, finalizePart } from '../materials';
import { createPcbTexture, createSiliconDieTexture } from '../textures';

export function buildGpu(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltDevice {
  const factory = createMaterialFactory(isSoftwareGl, maxAnisotropy);
  const root = new THREE.Group();
  root.position.set(0, 2.05, 0);

  const parts: BuiltPart[] = [];
  const L = 3.85;
  const W = 1.55;

  // 1. Triple-Axial Cooling Shroud & Fans (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, 0.34, 0);

    const shroudGeo = factory.trackDisposable(
      createRoundedRectPlate(L, W, 0.16, 0.12, 0.015, 0.015)
    );
    shroudGeo.rotateX(-Math.PI / 2);
    const shroudMat = factory.metal(0x1e293b, 0.36, 0.78, 0.6);
    group.add(new THREE.Mesh(shroudGeo, shroudMat));

    // Die-cast side & nose wrap-around shroud skirts closing fin-stack perimeter gaps
    const skirtMat = factory.metal(0x0f172a, 0.38, 0.75);
    for (const sz of [-(W / 2 - 0.03), W / 2 - 0.03]) {
      const sideSkirt = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(L - 0.22, 0.42, 0.06)),
        skirtMat
      );
      sideSkirt.position.set(0, -0.22, sz);
      group.add(sideSkirt);
    }
    const noseCap = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.08, 0.42, W - 0.18)),
      skirtMat
    );
    noseCap.position.set(L / 2 - 0.04, -0.22, 0);
    group.add(noseCap);

    // Side accent illuminated trim strip
    const trim = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.1, 0.04, 0.04)),
      factory.emissive(0x38bdf8, 0x0ea5e9, 0.85)
    );
    trim.position.set(-0.4, 0.06, W / 2 + 0.005);
    group.add(trim);

    // 3 Axial fans with 9 swept blades each + brushed aluminum hub caps
    const bladeGeo = factory.trackDisposable(createPropellerBladeGeometry(0.46, 0.13));
    const fanBladeMat = factory.mattePlastic(0x0f172a, 0.32);
    const ringMat = factory.metal(0x64748b, 0.25, 0.9);
    const hubMat = factory.metal(0xcbd5e1, 0.18, 0.96);

    for (const fx of [-1.18, 0, 1.18]) {
      const fanGroup = new THREE.Group();
      fanGroup.position.set(fx, 0.085, 0);

      const shroudRing = new THREE.Mesh(
        factory.trackDisposable(new THREE.TorusGeometry(0.51, 0.028, 12, 36)),
        ringMat
      );
      shroudRing.rotation.x = Math.PI / 2;
      fanGroup.add(shroudRing);

      const hub = new THREE.Mesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 24)),
        hubMat
      );
      fanGroup.add(hub);

      for (let b = 0; b < 9; b++) {
        const arm = new THREE.Group();
        arm.rotation.y = (b / 9) * Math.PI * 2;
        const blade = new THREE.Mesh(bladeGeo, fanBladeMat);
        arm.add(blade);
        fanGroup.add(arm);
      }

      group.add(fanGroup);
    }

    parts.push(
      finalizePart(
        {
          id: 'gpu-shroud',
          layerIndex: 1,
          name: 'Triple-Axial Cooling Shroud',
          category: 'Thermal Exterior',
          material: 'Die-Cast Aluminum + Glass-Filled LCP Blades',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Channels high-static-pressure airflow across the fin stack using three counter-rotating 9-blade axial fans with zero-RPM idle stop.',
          workingPrinciple:
            'Swept axial fan blades connected by an outer barrier ring suppress tip vortices, driving static pressure perpendicularly down between densely packed heatsink fins.',
          connectedTo:
            'Bolted onto fin-stack mounting tabs and powered via 4-pin PWM + tachometer headers plugged into the GPU edge PCB.',
          engineeringImportance:
            'Maintains positive flow across 450 W heat loads while reversing center fan spin direction to minimize boundary turbulence.',
          failureModes: [
            'Worn PWM sleeve/fluid-dynamic bearing causing fan rattle or zero-RPM seizure',
            'Fractured barrier ring fan blade from accidental cable interference',
          ],
          technicalFacts: [
            'Center fan spins opposite to outer two fans to smooth wake shear between adjacent impellers',
            'Zero-RPM hysteresis keeps fans completely off below ~50 °C core temperature',
          ],
          teardownStepNote:
            'Unfasten the perimeter shroud screws, disconnect the PWM fan & RGB headers, and lift the triple-fan cowling clear.',
          specs: [
            { label: 'Fan Config', value: '3× ~92 mm 9-Blade Axial', basis: 'Approximate Dimension' },
            { label: 'Bearings', value: 'Dual Ball / FDB Class', basis: 'Verified Standard' },
            { label: 'Airflow', value: 'Static-Optimized Shroud', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, 1.65, 0),
        factory
      )
    );
  }

  // 2. Vapor Chamber, 42 Instanced Aluminum Fins & 6 Sintered Copper Heatpipes
  {
    const group = new THREE.Group();
    group.position.set(0, 0.14, 0);

    const copperMat = factory.metal(0xc26d2d, 0.22, 0.94, 0.55);
    const finMat = factory.metal(0xb8c1cc, 0.28, 0.9, 0.5);

    // Copper vapor chamber coldplate centered over GPU die
    const coldplate = new THREE.Mesh(
      factory.trackDisposable(createRoundedRectPlate(0.95, 0.95, 0.06, 0.06, 0.008, 0.008)),
      copperMat
    );
    coldplate.rotation.x = Math.PI / 2;
    coldplate.position.set(-0.35, -0.08, 0);
    group.add(coldplate);

    // 42 Instanced stacked aluminum heatsink fins
    const finTransforms: InstanceTransform[] = [];
    for (let f = 0; f < 42; f++) {
      finTransforms.push({
        x: -1.78 + f * 0.086,
        y: 0.02,
        z: 0,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.018, 0.22, W - 0.18)),
        finMat,
        finTransforms
      )
    );

    // 6 Curved sintered copper heatpipes running through all 42 fins
    for (let p = 0; p < 6; p++) {
      const zOff = -0.52 + p * 0.208;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.72, 0.06, zOff * 0.85),
        new THREE.Vector3(-0.9, -0.06, zOff * 0.55),
        new THREE.Vector3(-0.35, -0.075, zOff * 0.4),
        new THREE.Vector3(0.45, 0.0, zOff * 0.78),
        new THREE.Vector3(1.75, 0.05, zOff * 0.92),
      ]);
      const pipeGeo = factory.trackDisposable(new THREE.TubeGeometry(curve, 32, 0.028, 10, false));
      group.add(new THREE.Mesh(pipeGeo, copperMat));
    }

    parts.push(
      finalizePart(
        {
          id: 'gpu-heatsink',
          layerIndex: 2,
          name: 'Vapor Chamber & 42-Fin Heatsink',
          category: 'Thermal Dissipation',
          material: 'Nickel-Copper Vapor Chamber + 42× Al Fins',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Wicks up to 450 W of thermal load from the silicon die across 6 sintered copper heatpipes into a 42-fin flow-through aluminum array.',
          workingPrinciple:
            'Phase-change liquid inside the copper vapor chamber and 6 sintered heatpipes rapidly transports heat laterally into 42 high-surface-area aluminum convection fins.',
          connectedTo:
            'Clamped with controlled screw pressure against the GPU silicon die via thermal paste and coupled to surrounding GDDR6X chips via compliant thermal pads.',
          engineeringImportance:
            'Without two-phase heatpipes spreading flux away from the 608 mm² die, junction temperatures would trigger immediate thermal shutdown within seconds.',
          failureModes: [
            'Thermal paste pump-out creating hot spots (>105 °C hotspot delta) after thermal cycling',
            'Compacted dust matte choking narrow 1.8 mm fin pitch airflow channels',
          ],
          technicalFacts: [
            'Nickel plating on copper coldplates prevents oxidation and permits safe liquid-metal compatibility',
            'Extended PCB overhang allows rear airflow to blow straight through the card to case exhaust',
          ],
          teardownStepNote:
            'Release the rear X-clamp slowly in an X pattern and peel the vapor chamber coldplate off the dried thermal interface paste.',
          specs: [
            { label: 'Thermal Capacity', value: '~450 W Class Cooler', basis: 'Approximate Dimension' },
            { label: 'Heatpipes', value: '6× 6 mm Sintered Copper', basis: 'Verified Standard' },
            { label: 'Fin Array', value: '42× Stamped Aluminum', basis: 'Illustrative Representation' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.82, 0),
        factory
      )
    );
  }

  // 3. 12-Layer GPU PCB + 16-Phase VRM + 12 GDDR6X + 48 SMD Caps + PCIe Connector
  {
    const group = new THREE.Group();
    group.position.set(-0.35, -0.06, 0);

    const pcbTex = createPcbTexture(maxAnisotropy, '#111827', '#334155', '#fbbf24');
    const pcbGeo = factory.trackDisposable(
      createRoundedRectPlate(2.85, W - 0.14, 0.045, 0.06, 0.004, 0.004)
    );
    pcbGeo.rotateX(-Math.PI / 2);
    group.add(new THREE.Mesh(pcbGeo, factory.texturedPbr(pcbTex, 0.45, 0.18)));

    // 12 GDDR6X memory modules arranged in horseshoe around GPU socket
    const dramMat = factory.mattePlastic(0x090d14, 0.28);
    const dramTransforms: InstanceTransform[] = [
      { x: -0.45, y: 0.036, z: -0.42 },
      { x: -0.22, y: 0.036, z: -0.42 },
      { x: 0.02, y: 0.036, z: -0.42 },
      { x: 0.25, y: 0.036, z: -0.42 },
      { x: -0.45, y: 0.036, z: 0.42 },
      { x: -0.22, y: 0.036, z: 0.42 },
      { x: 0.02, y: 0.036, z: 0.42 },
      { x: 0.25, y: 0.036, z: 0.42 },
      { x: -0.58, y: 0.036, z: -0.18 },
      { x: -0.58, y: 0.036, z: 0.18 },
      { x: 0.44, y: 0.036, z: -0.18 },
      { x: 0.44, y: 0.036, z: 0.18 },
    ];
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.18, 0.024, 0.14)),
        dramMat,
        dramTransforms
      )
    );

    // 16-Phase VRM Power Inductors (Chokes) + Solid Polymer Capacitors
    const chokeTransforms: InstanceTransform[] = [];
    const capTransforms: InstanceTransform[] = [];
    for (let v = 0; v < 8; v++) {
      const vz = -0.52 + v * 0.148;
      chokeTransforms.push({ x: -0.92, y: 0.055, z: vz });
      chokeTransforms.push({ x: 0.82, y: 0.055, z: vz });
      capTransforms.push({ x: -1.12, y: 0.055, z: vz });
      capTransforms.push({ x: 1.02, y: 0.055, z: vz });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.12, 0.075, 0.11)),
        factory.mattePlastic(0x334155, 0.5),
        chokeTransforms
      )
    );
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.042, 0.042, 0.075, 14)),
        factory.metal(0x94a3b8, 0.24, 0.9),
        capTransforms
      )
    );

    // 48 Instanced MLCC SMD capacitors along PCB lanes
    const smdTransforms: InstanceTransform[] = [];
    for (let s = 0; s < 48; s++) {
      smdTransforms.push({
        x: -1.25 + (s % 16) * 0.16,
        y: 0.03,
        z: -0.6 + Math.floor(s / 16) * 0.58,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.036, 0.016, 0.02)),
        factory.mattePlastic(0xb45309, 0.4),
        smdTransforms
      )
    );

    // 16-pin 12VHPWR power header & PCIe 4.0 x16 gold edge fingers
    const pwrHeader = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.32, 0.12, 0.16)),
      factory.mattePlastic(0x090d14, 0.4)
    );
    pwrHeader.position.set(0.62, 0.07, 0.62);
    group.add(pwrHeader);

    const pcieTongue = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(1.18, 0.035, 0.14)),
      factory.metal(0xd97706, 0.2, 0.96)
    );
    pcieTongue.position.set(-0.32, -0.01, -W / 2 + 0.02);
    group.add(pcieTongue);

    // Stainless PCIe DisplayPort / HDMI I/O bracket flush at left card edge
    const bracket = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.05, 0.54, W - 0.06)),
      factory.metal(0xcbd5e1, 0.24, 0.95)
    );
    bracket.position.set(-1.555, 0.16, 0);
    group.add(bracket);

    parts.push(
      finalizePart(
        {
          id: 'gpu-pcb',
          layerIndex: 3,
          name: '12-Layer PCB, VRM & GDDR6X Array',
          category: 'Power & Memory Plane',
          material: '2oz Copper 12-Layer PCB + Gold PCIe',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Routes 24 GB of GDDR6X memory over a 384-bit bus and regulates 16-phase DrMOS VRM power with 48 MLCC decoupling stages.',
          workingPrinciple:
            'Multiphase buck regulators step 12 V PCIe/12VHPWR rail input down to ~0.95 V at 350+ Amps using interleaved switching phases, ferrite chokes, and low-ESR polymer capacitors.',
          connectedTo:
            'Plugs into a motherboard PCIe 4.0 x16 slot via gold edge fingers, takes auxiliary 12 V via 12VHPWR, and drives rear DisplayPort/HDMI outputs.',
          engineeringImportance:
            'Phase interleaving cancels output voltage ripple so GPU shaders boost cleanly past 2.6 GHz without instability.',
          failureModes: [
            'Melted 12VHPWR power housing from partially unseated PSU connector pins',
            'Shorted DrMOS smart power stage pulling 12 V rail straight to ground',
            'Cracked PCIe retention tab PCB traces from unsupported heavy GPU sag',
          ],
          technicalFacts: [
            'PAM4 signaling on GDDR6X transfers 2 bits per clock cycle (>21 Gbps/pin)',
            '2 oz internal copper ground planes lower ohmic VRM conduction losses and spread trace heat',
          ],
          teardownStepNote:
            'Inspect the horseshoe GDDR6X VRAM ring, 16-phase VRM choke/capacitor bank, PCIe x16 edge fingers, and I/O bracket.',
          specs: [
            { label: 'Memory Array', value: '12× GDDR6X (384-Bit Bus)', basis: 'Verified Standard' },
            { label: 'Power Delivery', value: '16+4 Phase DrMOS VRM', basis: 'Illustrative Representation' },
            { label: 'Interface', value: 'PCIe 4.0 x16 + 12VHPWR', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(0, 0.06, 0),
        factory
      )
    );
  }

  // 4. 4nm Silicon GPU Die & Organic Interposer Package
  {
    const group = new THREE.Group();
    group.position.set(-0.42, -0.01, 0);

    const substrate = new THREE.Mesh(
      createRoundedRectPlate(0.66, 0.66, 0.032, 0.04, 0.004, 0.004),
      factory.mattePlastic(0x064e3b, 0.36)
    );
    substrate.rotation.x = Math.PI / 2;
    group.add(substrate);

    // Stainless retention shim ring
    const shim = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.68, 0.018, 0.68)),
      factory.metal(0x94a3b8, 0.2, 0.95)
    );
    shim.position.y = 0.012;
    group.add(shim);

    // Mirror-polished 4nm silicon GPU die
    const dieTex = createSiliconDieTexture(maxAnisotropy, '#0284c7', '#4f46e5');
    const die = new THREE.Mesh(
      factory.trackDisposable(new THREE.BoxGeometry(0.42, 0.028, 0.42)),
      factory.texturedPbr(dieTex, 0.08, 0.72, 1.0)
    );
    die.position.y = 0.025;
    group.add(die);

    // 24 Instanced ultra-micro decoupling caps surrounding the die on substrate
    const dieCapTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 24; i++) {
      const side = Math.floor(i / 6);
      const pos = -0.18 + (i % 6) * 0.072;
      dieCapTransforms.push({
        x: side === 0 ? -0.26 : side === 1 ? 0.26 : pos,
        y: 0.024,
        z: side === 2 ? -0.26 : side === 3 ? 0.26 : pos,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.026, 0.012, 0.016)),
        factory.mattePlastic(0xd97706, 0.38),
        dieCapTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'gpu-die',
          layerIndex: 4,
          name: '4nm Silicon GPU Die & Interposer',
          category: 'Compute Core',
          material: 'Monocrystalline Silicon + Organic FCBGA',
          accuracyTag: 'Illustrative Representation',
          engineeringFunction:
            'Contains tens of billions of transistors across parallel shader cores, RT ray-tracing units, and tensor accelerators flanked by 24 on-package decoupling capacitors.',
          workingPrinciple:
            'Massively parallel SIMT streaming multiprocessors execute floating-point shading, BVH ray traversal, and matrix math simultaneously while fed by wide-bus GDDR6X.',
          connectedTo:
            'Flip-chip micro-bumped onto an organic FCBGA substrate, protected radially by a precision stainless shim, and mated above to the copper coldplate.',
          engineeringImportance:
            'Dedicated steel perimeter shim prevents uneven cooler mounting torque from cracking the fragile bare monocrystalline silicon die.',
          failureModes: [
            'Corner die silicon chip fracture if cooler tension screws are tightened unevenly',
            'VRAM/IMC solder bump crack caused by severe PCB flex near PCIe finger',
          ],
          technicalFacts: [
            'Flip-chip bonding routes thousands of power/ground C4 solder bumps directly beneath hot shader clusters',
            'On-package MLCC capacitors deliver sub-nanosecond current spikes faster than board VRMs can respond',
          ],
          teardownStepNote:
            'Inspect the bare mirror-polished silicon GPU die, stainless protection shim, and 24 on-substrate decoupling capacitors.',
          specs: [
            { label: 'Die Area', value: '~608 mm² (4nm Class)', basis: 'Approximate Dimension' },
            { label: 'Transistors', value: '~76B Class Density', basis: 'Illustrative Representation' },
            { label: 'Package', value: 'FCBGA + Stainless Shim', basis: 'Verified Standard' },
          ],
          isShell: false,
        },
        group,
        new THREE.Vector3(-0.35, -0.58, 0.45),
        factory
      )
    );
  }

  // 5. Flow-Through Anodized Backplate & Tension X-Clamp (Shell)
  {
    const group = new THREE.Group();
    group.position.set(0, -0.18, 0);

    const plateGeo = factory.trackDisposable(
      createRoundedRectPlate(L, W, 0.045, 0.12, 0.008, 0.008)
    );
    plateGeo.rotateX(-Math.PI / 2);
    group.add(new THREE.Mesh(plateGeo, factory.metal(0x334155, 0.32, 0.88, 0.7)));

    // Spring-steel tension X-clamp behind GPU socket
    const clampMat = factory.metal(0xcbd5e1, 0.22, 0.94);
    for (const angle of [Math.PI / 4, -Math.PI / 4]) {
      const bar = new THREE.Mesh(
        factory.trackDisposable(new THREE.BoxGeometry(0.75, 0.02, 0.08)),
        clampMat
      );
      bar.position.set(-0.42, -0.025, 0);
      bar.rotation.y = angle;
      group.add(bar);
    }

    // 10 Instanced backplate retention screws
    const screwTransforms: InstanceTransform[] = [];
    for (let i = 0; i < 10; i++) {
      screwTransforms.push({
        x: -1.65 + (i % 5) * 0.82,
        y: -0.026,
        z: i < 5 ? -0.64 : 0.64,
      });
    }
    group.add(
      buildInstancedMesh(
        factory.trackDisposable(new THREE.CylinderGeometry(0.026, 0.026, 0.02, 10)),
        clampMat,
        screwTransforms
      )
    );

    parts.push(
      finalizePart(
        {
          id: 'gpu-backplate',
          layerIndex: 5,
          name: 'Flow-Through Backplate & X-Clamp',
          category: 'Structural Reinforcement',
          material: 'Brushed Anodized Aluminum + Spring Steel',
          accuracyTag: 'Verified Standard',
          engineeringFunction:
            'Prevents PCB sag under heatsink mass, spreads vapor-chamber clamping force evenly via the X-clamp, and vents rear exhaust airflow.',
          workingPrinciple:
            'The rigid aluminum backplate ties structurally into the steel PCIe bracket while the leaf-spring X-clamp applies calibrated symmetrical pressure across the back of the GPU socket.',
          connectedTo:
            'Fastened onto the rear of the PCB with 10 M2.5 countersunk screws and thermally bridged to rear VRM traces via silicone pads.',
          engineeringImportance:
            'Eliminates torsion droop across heavy 2 kg coolers that would otherwise fatigue BGA joints under the GPU die and memory chips.',
          failureModes: [
            'Stripped standoffs or missing spring-washer tension reducing die mounting pressure',
            'Blocked rear flow-through vent by tight vertical chassis risers',
          ],
          technicalFacts: [
            'Spring-steel X-clamps expand/contract elastically as the PCB heats from 25 °C to 85 °C',
            'Anodized aluminum acts as a passive rear heat spreader via conductive rear thermal pads',
          ],
          teardownStepNote:
            'Switch to Bottom View to inspect the rear backplate, spring X-clamp, and 10 countersunk M2.5 perimeter screws.',
          specs: [
            { label: 'Plate Alloy', value: '~2.0 mm 5052 Aluminum', basis: 'Approximate Dimension' },
            { label: 'Retention', value: '4-Point Spring X-Clamp', basis: 'Verified Standard' },
            { label: 'Fasteners', value: '10× M2.5 Countersunk', basis: 'Illustrative Representation' },
          ],
          isShell: true,
        },
        group,
        new THREE.Vector3(0, -1.25, 0),
        factory
      )
    );
  }

  for (const p of parts) {
    root.add(p.group);
  }

  return {
    id: 'gpu',
    name: 'Desktop Graphics Card',
    subtitle: 'Triple-Axial 450W Compute Architecture',
    classification: {
      modelClass: 'Enthusiast Triple-Slot Discrete GPU Card',
      representationNotice: 'Illustrative reference-style GDDR6X/VRM/vapor-chamber hardware cutaway',
      approximateDimensions: 'PCB & Cooler ~310 × 135 × 62 mm',
      verifiedStandards: 'PCIe 4.0 x16 · 12VHPWR ATX 3.0 · GDDR6X 384-Bit Bus · Sintered Heatpipes',
      illustrativeNote: 'Fin count, SMD distribution, and die reticle layout represent typical flagship topology',
    },
    root,
    parts,
    defaultCameraPosition: new THREE.Vector3(3.75, 3.6, 4.45),
    defaultCameraTarget: new THREE.Vector3(0, 2.05, 0),
    dispose: () => factory.disposeAll(),
  };
}
