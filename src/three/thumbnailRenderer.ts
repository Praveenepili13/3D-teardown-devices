import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { BuiltDevice, DeviceId } from '../types/teardown';
import { buildCamera } from './devices/buildCamera';
import { buildController } from './devices/buildController';
import { buildDrone } from './devices/buildDrone';
import { buildGpu } from './devices/buildGpu';
import { buildKeyboard } from './devices/buildKeyboard';
import { buildLaptop } from './devices/buildLaptop';
import { buildSmartphone } from './devices/buildSmartphone';
import { buildWatch } from './devices/buildWatch';

const thumbnailCache: Partial<Record<DeviceId, string>> = {};
const closeupCache = new Map<string, string>();

function buildForId(id: DeviceId, isSoftwareGl: boolean, maxAnisotropy: number): BuiltDevice {
  switch (id) {
    case 'smartphone':
      return buildSmartphone(isSoftwareGl, maxAnisotropy);
    case 'laptop':
      return buildLaptop(isSoftwareGl, maxAnisotropy);
    case 'watch':
      return buildWatch(isSoftwareGl, maxAnisotropy);
    case 'controller':
      return buildController(isSoftwareGl, maxAnisotropy);
    case 'drone':
      return buildDrone(isSoftwareGl, maxAnisotropy);
    case 'gpu':
      return buildGpu(isSoftwareGl, maxAnisotropy);
    case 'camera':
      return buildCamera(isSoftwareGl, maxAnisotropy);
    case 'keyboard':
      return buildKeyboard(isSoftwareGl, maxAnisotropy);
  }
}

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

export function getCachedThumbnails(): Partial<Record<DeviceId, string>> {
  return { ...thumbnailCache };
}

export function generateAllThumbnails(
  ids: DeviceId[],
  onThumbReady: (id: DeviceId, dataUrl: string) => void
): () => void {
  let cancelled = false;
  const pending = ids.filter((id) => !thumbnailCache[id]);
  if (pending.length === 0) return () => {};

  const isSoftwareGl = detectSoftwareGl();
  const width = isSoftwareGl ? 360 : 480;
  const height = isSoftwareGl ? 225 : 300;

  let renderer: THREE.WebGLRenderer | null = null;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return () => {};
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.setSize(width, height);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d1119);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  roomEnv.dispose();
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xcbd5e1, 0x0f172a, 0.85);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff5e8, 2.2);
  key.position.set(4.5, 7.5, 4.5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xbae6fd, 1.25);
  rim.position.set(-5.0, 4.2, -5.0);
  scene.add(rim);

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
  const maxAniso = isSoftwareGl ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

  let index = 0;
  let rafId = 0;

  const cleanup = () => {
    cancelAnimationFrame(rafId);
    envRT.dispose();
    if (renderer) {
      renderer.dispose();
      renderer.forceContextLoss();
      renderer = null;
    }
  };

  const processNext = () => {
    if (cancelled || !renderer) {
      cleanup();
      return;
    }
    if (index >= pending.length) {
      cleanup();
      return;
    }

    const id = pending[index++];
    let device: BuiltDevice | null = null;
    try {
      device = buildForId(id, isSoftwareGl, maxAniso);

      for (const part of device.parts) {
        part.group.position.copy(part.basePosition).addScaledVector(part.explodeOffset, 0.38);
      }

      scene.add(device.root);
      camera.position.copy(device.defaultCameraPosition).multiplyScalar(1.06);
      camera.lookAt(device.defaultCameraTarget);

      renderer.render(scene, camera);
      const dataUrl = renderer.domElement.toDataURL('image/png');
      thumbnailCache[id] = dataUrl;
      onThumbReady(id, dataUrl);
    } catch {
      // Fall back silently if offscreen WebGL render fails
    } finally {
      if (device) {
        scene.remove(device.root);
        device.dispose();
      }
    }

    rafId = requestAnimationFrame(processNext);
  };

  rafId = requestAnimationFrame(processNext);
  return () => {
    cancelled = true;
    cleanup();
  };
}

/** Renders an isolated studio 3D close-up image of an individual component for the Inspector Panel */
export function renderComponentCloseup(
  deviceId: DeviceId,
  partId: string
): Promise<string | null> {
  const key = `${deviceId}:${partId}`;
  const cached = closeupCache.get(key);
  if (cached) {
    return Promise.resolve(cached);
  }

  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      const isSoftwareGl = detectSoftwareGl();
      const width = 360;
      const height = 210;

      let renderer: THREE.WebGLRenderer | null = null;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          alpha: true,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
        });
      } catch {
        resolve(null);
        return;
      }

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0b0f17);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      roomEnv.dispose();
      pmrem.dispose();

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.22;
      renderer.setSize(width, height);

      const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.9);
      scene.add(hemi);
      const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.3);
      keyLight.position.set(4, 6, 4.5);
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.3);
      rimLight.position.set(-4, -3, -4);
      scene.add(rimLight);

      const camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 50);
      const maxAniso = isSoftwareGl ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

      let device: BuiltDevice | null = null;
      try {
        device = buildForId(deviceId, isSoftwareGl, maxAniso);
        const targetPart = device.parts.find((p) => p.meta.id === partId);
        if (!targetPart) {
          resolve(null);
          return;
        }

        for (const p of device.parts) {
          p.group.visible = p.meta.id === partId;
        }

        scene.add(device.root);
        targetPart.group.updateWorldMatrix(true, true);

        const box = new THREE.Box3().setFromObject(targetPart.group);
        const sphere = new THREE.Sphere();
        box.getBoundingSphere(sphere);

        const radius = Math.max(sphere.radius, 0.22);
        const fovRad = THREE.MathUtils.degToRad(camera.fov);
        const dist = (radius / Math.sin(fovRad / 2)) * 1.08;

        const viewDir = new THREE.Vector3(0.68, 0.45, 0.72).normalize();
        camera.position.copy(sphere.center).addScaledVector(viewDir, dist);
        camera.lookAt(sphere.center);

        renderer.render(scene, camera);
        const dataUrl = renderer.domElement.toDataURL('image/png');
        closeupCache.set(key, dataUrl);
        resolve(dataUrl);
      } catch {
        resolve(null);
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
  });
}
