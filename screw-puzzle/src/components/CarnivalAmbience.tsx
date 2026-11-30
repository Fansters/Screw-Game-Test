import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {BufferGeometry,DataTexture,DoubleSide,Float32BufferAttribute,Mesh,MeshStandardMaterial,PlaneGeometry,RGBAFormat} from 'three';
import type {Group,Points} from 'three';
import type {PartId} from '../game/types';
import {partPivot} from '../scene/levelModels';
import {useGraphicsQuality} from './graphicsQuality';

const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
function particleMap(bubble:boolean){
  const data=new Uint8Array(32*32*4);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const k=(y*32+x)*4,u=(x-15.5)/15.5,v=(y-15.5)/15.5,r=Math.hypot(u,v);
    const edge=Math.max(0,1-Math.abs(r-.78)/.08),shine=Math.exp(-((u+.32)**2+(v+.37)**2)*100);
    data[k]=data[k+1]=data[k+2]=255;data[k+3]=Math.round(Math.min(1,bubble?(edge*.45+shine*.8):Math.max(0,1-r)**2)*255);
  }
  const map=new DataTexture(data,32,32,RGBAFormat);map.needsUpdate=true;return map;
}
export default function CarnivalAmbience({removedParts}:{removedParts:readonly PartId[]}){
  const {scene}=useThree(),quality=useGraphicsQuality(),removed=useMemo(()=>new Set(removedParts),[removedParts]);
  const steam=useRef<Points>(null),bubbles=useRef<Points>(null),ribbons=useRef<Group>(null),bulbs=useRef<{part:PartId;mesh:Mesh}[]>([]);
  const resources=useMemo(()=>{
    const steam=new BufferGeometry(),bubbles=new BufferGeometry();steam.setAttribute('position',new Float32BufferAttribute(new Float32Array(18),3));bubbles.setAttribute('position',new Float32BufferAttribute(new Float32Array(15),3));
    const ribbons=[0,1,2].map(()=>new PlaneGeometry(.035,.34,1,5).translate(0,-.17,0));
    return{steam,bubbles,ribbons,soft:particleMap(false),bubble:particleMap(true),popcorn:partPivot('fair-popcorn-tray'),cart:partPivot('fair-balloon-counter'),flags:[0,1,2].map(i=>partPivot(`fair-bunting-${i}`))};
  },[]);
  useEffect(()=>()=>{resources.steam.dispose();resources.bubbles.dispose();resources.soft.dispose();resources.bubble.dispose();resources.ribbons.forEach(g=>g.dispose());},[resources]);
  useLayoutEffect(()=>{
    const lit:{part:PartId;mesh:Mesh}[]=[];
    scene.traverse(object=>{if(!(object instanceof Mesh))return;const part=object.parent?.userData.part as PartId|undefined;if(!part?.startsWith('fair-'))return;const materials=Array.isArray(object.material)?object.material:[object.material];if(materials.some(m=>m instanceof MeshStandardMaterial&&m.emissive.getHex()!==0))lit.push({part,mesh:object});});
    bulbs.current=lit;resources.steam.setDrawRange(0,quality==='high'?6:2);resources.bubbles.setDrawRange(0,quality==='high'?5:2);
  },[scene,removedParts,quality,resources]);
  useFrame(({clock})=>{
    const t=clock.elapsedTime,moving=!reducedMotion.matches;
    for(const {part,mesh} of bulbs.current){if(removed.has(part))continue;const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];for(const m of materials)if(m instanceof MeshStandardMaterial&&m.emissive.getHex()!==0)m.emissiveIntensity=moving?.30+Math.sin(t*.65)*.035:.30;}
    if(steam.current){steam.current.visible=moving&&!removed.has('fair-popcorn-tray');if(steam.current.visible){const p=resources.steam.attributes.position,[x,y,z]=resources.popcorn,height=removed.has('fair-popcorn-roof')?1.05:.68;for(let i=0;i<resources.steam.drawRange.count;i++){const phase=(t*.14+i*.173)%1;p.setXYZ(i,x+Math.sin(i*2.4+t*.3)*phase*.14,y+.18+phase*height,z+Math.cos(i*2.1+t*.25)*phase*.1);}p.needsUpdate=true;}}
    if(bubbles.current){bubbles.current.visible=moving&&!removed.has('fair-balloon-counter');if(bubbles.current.visible){const p=resources.bubbles.attributes.position,[x,y,z]=resources.cart;for(let i=0;i<resources.bubbles.drawRange.count;i++){const phase=(t*.065+i*.19)%1;p.setXYZ(i,x-.45-phase*.55+Math.sin(t*.35+i)*.06,y+.25+phase*1.4,z+.55+Math.cos(t*.27+i)*.1);}p.needsUpdate=true;}}
    ribbons.current?.children.forEach((child,i)=>{
      child.visible=!removed.has(`fair-bunting-${i}`)&&(quality==='high'||i===0);
      const p=resources.ribbons[i].attributes.position;
      for(let j=0;j<p.count;j++){const fraction=-p.getY(j)/.34,side=j%2?1:-1;p.setXYZ(j,side*.0175+(moving?Math.sin(t*.85+i+fraction*2)*.025*fraction:0),p.getY(j),moving?Math.sin(t*.75+i+fraction*2)*.045*fraction:0);}p.needsUpdate=true;
    });
  });
  return <group name="carnival-ambience">
    <points name="carnival-popcorn-steam" ref={steam} geometry={resources.steam} frustumCulled={false} raycast={()=>{}}><pointsMaterial map={resources.soft} color="#fff4dc" size={.14} transparent opacity={.22} depthWrite={false}/></points>
    <points name="carnival-soap-bubbles" ref={bubbles} geometry={resources.bubbles} frustumCulled={false} raycast={()=>{}}><pointsMaterial map={resources.bubble} color="#dcefff" size={.13} transparent opacity={.6} depthWrite={false}/></points>
    <group name="carnival-ribbon-breeze" ref={ribbons}>{resources.flags.map(([x,,z],i)=><mesh key={i} position={[x+.52,4.05,z+.035]} geometry={resources.ribbons[i]} raycast={()=>{}}><meshStandardMaterial color={['#efbd4d','#e96b96','#9679c2'][i]} roughness={.85} side={DoubleSide}/></mesh>)}</group>
  </group>;
}
