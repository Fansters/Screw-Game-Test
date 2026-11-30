import {Color,DataTexture,Float32BufferAttribute,IcosahedronGeometry,LinearMipmapLinearFilter,Matrix4,Object3D,RepeatWrapping,RGBAFormat,SphereGeometry,SRGBColorSpace,Vector3} from 'three';
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js';
import type {BufferGeometry,MeshStandardMaterialParameters} from 'three';
import type {Piece} from './houseModel.ts';
import type {Screw} from '../game/types.ts';
import {onLevelRelease} from './levelModels.ts';
import {geometryFor} from './geometry.ts';
import {levelMaterialColor} from './levelColors.ts';

export type OasisFinish='sandstone'|'sand'|'cloth'|'wood'|'rope'|'pottery'|'gold'|'leaf'|'fur'|'water'|'waterfall'|'glass';
export function oasisFinish(part:string,color:string):OasisFinish{
  if(color==='#fff5aa')return 'glass';
  if(color==='#ffc23d')return 'gold';
  if(['#61a832','#85b333','#4a942b','#79b937','#7caa39'].includes(color))return 'leaf';
  if(part==='oasis-waterfall')return 'waterfall';
  if(part==='oasis-pool-water')return 'water';
  if(/rope/.test(part))return 'rope';
  if(/cloth|tent-roof|tent-door|tent-back|rug|cushion|pillow|saddle|roll/.test(part))return 'cloth';
  if(/camel|meerkat|fennec|sleeping-fox/.test(part)&&!['#af7342','#8d6234'].includes(color))return 'fur';
  if(/jug|cactus-pot/.test(part))return 'pottery';
  if(/palm-trunk|post|pole|ridge|crossbar|crate|chest|sign|tent-deck/.test(part))return 'wood';
  if(/paving|foundation/.test(part)&&['#f4c474','#ffdb94','#c8784d'].includes(color))return 'sand';
  if(/ivy|fronds|cactus|reeds|flowers|lotus/.test(part))return 'leaf';
  return 'sandstone';
}

const shapes=new Map<string,BufferGeometry>();
function chamfer(radius:number){
  const key='chamfer:'+radius,old=shapes.get(key);if(old)return old;
  const points:Vector3[]=[],inner=.5-radius;
  for(let axis=0;axis<3;axis++)for(const face of[-1,1])for(const a of[-1,1])for(const b of[-1,1]){const v=[0,0,0],other=[0,1,2].filter(i=>i!==axis);v[axis]=face*.5;v[other[0]]=a*inner;v[other[1]]=b*inner;points.push(new Vector3(...v));}
  const geometry=new ConvexGeometry(points),p=geometry.attributes.position,n=geometry.attributes.normal,v=new Vector3();
  for(let i=0;i<p.count;i++){v.set(Math.sign(p.getX(i))*Math.max(0,Math.abs(p.getX(i))-inner),Math.sign(p.getY(i))*Math.max(0,Math.abs(p.getY(i))-inner),Math.sign(p.getZ(i))*Math.max(0,Math.abs(p.getZ(i))-inner)).normalize();n.setXYZ(i,v.x,v.y,v.z);}shapes.set(key,geometry);return geometry;
}
function orb(hero:boolean){const key=hero?'hero':'small';let g=shapes.get(key);if(!g){g=new SphereGeometry(1,hero?16:10,hero?10:6);shapes.set(key,g);}return g;}
export function oasisArtGeometry(piece:Piece,source:BufferGeometry){
  source.computeBoundingBox();const bounds=source.boundingBox!,size=bounds.getSize(new Vector3()),parameters=(source as BufferGeometry&{parameters?:{segments?:number;radius?:number}}).parameters;
  let geometry:BufferGeometry;
  if(parameters?.segments&&[size.x,size.y,size.z].every(v=>Math.abs(v-1)<1e-5)&&piece.part!=='oasis-foundation')geometry=chamfer(parameters.radius??.085).clone();
  else if(piece.kind==='ico-detail'){
    geometry=orb(Math.max(...piece.size)>.28).clone();geometry.computeBoundingBox();const next=geometry.boundingBox!.getSize(new Vector3());geometry.scale(size.x/next.x,size.y/next.y,size.z/next.z);
  }else geometry=source.clone();
  const p=geometry.attributes.position,n=geometry.attributes.normal,uv=new Float32Array(p.count*2),colors=new Float32Array(p.count*3),kind=oasisFinish(piece.part,piece.color),base=source.attributes.color;
  for(let i=0;i<p.count;i++){
    const normal=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],axis=normal.indexOf(Math.max(...normal)),plane=[0,1,2].filter(a=>a!==axis);
    if(kind==='wood'&&piece.size[plane[0]]>piece.size[plane[1]])plane.reverse();
    uv[i*2]=p.getComponent(i,plane[0])*piece.size[plane[0]]*2;uv[i*2+1]=p.getComponent(i,plane[1])*piece.size[plane[1]]*2;
    const shade=(.94+.06*Math.max(0,n.getY(i)))*(1-.025*(.5+.5*Math.sin(p.getX(i)*7+p.getZ(i)*5)));
    for(let c=0;c<3;c++)colors[i*3+c]=(base&&base.count===p.count?base.getComponent(i,c):1)*shade;
  }
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));geometry.setAttribute('color',new Float32BufferAttribute(colors,3));return geometry;
}

/** Shallow pebble/gravel clusters sit on clear sand, owned by their floor panel.
 * Keep them outside every fixing's extraction corridor and existing prop bounds. */
export function oasisSmallDetails(pieces:readonly Piece[],screws:readonly Screw[]):Piece[]{
  const result:Piece[]=[],basePieces=new Map<string,Piece>(),matrix=new Matrix4(),transform=new Object3D();
  for(const p of pieces)if(/^oasis-paving-/.test(p.part)&&p.size[1]>.2)basePieces.set(p.part,p);
  const solids=pieces.filter(p=>!basePieces.has(p.part)||p.size[1]<.2).map(p=>{const g=geometryFor(p);g.computeBoundingBox();transform.position.set(...p.position);transform.scale.set(...p.size);transform.rotation.set(...(p.rotation??[0,0,0]));transform.updateMatrix();matrix.copy(transform.matrix);return g.boundingBox!.clone().applyMatrix4(matrix);});
  const pebbleKey='pebble';if(!shapes.has(pebbleKey))shapes.set(pebbleKey,new IcosahedronGeometry(1,0));
  let index=0;
  for(const floor of basePieces.values())for(let i=0;i<20;i++){
    const x=floor.position[0]+Math.sin(i*18.7+index*2.1)*floor.size[0]*.43,z=floor.position[2]+Math.cos(i*12.1+index*3.7)*floor.size[2]*.43,y=floor.position[1]+floor.size[1]/2;
    const point=new Vector3(x,y+.07,z),r=.065+.035*((i%3)/2);
    if(solids.some(b=>b.clone().expandByScalar(.10).containsPoint(point)))continue;
    if(screws.some(s=>{const a=new Vector3(...s.position),b=a.clone().addScaledVector(new Vector3(...s.normal),.35),d=b.clone().sub(a),t=Math.max(0,Math.min(1,point.clone().sub(a).dot(d)/d.lengthSq()));return point.distanceTo(a.addScaledVector(d,t))<.4;}))continue;
    result.push({part:floor.part,kind:'ico',geometry:shapes.get(pebbleKey),position:[x,y+.027,z],size:[r,.035,r*.7],rotation:[0,i*1.8,0],color:i%2?'#f9d9a0':'#e5a464'});
    if(index%3===0)for(let leaf=0;leaf<3;leaf++)result.push({part:floor.part,kind:'ico-detail',geometry:orb(false),position:[x+.055+(leaf-1)*.023,y+.065,z+.04],size:[.022,.075,.018],rotation:[(leaf-1)*.27,leaf*1.4,(leaf-1)*.34],color:leaf%2?'#85b333':'#61a832'});
    if(index%7===0)for(let stone=0;stone<2;stone++)result.push({part:floor.part,kind:'ico',geometry:shapes.get(pebbleKey),position:[x-.09-stone*.045,y+.014,z+.035*stone],size:[.035,.02,.03],color:'#c8784d'});
    index++;
  }
  return result;
}

type Maps={color:DataTexture;detail:DataTexture};const maps=new Map<OasisFinish,Maps>(),recipes=new Map<string,MeshStandardMaterialParameters>();
function noise(x:number,y:number){let n=Math.imul(x+73,374761393)^Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;}
function textures(kind:OasisFinish){
  const old=maps.get(kind);if(old)return old;const size=256,rgb=new Uint8Array(size*size*4),relief=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,n=noise(x,y),coarse=noise(x>>3,y>>3);let value=.97+n*.03,height=.5;
    if(kind==='sandstone'||kind==='sand'){const stratum=.5+.5*Math.sin(v*28+Math.sin(u*13)*.7);value=.88+coarse*.055+n*.04+stratum*.025;height=.32+coarse*.18+n*.1;}
    if(kind==='wood'){const grain=.5+.5*Math.sin((u*21+Math.sin(v*6)*.7)*6.28);value=.85+grain*.11+n*.04;height=.35+grain*.25;}
    if(kind==='cloth'||kind==='rope'){const weave=(x%4<2?1:0)+(y%4<2?1:0);value=.92+weave*.025+n*.025;height=.35+weave*.13;}
    if(kind==='pottery'){const bands=.5+.5*Math.sin(v*170);value=.92+bands*.05+n*.025;height=.45+bands*.07;}
    if(kind==='fur'){value=.94+n*.035+.025*Math.sin(u*150+v*8);height=.46+n*.08;}
    if(kind==='leaf'){const vein=.5+.5*Math.cos(u*82+Math.sin(v*13));value=.93+vein*.045+n*.025;height=.4+vein*.12;}
    if(kind==='water'||kind==='waterfall'){const ripple=.5+.5*Math.sin((kind==='water'?u*17+Math.sin(v*19)*.45:u*25+Math.sin(v*12)*.3)*6.28);value=.88+ripple*.1;height=.45+ripple*.10;}
    const k=(y*size+x)*4;for(let c=0;c<3;c++){rgb[k+c]=Math.round(value*255);relief[k+c]=Math.round(height*255);}rgb[k+3]=relief[k+3]=255;
  }
  const color=new DataTexture(rgb,size,size,RGBAFormat),detail=new DataTexture(relief,size,size,RGBAFormat);color.colorSpace=SRGBColorSpace;
  for(const t of[color,detail]){t.wrapS=t.wrapT=RepeatWrapping;t.generateMipmaps=true;t.minFilter=LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;}const result={color,detail};maps.set(kind,result);return result;
}
export function oasisSurface(part:string,color:string){
  const kind=oasisFinish(part,color),key=`${kind}:${color}`,old=recipes.get(key);if(old)return old;const t=textures(kind);
  const roughness:Record<OasisFinish,number>={sandstone:.92,sand:.97,cloth:.96,wood:.82,rope:.94,pottery:.63,gold:.34,leaf:.8,fur:.87,water:.25,waterfall:.32,glass:.32};
  const bump:Partial<Record<OasisFinish,number>>={sandstone:.025,sand:.015,cloth:.01,wood:.019,rope:.009,pottery:.007,leaf:.005,fur:.004,water:.006,waterfall:.006};
  const result:MeshStandardMaterialParameters={color:new Color(levelMaterialColor(color)),map:t.color,bumpMap:t.detail,bumpScale:bump[kind]??.001,roughness:roughness[kind],metalness:kind==='gold'?.3:0,vertexColors:true,envMapIntensity:.35,emissive:new Color(kind==='glass'?'#ffcc74':'#000000'),emissiveIntensity:kind==='glass'?.22:0};recipes.set(key,result);return result;
}
export function releaseOasisArt(){for(const t of maps.values()){t.color.dispose();t.detail.dispose();}maps.clear();recipes.clear();for(const g of shapes.values())g.dispose();shapes.clear();}
onLevelRelease(level=>{if(level==='oasis')releaseOasisArt();});
