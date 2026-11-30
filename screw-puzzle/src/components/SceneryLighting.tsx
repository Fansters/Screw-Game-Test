import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PMREMGenerator } from 'three';
import type { DirectionalLight } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LOOSE_LIFETIME_MS, SMOKE_DURATION_MS } from '../scene/loosePhysics';
import type { LooseParts } from '../scene/loosePhysics';
import { useGraphicsQuality } from './graphicsQuality';
import { graphicsProfile } from '../game/graphicsQuality';
import { daylightLighting } from '../scene/daylight';
import type {EnhancedLevel} from '../scene/daylight';

/** One cached sun shadow, refreshed for world changes/falls, not camera orbit. */
export default function SceneryLighting({revision,readPhysics,level="sakura"}:{revision:string;level?:EnhancedLevel;readPhysics:()=>{parts:LooseParts;now:number}}){
 const {gl,scene,size}=useThree(),dirty=useRef(true);
 const sun=useRef<DirectionalLight>(null);
 const mobile=size.width<700||window.matchMedia('(pointer: coarse)').matches;
 const quality=useGraphicsQuality(),graphics=graphicsProfile(quality,mobile),light=daylightLighting(quality);
 useLayoutEffect(()=>{
  const previous=scene.environment,intensity=scene.environmentIntensity,auto=gl.shadowMap.autoUpdate;
  let releaseEnvironment=()=>{};
  if(graphics.environment){
   const room=new RoomEnvironment(),pmrem=new PMREMGenerator(gl),target=pmrem.fromScene(room,.04);
   scene.environment=target.texture;scene.environmentIntensity=light.environment;
   room.dispose();pmrem.dispose();releaseEnvironment=()=>target.dispose();
  }else{scene.environment=null;scene.environmentIntensity=0;}
  gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;
  return()=>{scene.environment=previous;scene.environmentIntensity=intensity;gl.shadowMap.autoUpdate=auto;gl.shadowMap.needsUpdate=true;releaseEnvironment();};
 },[gl,scene,graphics.environment,light.environment]);
 useLayoutEffect(()=>{
  const shadow=sun.current?.shadow;
  if(shadow&&!graphics.shadows){shadow.dispose();shadow.map=null;shadow.mapPass=null;}
  dirty.current=true;
 },[revision,graphics.shadows,graphics.shadowMapSize]);
 useFrame(()=>{
  if(!graphics.shadows)return;
  const {parts,now}=readPhysics();let moving=false;
  for(const part in parts){const motion=parts[part as keyof LooseParts];if(motion&&now<(motion.poof?.at??motion.releasedAt+LOOSE_LIFETIME_MS)+SMOKE_DURATION_MS+100){moving=true;break;}}
  if(dirty.current||moving){gl.shadowMap.needsUpdate=true;dirty.current=false;}
 });
 return <>
  <ambientLight intensity={light.ambient}/>
  <hemisphereLight args={['#fff3e6','#9da8c0',light.hemisphere]}/>
  <directionalLight ref={sun} position={[-4,14,6]} color="#fff0dd" intensity={light.sun} castShadow={graphics.shadows}
   shadow-mapSize={[graphics.shadowMapSize,graphics.shadowMapSize]} shadow-bias={-.00015} shadow-normalBias={.025}
   shadow-radius={graphics.shadowRadius}
   shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8}
   shadow-camera-near={.5} shadow-camera-far={35}/>
  <directionalLight position={[7,5,-5]} color="#dbe9ff" intensity={light.fill}/>
  <mesh visible={graphics.shadows} rotation={[-Math.PI/2,0,0]} position={[0,level==='construction'?-.9:level==='autumn'?-.94:level==='oasis'?-.78:level==='campsite'?-1.22:level==='desert'?-1.09:-.91,0]} receiveShadow={graphics.shadows} raycast={()=>{}} name={`${level}-shadow-catcher`}>
   <planeGeometry args={[24,24]}/><shadowMaterial transparent opacity={.15} depthWrite={false}/>
  </mesh>
 </>;
}
