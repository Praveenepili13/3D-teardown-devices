import * as THREE from 'three';
import type { BuiltPart, ComponentMeta, MaterialTrack } from '../types/teardown';

export interface MaterialFactory {
  isSoftwareGl: boolean;
  maxAnisotropy: number;
  trackDisposable: <T extends THREE.Material | THREE.BufferGeometry | THREE.Texture>(item: T) => T;
  metal: (color: number, roughness: number, metalness?: number, anisotropy?: number) => THREE.MeshPhysicalMaterial;
  mattePlastic: (color: number, roughness?: number) => THREE.MeshStandardMaterial;
  rubber: (color: number, roughness?: number) => THREE.MeshStandardMaterial;
  glass: (color: number, opacitySoft?: number, ior?: number) => THREE.MeshPhysicalMaterial;
  texturedPbr: (map: THREE.Texture, roughness: number, metalness: number, clearcoat?: number) => THREE.MeshPhysicalMaterial;
  translucentTexture: (map: THREE.Texture, opacity?: number) => THREE.MeshPhysicalMaterial;
  emissive: (color: number, emissiveColor: number, intensity?: number) => THREE.MeshStandardMaterial;
  disposeAll: () => void;
}

export function createMaterialFactory(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): MaterialFactory {
  const disposables: Array<{ dispose: () => void }> = [];

  const trackDisposable = <T extends THREE.Material | THREE.BufferGeometry | THREE.Texture>(
    item: T
  ): T => {
    disposables.push(item);
    return item;
  };

  return {
    isSoftwareGl,
    maxAnisotropy,
    trackDisposable,
    metal(color, roughness, metalness = 0.92, anisotropy = 0.45) {
      return trackDisposable(
        new THREE.MeshPhysicalMaterial({
          color,
          roughness,
          metalness,
          anisotropy,
          envMapIntensity: 1.15,
        })
      );
    },
    mattePlastic(color, roughness = 0.68) {
      return trackDisposable(
        new THREE.MeshStandardMaterial({
          color,
          roughness,
          metalness: 0.06,
          envMapIntensity: 0.85,
        })
      );
    },
    rubber(color, roughness = 0.9) {
      return trackDisposable(
        new THREE.MeshStandardMaterial({
          color,
          roughness,
          metalness: 0.02,
          envMapIntensity: 0.55,
        })
      );
    },
    glass(color, opacitySoft = 0.34, ior = 1.54) {
      return trackDisposable(
        new THREE.MeshPhysicalMaterial({
          color,
          metalness: 0,
          roughness: 0.06,
          transmission: isSoftwareGl ? 0 : 0.9,
          transparent: true,
          opacity: isSoftwareGl ? opacitySoft : 0.96,
          ior,
          thickness: 0.35,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          depthWrite: false,
          envMapIntensity: 1.35,
        })
      );
    },
    texturedPbr(map, roughness, metalness, clearcoat = 0) {
      trackDisposable(map);
      return trackDisposable(
        new THREE.MeshPhysicalMaterial({
          map,
          roughness,
          metalness,
          clearcoat,
          envMapIntensity: 1.0,
        })
      );
    },
    translucentTexture(map, opacity = 0.82) {
      trackDisposable(map);
      return trackDisposable(
        new THREE.MeshPhysicalMaterial({
          map,
          transparent: true,
          opacity,
          roughness: 0.14,
          metalness: 0.1,
          clearcoat: 0.9,
          depthWrite: false,
          side: THREE.DoubleSide,
          envMapIntensity: 1.15,
        })
      );
    },
    emissive(color, emissiveColor, intensity = 1.2) {
      return trackDisposable(
        new THREE.MeshStandardMaterial({
          color,
          emissive: emissiveColor,
          emissiveIntensity: intensity,
          roughness: 0.3,
          metalness: 0.2,
        })
      );
    },
    disposeAll() {
      for (const item of disposables) {
        item.dispose();
      }
      disposables.length = 0;
    },
  };
}

export function finalizePart(
  meta: ComponentMeta,
  group: THREE.Group,
  explodeOffset: THREE.Vector3,
  factory: MaterialFactory
): BuiltPart {
  group.name = meta.id;
  group.userData.partId = meta.id;

  const meshes: THREE.Mesh[] = [];
  const materialTracks: MaterialTrack[] = [];
  const edgeLines: THREE.LineSegments[] = [];
  const clonedMaterialMap = new Map<THREE.Material, THREE.Material>();

  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const isInstanced = obj instanceof THREE.InstancedMesh;
      obj.userData.partId = meta.id;
      obj.castShadow = !meta.isShell;
      obj.receiveShadow = true;
      meshes.push(obj);

      if (isInstanced) {
        obj.computeBoundingSphere();
      }

      // Ensure each part owns isolated material instances for independent X-Ray / Isolate opacity fades
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const isolatedMats = mats.map((origMat) => {
        if (clonedMaterialMap.has(origMat)) {
          return clonedMaterialMap.get(origMat)!;
        }
        const clone = factory.trackDisposable(origMat.clone());
        clonedMaterialMap.set(origMat, clone);

        const stdMat = clone as THREE.MeshStandardMaterial;
        materialTracks.push({
          material: clone,
          baseOpacity: clone.opacity,
          baseTransparent: clone.transparent,
          baseDepthWrite: clone.depthWrite,
          baseEmissiveHex: stdMat.emissive ? stdMat.emissive.getHex() : 0x000000,
          baseEmissiveIntensity: stdMat.emissiveIntensity ?? 1,
        });
        return clone;
      });

      obj.material = Array.isArray(obj.material) ? isolatedMats : isolatedMats[0];

      // Attach non-raycastable CAD edge highlight lines for non-instanced primary meshes
      if (obj.geometry) {
        factory.trackDisposable(obj.geometry);
        if (!isInstanced) {
          const edgesGeo = factory.trackDisposable(new THREE.EdgesGeometry(obj.geometry, 24));
          const edgeMat = factory.trackDisposable(
            new THREE.LineBasicMaterial({
              color: 0x38bdf8,
              transparent: true,
              opacity: 0,
              depthTest: true,
            })
          );
          const lines = new THREE.LineSegments(edgesGeo, edgeMat);
          lines.raycast = () => {};
          lines.renderOrder = 15;
          obj.add(lines);
          edgeLines.push(lines);
        }
      }
    }
  });

  return {
    meta,
    group,
    basePosition: group.position.clone(),
    explodeOffset,
    meshes,
    materialTracks,
    edgeLines,
    currentExplode: 0,
    overrideExplode: null,
    currentOpacityFactor: 1,
    visible: true,
  };
}
