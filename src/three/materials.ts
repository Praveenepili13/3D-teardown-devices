import * as THREE from 'three';
import type { BuiltPart, ComponentMeta, MaterialTrack } from '../types/teardown';
import {
  createBrushedRoughnessMap,
  createPlasticStippleMap,
  createRubberGrainMap,
} from './textures';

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

  // Shared surface micro-texture maps (eliminates uniform plastic CGI gloss across all 15 devices)
  const brushedMap = trackDisposable(createBrushedRoughnessMap(maxAnisotropy));
  const plasticGrainMap = trackDisposable(createPlasticStippleMap(maxAnisotropy));
  const rubberGrainMap = trackDisposable(createRubberGrainMap(maxAnisotropy));

  return {
    isSoftwareGl,
    maxAnisotropy,
    trackDisposable,
    metal(color, roughness, metalness = 0.88, anisotropy = 0.35) {
      // Preserve true brushed anodized feel rather than overly uniform mirror chrome
      const isMirror = roughness <= 0.12;
      const calibratedRoughness = isMirror ? roughness : Math.max(roughness, 0.26);
      return trackDisposable(
        new THREE.MeshPhysicalMaterial({
          color,
          roughness: calibratedRoughness,
          metalness,
          anisotropy: isMirror ? anisotropy : anisotropy * 0.65,
          roughnessMap: isMirror ? null : brushedMap,
          bumpMap: isMirror ? null : brushedMap,
          bumpScale: isMirror ? 0 : 0.0045,
          envMapIntensity: isMirror ? 0.95 : 0.72,
        })
      );
    },
    mattePlastic(color, roughness = 0.72) {
      return trackDisposable(
        new THREE.MeshStandardMaterial({
          color,
          roughness: Math.max(roughness, 0.62),
          metalness: 0.04,
          roughnessMap: plasticGrainMap,
          bumpMap: plasticGrainMap,
          bumpScale: 0.007,
          envMapIntensity: 0.42,
        })
      );
    },
    rubber(color, roughness = 0.92) {
      return trackDisposable(
        new THREE.MeshStandardMaterial({
          color,
          roughness: Math.max(roughness, 0.88),
          metalness: 0.01,
          roughnessMap: rubberGrainMap,
          bumpMap: rubberGrainMap,
          bumpScale: 0.011,
          envMapIntensity: 0.26,
        })
      );
    },
    glass(color, opacitySoft = 0.32, ior = 1.52) {
      return trackDisposable(
        new THREE.MeshPhysicalMaterial({
          color,
          metalness: 0,
          roughness: 0.05,
          transmission: isSoftwareGl ? 0 : 0.88,
          transparent: true,
          opacity: isSoftwareGl ? opacitySoft : 0.95,
          ior,
          thickness: 0.32,
          clearcoat: 0.85,
          clearcoatRoughness: 0.06,
          depthWrite: false,
          envMapIntensity: 1.05,
        })
      );
    },
    texturedPbr(map, roughness, metalness, clearcoat = 0) {
      trackDisposable(map);
      const isMatteSurface = clearcoat <= 0.1;
      return trackDisposable(
        new THREE.MeshPhysicalMaterial({
          map,
          roughness: isMatteSurface ? Math.max(roughness, 0.45) : roughness,
          metalness,
          clearcoat,
          bumpMap: isMatteSurface ? plasticGrainMap : null,
          bumpScale: isMatteSurface ? 0.003 : 0,
          envMapIntensity: isMatteSurface ? 0.56 : 0.82,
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
          roughness: 0.18,
          metalness: 0.08,
          clearcoat: 0.55,
          depthWrite: false,
          side: THREE.DoubleSide,
          envMapIntensity: 0.78,
        })
      );
    },
    emissive(color, emissiveColor, intensity = 1.05) {
      return trackDisposable(
        new THREE.MeshStandardMaterial({
          color,
          emissive: emissiveColor,
          emissiveIntensity: intensity,
          roughness: 0.35,
          metalness: 0.15,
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

      if (obj.geometry) {
        factory.trackDisposable(obj.geometry);
        if (!isInstanced) {
          const edgesGeo = factory.trackDisposable(new THREE.EdgesGeometry(obj.geometry, 24));
          const edgeMat = factory.trackDisposable(
            new THREE.LineBasicMaterial({
              color: 0xf97316,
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
