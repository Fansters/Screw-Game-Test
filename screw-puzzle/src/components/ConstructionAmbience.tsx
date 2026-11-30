import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {BufferGeometry,DataTexture,DoubleSide,Float32BufferAttribute,Mesh,MeshStandardMaterial,PlaneGeometry,RGBAFormat} from 'three';
import type {Points} from 'three';
import type {PartId} from '../game/types';
import {partPivot} from '../scene/levelModels';
import {useGraphicsQuality} from './graphicsQuality';

const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
export default function ConstructionAmbience({removedParts}:{removedParts:readonly PartId[]}){
  const {scene}=useThree(),quality=useGraphicsQuality(),removed=useMemo(()=>new Set(removedParts),[removedParts]);
  const dust=useRef<Points>(null),strap=useRef<Mesh>(null),beacons=useRef<Mesh[]>([]);
  const resources=useMemo(()=>{
    const dust=new BufferGeometry();dust.setAttribute('position',new Float32BufferAttribute(new Float32Array(24),3));
    const data=new Uint8Array(16*16*4);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const k=(y*16+x)*4;data[k]=data[k+1]=data[k+2]=255;data[k+3]=Math.round(Math.max(0,1-Math.hypot(x-7.5,y-7.5)/7.5)**2*255);}
    const map=new DataTexture(data,16,16,RGBAFormat);map.needsUpdate=true;
    return{dust,map,strap:new PlaneGeometry(.035,.1,1,5).translate(0,-.05,0),pallet:partPivot('site-brick-pallet'),tarp:partPivot('site-blue-tarp')};
  },[]);
  useEffect(()=>()=>{resources.dust.dispose();resources.map.dispose();resources.strap.dispose();},[resources]);
  useLayoutEffect(()=>{
    const lit:Mesh[]=[];scene.traverse(o=>{if(o instanceof Mesh&&o.parent?.userData.part==='site-dozer-beacons')lit.push(o);});beacons.current=lit;resources.dust.setDrawRange(0,quality==='high'?8:3);
  },[scene,quality,resources]);
  useFrame(({clock})=>{
    const t=clock.elapsedTime,moving=!reducedMotion.matches;
    if(!removed.has('site-dozer-beacons'))for(const mesh of beacons.current){const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];for(const m of materials)if(m instanceof MeshStandardMaterial&&m.emissive.getHex()!==0)m.emissiveIntensity=moving?.18+Math.sin(t*.65)*.025:.18;}
    if(dust.current){dust.current.visible=moving&&!removed.has('site-brick-pallet');if(dust.current.visible){const p=resources.dust.attributes.position,[x,y,z]=resources.pallet;for(let i=0;i<resources.dust.drawRange.count;i++){const phase=(t*.085+i*.117)%1;p.setXYZ(i,x+.4+Math.sin(t*.25+i)*(.1+phase*.2),y+.05+phase*.45,z+.25+Math.cos(t*.3+i*2)*.18);}p.needsUpdate=true;}}
    if(strap.current){strap.current.visible=!removed.has('site-blue-tarp');const p=resources.strap.attributes.position;for(let i=0;i<p.count;i++){const f=-p.getY(i)/.1;p.setXYZ(i,(i%2?.0175:-.0175)+(moving?Math.sin(t*.9+f)*f*.012:0),p.getY(i),moving?Math.sin(t*.7+f*2)*f*.02:0);}p.needsUpdate=true;}
  });
  return <group name="construction-ambience">
    <points name="construction-dust" ref={dust} geometry={resources.dust} frustumCulled={false} raycast={()=>{}}><pointsMaterial map={resources.map} color="#cbb18f" size={.035} transparent opacity={.3} depthWrite={false}/></points>
    <mesh name="construction-tarp-strap" ref={strap} position={[resources.tarp[0]-.68,resources.tarp[1]-.75,resources.tarp[2]+.04]} geometry={resources.strap} raycast={()=>{}}><meshStandardMaterial color="#347fc1" roughness={.96} side={DoubleSide}/></mesh>
  </group>;
}
