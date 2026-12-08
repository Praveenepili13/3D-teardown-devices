import type * as THREE from 'three';

export type DeviceId =
  | 'smartphone'
  | 'laptop'
  | 'tablet'
  | 'desktop'
  | 'smartwatch'
  | 'camera'
  | 'earbuds'
  | 'controller'
  | 'router'
  | 'printer3d'
  | 'keyboard'
  | 'speaker'
  | 'watch'
  | 'drone'
  | 'gpu';

export type CameraPresetId =
  | 'front'
  | 'back'
  | 'left'
  | 'right'
  | 'top'
  | 'bottom'
  | 'reset';

export type AccuracyTag =
  | 'Verified Standard'
  | 'Approximate Dimension'
  | 'Illustrative Representation';

export type EvidenceStatus = 'VERIFIED' | 'APPROXIMATE' | 'ILLUSTRATIVE';

export function toEvidenceStatus(tag?: AccuracyTag, explicit?: EvidenceStatus): EvidenceStatus {
  if (explicit) return explicit;
  if (tag === 'Verified Standard') return 'VERIFIED';
  if (tag === 'Approximate Dimension') return 'APPROXIMATE';
  return 'ILLUSTRATIVE';
}

export interface ComponentSpec {
  label: string;
  value: string;
  basis?: AccuracyTag;
}

export interface ComponentMeta {
  id: string;
  layerIndex: number;
  name: string;
  category: string;
  parentAssembly?: string;
  material: string;
  engineeringFunction: string;
  workingPrinciple?: string;
  connectedTo?: string;
  engineeringImportance?: string;
  realWorldApplications?: string[];
  engineeringExplanation?: string;
  failureModes?: string[];
  technicalFacts?: string[];
  teardownStepNote?: string;
  accuracyTag?: AccuracyTag;
  evidenceStatus?: EvidenceStatus;
  specs: ComponentSpec[];
  isShell: boolean;
}

export interface DeviceClassification {
  modelClass: string;
  representationNotice: string;
  approximateDimensions: string;
  verifiedStandards: string;
  illustrativeNote: string;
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
  /** Individual visibility toggle controlled from Layer Explorer */
  visible: boolean;
}

export interface AnimatedMechanism {
  update: (elapsed: number, delta: number, active: boolean) => void;
}

export interface BuiltDevice {
  id: DeviceId;
  name: string;
  subtitle: string;
  classification?: DeviceClassification;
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
  isVisible: boolean;
  position: [number, number, number];
}
