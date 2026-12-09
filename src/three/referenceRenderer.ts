import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { BuiltDevice, DeviceId } from '../types/teardown';
import { loadBuiltDevice } from './deviceLoader';

export interface ExplodedMarker {
  id: string;
  layerIndex: number;
  name: string;
  parentAssembly: string;
  xPct: number;
  yPct: number;
}

export interface MultiAngleCapture {
  id: 'front' | 'rear' | 'side' | 'top' | 'bottom';
  label: string;
  dataUrl: string;
}

export interface InternalCloseupCapture {
  id: string;
  layerIndex: number;
  name: string;
  parentAssembly: string;
  dataUrl: string;
}

export interface DeviceReferencePackage {
  deviceId: DeviceId;
  deviceName: string;
  assembledUrl: string;
  explodedUrl: string;
  explodedMarkers: ExplodedMarker[];
  angleUrls: MultiAngleCapture[];
  closeups: InternalCloseupCapture[];
}

const referenceCache = new Map<DeviceId, DeviceReferencePackage>();
let referenceQueue: Promise<unknown> = Promise.resolve();

function detectSoftwareGl(): boolean {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function fitCameraToObject(
  camera: THREE.PerspectiveCamera,
  object: THREE.Object3D,
  dir: THREE.Vector3,
  margin = 1.15
) {
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object);
  const sphere = new THREE.Sphere();
  box.getBoundingSphere(sphere);
  const radius = Math.max(sphere.radius, 0.35);
  const fovRad = THREE.MathUtils.degToRad(camera.fov);
  const dist = (radius / Math.sin(fovRad / 2)) * margin;

  const up =
    Math.abs(dir.y) > 0.92 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
  camera.up.copy(up);
  camera.position.copy(sphere.center).addScaledVector(dir.clone().normalize(), dist);
  camera.lookAt(sphere.center);
  camera.updateMatrixWorld(true);
}

export function getCachedReferencePackage(deviceId: DeviceId): DeviceReferencePackage | null {
  return referenceCache.get(deviceId) ?? null;
}

export function renderDeviceReferencePackage(
  deviceId: DeviceId
): Promise<DeviceReferencePackage> {
  const existing = referenceCache.get(deviceId);
  if (existing) {
    return Promise.resolve(existing);
  }

  const run = referenceQueue.then(
    () =>
      new Promise<DeviceReferencePackage>((resolve, reject) => {
        const cachedAgain = referenceCache.get(deviceId);
        if (cachedAgain) {
          resolve(cachedAgain);
          return;
        }

        requestAnimationFrame(async () => {
          const isSoftwareGl = detectSoftwareGl();
          const heroW = isSoftwareGl ? 720 : 960;
          const heroH = isSoftwareGl ? 450 : 600;
          const subW = isSoftwareGl ? 420 : 540;
          const subH = isSoftwareGl ? 280 : 360;

          let renderer: THREE.WebGLRenderer | null = null;
          try {
            renderer = new THREE.WebGLRenderer({
              antialias: !isSoftwareGl,
              alpha: false,
              preserveDrawingBuffer: true,
              powerPreference: 'high-performance',
            });
          } catch {
            reject(new Error('WebGL context unavailable for reference capture.'));
            return;
          }

          const scene = new THREE.Scene();
          scene.background = new THREE.Color(0x101216);

          const pmrem = new THREE.PMREMGenerator(renderer);
          const roomEnv = new RoomEnvironment();
          const envRT = pmrem.fromScene(roomEnv, 0.04);
          scene.environment = envRT.texture;
          roomEnv.dispose();
          pmrem.dispose();

          renderer.outputColorSpace = THREE.SRGBColorSpace;
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.02;

          const hemi = new THREE.HemisphereLight(0xd8e2ee, 0x161922, 0.72);
          scene.add(hemi);
          const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.8);
          keyLight.position.set(5, 8, 5);
          scene.add(keyLight);
          const rimLight = new THREE.DirectionalLight(0xbcd4ec, 0.95);
          rimLight.position.set(-5, 3, -5);
          scene.add(rimLight);
          const underFill = new THREE.DirectionalLight(0xd8e2ee, 0.65);
          underFill.position.set(0, -6, 2);
          scene.add(underFill);

          const maxAniso = isSoftwareGl
            ? 1
            : Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

          let device: BuiltDevice | null = null;
          try {
            device = await loadBuiltDevice(deviceId, isSoftwareGl, maxAniso);
            scene.add(device.root);

            // 1. Assembled Hero View (0% explode)
            renderer.setSize(heroW, heroH);
            const heroCam = new THREE.PerspectiveCamera(36, heroW / heroH, 0.05, 80);
            for (const p of device.parts) {
              p.group.visible = true;
              p.group.position.copy(p.basePosition);
            }
            const defaultDir = device.defaultCameraPosition
              .clone()
              .sub(device.defaultCameraTarget)
              .normalize();
            fitCameraToObject(heroCam, device.root, defaultDir, 1.12);
            renderer.render(scene, heroCam);
            const assembledUrl = renderer.domElement.toDataURL('image/png');

            // 2. Numbered Exploded Reference View (~85% explode)
            for (const p of device.parts) {
              p.group.position.copy(p.basePosition).addScaledVector(p.explodeOffset, 0.85);
            }
            fitCameraToObject(heroCam, device.root, defaultDir, 1.18);
            renderer.render(scene, heroCam);
            const explodedUrl = renderer.domElement.toDataURL('image/png');

            const explodedMarkers: ExplodedMarker[] = device.parts.map((part) => {
              part.group.updateWorldMatrix(true, true);
              const box = new THREE.Box3().setFromObject(part.group);
              const center = new THREE.Vector3();
              if (box.isEmpty()) {
                part.group.getWorldPosition(center);
              } else {
                box.getCenter(center);
              }
              center.project(heroCam);
              const rawX = (center.x * 0.5 + 0.5) * 100;
              const rawY = (-center.y * 0.5 + 0.5) * 100;
              return {
                id: part.meta.id,
                layerIndex: part.meta.layerIndex,
                name: part.meta.name,
                parentAssembly: part.meta.parentAssembly || part.meta.category,
                xPct: Math.min(93, Math.max(7, rawX)),
                yPct: Math.min(91, Math.max(9, rawY)),
              };
            });

            // 3. 360° Multi-Angle Grid (Assembled Front / Rear / Side / Top / Bottom)
            for (const p of device.parts) {
              p.group.position.copy(p.basePosition);
            }
            renderer.setSize(subW, subH);
            const subCam = new THREE.PerspectiveCamera(35, subW / subH, 0.05, 80);

            const angleSpecs: Array<{
              id: MultiAngleCapture['id'];
              label: string;
              dir: THREE.Vector3;
            }> = [
              { id: 'front', label: 'Front View', dir: new THREE.Vector3(0, 0.04, 1) },
              { id: 'rear', label: 'Rear View', dir: new THREE.Vector3(0, 0.04, -1) },
              { id: 'side', label: 'Side Profile', dir: new THREE.Vector3(1, 0.06, 0.12) },
              { id: 'top', label: 'Top Plan', dir: new THREE.Vector3(0, 1, 0.02) },
              { id: 'bottom', label: 'Underside View', dir: new THREE.Vector3(0, -1, 0.02) },
            ];

            const angleUrls: MultiAngleCapture[] = [];
            for (const spec of angleSpecs) {
              fitCameraToObject(subCam, device.root, spec.dir, 1.16);
              renderer.render(scene, subCam);
              angleUrls.push({
                id: spec.id,
                label: spec.label,
                dataUrl: renderer.domElement.toDataURL('image/png'),
              });
            }

            // 4. Internal Close-ups (4 non-shell subsystems spread evenly across the stack)
            const internalCandidates = device.parts.filter((p) => !p.meta.isShell);
            const pool = internalCandidates.length > 0 ? internalCandidates : device.parts;
            const pickedIndices = new Set<number>();
            const step = Math.max(1, Math.floor(pool.length / 4));
            for (let i = 0; i < pool.length && pickedIndices.size < 4; i += step) {
              pickedIndices.add(i);
            }
            for (let i = 0; i < pool.length && pickedIndices.size < 4; i++) {
              pickedIndices.add(i);
            }

            const closeups: InternalCloseupCapture[] = [];
            for (const idx of pickedIndices) {
              const target = pool[idx];
              for (const p of device.parts) {
                p.group.visible = p.meta.id === target.meta.id;
              }
              fitCameraToObject(subCam, target.group, new THREE.Vector3(0.7, 0.48, 0.72), 1.15);
              renderer.render(scene, subCam);
              closeups.push({
                id: target.meta.id,
                layerIndex: target.meta.layerIndex,
                name: target.meta.name,
                parentAssembly: target.meta.parentAssembly || target.meta.category,
                dataUrl: renderer.domElement.toDataURL('image/png'),
              });
            }

            const pkg: DeviceReferencePackage = {
              deviceId,
              deviceName: device.name,
              assembledUrl,
              explodedUrl,
              explodedMarkers,
              angleUrls,
              closeups,
            };
            referenceCache.set(deviceId, pkg);
            resolve(pkg);
          } catch (err) {
            reject(err instanceof Error ? err : new Error('Reference capture failed.'));
          } finally {
            if (device) {
              scene.remove(device.root);
              device.dispose();
            }
            envRT.dispose();
            renderer.dispose();
            renderer.forceContextLoss();
          }
        });
      })
  );

  referenceQueue = run.catch(() => undefined);
  return run;
}
