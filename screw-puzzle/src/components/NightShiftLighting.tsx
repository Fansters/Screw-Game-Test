import {useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Object3D} from 'three';
import type {SpotLight} from 'three';
import {useGraphicsQuality} from './graphicsQuality';
import {NIGHT_LAMP_POSITION,NIGHT_LAMP_TARGET,nightShadowProfile} from '../scene/nightShiftConfig';
import {LOOSE_LIFETIME_MS,SMOKE_DURATION_MS} from '../scene/loosePhysics';
import type {LooseParts} from '../scene/loosePhysics';

/** One essential shadowed worklamp; preset changes never remove light blocking. */
export default function NightShiftLighting({revision,readPhysics}:{revision:string;readPhysics:()=>{parts:LooseParts;now:number}}){
  const {gl,scene,size}=useThree(),light=useRef<SpotLight>(null),dirty=useRef(true);
  const profile=nightShadowProfile(useGraphicsQuality(),size.width<700||window.matchMedia('(pointer:coarse)').matches);
  const mapSize=profile.shadowMapSize;
  const target=useMemo(()=>{const object=new Object3D();object.position.set(...NIGHT_LAMP_TARGET);return object;},[]);
  useLayoutEffect(()=>{
    const previous=scene.environment,intensity=scene.environmentIntensity,auto=gl.shadowMap.autoUpdate;
    scene.environment=null;scene.environmentIntensity=0;gl.shadowMap.autoUpdate=false;dirty.current=true;
    return()=>{scene.environment=previous;scene.environmentIntensity=intensity;gl.shadowMap.autoUpdate=auto;gl.shadowMap.needsUpdate=true;};
  },[gl,scene]);
  useLayoutEffect(()=>{
    const shadow=light.current?.shadow;
    if(shadow?.map&&shadow.map.width!==mapSize){shadow.dispose();shadow.map=null;shadow.mapPass=null;}
    dirty.current=true;
  },[revision,mapSize]);
  useFrame(()=>{
    const {parts,now}=readPhysics();let moving=false;
    for(const id in parts){const p=parts[id as keyof LooseParts];if(p&&now<(p.poof?.at??p.releasedAt+LOOSE_LIFETIME_MS)+SMOKE_DURATION_MS+100){moving=true;break;}}
    if(dirty.current||moving){gl.shadowMap.needsUpdate=true;dirty.current=false;}
  });
  return <>
    <ambientLight intensity={.065}/>
    <hemisphereLight args={['#b4c6e7','#242b44',.25]}/>
    <directionalLight name="night-moon" position={[-4,10,6]} color="#b9c9ff" intensity={.40}/>
    <primitive object={target}/>
    <spotLight ref={light} name="night-worklight" position={NIGHT_LAMP_POSITION} target={target}
      color="#ffe2ad" intensity={42} distance={11} decay={2} angle={.85} penumbra={.65} castShadow
      shadow-mapSize={[mapSize,mapSize]} shadow-camera-near={.15} shadow-camera-far={11}
      shadow-bias={-.0001} shadow-normalBias={.015} shadow-radius={profile.shadowRadius}/>
  </>;
}
