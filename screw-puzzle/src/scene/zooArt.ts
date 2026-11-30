import {BufferGeometry,Color,CylinderGeometry,DataTexture,Float32BufferAttribute,LinearMipmapLinearFilter,Matrix4,RepeatWrapping,RGBAFormat,SphereGeometry,SRGBColorSpace,Vector3} from 'three';
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js';
import type {MeshStandardMaterialParameters} from 'three';
import type {Piece} from './houseModel.ts';
import {onLevelRelease} from './levelModels.ts';
import {levelMaterialColor} from './levelColors.ts';

export type ZooFinish='stone'|'wood'|'bark'|'leaf'|'fur'|'feather'|'cloth'|'water'|'waterfall'|'metal'|'paint'|'glass'|'soil';
export function zooFinish(part:string,color:string):ZooFinish{
  if(color==='#fff1a0')return 'glass';
  if(['#55c8ce','#b4ede2','#adede6'].includes(color)&&/pool-water|stream|cascade/.test(part))return /cascade/.test(part)?'waterfall':'water';
  if(['#b88653','#d9ad72','#8d603d'].includes(color))return /tree-/.test(part)?'bark':'wood';
  if(color==='#466168')return 'metal';
  if(['#6fa94d','#39845e','#9ec958'].includes(color))return /gate-/.test(part)?'paint':'leaf';
  if(/lion|giraffe/.test(part)&&!part.includes('feeding'))return 'fur';
  if(/flamingo/.test(part)&&!part.includes('feeding'))return 'feather';
  if(/banner|flag|ticket-awning/.test(part))return 'cloth';
  if(/foundation|grass|paving/.test(part)&&['#f2d9ac','#e3cfac','#c5b395'].includes(color))return 'soil';
  if(['#b95146','#cb6454','#9c76b9'].includes(color))return 'paint';
  return 'stone';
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
function leafShape(){
  const old=shapes.get('leaf');if(old)return old;
  const p=[0,1,0,0,-1,0],indices:number[]=[];
  for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.92:1;p.push(Math.sin(a)*r,0,Math.cos(a)*r);}
  for(let i=0;i<8;i++){const a=i+2,b=(i+1)%8+2;indices.push(0,a,b,1,b,a);}
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setIndex(indices);g.computeVertexNormals();shapes.set('leaf',g);return g;
}
// Zoo bakes rotations/scales into some primitive buffers. Reconstruct their
// linear basis from corresponding canonical vertices before simplifying them;
// replacing a baked limb/leaf with an origin-sized primitive changes the model.
const bases=new WeakMap<BufferGeometry,Matrix4>();
function authoredBasis(source:BufferGeometry,canonical:BufferGeometry,targets:Vector3[]){
  const old=bases.get(source);if(old)return old;
  const p=canonical.attributes.position,s=source.attributes.position;
  const a:Vector3[]=[],b:Vector3[]=[];
  for(const target of targets){let index=0,distance=Infinity;for(let i=0;i<p.count;i++){const d=new Vector3().fromBufferAttribute(p,i).distanceToSquared(target);if(d<distance){distance=d;index=i;}}a.push(new Vector3().fromBufferAttribute(p,index));b.push(new Vector3().fromBufferAttribute(s,index));}
  const basis=new Matrix4().makeBasis(...b as [Vector3,Vector3,Vector3]).multiply(new Matrix4().makeBasis(...a as [Vector3,Vector3,Vector3]).invert());bases.set(source,basis);return basis;
}
function sphereBasis(source:BufferGeometry){
  const params=(source as SphereGeometry).parameters,key=`sphere-source:${params.widthSegments}:${params.heightSegments}`;let canonical=shapes.get(key);if(!canonical){canonical=new SphereGeometry(1,params.widthSegments,params.heightSegments);shapes.set(key,canonical);}return authoredBasis(source,canonical,[new Vector3(1,0,0),new Vector3(0,1,0),new Vector3(0,0,1)]);
}
export function zooArtGeometry(piece:Piece,source:BufferGeometry){
  source.computeBoundingBox();const size=source.boundingBox!.getSize(new Vector3()),parameters=(source as BufferGeometry&{parameters?:{segments?:number;radius?:number}}).parameters;
  let geometry:BufferGeometry;
  const unit=[size.x,size.y,size.z].every(n=>Math.abs(n-1)<1e-5);
  if(parameters?.segments&&unit&&(!/foundation|terrain/.test(piece.part)||Math.max(...piece.size)<1.5))geometry=economicalBevel(parameters.radius??.09).clone();
  else if(piece.kind==='ico'&&source.type==='SphereGeometry')geometry=leafShape().clone().applyMatrix4(sphereBasis(source));
  else if(piece.kind==='cylinder'&&source.type==='CylinderGeometry'){
    const params=(source as CylinderGeometry).parameters;
    if(params.radiusTop===1&&params.radiusBottom===1&&params.height===1){let g=shapes.get('cylinder'),canonical=shapes.get('cylinder-source');if(!g){g=new CylinderGeometry(1,1,1,12);shapes.set('cylinder',g);}if(!canonical){canonical=new CylinderGeometry(1,1,1,params.radialSegments);shapes.set('cylinder-source',canonical);}geometry=g.clone().applyMatrix4(authoredBasis(source,canonical,[new Vector3(1,.5,0),new Vector3(0,.5,0),new Vector3(0,.5,1)]));}else geometry=source.clone();
  }else if(piece.kind==='ico-detail'){
    geometry=sphere(Math.max(...piece.size)<=.35).clone();
    if(source.type==='SphereGeometry')geometry.applyMatrix4(sphereBasis(source));
    else{geometry.computeBoundingBox();const next=geometry.boundingBox!.getSize(new Vector3());geometry.scale(size.x/next.x,size.y/next.y,size.z/next.z);}
  }else geometry=source.clone();
  const p=geometry.attributes.position,n=geometry.attributes.normal,colors=new Float32Array(p.count*3),uv=new Float32Array(p.count*2),base=source.attributes.color,kind=zooFinish(piece.part,piece.color);
  for(let i=0;i<p.count;i++){
    const v=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],axis=v.indexOf(Math.max(...v)),plane=[0,1,2].filter(a=>a!==axis);
    if(kind==='wood'&&piece.size[plane[0]]>piece.size[plane[1]])plane.reverse();
    uv[i*2]=p.getComponent(i,plane[0])*piece.size[plane[0]]*2;uv[i*2+1]=p.getComponent(i,plane[1])*piece.size[plane[1]]*2;
    const shade=(.93+.07*Math.max(0,n.getY(i)))*(1-.015*(.5+.5*Math.sin(p.getX(i)*8+p.getZ(i)*5)));
    for(let c=0;c<3;c++)colors[i*3+c]=(base&&base.count===p.count?base.getComponent(i,c):1)*shade;
  }
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));geometry.setAttribute('color',new Float32BufferAttribute(colors,3));return geometry;
}

type Maps={color:DataTexture;detail:DataTexture};const maps=new Map<ZooFinish,Maps>(),recipes=new Map<string,MeshStandardMaterialParameters>();
function noise(x:number,y:number){let n=Math.imul(x+43,374761393)^Math.imul(y+19,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;}
function textures(kind:ZooFinish){
  const old=maps.get(kind);if(old)return old;const size=256,rgb=new Uint8Array(size*size*4),relief=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,n=noise(x,y),coarse=noise(x>>3,y>>3);let color=.97+n*.03,height=.5;
    if(kind==='wood'||kind==='bark'){const grain=.5+.5*Math.sin(u*(kind==='bark'?78:150)+Math.sin(v*13)*1.6);color=.86+grain*.1+n*.04;height=.32+grain*.27;}
    if(kind==='cloth'){const weave=(x%4<2?1:0)+(y%4<2?1:0);color=.94+weave*.015+n*.025;height=.35+weave*.13;}
    if(kind==='stone'||kind==='soil'){color=.90+coarse*.055+n*.045;height=.34+coarse*.2+n*.1;}
    if(kind==='fur'||kind==='feather'){const nap=.5+.5*Math.sin(u*(kind==='fur'?190:95)+Math.sin(v*20));color=.95+nap*.03+n*.02;height=.46+nap*.08;}
    if(kind==='leaf'){const vein=.5+.5*Math.cos(u*76+Math.sin(v*6));color=.94+vein*.04+n*.02;height=.4+vein*.15;}
    if(kind==='water'||kind==='waterfall'){const wave=.5+.5*Math.sin(u*125+Math.sin(v*18)*1.5);color=.91+wave*.08;height=.45+wave*.1;}
    const k=(y*size+x)*4;for(let c=0;c<3;c++){rgb[k+c]=Math.round(color*255);relief[k+c]=Math.round(height*255);}rgb[k+3]=relief[k+3]=255;
  }
  const color=new DataTexture(rgb,size,size,RGBAFormat),detail=new DataTexture(relief,size,size,RGBAFormat);color.colorSpace=SRGBColorSpace;
  for(const map of[color,detail]){map.wrapS=map.wrapT=RepeatWrapping;map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;}const result={color,detail};maps.set(kind,result);return result;
}
export function zooSurface(part:string,color:string){
  const kind=zooFinish(part,color),key=`${kind}:${color}`,old=recipes.get(key);if(old)return old;const t=textures(kind);
  const roughness:Record<ZooFinish,number>={stone:.94,wood:.82,bark:.95,leaf:.81,fur:.88,feather:.79,cloth:.96,water:.25,waterfall:.32,metal:.48,paint:.6,glass:.32,soil:.98};
  const bump:Partial<Record<ZooFinish,number>>={stone:.022,wood:.02,bark:.025,leaf:.005,fur:.004,feather:.004,cloth:.011,water:.006,waterfall:.006,soil:.02};
  const result:MeshStandardMaterialParameters={color:new Color(levelMaterialColor(color)),map:t.color,bumpMap:t.detail,bumpScale:bump[kind]??.0015,roughness:roughness[kind],metalness:kind==='metal'?.4:0,vertexColors:true,envMapIntensity:.35,emissive:kind==='glass'?new Color('#ffe6a6'):new Color(0),emissiveIntensity:kind==='glass'?.30:0};recipes.set(key,result);return result;
}
export function releaseZooArt(){for(const t of maps.values()){t.color.dispose();t.detail.dispose();}maps.clear();recipes.clear();for(const g of shapes.values())g.dispose();shapes.clear();}
onLevelRelease(level=>{if(level==='zoo')releaseZooArt();});
