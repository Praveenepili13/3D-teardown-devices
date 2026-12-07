import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { BuiltDevice, DeviceId } from '../types/teardown';
import { buildCamera } from './devices/buildCamera';
import { buildController } from './devices/buildController';
import { buildDrone } from './devices/buildDrone';
import { buildGpu } from './devices/buildGpu';
import { buildKeyboard } from './devices/buildKeyboard';
import { buildSmartphone } from './devices/buildSmartphone';
import { buildWatch } from './devices/buildWatch';

const thumbnailCache: Partial<Record<DeviceId, string>> = {};

function buildForId(id: DeviceId, isSoftwareGl: boolean, maxAnisotropy: number): BuiltDevice {
  switch (id) {
    case 'smartphone':
      return buildSmartphone(isSoftwareGl, maxAnisotropy);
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

  const isSoftwareGl = (() => {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  })();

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
    const device = buildForId(id, isSoftwareGl, maxAniso);

    // Set 38% exploded state so internal micro-components show in preview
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

    scene.remove(device.root);
    device.dispose();

    rafId = requestAnimationFrame(processNext);
  };

  const cleanup = () => {
    cancelAnimationFrame(rafId);
    envRT.dispose();
    renderer?.dispose();
    renderer = null;
  };

  rafId = requestAnimationFrame(processNext);
  return () => {
    cancelled = true;
    cleanup();
  };
}
