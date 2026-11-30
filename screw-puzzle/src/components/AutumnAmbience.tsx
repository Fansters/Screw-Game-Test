import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {BufferGeometry,Color,DataTexture,DoubleSide,Float32BufferAttribute,Mesh,MeshStandardMaterial,Object3D,RGBAFormat} from 'three';
import type {InstancedMesh,Points} from 'three';
import type {PartId} from '../game/types';
import {partPivot} from '../scene/levelModels';
import {useGraphicsQuality} from './graphicsQuality';

const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
export default function AutumnAmbience({removedParts}:{removedParts:readonly PartId[]}){
  const {scene}=useThree(),quality=useGraphicsQuality(),removed=useMemo(()=>new Set(removedParts),[removedParts]);
  const leaves=useRef<InstancedMesh>(null),dust=useRef<Points>(null),lamps=useRef<{part:PartId;mesh:Mesh}[]>([]);
  const resources=useMemo(()=>{
    const leaf=new BufferGeometry(),p:number[]=[0,0,0],indices:number[]=[];
    for(let i=0;i<12;i++){const a=i*Math.PI/6,r=i%3===0?.11:.065;p.push(Math.cos(a)*r,Math.sin(a)*r,0);}
    for(let i=0;i<12;i++)indices.push(0,i+1,(i+1)%12+1);leaf.setAttribute('position',new Float32BufferAttribute(p,3));leaf.setIndex(indices);leaf.computeVertexNormals();
    const dust=new BufferGeometry();dust.setAttribute('position',new Float32BufferAttribute(new Float32Array(18),3));
    const data=new Uint8Array(16*16*4);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const k=(y*16+x)*4;data[k]=data[k+1]=data[k+2]=255;data[k+3]=Math.round(Math.max(0,1-Math.hypot(x-7.5,y-7.5)/7.5)*255);}
    const map=new DataTexture(data,16,16,RGBAFormat);map.needsUpdate=true;
    return{leaf,dust,map,transform:new Object3D(),tree:['left','back','right'].map(name=>({part:`autumn-tree-${name}-crown` as PartId,at:partPivot(`autumn-tree-${name}-crown`)})),hay:partPivot('autumn-hay-bale-0')};
  },[]);
  useEffect(()=>()=>{resources.leaf.dispose();resources.dust.dispose();resources.map.dispose();},[resources]);
  useLayoutEffect(()=>{
    const glow:{part:PartId;mesh:Mesh}[]=[];scene.traverse(o=>{const part=o.parent?.userData.part;if(o instanceof Mesh&&typeof part==='string'&&part.startsWith('autumn-lantern-')&&!Array.isArray(o.material)&&o.material instanceof MeshStandardMaterial&&o.material.emissive.getHex()!==0)glow.push({part:part as PartId,mesh:o});});lamps.current=glow;
    resources.dust.setDrawRange(0,quality==='high'?6:2);
    if(leaves.current){leaves.current.count=quality==='high'?9:3;for(let i=0;i<9;i++)leaves.current.setColorAt(i,new Color(['#f0a23c','#c96930','#dba544'][i%3]));if(leaves.current.instanceColor)leaves.current.instanceColor.needsUpdate=true;}
  },[scene,resources,quality]);
  useFrame(({clock})=>{
    const t=clock.elapsedTime,moving=!reducedMotion.matches;
    for(const {part,mesh} of lamps.current)if(!removed.has(part)){const m=mesh.material;if(m instanceof MeshStandardMaterial)m.emissiveIntensity=moving?.18+Math.sin(t*.7)*.012:.18;}
    if(leaves.current){leaves.current.visible=moving;for(let i=0;i<leaves.current.count;i++){
      const tree=resources.tree[i%3],phase=(t*.055+i*.137)%1,[x,y,z]=tree.at,tr=resources.transform;
      tr.position.set(x+Math.sin(i*3.1+t*.3)*.5+phase*.35,Math.max(.35,y+.2-phase*(y-.15)),z+Math.cos(i*2.1+t*.25)*.55);
      tr.rotation.set(.4+Math.sin(t*.6+i)*.7,t*.25+i,Math.sin(t*.9+i)*.5);tr.scale.setScalar(removed.has(tree.part)?0:.75);tr.updateMatrix();leaves.current.setMatrixAt(i,tr.matrix);
    }leaves.current.instanceMatrix.needsUpdate=true;}
    if(dust.current){dust.current.visible=moving&&!removed.has('autumn-hay-bale-0');if(dust.current.visible){const p=resources.dust.attributes.position,[x,y,z]=resources.hay;for(let i=0;i<resources.dust.drawRange.count;i++){const phase=(t*.08+i*.16)%1;p.setXYZ(i,x+.5+Math.sin(t*.3+i)*.18,y-.1+phase*.45,z+.35+Math.cos(i*2+t*.25)*.18);}p.needsUpdate=true;}}
  });
  return <group name="autumn-ambience">
    <instancedMesh name="autumn-drifting-leaves" ref={leaves} args={[resources.leaf,undefined,9]} frustumCulled={false} raycast={()=>{}}><meshStandardMaterial roughness={.9} side={DoubleSide}/></instancedMesh>
    <points name="autumn-harvest-motes" ref={dust} geometry={resources.dust} frustumCulled={false} raycast={()=>{}}><pointsMaterial map={resources.map} color="#d7b47c" size={.025} transparent opacity={.32} depthWrite={false}/></points>
  </group>;
}
