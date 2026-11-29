import {BoxGeometry,Color,DataTexture,Float32BufferAttribute,LinearMipmapLinearFilter,RepeatWrapping,RGBAFormat,SphereGeometry,SRGBColorSpace,Vector3} from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {BufferGeometry,MeshStandardMaterialParameters} from 'three';
import type {Piece} from './houseModel.ts';
import {onLevelRelease} from './levelModels.ts';
import {levelMaterialColor} from './levelColors.ts';

export type DesertFinish='sandstone'|'asphalt'|'plaster'|'wood'|'enamel'|'chrome'|'rubber'|'cloth'|'cactus'|'glass';
export function desertFinish(part:string,color:string):DesertFinish {
  if(part==='desert-motel-sign'&&color==='#ffc546')return 'glass';
  if(/sand-|bedrock|mesa|boulder/.test(part))return 'sandstone';
  if(/road-/.test(part)&&color==='#505360')return 'asphalt';
  if(/cactus|succulent/.test(part))return 'cactus';
  if(/wheel|tire/.test(part)&&['#3d4650','#53555a','#4d5157'].includes(color))return 'rubber';
  if(['#6a7176','#b9b5ac'].includes(color))return 'chrome';
  if(/awning|car-seat/.test(part))return 'cloth';
  if(/crate|fence|bench|utility-pole|route-sign|luggage/.test(part)&&['#b67941','#d39b55','#e1ac6b','#817561','#9d653c','#b7824f','#c5915c','#94613c','#a46a39','#654d39','#966343','#9c633c','#ae7345'].includes(color))return 'wood';
  if(/window|lamp|beacon/.test(part)&&['#f9b948','#ffc546','#e95f4c'].includes(color))return 'glass';
  if(/shop-wall|sidewalk|shop-roof|shop-floor/.test(part))return 'plaster';
  return 'enamel';
}

// The route badge is cosmetic. Its physical backing, screw, old solid outline
// and saved layout remain unchanged; only the second rendered numeral changes.
export function desertRenderPiece(p:Piece,routeCenterX:number){
  const x=p.position[0]-routeCenterX;
  return !(p.part==='desert-route-sign'&&p.color==='#3d4650'&&p.kind==='box'
    &&((Math.abs(x-.07)<1e-5&&Math.abs(p.position[1]-1.45)<1e-5)
    ||(Math.abs(x-.17)<1e-5&&Math.abs(p.position[1]-1.58)<1e-5)));
}
export function desertArtGeometry(piece:Piece,source:BufferGeometry,routeCenterX:number){
  let geometry:BufferGeometry;
  if(piece.part==='desert-route-sign'&&piece.kind==='ring'&&Math.abs(piece.position[0]-routeCenterX-.17)<1e-5){
    // Local XZ becomes the front face after the authored badge rotation.
    const bars=[new BoxGeometry(1.9,.3,.40).translate(0,0,-2),new BoxGeometry(.42,.3,3.58).rotateY(Math.atan2(-1.4,3.3)).translate(.01,0,-.345)];
    geometry=mergeGeometries(bars)!;bars.forEach(g=>g.dispose());
  }else{
    source.computeBoundingBox();const bounds=source.boundingBox!.getSize(new Vector3());
    const parameters=(source as BufferGeometry & {parameters?:{segments?:number}}).parameters;
    // Only axis-aligned unit boxes; baked rotations/scales must retain their
    // authored vertices. Two bevel segments keep the silhouette economically.
    if(parameters?.segments===3&&[bounds.x,bounds.y,bounds.z].every(n=>Math.abs(n-1)<1e-5))
      geometry=new RoundedBoxGeometry(1,1,1,2,.12);
    else if(/^desert-cactus-/.test(piece.part)&&piece.kind==='ico-detail'&&Math.max(...piece.size)>.10){
      geometry=new SphereGeometry(1,16,10);geometry.computeBoundingBox();
      const next=geometry.boundingBox!.getSize(new Vector3());geometry.scale(bounds.x/next.x,bounds.y/next.y,bounds.z/next.z);
    }else geometry=source.clone();
  }
  const p=geometry.attributes.position,n=geometry.attributes.normal,uv=new Float32Array(p.count*2),colors=new Float32Array(p.count*3),kind=desertFinish(piece.part,piece.color),base=source.attributes.color;
  for(let i=0;i<p.count;i++){
    const v=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],axis=v.indexOf(Math.max(...v)),plane=[0,1,2].filter(a=>a!==axis);
    if(kind==='wood'&&piece.size[plane[0]]>piece.size[plane[1]])plane.reverse();
    uv[i*2]=p.getComponent(i,plane[0])*piece.size[plane[0]]*2;uv[i*2+1]=p.getComponent(i,plane[1])*piece.size[plane[1]]*2;
    const shade=(.91+.09*Math.max(0,n.getY(i)))*(1-.018*(.5+.5*Math.sin(p.getX(i)*8+p.getZ(i)*5)));
    for(let c=0;c<3;c++)colors[i*3+c]=(base&&base.count===p.count?base.getComponent(i,c):1)*shade;
  }
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));geometry.setAttribute('color',new Float32BufferAttribute(colors,3));return geometry;
}

type Maps={color:DataTexture;detail:DataTexture};
export function createDesertMaterialLibrary(){
const maps=new Map<DesertFinish,Maps>(),recipes=new Map<string,MeshStandardMaterialParameters>();
function noise(x:number,y:number){let n=Math.imul(x+43,374761393)^Math.imul(y+19,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;}
function textures(kind:DesertFinish){
  const old=maps.get(kind);if(old)return old;
  const size=256,rgb=new Uint8Array(size*size*4),relief=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,n=noise(x,y),coarse=noise(x>>3,y>>3);let color=.97+n*.03,height=.5;
    if(kind==='sandstone'){const bands=.5+.5*Math.sin(v*Math.PI*12+Math.sin(u*Math.PI*2)*.35);color=.89+coarse*.04+n*.04+bands*.03;height=.35+coarse*.22+n*.10;}
    if(kind==='asphalt'){color=.87+n*.10+coarse*.03;height=.35+n*.25;}
    if(kind==='plaster'){color=.94+coarse*.035+n*.025;height=.4+coarse*.12+n*.12;}
    if(kind==='wood'){const grain=.5+.5*Math.sin((u*26+Math.sin(v*Math.PI*2)*.55)*Math.PI*2);color=.83+grain*.13+n*.04;height=.35+grain*.25;}
    if(kind==='cloth'){const weave=(x%4<2?1:0)+(y%4<2?1:0);color=.94+weave*.015+n*.025;height=.35+weave*.13;}
    if(kind==='cactus'){const vein=.5+.5*Math.sin(u*Math.PI*24);color=.94+vein*.04+n*.02;height=.42+vein*.14;}
    if(kind==='rubber'){color=.91+n*.09;height=.44+n*.12;}
    if(kind==='enamel'){color=.975+n*.025;height=.48+n*.04;}
    const k=(y*size+x)*4;for(let c=0;c<3;c++){rgb[k+c]=Math.round(color*255);relief[k+c]=Math.round(height*255);}rgb[k+3]=relief[k+3]=255;
  }
  const color=new DataTexture(rgb,size,size,RGBAFormat),detail=new DataTexture(relief,size,size,RGBAFormat);color.colorSpace=SRGBColorSpace;
  for(const map of[color,detail]){map.wrapS=map.wrapT=RepeatWrapping;map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;}
  const result={color,detail};maps.set(kind,result);return result;
}
function surface(part:string,color:string){
  const kind=desertFinish(part,color),lit=kind==='glass',key=`${kind}:${color}`;const old=recipes.get(key);if(old)return old;
  const t=textures(kind),roughness:Record<DesertFinish,number>={sandstone:.94,asphalt:.96,plaster:.9,wood:.8,enamel:.43,chrome:.3,rubber:.94,cloth:.95,cactus:.76,glass:.35};
  const bump:Partial<Record<DesertFinish,number>>={sandstone:.025,asphalt:.015,plaster:.012,wood:.022,cloth:.01,cactus:.005,rubber:.006};
  const result:MeshStandardMaterialParameters={color:new Color(levelMaterialColor(color)),map:t.color,bumpMap:t.detail,bumpScale:bump[kind]??.002,roughness:roughness[kind],metalness:kind==='chrome'?.65:0,envMapIntensity:.35,vertexColors:true,emissive:lit?new Color(color):new Color(0),emissiveIntensity:lit?.25:0};
  recipes.set(key,result);return result;
}
function release(){for(const t of maps.values()){t.color.dispose();t.detail.dispose();}maps.clear();recipes.clear();}
return {surface,release};
}
const library=createDesertMaterialLibrary();
export const desertSurface=library.surface,releaseDesertArt=library.release;
onLevelRelease(level=>{if(level==='desert')releaseDesertArt();});
