import type {BufferGeometry,MeshStandardMaterialParameters} from 'three';
import type {Piece} from './houseModel.ts';
import {createDesertMaterialLibrary,desertArtGeometry,desertRenderPiece,desertFinish} from './desertArt.ts';
import {onLevelRelease} from './levelModels.ts';

const library=createDesertMaterialLibrary();
const originalPart=(part:string)=>part.replace(/^night-/,'desert-');
const mattePaint=new WeakMap<MeshStandardMaterialParameters,MeshStandardMaterialParameters>();
const emitterPaint=new WeakMap<MeshStandardMaterialParameters,MeshStandardMaterialParameters>();
export function nightSurface(part:string,color:string){
  const original=originalPart(part),surface=library.surface(original,color);
  const emitter=(part==='night-car-grille'&&color==='#ffc546')||(/night-(gas-sign|motel-sign|open-sign)/.test(part)&&['#fff2d4','#ffe4b0'].includes(color));
  if(!emitter&&desertFinish(original,color)!=='enamel')return surface;
  const cache=emitter?emitterPaint:mattePaint;
  let paint=cache.get(surface);if(!paint){paint={...surface,roughness:Math.max(.7,surface.roughness??.7),...(emitter?{emissive:surface.color,emissiveIntensity:.38}:{})};cache.set(surface,paint);}return paint;
}
export const nightArtGeometry=(piece:Piece,source:BufferGeometry,routeX:number)=>desertArtGeometry({...piece,part:originalPart(piece.part) as Piece['part']},source,routeX);
export const nightRenderPiece=(piece:Piece,routeX:number)=>desertRenderPiece({...piece,part:originalPart(piece.part) as Piece['part']},routeX);
onLevelRelease(level=>{if(level==='nightshift')library.release();});
