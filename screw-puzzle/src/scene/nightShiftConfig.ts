import type {Vector} from './houseModel.ts';
import {graphicsProfile} from '../game/graphicsQuality.ts';
import type {GraphicsQuality} from '../game/graphicsQuality.ts';
export const NIGHT_LAMP_POSITION:Vector=[4.45,2.40,1.05];
export const NIGHT_LAMP_TARGET:Vector=[1.0,.75,.35];
// Keep unlit colours close to silhouette values. The neutral worklight supplies
// readable colour, without a bright blue fill or overexposed white highlights.
export const NIGHT_LIGHTING=Object.freeze({ambient:.004,hemisphere:.02,moon:.025,lamp:16,lampColor:'#fffaf4'});
// Fixed spot shadows cost one view each, unlike a point light's six cube faces.
export const NIGHT_LOCAL_LIGHTS:readonly {id:string;position:Vector;target:Vector;color:string;intensity:number;distance:number;angle:number}[]=[
  {id:'headlights',position:[-2.92,1.04,2.60],target:[-5.5,.2,2.60],color:'#fff6e4',intensity:14,distance:6,angle:.60},
  {id:'store',position:[-1.4,2.50,-1.85],target:[-1.4,.35,-1.35],color:'#fff7eb',intensity:12,distance:5,angle:1.10},
  {id:'motel',position:[3.88,3.68,-1.74],target:[3.3,.25,-.1],color:'#fff2dd',intensity:10,distance:6,angle:.95},
  {id:'beacon',position:[-1.5,4.59,-2.98],target:[-1.5,3.0,-2.98],color:'#ff6c55',intensity:1.1,distance:3,angle:1.1},
];
export const NIGHT_STREET_LAMPS=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>{
  const yaw=Math.atan2(z,-x),pole:Vector=[x*4.68,.07,z*4.68];
  return{id:`street-${x}-${z}`,pole,yaw,position:[pole[0]+Math.cos(yaw)*.78,pole[1]+4.405,pole[2]-Math.sin(yaw)*.78] as Vector,
    target:[x*1.9,.2,z*1.9] as Vector,color:'#fff5e8',intensity:52,distance:10.5,angle:.95};
});
export const NIGHT_EXTRA_LIGHTS=[...NIGHT_LOCAL_LIGHTS,...NIGHT_STREET_LAMPS];
export const nightLocalShadowSize=(quality:GraphicsQuality)=>quality==='high'?256:128;
export const nightStreetShadowSize=(quality:GraphicsQuality)=>quality==='high'?512:256;
export function nightShadowProfile(quality:GraphicsQuality,mobile:boolean){
  const profile=graphicsProfile(quality,mobile,true);
  return {...profile,environment:false,shadowMapSize:Math.min(1024,profile.shadowMapSize)};
}
