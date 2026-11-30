import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {BufferGeometry,DataTexture,DoubleSide,Float32BufferAttribute,Mesh,MeshStandardMaterial,PlaneGeometry,RGBAFormat} from 'three';
import type {Group,Points} from 'three';
import type {PartId} from '../game/types';
import {partPivot} from '../scene/levelModels';
import {useGraphicsQuality} from './graphicsQuality';

const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const BRAZIERS=['castle-wall-brazier--1','castle-wall-brazier-1'] as const;
const BANNERS=['castle-lion-banner-left','castle-lion-banner-right'] as const;
export default function CastleAmbience({removedParts}:{removedParts:readonly PartId[]}){
  const {scene}=useThree(),quality=useGraphicsQuality(),removed=useMemo(()=>new Set(removedParts),[removedParts]),embers=useRef<Points>(null),fringes=useRef<Group>(null),glow=useRef<{part:PartId;mesh:Mesh}[]>([]);
  const art=useMemo(()=>{
    const embers=new BufferGeometry();embers.setAttribute('position',new Float32BufferAttribute(new Float32Array(18),3));
    const data=new Uint8Array(16*16*4);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const k=(y*16+x)*4;data[k]=data[k+1]=data[k+2]=255;data[k+3]=Math.round(Math.max(0,1-Math.hypot(x-7.5,y-7.5)/7.5)**2*255);}const map=new DataTexture(data,16,16,RGBAFormat);map.needsUpdate=true;
    return{embers,map,fringes:[0,1].map(()=>new PlaneGeometry(.035,.1,1,4).translate(0,-.05,0)),fires:BRAZIERS.map(partPivot),banners:BANNERS.map(partPivot)};
  },[]);
  useEffect(()=>()=>{art.embers.dispose();art.map.dispose();art.fringes.forEach(g=>g.dispose());},[art]);
  useLayoutEffect(()=>{const meshes:{part:PartId;mesh:Mesh}[]=[];scene.traverse(o=>{const part=o.parent?.userData.part;if(o instanceof Mesh&&/castle-(wall-brazier|hall-candle|courtyard-lantern)/.test(part??''))meshes.push({part,mesh:o});});glow.current=meshes;art.embers.setDrawRange(0,quality==='high'?6:2);},[scene,quality,art]);
  useFrame(({clock})=>{
    const t=clock.elapsedTime,moving=!reducedMotion.matches;
    for(const{part,mesh}of glow.current){if(removed.has(part))continue;for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material])if(m instanceof MeshStandardMaterial&&m.emissive.getHex()>0)m.emissiveIntensity=.18+(moving?.025*Math.sin(t*1.1+mesh.id):0);}
    if(embers.current){embers.current.visible=moving;const p=art.embers.attributes.position;for(let i=0;i<art.embers.drawRange.count;i++){const owner=i%2,[x,y,z]=art.fires[owner],phase=(t*.2+i*.167)%1;p.setXYZ(i,x+Math.sin(i*2+t*.5)*.08,removed.has(BRAZIERS[owner])?-1000:y+.35+phase*.35,z+.27+Math.cos(i+t*.6)*.05);}p.needsUpdate=true;}
    fringes.current?.children.forEach((child,i)=>{child.visible=!removed.has(BANNERS[i])&&(quality==='high'||i===0);const p=art.fringes[i].attributes.position;for(let j=0;j<p.count;j++){const f=-p.getY(j)/.1;p.setXYZ(j,(j%2?.0175:-.0175)+(moving?Math.sin(t*.8+i+f)*.012*f:0),p.getY(j),moving?Math.sin(t*.7+i+f*2)*.015*f:0);}p.needsUpdate=true;});
  });
  return <group name="castle-ambience">
    <points name="castle-embers" ref={embers} geometry={art.embers} frustumCulled={false} raycast={()=>{}}><pointsMaterial map={art.map} color="#ffd28b" size={.035} transparent opacity={.35} depthWrite={false}/></points>
    <group name="castle-fringes" ref={fringes}>{art.banners.map(([x,y,z],i)=><mesh key={i} position={[x+.15,y-.48,z+.10]} geometry={art.fringes[i]} raycast={()=>{}}><meshStandardMaterial color="#bb243d" roughness={.96} side={DoubleSide}/></mesh>)}</group>
  </group>;
}
