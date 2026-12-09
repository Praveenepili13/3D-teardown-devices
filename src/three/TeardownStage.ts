import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type {
  BuiltDevice,
  BuiltPart,
  CameraPresetId,
  ComponentMeta,
  DeviceClassification,
  DeviceId,
  PartStatusSnapshot,
} from '../types/teardown';
import { loadBuiltDevice } from './deviceLoader';
import { createContactShadowTexture } from './textures';

export interface StageCallbacks {
  onSelectPart: (meta: ComponentMeta | null, isExploded: boolean) => void;
  onHoverPart: (meta: ComponentMeta | null, isExploded: boolean) => void;
  onDeviceLoaded: (
    parts: ComponentMeta[],
    statuses: PartStatusSnapshot[],
    classification?: DeviceClassification
  ) => void;
  onPartsChanged: (statuses: PartStatusSnapshot[]) => void;
  onContextLost: (lost: boolean) => void;
  onLoadingChange?: (loading: boolean, error: string | null) => void;
}

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _box3 = new THREE.Box3();
const _sphere = new THREE.Sphere();
const _colorA = new THREE.Color();

export class TeardownStage {
  private container: HTMLElement;
  private callbacks: StageCallbacks;
  private isSoftwareGl: boolean;
  private maxAnisotropy: number;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private envRT: THREE.WebGLRenderTarget;
  private shadowTex: THREE.CanvasTexture;

  private floorMesh!: THREE.Mesh;
  private floorMat!: THREE.MeshStandardMaterial;
  private gridHelper!: THREE.GridHelper;
  private gridMats: THREE.Material[] = [];
  private contactShadow!: THREE.Mesh;
  private contactMat!: THREE.MeshBasicMaterial;

  private currentDevice: BuiltDevice | null = null;
  private loadToken = 0;
  private globalExplode = 0;
  private xrayMode = false;
  private selectedPartId: string | null = null;
  private hoveredPartId: string | null = null;
  private isolatedPartId: string | null = null;
  private watchRunning = true;

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };
  private lastTapTime = 0;
  private lastTapPos = { x: 0, y: 0 };
  private lastHoverCheck = 0;

  private camAnimating = false;
  private camTargetPos = new THREE.Vector3();
  private camTargetLook = new THREE.Vector3();

  private clock = new THREE.Clock();
  private elapsedMechanism = 0;
  private frameId = 0;
  private renderBusy = false;
  private renderDirty = false;
  private disposed = false;

  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement, callbacks: StageCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.maxAnisotropy = this.isSoftwareGl
      ? 1
      : Math.min(this.renderer.capabilities.getMaxAnisotropy(), 8);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    // Scene & Fog (Graphite studio backdrop matching docked workbench)
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0e1014);
    this.scene.fog = new THREE.FogExp2(0x0e1014, 0.022);

    // Camera
    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.08, 120);
    this.camera.position.set(3.3, 2.75, 4.7);

    // Studio Environment Reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Workshop Lighting Rig (including underside fill light for 360° bottom inspection)
    this.setupLighting();

    // Studio Floor, Calibration Grid & Contact Shadow (dynamically fades when camera orbits below)
    this.shadowTex = createContactShadowTexture();
    this.setupWorkshopFloor();

    // Full 360° OrbitControls (desktop + touch enabled, underside unlocked)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.068;
    this.controls.enablePan = true;
    this.controls.screenSpacePanning = true;
    this.controls.enableZoom = true;
    this.controls.zoomSpeed = 1.05;
    this.controls.rotateSpeed = 0.9;
    this.controls.panSpeed = 0.85;
    this.controls.minDistance = 0.85;
    this.controls.maxDistance = 14.0;
    this.controls.minAzimuthAngle = -Infinity;
    this.controls.maxAzimuthAngle = Infinity;
    this.controls.minPolarAngle = 0.02;
    this.controls.maxPolarAngle = Math.PI - 0.02;
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    this.controls.target.set(0, 2.0, 0);

    this.controls.addEventListener('start', () => {
      this.camAnimating = false;
    });
    this.controls.addEventListener('change', () => {
      this.requestRender();
    });

    this.bindEvents();

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
  }

  private setupLighting(): void {
    // Neutral studio slate ambient fill
    const hemi = new THREE.HemisphereLight(0xd8e2ee, 0x161922, 0.72);
    this.scene.add(hemi);

    // Warm primary key light (balanced so micro-grain stays sharp, not washed out)
    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.78);
    keyLight.position.set(4.5, 7.5, 4.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    const d = 4.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    // Cool rim backlight for crisp silhouette definition
    const rimLight = new THREE.DirectionalLight(0xbcd4ec, 0.95);
    rimLight.position.set(-5.0, 4.2, -5.0);
    this.scene.add(rimLight);

    // Underside studio bounce light so bottom screws, ports, feet & vents read clearly
    const underBounce = new THREE.DirectionalLight(0x9fb8d8, 0.74);
    underBounce.position.set(0.8, -6.5, 2.4);
    this.scene.add(underBounce);

    const rearUnderFill = new THREE.DirectionalLight(0xf6dfba, 0.36);
    rearUnderFill.position.set(-2.5, -5.0, -3.5);
    this.scene.add(rearUnderFill);

    // Studio softbox panels (calibrated gentle speculars on desktop/mobile GPU)
    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const leftSoftbox = new THREE.RectAreaLight(0xe4edf7, 1.85, 3.5, 2.2);
      leftSoftbox.position.set(-4.2, 3.4, 2.4);
      leftSoftbox.lookAt(0, 2.0, 0);
      this.scene.add(leftSoftbox);

      const rightSoftbox = new THREE.RectAreaLight(0xfff5e8, 1.55, 3.2, 2.0);
      rightSoftbox.position.set(4.2, 3.0, -2.2);
      rightSoftbox.lookAt(0, 2.0, 0);
      this.scene.add(rightSoftbox);
    }
  }

  private setupWorkshopFloor(): void {
    const floorGeo = new THREE.PlaneGeometry(60, 60);
    floorGeo.rotateX(-Math.PI / 2);
    this.floorMat = new THREE.MeshStandardMaterial({
      color: 0x0b0e14,
      roughness: 0.88,
      metalness: 0.12,
      transparent: true,
      opacity: 1,
    });
    this.floorMesh = new THREE.Mesh(floorGeo, this.floorMat);
    this.floorMesh.position.y = -0.025;
    this.floorMesh.receiveShadow = true;
    this.scene.add(this.floorMesh);

    this.gridHelper = new THREE.GridHelper(32, 32, 0x263246, 0x171f2e);
    this.gridHelper.position.y = 0.0;
    this.gridMats = Array.isArray(this.gridHelper.material)
      ? this.gridHelper.material
      : [this.gridHelper.material];
    for (const m of this.gridMats) {
      m.transparent = true;
      m.opacity = 0.6;
      m.polygonOffset = true;
      m.polygonOffsetFactor = -1;
      m.polygonOffsetUnits = -1;
    }
    this.scene.add(this.gridHelper);

    const contactGeo = new THREE.PlaneGeometry(5.5, 5.5);
    contactGeo.rotateX(-Math.PI / 2);
    this.contactMat = new THREE.MeshBasicMaterial({
      map: this.shadowTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    this.contactShadow = new THREE.Mesh(contactGeo, this.contactMat);
    this.contactShadow.position.y = 0.015;
    this.scene.add(this.contactShadow);
  }

  private onPointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - this.lastHoverCheck < 28) return;
    this.lastHoverCheck = now;

    this.updatePointerNdc(e);
    const hit = this.pickPart();
    const nextHoverId = hit ? hit.meta.id : null;

    if (nextHoverId !== this.hoveredPartId) {
      this.hoveredPartId = nextHoverId;
      this.renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      this.callbacks.onHoverPart(
        hit ? hit.meta : null,
        hit ? this.isPartExploded(hit) : false
      );
      this.requestRender();
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    this.updatePointerNdc(e);
    const hit = this.pickPart();

    // Detect double-tap on touchscreens (pointerType !== 'mouse')
    const now = performance.now();
    const isDoubleTap =
      e.pointerType !== 'mouse' &&
      now - this.lastTapTime < 340 &&
      Math.hypot(e.clientX - this.lastTapPos.x, e.clientY - this.lastTapPos.y) < 28;
    this.lastTapTime = now;
    this.lastTapPos = { x: e.clientX, y: e.clientY };

    if (!hit) {
      if (this.selectedPartId && !this.isolatedPartId) {
        this.selectedPartId = null;
        this.callbacks.onSelectPart(null, false);
        this.requestRender();
      }
      return;
    }

    if (isDoubleTap) {
      this.selectedPartId = hit.meta.id;
      this.callbacks.onSelectPart(hit.meta, this.isPartExploded(hit));
      this.focusPartObject(hit);
      return;
    }

    // Single tap / click: toggle dismantle & select in inspector
    const currentlyExploded = this.isPartExploded(hit);
    hit.overrideExplode = currentlyExploded ? 0 : 1;
    this.selectedPartId = hit.meta.id;

    this.callbacks.onSelectPart(hit.meta, !currentlyExploded);
    this.emitPartStatuses();
    this.requestRender();
  };

  private onDoubleClick = (e: MouseEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    const hit = this.pickPart();
    if (!hit) return;

    this.selectedPartId = hit.meta.id;
    this.callbacks.onSelectPart(hit.meta, this.isPartExploded(hit));
    this.focusPartObject(hit);
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost(true);
  };

  private onContextRestored = () => {
    this.callbacks.onContextLost(false);
    this.requestRender();
  };

  private bindEvents(): void {
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointermove', this.onPointerMove);
    el.addEventListener('pointerup', this.onPointerUp);
    el.addEventListener('dblclick', this.onDoubleClick);
    el.addEventListener('webglcontextlost', this.onContextLost);
    el.addEventListener('webglcontextrestored', this.onContextRestored);
  }

  private updatePointerNdc(e: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private pickPart(): BuiltPart | null {
    if (!this.currentDevice) return null;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const candidateMeshes: THREE.Mesh[] = [];
    for (const part of this.currentDevice.parts) {
      if (this.isolatedPartId && part.meta.id !== this.isolatedPartId) continue;
      if (!part.group.visible) continue;
      for (const m of part.meshes) {
        candidateMeshes.push(m);
      }
    }

    const hits = this.raycaster.intersectObjects(candidateMeshes, false);
    if (hits.length === 0) return null;

    if (this.xrayMode && !this.isolatedPartId) {
      const internalHit = hits.find((h) => {
        const part = this.findPart(h.object.userData.partId);
        return part && !part.meta.isShell;
      });
      if (internalHit) {
        return this.findPart(internalHit.object.userData.partId) ?? null;
      }
    }

    return this.findPart(hits[0].object.userData.partId) ?? null;
  }

  private findPart(id: string | undefined): BuiltPart | undefined {
    if (!id || !this.currentDevice) return undefined;
    return this.currentDevice.parts.find((p) => p.meta.id === id);
  }

  private isPartExploded(part: BuiltPart): boolean {
    const target = part.overrideExplode !== null ? part.overrideExplode : this.globalExplode;
    return target >= 0.5;
  }

  private formatPosition(v: THREE.Vector3): [number, number, number] {
    return [
      Number(v.x.toFixed(2)),
      Number(v.y.toFixed(2)),
      Number(v.z.toFixed(2)),
    ];
  }

  private buildStatuses(): PartStatusSnapshot[] {
    if (!this.currentDevice) return [];
    return this.currentDevice.parts.map((p) => ({
      id: p.meta.id,
      isExploded: this.isPartExploded(p),
      isVisible: p.visible,
      position: this.formatPosition(p.group.position),
    }));
  }

  private emitPartStatuses(): void {
    if (!this.currentDevice) return;
    this.callbacks.onPartsChanged(this.buildStatuses());
  }

  public async loadDevice(deviceId: DeviceId): Promise<void> {
    const token = ++this.loadToken;
    this.callbacks.onLoadingChange?.(true, null);

    if (this.currentDevice) {
      this.scene.remove(this.currentDevice.root);
      this.currentDevice.dispose();
      this.currentDevice = null;
      this.requestRender();
    }

    try {
      const built = await loadBuiltDevice(deviceId, this.isSoftwareGl, this.maxAnisotropy);
      if (this.disposed || token !== this.loadToken) {
        built.dispose();
        return;
      }

      this.currentDevice = built;
      this.selectedPartId = null;
      this.hoveredPartId = null;
      this.isolatedPartId = null;
      this.globalExplode = 0;

      this.scene.add(built.root);
      if (!this.isSoftwareGl) {
        this.renderer.compile(this.scene, this.camera);
      }

      this.camera.position.copy(built.defaultCameraPosition);
      this.controls.target.copy(built.defaultCameraTarget);
      this.controls.update();
      this.camAnimating = false;

      this.callbacks.onSelectPart(null, false);
      this.callbacks.onHoverPart(null, false);
      this.callbacks.onDeviceLoaded(
        built.parts.map((p) => p.meta),
        this.buildStatuses(),
        built.classification
      );
      this.callbacks.onLoadingChange?.(false, null);

      this.clock.getDelta();
      this.requestRender();
    } catch (err) {
      if (this.disposed || token !== this.loadToken) return;
      const msg = err instanceof Error ? err.message : 'Unable to construct 3D hardware model.';
      this.callbacks.onLoadingChange?.(false, msg);
    }
  }

  public setGlobalExplode(value01: number): void {
    this.globalExplode = THREE.MathUtils.clamp(value01, 0, 1);
    if (this.currentDevice) {
      for (const part of this.currentDevice.parts) {
        part.overrideExplode = null;
      }
      this.emitPartStatuses();
      if (this.selectedPartId) {
        const sel = this.findPart(this.selectedPartId);
        if (sel) this.callbacks.onSelectPart(sel.meta, this.isPartExploded(sel));
      }
    }
    this.requestRender();
  }

  /** Dismantles exactly the first `stepCount` parts in sequential layer order */
  public setExplodeSequenceCount(stepCount: number): void {
    if (!this.currentDevice) return;
    const clamped = Math.max(0, Math.min(stepCount, this.currentDevice.parts.length));
    this.globalExplode = 0;

    for (let i = 0; i < this.currentDevice.parts.length; i++) {
      const part = this.currentDevice.parts[i];
      part.overrideExplode = i < clamped ? 1 : 0;
    }

    if (clamped > 0) {
      const activePart = this.currentDevice.parts[clamped - 1];
      this.selectedPartId = activePart.meta.id;
      this.callbacks.onSelectPart(activePart.meta, true);
    } else if (this.selectedPartId) {
      const sel = this.findPart(this.selectedPartId);
      if (sel) this.callbacks.onSelectPart(sel.meta, false);
    }

    this.emitPartStatuses();
    this.requestRender();
  }

  public setXrayMode(enabled: boolean): void {
    this.xrayMode = enabled;
    this.requestRender();
  }

  private focusPartObject(part: BuiltPart): void {
    part.group.updateWorldMatrix(true, true);
    _box3.setFromObject(part.group);
    if (_box3.isEmpty()) {
      part.group.getWorldPosition(_vec3A);
      _sphere.radius = 0.7;
    } else {
      _box3.getBoundingSphere(_sphere);
      _vec3A.copy(_sphere.center);
    }

    this.camTargetLook.copy(_vec3A);
    _vec3B.copy(this.camera.position).sub(this.controls.target);
    if (_vec3B.lengthSq() < 0.001) {
      _vec3B.set(1, 0.8, 1.4);
    }
    const desiredDist = Math.max(
      this.controls.minDistance + 0.15,
      Math.min(this.controls.maxDistance * 0.65, _sphere.radius * 2.55)
    );
    _vec3B.normalize().multiplyScalar(desiredDist);
    this.camTargetPos.copy(_vec3A).add(_vec3B);
    this.camAnimating = true;
    this.requestRender();
  }

  public focusPartById(partId: string): void {
    const part = this.findPart(partId);
    if (!part) return;
    this.selectedPartId = partId;
    this.callbacks.onSelectPart(part.meta, this.isPartExploded(part));
    this.focusPartObject(part);
  }

  public setIsolatePart(partId: string | null): void {
    this.isolatedPartId = partId;
    if (partId) {
      this.selectedPartId = partId;
      const part = this.findPart(partId);
      if (part) {
        this.focusPartObject(part);
      }
    }
    this.requestRender();
  }

  public selectPartById(partId: string | null): void {
    this.selectedPartId = partId;
    if (!partId) {
      this.isolatedPartId = null;
      this.callbacks.onSelectPart(null, false);
    } else {
      const part = this.findPart(partId);
      if (part) {
        if (this.isolatedPartId) {
          this.isolatedPartId = partId;
          this.focusPartObject(part);
        }
        this.callbacks.onSelectPart(part.meta, this.isPartExploded(part));
      }
    }
    this.requestRender();
  }

  public togglePartDismantle(partId: string): void {
    const part = this.findPart(partId);
    if (!part) return;
    const currentlyExploded = this.isPartExploded(part);
    part.overrideExplode = currentlyExploded ? 0 : 1;
    this.callbacks.onSelectPart(part.meta, !currentlyExploded);
    this.emitPartStatuses();
    this.requestRender();
  }

  public setPartVisibility(partId: string, visible: boolean): void {
    const part = this.findPart(partId);
    if (!part) return;
    part.visible = visible;
    if (!visible && this.isolatedPartId === partId) {
      this.isolatedPartId = null;
    }
    this.emitPartStatuses();
    this.requestRender();
  }

  public showAllParts(): void {
    if (!this.currentDevice) return;
    for (const part of this.currentDevice.parts) {
      part.visible = true;
    }
    this.emitPartStatuses();
    this.requestRender();
  }

  public setWatchMovementRunning(running: boolean): void {
    this.watchRunning = running;
    this.clock.getDelta();
    this.requestRender();
  }

  public setCameraPreset(preset: CameraPresetId): void {
    if (!this.currentDevice) return;
    if (preset === 'reset') {
      this.resetCameraView();
      return;
    }

    const look = this.currentDevice.defaultCameraTarget.clone();
    const baseDist = this.currentDevice.defaultCameraPosition.distanceTo(look);
    const dir = new THREE.Vector3();

    switch (preset) {
      case 'front':
        dir.set(0, 0.08, 1);
        break;
      case 'back':
        dir.set(0, 0.08, -1);
        break;
      case 'left':
        dir.set(-1, 0.08, 0);
        break;
      case 'right':
        dir.set(1, 0.08, 0);
        break;
      case 'top':
        dir.set(0, 1, 0.06);
        break;
      case 'bottom':
        dir.set(0, -1, 0.08);
        break;
    }

    dir.normalize();
    this.camTargetLook.copy(look);
    this.camTargetPos.copy(look).addScaledVector(dir, baseDist);
    this.camAnimating = true;
    this.requestRender();
  }

  public resetCameraView(): void {
    if (!this.currentDevice) return;
    this.camTargetPos.copy(this.currentDevice.defaultCameraPosition);
    this.camTargetLook.copy(this.currentDevice.defaultCameraTarget);
    this.camAnimating = true;
    this.requestRender();
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.requestRender();
  }

  private stepSimulation(dt: number): boolean {
    let needsMoreFrames = false;

    if (this.camAnimating) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.camTargetPos.x, 7.5, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.camTargetPos.y, 7.5, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.camTargetPos.z, 7.5, dt);

      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.camTargetLook.x, 7.5, dt);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.camTargetLook.y, 7.5, dt);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.camTargetLook.z, 7.5, dt);

      const posDist = this.camera.position.distanceTo(this.camTargetPos);
      const lookDist = this.controls.target.distanceTo(this.camTargetLook);
      if (posDist < 0.008 && lookDist < 0.008) {
        this.camera.position.copy(this.camTargetPos);
        this.controls.target.copy(this.camTargetLook);
        this.camAnimating = false;
      } else {
        needsMoreFrames = true;
      }
    }

    const controlsChanged = this.controls.update();
    if (controlsChanged) {
      needsMoreFrames = true;
    }

    // Dynamically fade workshop floor & grid out as the camera dips below y=0.5 so full underside inspection is crystal clear
    const camY = this.camera.position.y;
    const floorAlpha = THREE.MathUtils.clamp((camY - 0.12) / 0.55, 0, 1);
    const showFloor = floorAlpha > 0.02;
    this.floorMesh.visible = showFloor;
    this.gridHelper.visible = showFloor;
    this.contactShadow.visible = showFloor;
    if (showFloor) {
      this.floorMat.opacity = floorAlpha;
      this.contactMat.opacity = 0.65 * floorAlpha;
      for (const gm of this.gridMats) {
        gm.opacity = 0.6 * floorAlpha;
      }
    }

    if (this.currentDevice) {
      let positionsSettled = false;
      for (const part of this.currentDevice.parts) {
        const targetExplode =
          part.overrideExplode !== null ? part.overrideExplode : this.globalExplode;

        if (Math.abs(part.currentExplode - targetExplode) > 0.0008) {
          part.currentExplode = THREE.MathUtils.damp(part.currentExplode, targetExplode, 9.0, dt);
          needsMoreFrames = true;
        } else if (part.currentExplode !== targetExplode) {
          part.currentExplode = targetExplode;
          positionsSettled = true;
        }

        part.group.position
          .copy(part.basePosition)
          .addScaledVector(part.explodeOffset, part.currentExplode);

        let targetOpacity = 1.0;
        if (!part.visible) {
          targetOpacity = 0.0;
        } else if (this.isolatedPartId) {
          targetOpacity = part.meta.id === this.isolatedPartId ? 1.0 : 0.0;
        } else if (this.xrayMode && part.meta.isShell) {
          targetOpacity = 0.16;
        }

        if (Math.abs(part.currentOpacityFactor - targetOpacity) > 0.004) {
          part.currentOpacityFactor = THREE.MathUtils.damp(
            part.currentOpacityFactor,
            targetOpacity,
            11.0,
            dt
          );
          needsMoreFrames = true;
        } else {
          part.currentOpacityFactor = targetOpacity;
        }

        part.group.visible = part.visible && part.currentOpacityFactor > 0.015;

        const isSelected = this.selectedPartId === part.meta.id;
        const isHovered = this.hoveredPartId === part.meta.id;
        const isXrayShell = this.xrayMode && part.meta.isShell && !this.isolatedPartId;

        for (const track of part.materialTracks) {
          const mat = track.material;
          const nextOpacity = track.baseOpacity * part.currentOpacityFactor;
          const forceTransparent = part.currentOpacityFactor < 0.99 || track.baseTransparent;

          if (mat.transparent !== forceTransparent) {
            mat.transparent = forceTransparent;
            mat.needsUpdate = true;
          }
          mat.opacity = nextOpacity;
          mat.depthWrite = isXrayShell || part.currentOpacityFactor < 0.92 ? false : track.baseDepthWrite;

          if ('emissive' in mat && mat.emissive instanceof THREE.Color) {
            const stdMat = mat as THREE.MeshStandardMaterial;
            if (isSelected) {
              _colorA.setHex(track.baseEmissiveHex).lerp(_colorA.setHex(0xf97316), 0.22);
              stdMat.emissive.setHex(track.baseEmissiveHex === 0 ? 0x7c2d12 : track.baseEmissiveHex);
              stdMat.emissiveIntensity = Math.max(track.baseEmissiveIntensity, 0.26);
            } else if (isHovered) {
              stdMat.emissive.setHex(track.baseEmissiveHex === 0 ? 0x431407 : track.baseEmissiveHex);
              stdMat.emissiveIntensity = Math.max(track.baseEmissiveIntensity, 0.18);
            } else {
              stdMat.emissive.setHex(track.baseEmissiveHex);
              stdMat.emissiveIntensity = track.baseEmissiveIntensity;
            }
          }
        }

        let targetEdgeOpacity = 0;
        let edgeHex = 0xf97316;
        if (part.group.visible) {
          if (isSelected) {
            targetEdgeOpacity = 0.88;
            edgeHex = 0xf97316;
          } else if (isHovered) {
            targetEdgeOpacity = 0.78;
            edgeHex = 0xfdba74;
          } else if (isXrayShell) {
            targetEdgeOpacity = 0.28;
            edgeHex = 0x64748b;
          }
        }

        for (const line of part.edgeLines) {
          const lMat = line.material as THREE.LineBasicMaterial;
          lMat.color.setHex(edgeHex);
          if (Math.abs(lMat.opacity - targetEdgeOpacity) > 0.01) {
            lMat.opacity = THREE.MathUtils.damp(lMat.opacity, targetEdgeOpacity, 14, dt);
            needsMoreFrames = true;
          } else {
            lMat.opacity = targetEdgeOpacity;
          }
          line.visible = lMat.opacity > 0.01;
        }
      }

      if (this.currentDevice.mechanisms && this.currentDevice.mechanisms.length > 0 && this.watchRunning) {
        this.elapsedMechanism += dt;
        for (const mech of this.currentDevice.mechanisms) {
          mech.update(this.elapsedMechanism, dt, true);
        }
        needsMoreFrames = true;
      }
      if (positionsSettled) {
        this.emitPartStatuses();
      }
    }

    return needsMoreFrames;
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  public requestRender(): void {
    if (this.disposed) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.frameId = requestAnimationFrame(() => {
      if (this.disposed) return;
      this.renderDirty = false;
      const dt = Math.min(this.clock.getDelta(), 0.05);
      const keepAnimating = this.stepSimulation(dt);
      this.renderer.render(this.scene, this.camera);

      const done = () => {
        this.renderBusy = false;
        if (this.renderDirty || keepAnimating) {
          this.requestRender();
        }
      };

      if (this.isSoftwareGl) {
        this.afterDraw(done);
      } else {
        done();
      }
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();

    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.onPointerDown);
    el.removeEventListener('pointermove', this.onPointerMove);
    el.removeEventListener('pointerup', this.onPointerUp);
    el.removeEventListener('dblclick', this.onDoubleClick);
    el.removeEventListener('webglcontextlost', this.onContextLost);
    el.removeEventListener('webglcontextrestored', this.onContextRestored);

    if (this.currentDevice) {
      this.currentDevice.dispose();
    }
    this.envRT.dispose();
    this.shadowTex.dispose();
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    if (el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }
}
