import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {BufferGeometry,DataTexture,DoubleSide,Float32BufferAttribute,Mesh,MeshStandardMaterial,PlaneGeometry,RGBAFormat} from 'three';
import type {Group,MeshBasicMaterial,Points} from 'three';
import type {PartId} from '../game/types';
import {partPivot} from '../scene/levelModels';
import {useGraphicsQuality} from './graphicsQuality';

const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
export default function ZooAmbience({removedParts}:{removedParts:readonly PartId[]}){
  const {scene}=useThree(),quality=useGraphicsQuality(),removed=useMemo(()=>new Set(removedParts),[removedParts]);
  const ripples=useRef<Group>(null),mist=useRef<Points>(null),fringes=useRef<Group>(null),flow=useRef<{part:PartId;mesh:Mesh}[]>([]);
  const art=useMemo(()=>{
    const mist=new BufferGeometry();mist.setAttribute('position',new Float32BufferAttribute(new Float32Array(24),3));
    const data=new Uint8Array(16*16*4);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const k=(y*16+x)*4;data[k]=data[k+1]=data[k+2]=255;data[k+3]=Math.round(Math.max(0,1-Math.hypot(x-7.5,y-7.5)/7.5)**2*255);}
    const map=new DataTexture(data,16,16,RGBAFormat);map.needsUpdate=true;
    return{mist,map,fringes:[-1,1].map(()=>new PlaneGeometry(.035,.12,1,5).translate(0,-.06,0)),pools:[0,1,2].map(i=>partPivot(`zoo-pool-water-${i}`)),banners:[-1,1].map(i=>partPivot(`zoo-gate-banner-${i}`)),falls:[0,1].map(i=>partPivot(`zoo-cascade-${i}`))};
  },[]);
  useEffect(()=>()=>{art.mist.dispose();art.map.dispose();art.fringes.forEach(g=>g.dispose());},[art]);
  useLayoutEffect(()=>{const meshes:{part:PartId;mesh:Mesh}[]=[];scene.traverse(o=>{const part=o.parent?.userData.part;if(o instanceof Mesh&&/^zoo-cascade-/.test(part??''))meshes.push({part,mesh:o});});flow.current=meshes;art.mist.setDrawRange(0,quality==='high'?8:3);},[scene,quality,art]);
  useFrame(({clock})=>{
    const t=clock.elapsedTime,moving=!reducedMotion.matches;
    for(const {part,mesh} of flow.current){const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];for(const m of materials)if(m instanceof MeshStandardMaterial)for(const map of[m.map,m.bumpMap])if(map)map.offset.y=moving&&!removed.has(part)?-(t*.085)%1:0;}
    ripples.current?.children.forEach((child,i)=>{const m=child as Mesh,phase=(t*.12+i*.32)%1;m.visible=moving&&!removed.has(`zoo-pool-water-${i}`)&&(quality==='high'||i===1);m.scale.setScalar(.35+phase*.8);(m.material as MeshBasicMaterial).opacity=.18*(1-phase);});
    if(mist.current){mist.current.visible=moving;const p=art.mist.attributes.position;for(let i=0;i<art.mist.drawRange.count;i++){const owner=i%2,[x,,z]=art.falls[owner],phase=(t*.28+i*.137)%1;p.setXYZ(i,x+Math.sin(i*2.4+t*.5)*(.1+phase*.15),removed.has(`zoo-cascade-${owner}`)?-1000:.4+phase*.2,z+.27+Math.cos(i*2+t*.4)*phase*.1);}p.needsUpdate=true;}
    fringes.current?.children.forEach((child,i)=>{child.visible=!removed.has(`zoo-gate-banner-${i===0?-1:1}`)&&(quality==='high'||i===0);const p=art.fringes[i].attributes.position;for(let j=0;j<p.count;j++){const f=-p.getY(j)/.12;p.setXYZ(j,(j%2?.0175:-.0175)+(moving?Math.sin(t*.8+i+f)*.015*f:0),p.getY(j),moving?Math.sin(t*.7+i+f*2)*.02*f:0);}p.needsUpdate=true;});
  });
  return <group name="zoo-ambience">
    <group name="zoo-ripples" ref={ripples}>{art.pools.map(([x,y,z],i)=><mesh key={i} position={[x,y+.07,z+(i-1)*.45]} rotation={[-Math.PI/2,0,0]} raycast={()=>{}}><ringGeometry args={[.17,.178,32]}/><meshBasicMaterial color="#bcefe6" transparent opacity={0} depthWrite={false}/></mesh>)}</group>
    <points name="zoo-cascade-mist" ref={mist} geometry={art.mist} frustumCulled={false} raycast={()=>{}}><pointsMaterial map={art.map} color="#daf4ec" size={.075} transparent opacity={.25} depthWrite={false}/></points>
    <group name="zoo-banner-fringes" ref={fringes}>{art.banners.map(([x,y,z],i)=><mesh key={i} position={[x+.15,y-.49,z+.03]} geometry={art.fringes[i]} raycast={()=>{}}><meshStandardMaterial color="#ed8fad" roughness={.96} side={DoubleSide}/></mesh>)}</group>
  </group>;
}
