import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, Float32BufferAttribute } from "three";
import type { Group, Mesh, MeshBasicMaterial, Points } from "three";
import type { PartId } from "../game/types";
import {useGraphicsQuality} from "./graphicsQuality";
import {graphicsProfile} from "../game/graphicsQuality";

export default function CampsiteAmbience({ removedParts }: { removedParts: readonly PartId[] }) {
  const sparks = useRef<Points>(null);
  const ripples=useRef<Group>(null),reeds=useRef<Group>(null),butterflies=useRef<Group>(null);
  const quality=useGraphicsQuality(),count=graphicsProfile(quality,false).sparks;
  const removed=useMemo(()=>new Set(removedParts),[removedParts]);
  const geometry = useMemo(() => {
    const result = new BufferGeometry();
    result.setAttribute("position", new Float32BufferAttribute(new Float32Array(30), 3));
    return result;
  }, []);
  const burning = !removedParts.includes("camp-campfire");
  useLayoutEffect(()=>{geometry.setDrawRange(0,count);},[geometry,count]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ clock }) => {
    const t=clock.elapsedTime,moving=!reducedMotion.matches;
    if(sparks.current){
      sparks.current.visible=burning&&moving;
      if(sparks.current.visible){
        const positions=geometry.getAttribute("position");
        for(let i=0;i<count;i++){
          const phase=(t*.28+i*.137)%1,angle=i*2.4+t*.4;
          positions.setXYZ(i,Math.sin(angle)*phase*.18,.32+phase*1.25,Math.cos(angle)*phase*.18);
        }
        positions.needsUpdate=true;
      }
    }
    ripples.current?.children.forEach((child,i)=>{
      const mesh=child as Mesh,phase=(t*.16+i*.27)%1,scale=.35+phase*.65;
      mesh.visible=moving&&!removed.has(`camp-lake-${Math.floor(i/2)}`)&&!(quality==='low'&&i%2===1);
      mesh.scale.setScalar(scale);
      (mesh.material as MeshBasicMaterial).opacity=Math.sin(phase*Math.PI)*.21;
    });
    reeds.current?.children.forEach((child,i)=>{
      child.visible=!removed.has('camp-meadow-2-0')&&(quality==='high'||i%2===0);
      child.rotation.z=moving?Math.sin(t*.8+i*.65)*.055:0;
    });
    butterflies.current?.children.forEach((child,i)=>{
      child.visible=moving&&!removed.has(`camp-tree-${i}-trunk`)&&(quality==='high'||i===0);
      child.position.set(-3.6+i*1.3+Math.sin(t*.19+i*2)*.21,.65+Math.sin(t*.31+i)*.12,.85+Math.cos(t*.17+i)*.22);
      child.rotation.y=t*.32+i;
      child.children.forEach((wing,j)=>{wing.rotation.y=(j?1:-1)*(.25+Math.sin(t*10+i)*.65);});
    });
  });
  // Cosmetic only: no shadow maps, colliders, picking or React state per frame.
  // Effects retire with their owner instead of hovering over removed scenery.
  return <group name="camp-ambience">
  <points name="campfire-sparks" ref={sparks} geometry={geometry} position={[-.65, .3, 1.1]} visible={burning} raycast={() => {}}>
    <pointsMaterial color="#ffcb65" size={.035} transparent opacity={.65} depthWrite={false} toneMapped={false} />
  </points>
  <group name="camp-water-ripples" ref={ripples}>
    {Array.from({length:6},(_,i)=><mesh key={i} visible={false} raycast={()=>{}} rotation={[-Math.PI/2,0,0]}
      position={[-3.26+Math.floor(i/2)*1.18+(i%2?.23:-.20),.186,2.3+(i%2)*.75]}>
      <ringGeometry args={[.19,.205,32]}/><meshBasicMaterial color="#c5f4e9" transparent opacity={0} depthWrite={false}/>
    </mesh>)}
  </group>
  <group name="camp-reed-breeze" ref={reeds}>
    {Array.from({length:8},(_,i)=><group key={i} position={[-4.22+(i%4)*.105,.04,2.1+Math.floor(i/4)*.14]}>
      <mesh position={[0,.17+(i%3)*.035,0]} scale={[.022,.19+(i%3)*.035,.008]} rotation={[.12,0,.18-i*.055]} raycast={()=>{}}>
        <sphereGeometry args={[1,6,5]}/><meshStandardMaterial color={i%2?'#74a64a':'#4d833b'} roughness={.9}/>
        {/* Shape scales retain a firm base while the whole blade bends gently. */}
      </mesh>
    </group>)}
  </group>
  <group name="camp-butterflies" ref={butterflies}>
    {[0,1,2].map(i=><group key={i} visible={false}>
      {[-1,1].map(side=><group key={side}>
        <mesh position={[side*.028,0,0]} scale={[.03,.006,.046]} raycast={()=>{}}>
          <sphereGeometry args={[1,8,5]}/><meshBasicMaterial color={['#fff1b0','#e6c2ed','#eab96b'][i]}/>
        </mesh>
      </group>)}
    </group>)}
  </group>
  </group>;
}
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
