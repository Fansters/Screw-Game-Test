import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LOOSE_LIFETIME_MS, SMOKE_DURATION_MS } from '../scene/loosePhysics';
import type { LooseParts } from '../scene/loosePhysics';

/** One cached sun shadow, refreshed for world changes/falls, not camera orbit. */
export default function SceneryLighting({revision,readPhysics,level="sakura"}:{revision:string;level?:"sakura"|"western";readPhysics:()=>{parts:LooseParts;now:number}}){
 const {gl,scene,size}=useThree(),dirty=useRef(true);
 const mobile=size.width<700||window.matchMedia('(pointer: coarse)').matches;
 useLayoutEffect(()=>{
  const previous=scene.environment,intensity=scene.environmentIntensity,auto=gl.shadowMap.autoUpdate;
  const room=new RoomEnvironment(),pmrem=new PMREMGenerator(gl),target=pmrem.fromScene(room,.04);
  scene.environment=target.texture;scene.environmentIntensity=.48;
  gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;
  room.dispose();pmrem.dispose();
  return()=>{scene.environment=previous;scene.environmentIntensity=intensity;gl.shadowMap.autoUpdate=auto;gl.shadowMap.needsUpdate=true;target.dispose();};
 },[gl,scene]);
 useLayoutEffect(()=>{dirty.current=true;},[revision,mobile]);
 useFrame(()=>{
  const {parts,now}=readPhysics();let moving=false;
  for(const part in parts){const motion=parts[part as keyof LooseParts];if(motion&&now<(motion.poof?.at??motion.releasedAt+LOOSE_LIFETIME_MS)+SMOKE_DURATION_MS+100){moving=true;break;}}
  if(dirty.current||moving){gl.shadowMap.needsUpdate=true;dirty.current=false;}
 });
 return <>
  <ambientLight intensity={.25}/>
  <hemisphereLight args={['#fff3e6','#9da8c0',.65]}/>
  <directionalLight position={[-4,14,6]} color="#fff0dd" intensity={2.8} castShadow
   shadow-mapSize={[mobile?1024:2048,mobile?1024:2048]} shadow-bias={-.00015} shadow-normalBias={.025}
   shadow-radius={mobile?1.8:3.5}
   shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8}
   shadow-camera-near={.5} shadow-camera-far={35}/>
  <directionalLight position={[7,5,-5]} color="#dbe9ff" intensity={.65}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.91,0]} receiveShadow raycast={()=>{}} name={`${level}-shadow-catcher`}>
   <planeGeometry args={[24,24]}/><shadowMaterial transparent opacity={.15} depthWrite={false}/>
  </mesh>
 </>;
}
