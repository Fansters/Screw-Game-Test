import {Color,DataTexture,Float32BufferAttribute,LinearMipmapLinearFilter,RepeatWrapping,RGBAFormat,SRGBColorSpace,Vector3} from 'three';
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js';
import type {BufferGeometry,MeshStandardMaterialParameters} from 'three';
import type {Piece} from './houseModel.ts';
import {onLevelRelease} from './levelModels.ts';
import {levelMaterialColor} from './levelColors.ts';

export type ParisFinish='stone'|'wood'|'metal'|'gold'|'cloth'|'glass'|'leaf'|'water'|'paint';
export function parisFinish(part:string,color:string):ParisFinish{
 if(color==='#e9bf6d')return 'glass';
 if(color==='#449fae')return 'water';
 if(['#69a45c','#a9c876'].includes(color))return 'leaf';
 if(/awning|flag/.test(part))return 'cloth';
 if(['#d8c8b7','#f5e1bc','#a89d9a'].includes(color))return 'stone';
 if(color==='#a97145')return 'wood';
 if(color==='#e1b654')return 'gold';
 if(['#34464b','#aa8760','#52617b'].includes(color))return 'metal';
 return 'paint';
}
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
export function parisArtGeometry(piece:Piece,source:BufferGeometry){
  source.computeBoundingBox();const size=source.boundingBox!.getSize(new Vector3()),parameters=(source as BufferGeometry&{parameters?:{segments?:number;radius?:number}}).parameters;
  let geometry:BufferGeometry;
  const unit=[size.x,size.y,size.z].every(n=>Math.abs(n-1)<1e-5);
  if(parameters?.segments&&unit&&(!/earth-|grass-/.test(piece.part)||Math.max(...piece.size)<1.5))geometry=economicalBevel(parameters.radius??.09).clone();
  else geometry=source.clone();
  const p=geometry.attributes.position,n=geometry.attributes.normal,colors=new Float32Array(p.count*3),uv=new Float32Array(p.count*2),base=source.attributes.color,kind=parisFinish(piece.part,piece.color);
  for(let i=0;i<p.count;i++){
    const v=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],axis=v.indexOf(Math.max(...v)),plane=[0,1,2].filter(a=>a!==axis);
    if(kind==='wood'&&piece.size[plane[0]]>piece.size[plane[1]])plane.reverse();
    uv[i*2]=p.getComponent(i,plane[0])*piece.size[plane[0]]*2;uv[i*2+1]=p.getComponent(i,plane[1])*piece.size[plane[1]]*2;
    const shade=(.93+.07*Math.max(0,n.getY(i)))*(1-.015*(.5+.5*Math.sin(p.getX(i)*8+p.getZ(i)*5)));
    for(let c=0;c<3;c++)colors[i*3+c]=(base&&base.count===p.count?base.getComponent(i,c):1)*shade;
  }
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));geometry.setAttribute('color',new Float32BufferAttribute(colors,3));return geometry;
}

type Maps={color:DataTexture;detail:DataTexture};const maps=new Map<ParisFinish,Maps>(),recipes=new Map<string,MeshStandardMaterialParameters>();
function noise(x:number,y:number){let n=Math.imul(x+43,374761393)^Math.imul(y+19,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;}
function textures(kind:ParisFinish){
  const old=maps.get(kind);if(old)return old;const size=256,rgb=new Uint8Array(size*size*4),relief=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,n=noise(x,y),coarse=noise(x>>3,y>>3);let color=.97+n*.03,height=.5;
    if(kind==='wood'){const grain=.5+.5*Math.sin(u*150+Math.sin(v*14)*1.7);color=.86+grain*.1+n*.04;height=.32+grain*.28;}
    if(kind==='cloth'){const weave=(x%4<2?1:0)+(y%4<2?1:0);color=.95+weave*.015+n*.02;height=.36+weave*.11;}
    if(kind==='stone'){color=.92+coarse*.04+n*.04;height=.35+coarse*.18+n*.08;}
    if(kind==='leaf'){const vein=.5+.5*Math.cos(u*76+Math.sin(v*6));color=.94+vein*.04+n*.02;height=.4+vein*.14;}
    if(kind==='water'){const wave=.5+.5*Math.sin(u*115+Math.sin(v*18)*1.5);color=.92+wave*.07;height=.44+wave*.1;}
    if(kind==='metal'||kind==='gold'){color=.96+n*.04;height=.45+n*.08;}
    const k=(y*size+x)*4;for(let c=0;c<3;c++){rgb[k+c]=Math.round(color*255);relief[k+c]=Math.round(height*255);}rgb[k+3]=relief[k+3]=255;
  }
  const color=new DataTexture(rgb,size,size,RGBAFormat),detail=new DataTexture(relief,size,size,RGBAFormat);color.colorSpace=SRGBColorSpace;
  for(const map of[color,detail]){map.wrapS=map.wrapT=RepeatWrapping;map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;}const result={color,detail};maps.set(kind,result);return result;
}
export function parisSurface(part:string,color:string){
  const kind=parisFinish(part,color),key=`${kind}:${color}`,old=recipes.get(key);if(old)return old;const t=textures(kind);
  const roughness:Record<ParisFinish,number>={stone:.94,wood:.84,metal:.75,gold:.65,cloth:.95,glass:.4,leaf:.85,water:.35,paint:.8};
  const bump:Partial<Record<ParisFinish,number>>={stone:.018,wood:.02,metal:.003,gold:.002,cloth:.009,leaf:.005,water:.005};
  const result:MeshStandardMaterialParameters={color:new Color(levelMaterialColor(color)),map:t.color,bumpMap:t.detail,bumpScale:bump[kind]??.0015,roughness:roughness[kind],metalness:kind==='metal'||kind==='gold'?.12:0,vertexColors:true,envMapIntensity:0,emissive:kind==='glass'?new Color('#ffe1a6'):new Color(0),emissiveIntensity:kind==='glass'?.14:0};recipes.set(key,result);return result;
}
export function releaseParisArt(){for(const t of maps.values()){t.color.dispose();t.detail.dispose();}maps.clear();recipes.clear();for(const g of shapes.values())g.dispose();shapes.clear();}
onLevelRelease(level=>{if(level==='paris')releaseParisArt();});
