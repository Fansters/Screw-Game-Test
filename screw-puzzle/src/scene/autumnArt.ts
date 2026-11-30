import {Color,DataTexture,Float32BufferAttribute,LinearMipmapLinearFilter,RepeatWrapping,RGBAFormat,SphereGeometry,SRGBColorSpace,Vector3} from 'three';
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js';
import type {BufferGeometry,MeshStandardMaterialParameters} from 'three';
import type {Piece} from './houseModel.ts';
import {onLevelRelease} from './levelModels.ts';
import {levelMaterialColor} from './levelColors.ts';

export type AutumnFinish='wood'|'bark'|'paint'|'painted-wood'|'slate'|'plaster'|'straw'|'cloth'|'iron'|'rubber'|'glass'|'leaf'|'soil'|'grass'|'vegetable';
export function autumnFinish(part:string,color:string):AutumnFinish{
  if(color==='#ffcf4c'&&/lantern|window|engine/.test(part))return 'glass';
  if(color==='#64b6c7')return 'glass';
  if(color==='#353b47')return /wheel/.test(part)?'rubber':'iron';
  if(/tree-trunk/.test(part))return 'bark';
  if(/hay/.test(part))return 'straw';
  if(['#454756','#666477'].includes(color)&&/roof/.test(part))return 'slate';
  if(/sail|rug|sack/.test(part))return 'cloth';
  if(part.startsWith('autumn-barn-'))return 'painted-wood';
  if(/tree-crown/.test(part))return 'leaf';
  if(['#3e782d','#c1d843'].includes(color))return 'leaf';
  if(color==='#8faf34')return 'grass';
  if(part.startsWith('autumn-earth-'))return 'soil';
  if(/pumpkin|vegetable/.test(part))return 'vegetable';
  if(['#89502b','#bf853e'].includes(color))return 'wood';
  if(/mill-course/.test(part))return 'plaster';
  if(/scarecrow/.test(part)&&['#4d8eaf','#c94836'].includes(color))return 'cloth';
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
function sphere(small:boolean){const key=small?'small-sphere':'hero-sphere';let g=shapes.get(key);if(!g){g=new SphereGeometry(1,small?8:14,small?5:8);shapes.set(key,g);}return g;}
export function autumnArtGeometry(piece:Piece,source:BufferGeometry){
  source.computeBoundingBox();const size=source.boundingBox!.getSize(new Vector3()),parameters=(source as BufferGeometry&{parameters?:{segments?:number;radius?:number}}).parameters;
  let geometry:BufferGeometry;
  const unit=[size.x,size.y,size.z].every(n=>Math.abs(n-1)<1e-5);
  if(parameters?.segments&&unit&&(!/earth-|grass-/.test(piece.part)||Math.max(...piece.size)<1.5))geometry=economicalBevel(parameters.radius??.09).clone();
  else if(piece.kind==='ico-detail'){
    geometry=sphere(Math.max(...piece.size)<=.45).clone();geometry.computeBoundingBox();const next=geometry.boundingBox!.getSize(new Vector3());geometry.scale(size.x/next.x,size.y/next.y,size.z/next.z);
  }else geometry=source.clone();
  const p=geometry.attributes.position,n=geometry.attributes.normal,colors=new Float32Array(p.count*3),uv=new Float32Array(p.count*2),base=source.attributes.color,kind=autumnFinish(piece.part,piece.color);
  for(let i=0;i<p.count;i++){
    const v=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],axis=v.indexOf(Math.max(...v)),plane=[0,1,2].filter(a=>a!==axis);
    if(kind==='wood'&&piece.size[plane[0]]>piece.size[plane[1]])plane.reverse();
    uv[i*2]=p.getComponent(i,plane[0])*piece.size[plane[0]]*2;uv[i*2+1]=p.getComponent(i,plane[1])*piece.size[plane[1]]*2;
    const shade=(.93+.07*Math.max(0,n.getY(i)))*(1-.015*(.5+.5*Math.sin(p.getX(i)*8+p.getZ(i)*5)));
    for(let c=0;c<3;c++)colors[i*3+c]=(base&&base.count===p.count?base.getComponent(i,c):1)*shade;
  }
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));geometry.setAttribute('color',new Float32BufferAttribute(colors,3));return geometry;
}

type Maps={color:DataTexture;detail:DataTexture};const maps=new Map<AutumnFinish,Maps>(),recipes=new Map<string,MeshStandardMaterialParameters>();
function noise(x:number,y:number){let n=Math.imul(x+43,374761393)^Math.imul(y+19,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;}
function textures(kind:AutumnFinish){
  const old=maps.get(kind);if(old)return old;const size=256,rgb=new Uint8Array(size*size*4),relief=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,n=noise(x,y),coarse=noise(x>>3,y>>3);let color=.97+n*.03,height=.5;
    if(kind==='wood'){const grain=.5+.5*Math.sin((u*24+Math.sin(v*Math.PI*2)*.6)*Math.PI*2);color=.84+grain*.12+n*.04;height=.35+grain*.24;}
    if(kind==='painted-wood'){const grain=.5+.5*Math.sin((u*31+Math.sin(v*12)*.4)*6.28);color=.94+grain*.035+n*.025;height=.40+grain*.16;}
    if(kind==='cloth'||kind==='straw'){const weave=(x%4<2?1:0)+(y%4<2?1:0);color=.94+weave*.015+n*.025;height=.35+weave*.13;}
    if(kind==='straw'){const fiber=.5+.5*Math.sin(u*230+Math.sin(v*13)*2);color=.85+fiber*.11+n*.04;height=.34+fiber*.28;}
    if(kind==='soil'||kind==='grass'||kind==='plaster'){color=.9+coarse*.055+n*.045;height=.34+coarse*.2+n*.1;}
    if(kind==='bark'){const grain=.5+.5*Math.sin(u*78+Math.sin(v*14)*2);color=.84+grain*.12+n*.04;height=.3+grain*.32;}
    if(kind==='leaf'){const vein=.5+.5*Math.cos(u*Math.PI*24+Math.sin(v*6));color=.94+vein*.04+n*.02;height=.4+vein*.15;}
    if(kind==='iron'||kind==='rubber'){color=.94+n*.06;height=.46+n*.08;}
    const k=(y*size+x)*4;for(let c=0;c<3;c++){rgb[k+c]=Math.round(color*255);relief[k+c]=Math.round(height*255);}rgb[k+3]=relief[k+3]=255;
  }
  const color=new DataTexture(rgb,size,size,RGBAFormat),detail=new DataTexture(relief,size,size,RGBAFormat);color.colorSpace=SRGBColorSpace;
  for(const map of[color,detail]){map.wrapS=map.wrapT=RepeatWrapping;map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;}const result={color,detail};maps.set(kind,result);return result;
}
export function autumnSurface(part:string,color:string){
  const kind=autumnFinish(part,color),key=`${kind}:${color}`,old=recipes.get(key);if(old)return old;const t=textures(kind);
  const roughness:Record<AutumnFinish,number>={wood:.8,bark:.94,paint:.58,'painted-wood':.76,slate:.85,plaster:.93,straw:.96,cloth:.95,iron:.49,rubber:.96,glass:.32,leaf:.82,soil:.98,grass:.96,vegetable:.63};
  const bump:Partial<Record<AutumnFinish,number>>={wood:.019,'painted-wood':.009,bark:.025,slate:.015,plaster:.015,straw:.014,cloth:.01,leaf:.006,grass:.014,soil:.025,rubber:.005};
  const result:MeshStandardMaterialParameters={color:new Color(levelMaterialColor(color)),map:t.color,bumpMap:t.detail,bumpScale:bump[kind]??.0015,roughness:roughness[kind],metalness:kind==='iron'?.4:0,vertexColors:true,envMapIntensity:.35,emissive:kind==='glass'&&color==='#ffcf4c'?new Color('#ffe1a6'):new Color(0),emissiveIntensity:kind==='glass'&&color==='#ffcf4c'?.18:0};recipes.set(key,result);return result;
}
export function releaseAutumnArt(){for(const t of maps.values()){t.color.dispose();t.detail.dispose();}maps.clear();recipes.clear();for(const g of shapes.values())g.dispose();shapes.clear();}
onLevelRelease(level=>{if(level==='autumn')releaseAutumnArt();});
