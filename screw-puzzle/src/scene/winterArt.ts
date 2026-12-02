import {Color,DataTexture,Float32BufferAttribute,SphereGeometry,LinearMipmapLinearFilter,RepeatWrapping,RGBAFormat,SRGBColorSpace,Vector3} from 'three';
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js';
import type {BufferGeometry,MeshStandardMaterialParameters} from 'three';
import type {Piece} from './houseModel.ts';
import {onLevelRelease} from './levelModels.ts';
import {levelMaterialColor} from './levelColors.ts';

export type WinterFinish='snow'|'ice'|'water'|'wood'|'siding'|'cloth'|'stone'|'metal'|'glass'|'fur'|'leaf'|'paint';
export function winterFinish(part:string,color:string):WinterFinish{
 if(/snow|icicle|ice-summit/.test(part))return /icicle/.test(part)?'ice':'snow';
 if(part.startsWith('arctic-')){
  if(['#f5fbff','#d3eaf9'].includes(color))return 'snow';
  if(['#63c7ef','#288bc7','#9de5fa'].includes(color))return 'ice';
  if(color==='#10b9d2')return 'water';
  if(/penguin|seal|gull/.test(part))return 'fur';
  if(['#b47b4c','#dfa56b'].includes(color))return 'wood';
  if(/flag|blanket|scarf|roll/.test(part))return 'cloth';
  if(color==='#ffc54f'&&/lamp|window|tower-glass/.test(part))return 'glass';
  if(['#34455c','#344466'].includes(color))return 'metal';
  if(['#e8544f','#b93742'].includes(color))return 'siding';
  return 'paint';
 }
 if(['#f1f6ff','#f8fbff','#e2edf7','#d5e8f3'].includes(color))return 'snow';
 if(/garland|wreath|tree|planter/.test(part)&&new Color(color).g>new Color(color).r)return 'leaf';
 if(/roof-lights|holiday-lantern/.test(part)&&['#fff0c3','#ffb54d'].includes(color))return 'glass';
 if(/window/.test(part)&&color==='#f6d985')return 'glass';
 if(part==='bath-mirror')return 'glass';
  if(part==='bed'&&['#87b8ca','#fff0db'].includes(color))return 'cloth';
  if(/curtain|blind|rug|carpet|runner|towel|mat|sofa|present|gift/.test(part))return 'cloth';
 if(/^wall-|roof-|ceiling/.test(part))return 'siding';
 if(/tile-|plinth|steps|chimney|bath-/.test(part))return 'stone';
 if(/floor|ground|post|beam|door|stairs|wardrobe|desk|table|chair|bed/.test(part))return 'wood';
 return 'paint';
}
function createWinterLibrary(){
const shapes=new Map<string,BufferGeometry>();
/** A smooth-normal chamfer uses the flat central faces efficiently. Keep the
 * authored outer bounds; all corner planes sit inside the old rounded solid. */
function economicalBevel(radius:number){
  const key='bevel:'+radius,old=shapes.get(key);if(old)return old;
  const points:Vector3[]=[],inner=.5-radius;
  for(let axis=0;axis<3;axis++)for(const face of[-1,1])for(const a of[-1,1])for(const b of[-1,1]){
    const v=[0,0,0],other=[0,1,2].filter(i=>i!==axis);v[axis]=face*.5;v[other[0]]=a*inner;v[other[1]]=b*inner;points.push(new Vector3(...v));
  }
  const geometry=new ConvexGeometry(points),p=geometry.attributes.position,n=geometry.attributes.normal,normal=new Vector3();
  for(let i=0;i<p.count;i++){
    normal.set(Math.sign(p.getX(i))*Math.max(0,Math.abs(p.getX(i))-inner),Math.sign(p.getY(i))*Math.max(0,Math.abs(p.getY(i))-inner),Math.sign(p.getZ(i))*Math.max(0,Math.abs(p.getZ(i))-inner)).normalize();n.setXYZ(i,normal.x,normal.y,normal.z);
  }
  shapes.set(key,geometry);return geometry;
}
function winterArtGeometry(piece:Piece,source:BufferGeometry){
  source.computeBoundingBox();const size=source.boundingBox!.getSize(new Vector3()),parameters=(source as BufferGeometry&{parameters?:{segments?:number;radius?:number}}).parameters;
  let geometry:BufferGeometry;
  const unit=[size.x,size.y,size.z].every(n=>Math.abs(n-1)<1e-5);
  if(unit&&(parameters?.segments||source.type==='BoxGeometry'))geometry=economicalBevel(parameters?.radius??.055).clone();
  else if(piece.part.startsWith('arctic-')&&source.type==='SphereGeometry'&&Math.abs(size.x-2)<1e-5&&Math.abs(size.y-2)<1e-5){
    const small=Math.max(...piece.size)<.25,key=small?'tiny':'animal';let g=shapes.get(key);if(!g){g=new SphereGeometry(1,small?12:18,12);shapes.set(key,g);}geometry=g.clone();
  }
  else geometry=source.clone();
  const p=geometry.attributes.position,n=geometry.attributes.normal,colors=new Float32Array(p.count*3),uv=new Float32Array(p.count*2),base=source.attributes.color,kind=winterFinish(piece.part,piece.color);
  for(let i=0;i<p.count;i++){
    const v=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],axis=v.indexOf(Math.max(...v)),plane=[0,1,2].filter(a=>a!==axis);
    if(kind==='wood'&&piece.size[plane[0]]>piece.size[plane[1]])plane.reverse();
    uv[i*2]=p.getComponent(i,plane[0])*piece.size[plane[0]]*2;uv[i*2+1]=p.getComponent(i,plane[1])*piece.size[plane[1]]*2;
    const shade=(.93+.07*Math.max(0,n.getY(i)))*(1-.015*(.5+.5*Math.sin(p.getX(i)*8+p.getZ(i)*5)));
    for(let c=0;c<3;c++)colors[i*3+c]=(base&&base.count===p.count?base.getComponent(i,c):1)*shade;
  }
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));geometry.setAttribute('color',new Float32BufferAttribute(colors,3));return geometry;
}

type Maps={color:DataTexture;detail:DataTexture};const maps=new Map<WinterFinish,Maps>(),recipes=new Map<string,MeshStandardMaterialParameters>();
function noise(x:number,y:number){let n=Math.imul(x+43,374761393)^Math.imul(y+19,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;}
function textures(kind:WinterFinish){
  const old=maps.get(kind);if(old)return old;const size=256,rgb=new Uint8Array(size*size*4),relief=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,n=noise(x,y),coarse=noise(x>>3,y>>3);let color=.97+n*.03,height=.5;
    if(kind==='wood'){const grain=.5+.5*Math.sin(u*150+Math.sin(v*14)*1.7);color=.86+grain*.1+n*.04;height=.32+grain*.28;}
    if(kind==='cloth'||kind==='fur'){const weave=(x%4<2?1:0)+(y%4<2?1:0);color=.94+weave*.015+n*.025;height=.35+weave*.13;}
    if(kind==='fur'){const fiber=.5+.5*Math.sin(u*230+Math.sin(v*13)*2);color=.86+fiber*.1+n*.04;height=.34+fiber*.28;}
    if(['stone','snow','ice'].includes(kind)){const chips=noise(x>>1,y>>1);color=.90+coarse*.05+n*.05;height=.32+coarse*.19+chips*.11;}
    if(kind==='siding'){const line=Math.abs(Math.sin(u*25))<.08?.18:0;color=.94+n*.04-line*.12;height=.50-line;}
    if(kind==='leaf'){const vein=.5+.5*Math.cos(u*76+Math.sin(v*6));color=.94+vein*.04+n*.02;height=.4+vein*.15;}
    if(kind==='metal'){color=.96+n*.04;height=.46+n*.07;}
    if(kind==='water'){color=.94+coarse*.03+n*.03;height=.45+n*.1;}
    const k=(y*size+x)*4;for(let c=0;c<3;c++){rgb[k+c]=Math.round(color*255);relief[k+c]=Math.round(height*255);}rgb[k+3]=relief[k+3]=255;
  }
  const color=new DataTexture(rgb,size,size,RGBAFormat),detail=new DataTexture(relief,size,size,RGBAFormat);color.colorSpace=SRGBColorSpace;
  for(const map of[color,detail]){map.wrapS=map.wrapT=RepeatWrapping;map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;}const result={color,detail};maps.set(kind,result);return result;
}
function winterSurface(part:string,color:string){
  const kind=winterFinish(part,color),key=`${kind}:${color}`,old=recipes.get(key);if(old)return old;const t=textures(kind);
  const roughness:Record<WinterFinish,number>={snow:.95,ice:.32,water:.26,wood:.82,siding:.75,cloth:.95,stone:.93,metal:.48,glass:.3,fur:.9,leaf:.81,paint:.62};
  const bump:Partial<Record<WinterFinish,number>>={snow:.006,ice:.009,water:.005,wood:.02,siding:.01,cloth:.01,stone:.018,metal:.002,fur:.003,leaf:.005};
  const luminous=kind==='glass'&&/window|lantern|lamp|tower-glass/.test(part);
  const result:MeshStandardMaterialParameters={color:new Color(levelMaterialColor(color)),map:t.color,bumpMap:t.detail,bumpScale:bump[kind]??.0015,roughness:roughness[kind],metalness:kind==='metal'?.4:0,vertexColors:true,envMapIntensity:kind==='ice'?.25:.35,emissive:luminous?new Color('#ffe1a6'):new Color(0),emissiveIntensity:luminous?.16:0};recipes.set(key,result);return result;
}
function releaseWinterArt(){for(const t of maps.values()){t.color.dispose();t.detail.dispose();}maps.clear();recipes.clear();for(const g of shapes.values())g.dispose();shapes.clear();}
return {artGeometry:winterArtGeometry,surface:winterSurface,release:releaseWinterArt};
}
const libraries={cottage:createWinterLibrary(),arctic:createWinterLibrary()};
const libraryFor=(part:string)=>libraries[part.startsWith('arctic-')?'arctic':'cottage'];
export const winterArtGeometry=(piece:Piece,source:BufferGeometry)=>libraryFor(piece.part).artGeometry(piece,source);
export const winterSurface=(part:string,color:string)=>libraryFor(part).surface(part,color);
onLevelRelease(level=>{if(level==='cottage'||level==='arctic')libraries[level].release();});
