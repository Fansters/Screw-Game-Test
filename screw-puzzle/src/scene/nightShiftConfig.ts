import type {Vector} from './houseModel.ts';
import {graphicsProfile} from '../game/graphicsQuality.ts';
import type {GraphicsQuality} from '../game/graphicsQuality.ts';
export const NIGHT_LAMP_POSITION:Vector=[4.45,2.40,1.05];
export const NIGHT_LAMP_TARGET:Vector=[1.0,.75,.35];
export function nightShadowProfile(quality:GraphicsQuality,mobile:boolean){
  const profile=graphicsProfile(quality,mobile,true);
  return {...profile,environment:false,shadowMapSize:Math.min(1024,profile.shadowMapSize)};
}
