import { Box3, Color, DataTexture, Euler, Float32BufferAttribute, IcosahedronGeometry, LinearMipmapLinearFilter, Matrix4, Quaternion, RepeatWrapping, RGBAFormat, SphereGeometry, SRGBColorSpace, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { BufferGeometry, MeshStandardMaterialParameters } from 'three';
import type { Piece } from './houseModel.ts';
import { onLevelRelease } from './levelModels.ts';
import { levelMaterialColor } from './levelColors.ts';
import { geometryFor } from './geometry.ts';

export type SakuraFinish = 'wood'|'bamboo'|'stone'|'fabric'|'petal'|'tile'|'lacquer'|'metal'|'water'|'porcelain'|'paper'|'leaf';
export function sakuraFinish(part:string,color:string):SakuraFinish {
 if(/^sakura-pond-/.test(part))return 'water';
 if(color==='#e9b643' && /finial|roof|lamp-cap|lucky-cat|plaque/.test(part))return 'metal';
 if(/noren|cushion|banner|umbrella|rickshaw-seat|rickshaw-canopy/.test(part)&& !['#885331','#e9b643'].includes(color))return 'fabric';
 if(['#f48fc1','#ffb4d6','#ffe0ec'].includes(color))return 'petal';
 if(['#b5aec4','#d8cedc'].includes(color))return 'stone';
 if(['#885331','#bd8b50'].includes(color))return 'wood';
 if(/bamboo|fence/.test(part) && ['#4a9643','#e9b643','#bfd65e'].includes(color))return 'bamboo';
 if(['#555787','#797aa9'].includes(color))return 'tile';
 if(/lantern-string|pagoda-front|tea-side/.test(part)&&color==='#fff0cf')return 'paper';
 if(['#d93944','#f45b69'].includes(color))return 'lacquer';
 if(['#fff5e5','#fff0cf'].includes(color))return 'porcelain';
 return 'leaf';
}

/** Render-only refinements. Original solids, mounting faces and save/layout
 * inputs remain authoritative. No source geometry is edited or retained. */
export function sakuraArtGeometry(piece:Piece,source:BufferGeometry) {
 let geometry:BufferGeometry;
 const blossom=piece.part.endsWith('-crown')&&piece.part.startsWith('sakura-tree-');
 const pink=['#f48fc1','#ffb4d6'].includes(piece.color);
 const cloud=blossom&&pink&&Math.max(...piece.size)>.2;
 if(cloud){
  geometry=new SphereGeometry(1,12,6);
  source.computeBoundingBox();geometry.computeBoundingBox();
  const oldSize=source.boundingBox!.getSize(new Vector3()),newSize=geometry.boundingBox!.getSize(new Vector3());
  geometry.scale(oldSize.x/newSize.x,oldSize.y/newSize.y,oldSize.z/newSize.z);
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),angle=Math.atan2(z,x);
   // Slightly irregular petal-cloud lobes, retaining the top mounting pole.
   const f=1-.055*(1-y*y)*(.5+.5*Math.sin(angle*5+y*3));
   p.setXYZ(i,x*f,y,z*f);
  }
  geometry.computeVertexNormals();
 }else if(piece.part.startsWith('sakura-pond-rock-')){
  geometry=new IcosahedronGeometry(1,3);
  source.computeBoundingBox();geometry.computeBoundingBox();
  const oldSize=source.boundingBox!.getSize(new Vector3()),newSize=geometry.boundingBox!.getSize(new Vector3());
  geometry.scale(oldSize.x/newSize.x,oldSize.y/newSize.y,oldSize.z/newSize.z);
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x);
   const f=.98-.025*(.5+.5*Math.sin(a*5+y*4));
   p.setXYZ(i,x*f,y,z*f);
  }
  geometry.computeVertexNormals();
 }else if(/sakura-(rickshaw-seat|pagoda-cushion-)/.test(piece.part)){
  geometry=new RoundedBoxGeometry(1,1,1,1,.16);
  source.computeBoundingBox();const size=source.boundingBox!.getSize(new Vector3());
  geometry.scale(size.x,size.y,size.z);
 }else geometry=source.clone();
 const p=geometry.attributes.position,n=geometry.attributes.normal;
 if(blossom&&pink&&!cloud){
  const axis=piece.size[1]>piece.size[2]?1:2;
  for(let i=0;i<p.count;i++){
   const tip=p.getComponent(i,axis),cross=p.getX(i);
   if(tip>.65)p.setComponent(i,axis,tip-.18*((tip-.65)/.35)**2*Math.exp(-cross*cross*18));
  }
  geometry.computeVertexNormals();
 }
 const colors=new Float32Array(p.count*3),uv=new Float32Array(p.count*2);
 const finish=sakuraFinish(piece.part,piece.color),base=source.attributes.color;
 geometry.computeBoundingBox();const extent=geometry.boundingBox!.getSize(new Vector3()).toArray().map((v,i)=>v*piece.size[i]);
 for(let i=0;i<p.count;i++){
  const normal=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))];
  const axis=normal.indexOf(Math.max(...normal));
  const plane=[0,1,2].filter(a=>a!==axis);
  // Longitudinal grain follows each individual beam, not the entire island.
  if(['wood','bamboo'].includes(finish)&&extent[plane[0]]>extent[plane[1]])plane.reverse();
  uv[i*2]=p.getComponent(i,plane[0])*piece.size[plane[0]]*2;
  uv[i*2+1]=p.getComponent(i,plane[1])*piece.size[plane[1]]*2;
  const underside=.88+.12*Math.max(0,n.getY(i));
  const variation=1-.025*(.5+.5*Math.sin(p.getX(i)*7+p.getZ(i)*4));
  const shade=underside*variation;
  for(let c=0;c<3;c++)colors[i*3+c]=(base&&base.count===p.count?base.getComponent(i,c):1)*shade;
 }
 geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
 geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
 return geometry;
}

/** Approximate local contact occlusion, baked only against the same owner.
 * No shadows from a removable neighbour are permanently painted on a part. */
export function sakuraContactPainter(pieces:readonly Piece[]){
 const matrix=new Matrix4(),rotation=new Quaternion(),byPart=new Map<string,{piece:Piece;bounds:Box3}[]>();
 for(const piece of pieces){
  const g=geometryFor(piece);if(!g.boundingBox)g.computeBoundingBox();
  rotation.setFromEuler(new Euler(...(piece.rotation??[0,0,0])));
  matrix.compose(new Vector3(...piece.position),rotation,new Vector3(...piece.size));
  const bounds=g.boundingBox!.clone().applyMatrix4(matrix),size=bounds.getSize(new Vector3());
  if(size.x*size.y*size.z<.00004)continue;
  const entries=byPart.get(piece.part)??[];entries.push({piece,bounds});byPart.set(piece.part,entries);
 }
 const point=new Vector3(),closest=new Vector3(),normal=new Vector3(),direction=new Vector3(),center=new Vector3();
 return (piece:Piece,geometry:BufferGeometry)=>{
  geometry.computeBoundingBox();geometry.boundingBox!.getCenter(center);
  const radius=Math.min(.22,Math.max(.08,geometry.boundingBox!.getSize(new Vector3()).length()*.13));
  const nearby=(byPart.get(piece.part)??[]).filter(p=>p.piece!==piece)
   .map(p=>({bounds:p.bounds,d:p.bounds.distanceToPoint(center)})).sort((a,b)=>a.d-b.d).slice(0,8);
  if(!nearby.length)return;
  const p=geometry.attributes.position,n=geometry.attributes.normal,c=geometry.attributes.color;
  for(let i=0;i<p.count;i++){
   point.fromBufferAttribute(p,i);normal.fromBufferAttribute(n,i);point.addScaledVector(normal,.006);
   let shade=1;
   for(const other of nearby){
    other.bounds.clampPoint(point,closest);direction.copy(closest).sub(point);const distance=direction.length();
    if(distance>=radius)continue;
    const facing=distance<.00001?.75:Math.max(0,normal.dot(direction)/distance);
    shade-=.25*facing*(1-distance/radius)**2;
   }
   shade=Math.max(.63,shade);
   c.setXYZ(i,c.getX(i)*shade,c.getY(i)*shade,c.getZ(i)*shade);
  }
 };
}

type SurfaceMaps={color:DataTexture;detail:DataTexture};
const maps=new Map<SakuraFinish,SurfaceMaps>();
const recipes=new Map<string,MeshStandardMaterialParameters>();
const noise=(x:number,y:number)=>{let n=Math.imul(x+131,374761393)^Math.imul(y+29,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;};
function surfaceMaps(kind:SakuraFinish){
 const found=maps.get(kind);if(found)return found;
 const size=256,color=new Uint8Array(size*size*4),height=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,grain=noise(x,y),coarse=noise(x>>3,y>>3);
  let value=.8+grain*.2,relief=.45+grain*.1;
  if(kind==='wood'||kind==='bamboo'){
   const bends=Math.sin(v*Math.PI*2)*.8+Math.sin(v*Math.PI*6)*.2;
   const streak=.5+.5*Math.sin((u*34+bends)*Math.PI*2);
   value=.83+streak*.12+grain*.05;relief=.35+streak*.3+grain*.035;
  }else if(kind==='stone'){
   value=.88+coarse*.08+grain*.04;relief=.35+coarse*.22+grain*.12;
  }else if(kind==='fabric'){
   const weave=(x%4<2?1:0)+(y%4<2?1:0);
   value=.92+weave*.025+grain*.03;relief=.35+weave*.12;
  }else if(kind==='petal'){
   const veins=.5+.5*Math.sin(u*70+Math.sin(v*8)*3);
   value=.95+veins*.035+grain*.015;relief=.45+veins*.08;
  }else if(kind==='tile'||kind==='lacquer'){
   value=.96+grain*.04;relief=.49+coarse*.015+grain*.01;
  }else if(kind==='paper'){
   value=.96+grain*.04;relief=.45+grain*.08;
  }else{value=.98+grain*.02;relief=.5+grain*.01;}
  const k=(y*size+x)*4;
  for(let c=0;c<3;c++){color[k+c]=Math.round(value*255);height[k+c]=Math.round(relief*255);}
  color[k+3]=height[k+3]=255;
 }
 const map=new DataTexture(color,size,size,RGBAFormat),detail=new DataTexture(height,size,size,RGBAFormat);
 map.colorSpace=SRGBColorSpace;
 for(const texture of[map,detail]){texture.wrapS=texture.wrapT=RepeatWrapping;texture.generateMipmaps=true;texture.minFilter=LinearMipmapLinearFilter;texture.anisotropy=4;texture.needsUpdate=true;}
 const result={color:map,detail};maps.set(kind,result);return result;
}
export function sakuraSurface(part:string,color:string):MeshStandardMaterialParameters {
 const kind=sakuraFinish(part,color),key=`${kind}:${color}:${/lamp|lantern-string/.test(part)}`;
 const found=recipes.get(key);if(found)return found;
 const texture=surfaceMaps(kind);
 const roughness:Record<SakuraFinish,number>={wood:.77,bamboo:.6,stone:.92,fabric:.94,petal:.79,tile:.34,lacquer:.4,metal:.25,water:.2,porcelain:.4,paper:.87,leaf:.7};
 const bump:Partial<Record<SakuraFinish,number>>={wood:.022,bamboo:.012,stone:.035,fabric:.012,petal:.006,tile:.006,lacquer:.003,paper:.008};
 const glowing=/sakura-(lamp-|lantern-string)/.test(part)&&color==='#fff0cf';
 const result:MeshStandardMaterialParameters={color:new Color(levelMaterialColor(color)),map:texture.color,bumpMap:texture.detail,bumpScale:bump[kind]??.002,roughness:roughness[kind],metalness:kind==='metal'?.68:0,envMapIntensity:kind==='metal'?.85:.38,vertexColors:true,
  emissive:glowing?new Color('#ffc46e'):new Color(0),emissiveIntensity:glowing?.55:0};
 recipes.set(key,result);return result;
}
export function releaseSakuraArt(){for(const m of maps.values()){m.color.dispose();m.detail.dispose();}maps.clear();recipes.clear();}
onLevelRelease(level=>{if(level==='sakura')releaseSakuraArt();});
