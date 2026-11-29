import {Color,DataTexture,Float32BufferAttribute,LinearMipmapLinearFilter,RepeatWrapping,RGBAFormat,SRGBColorSpace} from 'three';
import type {BufferGeometry,MeshStandardMaterialParameters} from 'three';
import type {Piece} from './houseModel.ts';
import {onLevelRelease} from './levelModels.ts';
import {levelMaterialColor} from './levelColors.ts';
export type WesternFinish='timber'|'sandstone'|'canvas'|'paint'|'iron'|'brass'|'leaf'|'water'|'glass'|'fur';
export function westernFinish(part:string,color:string):WesternFinish{
 if(/water/.test(part))return 'water';
 if(/window|lantern/.test(part)&&color==='#efb93e')return 'glass';
 if(color==='#efb93e'&&!/bale/.test(part))return 'brass';
 if(/canopy|sack|rug|bed/.test(part)&&['#fff0cc','#fff4df','#ffdaa0','#b83d45','#3e617c'].includes(color))return 'canvas';
 if(['#93552f','#c58b4c','#663d2b'].includes(color))return part==='western-horse'?'fur':'timber';
 if(['#efbf78','#ffdaa0','#d8794c','#b97b61'].includes(color))return 'sandstone';
 if(['#56606c','#30343e'].includes(color))return 'iron';
 if(['#639b43','#b8cd58','#ed78b0'].includes(color))return 'leaf';
 return 'paint';
}
/** Preserve source topology/mounts; UV scale follows each physical beam.
 * The common batcher paints same-owner contact shading after its transform. */
export function westernArtGeometry(piece:Piece,source:BufferGeometry){
 const g=source.clone(),p=g.attributes.position,n=g.attributes.normal,colors=new Float32Array(p.count*3),uv=new Float32Array(p.count*2),base=g.attributes.color,kind=westernFinish(piece.part,piece.color);
 for(let i=0;i<p.count;i++){
  const v=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],axis=v.indexOf(Math.max(...v)),plane=[0,1,2].filter(a=>a!==axis);
  if(kind==='timber'&&piece.size[plane[0]]>piece.size[plane[1]])plane.reverse();
  uv[i*2]=p.getComponent(i,plane[0])*piece.size[plane[0]]*2;uv[i*2+1]=p.getComponent(i,plane[1])*piece.size[plane[1]]*2;
  const shade=(.91+.09*Math.max(0,n.getY(i)))*(1-.018*(.5+.5*Math.sin(p.getX(i)*8+p.getZ(i)*5)));
  for(let c=0;c<3;c++)colors[i*3+c]=(base?base.getComponent(i,c):1)*shade;
 }
 g.setAttribute('color',new Float32BufferAttribute(colors,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));return g;
}
type Maps={color:DataTexture;detail:DataTexture};const maps=new Map<WesternFinish,Maps>(),recipes=new Map<string,MeshStandardMaterialParameters>();
const noise=(x:number,y:number)=>{let n=Math.imul(x+43,374761393)^Math.imul(y+19,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;};
function textures(kind:WesternFinish){
 const old=maps.get(kind);if(old)return old;const size=256,rgb=new Uint8Array(size*size*4),relief=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,n=noise(x,y),coarse=noise(x>>3,y>>3);let color=.96+n*.04,height=.48+n*.04;
  if(kind==='timber'){const lines=.5+.5*Math.sin((u*28+Math.sin(v*Math.PI*2)*.8+Math.sin(v*Math.PI*6)*.2)*Math.PI*2);color=.79+lines*.16+n*.05;height=.32+lines*.3+n*.06;}
  if(kind==='sandstone'){const bands=.5+.5*Math.sin(v*Math.PI*16+Math.sin(u*Math.PI*2)*.5);color=.88+coarse*.045+n*.04+bands*.035;height=.3+coarse*.25+n*.13;}
  if(kind==='canvas'){const weave=(x%4<2?1:0)+(y%4<2?1:0);color=.93+weave*.02+n*.03;height=.34+weave*.13;}
  if(kind==='iron'){color=.88+n*.08+coarse*.04;height=.46+n*.08;}
  if(kind==='fur'){const hair=.5+.5*Math.sin(u*230+Math.sin(v*20)*2);color=.91+hair*.07+n*.02;height=.47+hair*.06;}
  const k=(y*size+x)*4;for(let c=0;c<3;c++){rgb[k+c]=Math.round(color*255);relief[k+c]=Math.round(height*255);}rgb[k+3]=relief[k+3]=255;
 }
 const color=new DataTexture(rgb,size,size,RGBAFormat),detail=new DataTexture(relief,size,size,RGBAFormat);color.colorSpace=SRGBColorSpace;
 for(const map of[color,detail]){map.wrapS=map.wrapT=RepeatWrapping;map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;}const result={color,detail};maps.set(kind,result);return result;
}
export function westernSurface(part:string,color:string){
 const kind=westernFinish(part,color),lit=/lantern|window/.test(part)&&color==='#efb93e',key=`${kind}:${color}:${lit}`;const old=recipes.get(key);if(old)return old;const t=textures(kind);
 const roughness:Record<WesternFinish,number>={timber:.79,sandstone:.94,canvas:.96,paint:.48,iron:.42,brass:.28,leaf:.76,water:.22,glass:.35,fur:.86};
 const bump:Partial<Record<WesternFinish,number>>={timber:.024,sandstone:.028,canvas:.014,iron:.006,fur:.005};
 const result:MeshStandardMaterialParameters={color:new Color(levelMaterialColor(color)),map:t.color,bumpMap:t.detail,bumpScale:bump[kind]??.002,roughness:roughness[kind],metalness:kind==='iron'?.55:kind==='brass'?.7:0,envMapIntensity:kind==='brass'?.8:.35,vertexColors:true,emissive:lit?new Color('#ffc671'):new Color(0),emissiveIntensity:lit?.45:0};recipes.set(key,result);return result;
}
export function releaseWesternArt(){for(const t of maps.values()){t.color.dispose();t.detail.dispose();}maps.clear();recipes.clear();}
onLevelRelease(level=>{if(level==='western')releaseWesternArt();});
