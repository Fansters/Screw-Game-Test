import {Color} from 'three';
import type {BufferGeometry,MeshStandardMaterialParameters} from 'three';
import type {Piece} from './houseModel.ts';
import {createDesertMaterialLibrary,desertArtGeometry,desertRenderPiece,desertFinish} from './desertArt.ts';
import {onLevelRelease} from './levelModels.ts';

const library=createDesertMaterialLibrary();
const originalPart=(part:string)=>part.replace(/^night-/,'desert-');
const recipes=new Map<string,MeshStandardMaterialParameters>();
export function nightEmitter(part:string,color:string){
  if(part==='night-beacon'&&color==='#e95f4c')return{color:'#ff3929',strength:1.4};
  if(part==='night-motel-sign'&&color==='#ffc546')return{color:'#ffd077',strength:1.1};
  if(/night-(motel-sign|gas-sign|open-sign)/.test(part)&&['#fff2d4','#ffe4b0'].includes(color))return{color:'#ffe3ad',strength:.65};
  if(part==='night-car-grille'&&color==='#ffc546')return{color:'#fff0c1',strength:.65};
  if(part==='night-shop-window'&&color==='#f9b948')return{color:'#ffd99c',strength:.6};
  if(part==='night-wall-lamp'&&color==='#ffc546')return{color:'#ffd794',strength:.8};
  if(/^night-canopy-/.test(part)&&color==='#ffc546')return{color:'#ffe0a6',strength:.5};
  if(part==='night-work-lamp'&&color==='#f9b948')return{color:'#ffe2ac',strength:.7};
  return null;
}
export function nightSurface(part:string,color:string){
  const key=part+':'+color,old=recipes.get(key);if(old)return old;
  const original=originalPart(part),surface=library.surface(original,color),emitter=nightEmitter(part,color);
  const recipe={...surface,...(desertFinish(original,color)==='enamel'?{roughness:Math.max(.7,surface.roughness??.7)}:{}),...(emitter?{emissive:new Color(emitter.color),emissiveIntensity:emitter.strength}:{})};
  recipes.set(key,recipe);return recipe;
}
export const nightArtGeometry=(piece:Piece,source:BufferGeometry,routeX:number)=>desertArtGeometry({...piece,part:originalPart(piece.part) as Piece['part']},source,routeX);
export const nightRenderPiece=(piece:Piece,routeX:number)=>desertRenderPiece({...piece,part:originalPart(piece.part) as Piece['part']},routeX);
onLevelRelease(level=>{if(level==='nightshift'){recipes.clear();library.release();}});
