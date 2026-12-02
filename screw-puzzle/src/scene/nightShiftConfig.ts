import type {LevelId} from '../game/types.ts';
import type {Vector} from './houseModel.ts';
import {graphicsProfile} from '../game/graphicsQuality.ts';
import type {GraphicsQuality} from '../game/graphicsQuality.ts';

// Lift unlit silhouettes independently of the dark background. Four neutral
// floodlights supply local colour, blocking and falloff on both presets.
export const NIGHT_LIGHTING=Object.freeze({ambient:.055,hemisphere:.12,moon:.075});
export const NIGHT_FLOODLIGHTS=([[-1,0],[1,0],[0,-1],[0,1]] as const).map(([x,z])=>({
  id:`flood-${x}-${z}`,position:[x*5.6,5.6,z*5.6] as Vector,target:[x*.4,1.1,z*.4] as Vector,
  color:'#fff5e8',intensity:52*.9,distance:13,angle:.95,
}));
export function nightShadowProfile(quality:GraphicsQuality,mobile:boolean){
  const profile=graphicsProfile(quality,mobile,true);
  return {...profile,environment:false,shadowMapSize:quality==='high'?512:256};
}

export const isNightWorld=(level:LevelId|undefined):level is 'nightshift'|'paris'=>level==='nightshift'||level==='paris';
