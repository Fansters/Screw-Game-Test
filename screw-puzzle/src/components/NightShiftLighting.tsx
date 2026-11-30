import {useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Object3D} from 'three';
import type {SpotLight} from 'three';
import {useGraphicsQuality} from './graphicsQuality';
import {NIGHT_LAMP_POSITION,NIGHT_LAMP_TARGET,NIGHT_LIGHTING,NIGHT_EXTRA_LIGHTS,nightLocalShadowSize,nightStreetShadowSize,nightShadowProfile} from '../scene/nightShiftConfig';
import NightStreetLamps from './NightStreetLamps';
import {LOOSE_LIFETIME_MS,SMOKE_DURATION_MS} from '../scene/loosePhysics';
import type {LooseParts} from '../scene/loosePhysics';

/** Fixed local emitters; all presets retain real blocking and distance falloff. */
export default function NightShiftLighting({revision,readPhysics}:{revision:string;readPhysics:()=>{parts:LooseParts;now:number}}){
  const {gl,scene,size}=useThree(),light=useRef<SpotLight>(null),locals=useRef<(SpotLight|null)[]>([]),dirty=useRef(true);
  const quality=useGraphicsQuality(),profile=nightShadowProfile(quality,size.width<700||window.matchMedia('(pointer:coarse)').matches);
  const mapSize=profile.shadowMapSize;
  const localSize=nightLocalShadowSize(quality);
  const streetSize=nightStreetShadowSize(quality);
  const target=useMemo(()=>{const object=new Object3D();object.position.set(...NIGHT_LAMP_TARGET);return object;},[]);
  const localTargets=useMemo(()=>NIGHT_EXTRA_LIGHTS.map(config=>{const object=new Object3D();object.position.set(...config.target);return object;}),[]);
  useLayoutEffect(()=>{
    const previous=scene.environment,intensity=scene.environmentIntensity,auto=gl.shadowMap.autoUpdate;
    scene.environment=null;scene.environmentIntensity=0;gl.shadowMap.autoUpdate=false;dirty.current=true;
    return()=>{scene.environment=previous;scene.environmentIntensity=intensity;gl.shadowMap.autoUpdate=auto;gl.shadowMap.needsUpdate=true;};
  },[gl,scene]);
  useLayoutEffect(()=>{
    for(const [i,lamp] of [light.current,...locals.current].entries()){
      const shadow=lamp?.shadow,size=i===0?mapSize:NIGHT_EXTRA_LIGHTS[i-1].id.startsWith('street-')?streetSize:localSize;
      if(shadow?.map&&shadow.map.width!==size){shadow.dispose();shadow.map=null;shadow.mapPass=null;}
    }
    dirty.current=true;
  },[revision,mapSize,localSize,streetSize]);
  useFrame(()=>{
    const {parts,now}=readPhysics();let moving=false;
    for(const id in parts){const p=parts[id as keyof LooseParts];if(p&&now<(p.poof?.at??p.releasedAt+LOOSE_LIFETIME_MS)+SMOKE_DURATION_MS+100){moving=true;break;}}
    if(dirty.current||moving){gl.shadowMap.needsUpdate=true;dirty.current=false;}
  });
  return <>
    <ambientLight intensity={NIGHT_LIGHTING.ambient}/>
    <hemisphereLight args={['#aebbd0','#111827',NIGHT_LIGHTING.hemisphere]}/>
    <directionalLight name="night-moon" position={[-4,10,6]} color="#aebbd0" intensity={NIGHT_LIGHTING.moon}/>
    <primitive object={target}/>
    <spotLight ref={light} name="night-worklight" position={NIGHT_LAMP_POSITION} target={target}
      color={NIGHT_LIGHTING.lampColor} intensity={NIGHT_LIGHTING.lamp} distance={11} decay={2} angle={.85} penumbra={.65} castShadow
      shadow-mapSize={[mapSize,mapSize]} shadow-camera-near={.15} shadow-camera-far={11}
      shadow-bias={-.0001} shadow-normalBias={.015} shadow-radius={profile.shadowRadius}/>
    <NightStreetLamps/>
    {NIGHT_EXTRA_LIGHTS.map((config,index)=><group key={config.id}>
      <primitive object={localTargets[index]}/>
      <spotLight ref={lamp=>{locals.current[index]=lamp;}} name={`night-light-${config.id}`} position={config.position} target={localTargets[index]}
        color={config.color} intensity={config.intensity} distance={config.distance} decay={2} angle={config.angle} penumbra={.65} castShadow
        shadow-mapSize={config.id.startsWith('street-')?[streetSize,streetSize]:[localSize,localSize]} shadow-camera-near={.06} shadow-camera-far={config.distance}
        shadow-bias={-.00012} shadow-normalBias={.012} shadow-radius={profile.shadowRadius}/>
    </group>)}
    <mesh name="night-store-ceiling-fixture" position={[-1.4,2.54,-1.85]} raycast={()=>{}}><boxGeometry args={[.65,.035,.24]}/><meshBasicMaterial color="#e5dcc1"/></mesh>
  </>;
}
