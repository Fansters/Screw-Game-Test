import type { GraphicsQuality } from '../game/graphicsQuality.ts';
import type {LevelId} from '../game/types.ts';

export type EnhancedLevel='sakura'|'western'|'campsite'|'desert'|'carnival'|'oasis'|'autumn'|'construction'|'zoo'|'castle'|'cottage'|'arctic'|'paris';
export function hasEnhancedScenery(level:LevelId|undefined):level is EnhancedLevel {
  return level==='sakura'||level==='western'||level==='campsite'||level==='desert'||level==='carnival'||level==='oasis'||level==='autumn'||level==='construction'||level==='zoo'||level==='castle'||level==='cottage'||level==='arctic'||level==='paris';
}

/** Match diffuse brightness across presets. The studio map supplies reflections,
 * not a second, much brighter sun. Low substitutes cheap diffuse sky fill. */
export function daylightLighting(quality: GraphicsQuality) {
  return {
    environment: quality === 'high' ? .12 : 0,
    ambient: quality === 'high' ? .38 : .48,
    hemisphere: quality === 'high' ? .90 : 1.12,
    sun: 2.65,
    fill: .72,
  };
}
