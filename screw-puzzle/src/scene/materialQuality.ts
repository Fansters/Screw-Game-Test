import type { MeshStandardMaterialParameters } from 'three';
import type { GraphicsQuality } from '../game/graphicsQuality.ts';

const lowRecipes = new WeakMap<MeshStandardMaterialParameters, MeshStandardMaterialParameters>();
const highRecipes = new WeakMap<MeshStandardMaterialParameters, MeshStandardMaterialParameters>();
/** Retain colour maps, emissive colours, opacity and vertex contact shading.
 * Only optional surface relief/reflection work changes; solids stay identical. */
export function materialForQuality(surface: MeshStandardMaterialParameters, quality: GraphicsQuality) {
  if (quality === 'high') {
    const cached=highRecipes.get(surface);if(cached)return cached;
    // Keep the same map-property shape in both presets. Removing a prop lets
    // the R3F reset path assign numeric 0 instead of null to these map slots.
    // In particular envMap=0 bypasses Three's scene.environmentIntensity test,
    // making a Low -> High switch much brighter than a fresh High load.
    const full:MeshStandardMaterialParameters={normalMap:null,roughnessMap:null,metalnessMap:null,envMap:null,bumpMap:null,bumpScale:0,...surface};
    highRecipes.set(surface,full);return full;
  }
  const cached = lowRecipes.get(surface); if (cached) return cached;
  const simple: MeshStandardMaterialParameters = {
    ...surface, bumpMap: null, bumpScale: 0, normalMap: null,
    roughnessMap: null, metalnessMap: null, envMap: null,
    envMapIntensity: 0, metalness: 0, roughness: Math.max(.75, surface.roughness ?? .8),
  };
  lowRecipes.set(surface, simple); return simple;
}
