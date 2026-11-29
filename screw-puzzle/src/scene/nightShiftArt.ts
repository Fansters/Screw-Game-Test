import type {BufferGeometry} from 'three';
import type {Piece} from './houseModel.ts';
import {createDesertMaterialLibrary,desertArtGeometry,desertRenderPiece} from './desertArt.ts';
import {onLevelRelease} from './levelModels.ts';

const library=createDesertMaterialLibrary();
const originalPart=(part:string)=>part.replace(/^night-/,'desert-');
export const nightSurface=(part:string,color:string)=>library.surface(originalPart(part),color);
export const nightArtGeometry=(piece:Piece,source:BufferGeometry,routeX:number)=>desertArtGeometry({...piece,part:originalPart(piece.part) as Piece['part']},source,routeX);
export const nightRenderPiece=(piece:Piece,routeX:number)=>desertRenderPiece({...piece,part:originalPart(piece.part) as Piece['part']},routeX);
onLevelRelease(level=>{if(level==='nightshift')library.release();});
