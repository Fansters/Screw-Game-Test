import {Color,DataTexture,Float32BufferAttribute,LinearMipmapLinearFilter,RepeatWrapping,RGBAFormat,SphereGeometry,SRGBColorSpace,Vector3} from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import type {BufferGeometry,MeshStandardMaterialParameters} from 'three';
import type {Piece} from './houseModel.ts';
import {onLevelRelease} from './levelModels.ts';
import {levelMaterialColor} from './levelColors.ts';

export type ConstructionFinish='concrete'|'brick'|'sand'|'wood'|'steel'|'paint'|'rubber'|'canvas'|'glass'|'paper'|'leaf'|'beacon';
export function constructionFinish(part:string,color:string):ConstructionFinish{
  if(part==='site-dozer-beacons'&&['#ef832d','#f5bd25'].includes(color))return 'beacon';
  if(part==='site-blue-tarp'||part==='site-cement-bags')return 'canvas';
  if(part==='site-blueprint')return 'paper';
  if(part.startsWith('site-office-')&&['#799b4a','#91aa5a','#9bb76a','#b5cb7b'].includes(color))return 'paint';
  if(['#799b4a','#91aa5a','#85985a','#9bb76a','#b5cb7b','#8d9f53'].includes(color))return 'leaf';
  if(['#418ca5','#4b9ab2','#6a8f9b','#3c9ec1','#3489aa'].includes(color))return 'glass';
  if(/cinder-blocks|drain-pipes|foundation|column|floor/.test(part)&&['#d7d3c8','#bab4a5','#aca99e','#b9bebc','#e1d9d0'].includes(color))return 'concrete';
  if(['#687685','#b2b9bc','#8995a1','#b9bebc'].includes(color))return 'steel';
  if(['#35404a','#50565c','#4d5255'].includes(color))return /track|wheel/.test(part)?'rubber':'steel';
  if(['#bb6653','#ce8167','#c87962','#b95f50'].includes(color))return 'brick';
  if(['#d9ac72','#e9c592','#d7b282','#a67c4f','#b38a58','#9a794f','#9f794d','#b88a53','#b48c5d','#b08958'].includes(color))return 'wood';
  if(/sand-/.test(part))return 'sand';
  if(['#d7d3c8','#bab4a5','#aca99e','#e1d9d0'].includes(color))return 'concrete';
  return 'paint';
}

const shapes=new Map<string,BufferGeometry>();
// One bevel segment keeps broad padded faces without wasteful subdivisions.
function economicalBevel(radius:number){const key='round:'+radius;let g=shapes.get(key);if(!g){g=new RoundedBoxGeometry(1,1,1,1,radius);shapes.set(key,g);}return g;}

function sphere(small:boolean){const key=small?'small-sphere':'hero-sphere';let g=shapes.get(key);if(!g){g=new SphereGeometry(1,small?8:14,small?5:8);shapes.set(key,g);}return g;}
export function constructionArtGeometry(piece:Piece,source:BufferGeometry){
  source.computeBoundingBox();const size=source.boundingBox!.getSize(new Vector3()),parameters=(source as BufferGeometry&{parameters?:{segments?:number;radius?:number}}).parameters;
  let geometry:BufferGeometry;
  const unit=[size.x,size.y,size.z].every(n=>Math.abs(n-1)<1e-5);
  if(parameters?.segments&&unit&&(!/foundation|sand-/.test(piece.part)||Math.max(...piece.size)<1.5))geometry=economicalBevel(parameters.radius??.09).clone();
  else if(piece.kind==='ico-detail'){
    geometry=sphere(Math.max(...piece.size)<=.45).clone();geometry.computeBoundingBox();const next=geometry.boundingBox!.getSize(new Vector3());geometry.scale(size.x/next.x,size.y/next.y,size.z/next.z);
  }else geometry=source.clone();
  const p=geometry.attributes.position,n=geometry.attributes.normal,colors=new Float32Array(p.count*3),uv=new Float32Array(p.count*2),base=source.attributes.color,kind=constructionFinish(piece.part,piece.color);
  for(let i=0;i<p.count;i++){
    const v=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],axis=v.indexOf(Math.max(...v)),plane=[0,1,2].filter(a=>a!==axis);
    if(kind==='wood'&&piece.size[plane[0]]>piece.size[plane[1]])plane.reverse();
    uv[i*2]=p.getComponent(i,plane[0])*piece.size[plane[0]]*2;uv[i*2+1]=p.getComponent(i,plane[1])*piece.size[plane[1]]*2;
    const shade=(.94+.06*Math.max(0,n.getY(i)))*(1-.015*(.5+.5*Math.sin(p.getX(i)*8+p.getZ(i)*5)));
    for(let c=0;c<3;c++)colors[i*3+c]=(base&&base.count===p.count?base.getComponent(i,c):1)*shade;
  }
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));geometry.setAttribute('color',new Float32BufferAttribute(colors,3));return geometry;
}

type Maps={color:DataTexture;detail:DataTexture};const maps=new Map<ConstructionFinish,Maps>(),recipes=new Map<string,MeshStandardMaterialParameters>();
function noise(x:number,y:number){let n=Math.imul(x+43,374761393)^Math.imul(y+19,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;}
function textures(kind:ConstructionFinish){
  const old=maps.get(kind);if(old)return old;const size=256,rgb=new Uint8Array(size*size*4),relief=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,n=noise(x,y),coarse=noise(x>>3,y>>3);let color=.97+n*.03,height=.5;
    if(kind==='wood'){const grain=.5+.5*Math.sin((u*25+Math.sin(v*7)*.7)*6.28);color=.85+grain*.11+n*.04;height=.35+grain*.25;}
    if(kind==='canvas'){const weave=(x%4<2?1:0)+(y%4<2?1:0);color=.94+weave*.015+n*.025;height=.35+weave*.13;}
    if(kind==='concrete'||kind==='sand'){color=.89+coarse*.065+n*.045;height=.34+coarse*.2+n*.1;}
    if(kind==='brick'){const fired=.5+.5*Math.sin(u*27+Math.sin(v*17));color=.86+coarse*.055+n*.045+fired*.04;height=.35+coarse*.2+n*.08;}
    if(kind==='paper'){color=.97+n*.03;height=.48+n*.04;}
    if(kind==='leaf'){const vein=.5+.5*Math.cos(u*82+Math.sin(v*6));color=.94+vein*.04+n*.02;height=.4+vein*.15;}
    if(kind==='steel'||kind==='rubber'){color=.94+n*.06;height=.46+n*.08;}
    const k=(y*size+x)*4;for(let c=0;c<3;c++){rgb[k+c]=Math.round(color*255);relief[k+c]=Math.round(height*255);}rgb[k+3]=relief[k+3]=255;
  }
  const color=new DataTexture(rgb,size,size,RGBAFormat),detail=new DataTexture(relief,size,size,RGBAFormat);color.colorSpace=SRGBColorSpace;
  for(const map of[color,detail]){map.wrapS=map.wrapT=RepeatWrapping;map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;}const result={color,detail};maps.set(kind,result);return result;
}
export function constructionSurface(part:string,color:string){
  const kind=constructionFinish(part,color),key=`${kind}:${color}`,old=recipes.get(key);if(old)return old;const t=textures(kind);
  const roughness:Record<ConstructionFinish,number>={concrete:.94,brick:.92,sand:.98,wood:.81,steel:.48,paint:.57,rubber:.95,canvas:.96,glass:.31,paper:1,leaf:.82,beacon:.4};
  const bump:Partial<Record<ConstructionFinish,number>>={concrete:.025,brick:.022,sand:.018,wood:.02,steel:.003,rubber:.006,canvas:.012,paper:.002,leaf:.005};
  const result:MeshStandardMaterialParameters={color:new Color(levelMaterialColor(color)),map:t.color,bumpMap:t.detail,bumpScale:bump[kind]??.0015,roughness:roughness[kind],metalness:kind==='steel'?.4:0,vertexColors:true,envMapIntensity:.35,emissive:kind==='beacon'?new Color('#ffe1a6'):new Color(0),emissiveIntensity:kind==='beacon'?.18:0};recipes.set(key,result);return result;
}
export function releaseConstructionArt(){for(const t of maps.values()){t.color.dispose();t.detail.dispose();}maps.clear();recipes.clear();for(const g of shapes.values())g.dispose();shapes.clear();}
onLevelRelease(level=>{if(level==='construction')releaseConstructionArt();});
