import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {BufferGeometry,DataTexture,Float32BufferAttribute,Mesh,MeshStandardMaterial,RGBAFormat} from 'three';
import type {Points} from 'three';
import type {PartId} from '../game/types';
import {useGraphicsQuality} from './graphicsQuality';

const flowers=[[-4.42,1.78,-1.72],[-4.53,1.21,1.03],[4.52,1.78,-.45],[4.40,1.21,1.08],[2.93,1.78,-.97],[4.13,1.21,3.97]];
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
export default function GasStopAmbience({removedParts}:{removedParts:readonly PartId[]}){
  const {scene}=useThree(),quality=useGraphicsQuality(),removed=useMemo(()=>new Set(removedParts),[removedParts]);
  const dust=useRef<Points>(null),petals=useRef<Points>(null),lamps=useRef<{part:PartId;mesh:Mesh}[]>([]);
  const resources=useMemo(()=>{
    const dust=new BufferGeometry(),petals=new BufferGeometry();
    dust.setAttribute('position',new Float32BufferAttribute(new Float32Array(36),3));
    petals.setAttribute('position',new Float32BufferAttribute(new Float32Array(18),3));
    const pixels=new Uint8Array(32*32*4);
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){
      const k=(y*32+x)*4,r=Math.hypot((x-15.5)/15.5,(y-15.5)/15.5);
      pixels[k]=pixels[k+1]=pixels[k+2]=255;pixels[k+3]=Math.round(Math.max(0,1-r)**2*255);
    }
    const map=new DataTexture(pixels,32,32,RGBAFormat);map.needsUpdate=true;return{dust,petals,map};
  },[]);
  useEffect(()=>()=>{resources.dust.dispose();resources.petals.dispose();resources.map.dispose();},[resources]);
  useLayoutEffect(()=>{
    const matches:{part:PartId;mesh:Mesh}[]=[];
    for(const part of ['desert-beacon','desert-motel-sign'] as const)
      scene.getObjectByName(`part-${part}`)?.traverse(object=>{if(object instanceof Mesh)matches.push({part,mesh:object});});
    lamps.current=matches;
    resources.dust.setDrawRange(0,quality==='high'?12:4);
    resources.petals.setDrawRange(0,quality==='high'?6:2);
  },[scene,removedParts,quality,resources]);
  useFrame(({clock})=>{
    const t=clock.elapsedTime,moving=!reducedMotion.matches;
    // Modulate existing emissive surfaces, never add moving shadow lights.
    // Read each mesh's current material so peeking and quality changes work.
    for(const {part,mesh} of lamps.current){
      if(removed.has(part))continue;
      const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
      for(const m of materials)if(m instanceof MeshStandardMaterial&&m.emissive.getHex()!==0)
        m.emissiveIntensity=part==='desert-beacon'?(moving?.24+Math.sin(t*1.4)*.08:.24):(moving?.25+Math.sin(t*.7)*.035:.25);
    }
    if(dust.current){
      dust.current.visible=moving&&!removed.has('desert-sand-2-1');
      if(dust.current.visible){const p=resources.dust.attributes.position;
        for(let i=0;i<resources.dust.drawRange.count;i++){const phase=(t*.045+i*.137)%1;p.setXYZ(i,-.9+phase*1.8,.23+Math.sin(i*2.1+t*.3)*.045,4.05+Math.sin(i*4.2)*.28);}
        p.needsUpdate=true;
      }
    }
    if(petals.current){
      petals.current.visible=moving&&flowers.some((_,i)=>i<resources.petals.drawRange.count&&!removed.has(`desert-cactus-${i}`));
      if(petals.current.visible){const p=resources.petals.attributes.position;
        for(let i=0;i<resources.petals.drawRange.count;i++){
          const [x,y,z]=flowers[i],phase=(t*.10+i*.173)%1;
          p.setXYZ(i,removed.has(`desert-cactus-${i}`)?0:x+.12+Math.sin(t*.6+i)*.045,removed.has(`desert-cactus-${i}`)?-20:y-phase*.42,z+.08+Math.cos(t*.5+i)*.04);
        }p.needsUpdate=true;
      }
    }
  });
  return <group name="gas-stop-ambience">
    <points name="gas-stop-dust" ref={dust} geometry={resources.dust} frustumCulled={false} raycast={()=>{}}>
      <pointsMaterial map={resources.map} color="#f9d4a5" size={.045} transparent opacity={.24} depthWrite={false}/>
    </points>
    <points name="gas-stop-petals" ref={petals} geometry={resources.petals} frustumCulled={false} raycast={()=>{}}>
      <pointsMaterial map={resources.map} color="#f4a0bf" size={.045} transparent opacity={.65} depthWrite={false}/>
    </points>
  </group>;
}
