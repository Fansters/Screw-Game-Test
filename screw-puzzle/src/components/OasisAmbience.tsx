import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {BufferGeometry,DataTexture,DoubleSide,Float32BufferAttribute,Mesh,MeshStandardMaterial,PlaneGeometry,RGBAFormat} from 'three';
import type {Group,MeshBasicMaterial,Points} from 'three';
import type {PartId} from '../game/types';
import {partPivot} from '../scene/levelModels';
import {useGraphicsQuality} from './graphicsQuality';

const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
export default function OasisAmbience({removedParts}:{removedParts:readonly PartId[]}){
  const {scene}=useThree(),quality=useGraphicsQuality(),removed=useMemo(()=>new Set(removedParts),[removedParts]);
  const ripples=useRef<Group>(null),mist=useRef<Points>(null),fringes=useRef<Group>(null),waterfall=useRef<Mesh[]>([]);
  const resources=useMemo(()=>{
    const mist=new BufferGeometry();mist.setAttribute('position',new Float32BufferAttribute(new Float32Array(24),3));
    const data=new Uint8Array(16*16*4);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const k=(y*16+x)*4;data[k]=data[k+1]=data[k+2]=255;data[k+3]=Math.round(Math.max(0,1-Math.hypot(x-7.5,y-7.5)/7.5)**2*255);}
    const map=new DataTexture(data,16,16,RGBAFormat);map.needsUpdate=true;
    return{mist,map,fringes:[0,1,2].map(()=>new PlaneGeometry(.028,.17,1,5).translate(0,-.085,0)),water:partPivot('oasis-pool-water'),fall:partPivot('oasis-waterfall'),shade:[0,1,2].map(i=>partPivot(`oasis-shade-cloth-${i}`))};
  },[]);
  useEffect(()=>()=>{resources.mist.dispose();resources.map.dispose();resources.fringes.forEach(g=>g.dispose());},[resources]);
  useLayoutEffect(()=>{
    const meshes:Mesh[]=[];scene.traverse(o=>{if(o instanceof Mesh&&o.parent?.userData.part==='oasis-waterfall')meshes.push(o);});waterfall.current=meshes;
    resources.mist.setDrawRange(0,quality==='high'?8:3);
  },[scene,quality,resources]);
  useFrame(({clock})=>{
    const moving=!reducedMotion.matches,t=clock.elapsedTime;
    // Textures are exclusive to the waterfall family; no other water scrolls.
    for(const mesh of waterfall.current){const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];for(const material of materials)if(material instanceof MeshStandardMaterial)for(const map of[material.map,material.bumpMap])if(map)map.offset.y=moving&&!removed.has('oasis-waterfall')?-(t*.09)%1:0;}
    ripples.current?.children.forEach((child,i)=>{const m=child as Mesh,phase=(t*.12+i*.33)%1;m.visible=moving&&!removed.has('oasis-pool-water')&&(quality==='high'||i===0);m.scale.setScalar(.35+phase*.8);(m.material as MeshBasicMaterial).opacity=.2*(1-phase);});
    if(mist.current){mist.current.visible=moving&&!removed.has('oasis-waterfall')&&!removed.has('oasis-pool-water');if(mist.current.visible){const p=resources.mist.attributes.position,[x,,z]=resources.fall;for(let i=0;i<resources.mist.drawRange.count;i++){const phase=(t*.31+i*.127)%1;p.setXYZ(i,x+Math.sin(i*2.3+t*.7)*(.16+phase*.24),resources.water[1]+.12+phase*.18,z+.24+Math.cos(i*3+t*.5)*phase*.12);}p.needsUpdate=true;}}
    fringes.current?.children.forEach((child,i)=>{
      child.visible=!removed.has(`oasis-shade-cloth-${i}`)&&(quality==='high'||i===0);
      const p=resources.fringes[i].attributes.position;for(let j=0;j<p.count;j++){const f=-p.getY(j)/.17;p.setXYZ(j,(j%2?.014:-.014)+(moving?Math.sin(t*.8+i+f)*.015*f:0),p.getY(j),moving?Math.sin(t*.65+i+f*2)*.025*f:0);}p.needsUpdate=true;
    });
  });
  return <group name="oasis-ambience">
    <group name="oasis-pool-ripples" ref={ripples}>{[[0,.63],[-.67,-.4],[.72,.11]].map(([x,z],i)=><mesh key={i} position={[resources.water[0]+x,resources.water[1]+.094,resources.water[2]+z]} rotation={[-Math.PI/2,0,0]} raycast={()=>{}}><ringGeometry args={[.18,.188,32]}/><meshBasicMaterial color="#b8f2e0" transparent opacity={0} depthWrite={false}/></mesh>)}</group>
    <points name="oasis-waterfall-mist" ref={mist} geometry={resources.mist} frustumCulled={false} raycast={()=>{}}><pointsMaterial map={resources.map} color="#d0f4e9" size={.075} transparent opacity={.28} depthWrite={false}/></points>
    <group name="oasis-canopy-fringes" ref={fringes}>{resources.shade.map(([x,y,z],i)=><mesh key={i} position={[x+.25,y-.16,z+.69]} geometry={resources.fringes[i]} raycast={()=>{}}><meshStandardMaterial color={i%2?'#fff0cd':'#dc4d4f'} roughness={.96} side={DoubleSide}/></mesh>)}</group>
  </group>;
}
