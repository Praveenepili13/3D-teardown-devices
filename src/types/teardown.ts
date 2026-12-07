import type * as THREE from 'three';

export type DeviceId =
  | 'smartphone'
  | 'watch'
  | 'controller'
  | 'drone'
  | 'gpu'
  | 'camera'
  | 'keyboard';

export interface ComponentSpec {
  label: string;
  value: string;
}

export interface ComponentMeta {
  id: string;
  layerIndex: number;
  name: string;
  category: string;
  material: string;
  engineeringFunction: string;
  specs: ComponentSpec[];
  isShell: boolean;
}

export interface MaterialTrack {
  material: THREE.Material;
  baseOpacity: number;
  baseTransparent: boolean;
  baseDepthWrite: boolean;
  baseEmissiveHex: number;
  baseEmissiveIntensity: number;
}

export interface BuiltPart {
  meta: ComponentMeta;
  group: THREE.Group;
  basePosition: THREE.Vector3;
  explodeOffset: THREE.Vector3;
  meshes: THREE.Mesh[];
  materialTracks: MaterialTrack[];
  edgeLines: THREE.LineSegments[];
  /** Current animated explode progress 0..1 */
  currentExplode: number;
  /** Per-part override when clicked individually; null follows global slider */
  overrideExplode: number | null;
  /** Current animated opacity multiplier 0..1 */
  currentOpacityFactor: number;
}

export interface AnimatedMechanism {
  update: (elapsed: number, delta: number, active: boolean) => void;
}

export interface BuiltDevice {
  id: DeviceId;
  name: string;
  subtitle: string;
  root: THREE.Group;
  parts: BuiltPart[];
  defaultCameraPosition: THREE.Vector3;
  defaultCameraTarget: THREE.Vector3;
  mechanisms?: AnimatedMechanism[];
  dispose: () => void;
}

export interface DeviceSummary {
  id: DeviceId;
  label: string;
  partCount: number;
}

export interface PartStatusSnapshot {
  id: string;
  isExploded: boolean;
}
