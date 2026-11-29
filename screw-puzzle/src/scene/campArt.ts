import { Color, ConeGeometry, DataTexture, Float32BufferAttribute, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, SphereGeometry, SRGBColorSpace, Vector3 } from 'three';
import type { BufferGeometry, MeshStandardMaterialParameters } from 'three';
import type { Piece } from './houseModel.ts';
import { onLevelRelease } from './levelModels.ts';
import { levelMaterialColor } from './levelColors.ts';

export type CampFinish = 'wood'|'canvas'|'stone'|'leaf'|'grass'|'water'|'paint'|'iron'|'rubber'|'glass';
export function campFinish(part:string,color:string):CampFinish {
  if(/^camp-lake-/.test(part))return 'water';
  if(/lantern/.test(part)&&color==='#f9d47a')return 'glass';
  if(/tent-(roof|curtain|back)|quilt|pillow|mattress|rug|bedroll|backpack|awning|basket/.test(part)
    && !['#a86e3e','#d6a86a','#714b37'].includes(color))return 'canvas';
  if(['#a86e3e','#d6a86a','#714b37','#b68e5c','#d1a16a','#e2bd7e'].includes(color))return 'wood';
  if(/boulder|bank-rock|path-stone|fire-ring|foundation/.test(part))return 'stone';
  if(/tier|moss|berry|bush/.test(part)&&/^#[34758]/.test(color))return 'leaf';
  if(/meadow/.test(part)&&['#97be64','#8cb35b'].includes(color))return 'grass';
  if(/wheel/.test(part)&&['#37464d','#3f4745','#384442','#454d4e'].includes(color))return 'rubber';
  if(['#5d6d69','#505a53','#4c5854','#53605a'].includes(color))return 'iron';
  return 'paint';
}

/** Upgrade silhouettes only where no mounting surface moves. Cone poles and
 * all original bounds survive; source physics/clearance solids stay untouched. */
export function campArtGeometry(piece:Piece,source:BufferGeometry) {
  let geometry:BufferGeometry;
  const canopy=/^camp-tree-\d+-tier-/.test(piece.part);
  if(canopy&&piece.kind==='cone') {
    geometry=new ConeGeometry(1,1,48,8);
    const p=geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const scallop=1-.025*Math.sin((y+.5)*Math.PI)**2*(.5+.5*Math.cos(Math.atan2(z,x)*12));
      p.setXYZ(i,x*scallop,y,z*scallop);
    }
    geometry.computeVertexNormals();
  }else if(canopy&&piece.kind==='ico-detail'){
    geometry=new SphereGeometry(1,16,10);
    source.computeBoundingBox();geometry.computeBoundingBox();
    const old=source.boundingBox!.getSize(new Vector3()),next=geometry.boundingBox!.getSize(new Vector3());
    geometry.scale(old.x/next.x,old.y/next.y,old.z/next.z);
  }else geometry=source.clone();
  const p=geometry.attributes.position,n=geometry.attributes.normal,uv=new Float32Array(p.count*2),colors=new Float32Array(p.count*3);
  const base=source.attributes.color,kind=campFinish(piece.part,piece.color);
  for(let i=0;i<p.count;i++){
    const normals=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],axis=normals.indexOf(Math.max(...normals)),plane=[0,1,2].filter(a=>a!==axis);
    if(kind==='wood'&&piece.size[plane[0]]>piece.size[plane[1]])plane.reverse();
    uv[i*2]=p.getComponent(i,plane[0])*piece.size[plane[0]]*2;
    uv[i*2+1]=p.getComponent(i,plane[1])*piece.size[plane[1]]*2;
    const shade=(.91+.09*Math.max(0,n.getY(i)))*(1-.018*(.5+.5*Math.sin(p.getX(i)*8+p.getZ(i)*5)));
    for(let c=0;c<3;c++)colors[i*3+c]=(base&&base.count===p.count?base.getComponent(i,c):1)*shade;
  }
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  return geometry;
}

type Maps={color:DataTexture;detail:DataTexture};
const maps=new Map<CampFinish,Maps>(),recipes=new Map<string,MeshStandardMaterialParameters>();
function noise(x:number,y:number){let n=Math.imul(x+43,374761393)^Math.imul(y+19,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;}
function textures(kind:CampFinish){
  const cached=maps.get(kind);if(cached)return cached;
  const size=256,rgb=new Uint8Array(size*size*4),relief=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,n=noise(x,y),coarse=noise(x>>3,y>>3);let color=.97+n*.03,height=.5;
    if(kind==='wood'){
      const grain=.5+.5*Math.sin((u*22+Math.sin(v*Math.PI*2)*.55+Math.sin(v*Math.PI*6)*.16)*Math.PI*2);
      const knot=Math.exp(-((u-.52)**2*180+(v-.5)**2*70));
      color=.83+grain*.13+n*.04-knot*.07;height=.35+grain*.22+knot*.12;
    }else if(kind==='canvas'){
      const weave=(x%4<2?1:0)+(y%4<2?1:0);color=.94+weave*.015+n*.025;height=.35+weave*.13;
    }else if(kind==='stone'){color=.87+coarse*.07+n*.06;height=.3+coarse*.27+n*.12;
    }else if(kind==='leaf'||kind==='grass'){
      const vein=.5+.5*Math.cos(u*Math.PI*32+Math.sin(v*Math.PI*2));color=.93+coarse*.04+vein*.03;height=.4+vein*.12;
    }else if(kind==='water'){
      const wave=.5+.5*Math.sin((u*4+Math.sin(v*Math.PI*4)*.15)*Math.PI*2);color=.95+wave*.05;height=.4+wave*.16;
    }else if(kind==='rubber'){color=.9+n*.1;height=.46+n*.08;}
    const k=(y*size+x)*4;for(let c=0;c<3;c++){rgb[k+c]=Math.round(color*255);relief[k+c]=Math.round(height*255);}rgb[k+3]=relief[k+3]=255;
  }
  const color=new DataTexture(rgb,size,size,RGBAFormat),detail=new DataTexture(relief,size,size,RGBAFormat);color.colorSpace=SRGBColorSpace;
  for(const map of[color,detail]){map.wrapS=map.wrapT=RepeatWrapping;map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;}
  const result={color,detail};maps.set(kind,result);return result;
}
export function campSurface(part:string,color:string){
  const kind=campFinish(part,color),lit=kind==='glass'||part==='camp-campfire',key=`${kind}:${color}:${lit}`;
  const cached=recipes.get(key);if(cached)return cached;
  const t=textures(kind),roughness:Record<CampFinish,number>={wood:.8,canvas:.95,stone:.94,leaf:.78,grass:.92,water:.27,paint:.53,iron:.46,rubber:.94,glass:.35};
  const bump:Partial<Record<CampFinish,number>>={wood:.022,canvas:.012,stone:.025,leaf:.006,grass:.009,water:.008,rubber:.005};
  const result:MeshStandardMaterialParameters={color:new Color(levelMaterialColor(color)),map:t.color,bumpMap:t.detail,bumpScale:bump[kind]??.002,roughness:roughness[kind],metalness:kind==='iron'?.45:0,envMapIntensity:.35,vertexColors:true,
    emissive:lit?new Color(part==='camp-campfire'?'#d96212':'#ffc671'):new Color(0),emissiveIntensity:lit?.35:0};
  recipes.set(key,result);return result;
}
export function releaseCampArt(){for(const t of maps.values()){t.color.dispose();t.detail.dispose();}maps.clear();recipes.clear();}
onLevelRelease(level=>{if(level==='campsite')releaseCampArt();});
