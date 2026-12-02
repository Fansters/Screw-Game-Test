import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {BoxGeometry,MeshBasicMaterial,MeshStandardMaterial,Object3D,PlaneGeometry,Quaternion,Vector3} from 'three';
import type {SpotLight} from 'three';
import {useGraphicsQuality} from './graphicsQuality';
import {NIGHT_LIGHTING,NIGHT_FLOODLIGHTS,nightShadowProfile} from '../scene/nightShiftConfig';
import {LOOSE_LIFETIME_MS,SMOKE_DURATION_MS} from '../scene/loosePhysics';
import type {LooseParts} from '../scene/loosePhysics';

/** Four fixed sources remain available through the entire round. */
export default function NightShiftLighting({revision,readPhysics,level='nightshift'}:{level?:'paris'|'nightshift';revision:string;readPhysics:()=>{parts:LooseParts;now:number}}){
  const {gl,scene,size}=useThree(),lamps=useRef<(SpotLight|null)[]>([]),dirty=useRef(true);
  const quality=useGraphicsQuality(),profile=nightShadowProfile(quality,size.width<700||window.matchMedia('(pointer:coarse)').matches),mapSize=profile.shadowMapSize;
  const configs=useMemo(()=>NIGHT_FLOODLIGHTS.map(c=>level==='paris'?{...c,position:[c.position[0],7.6,c.position[2]] as [number,number,number],target:[c.target[0],2.2,c.target[2]] as [number,number,number]}:c),[level]);
  const targets=useMemo(()=>configs.map(config=>{const target=new Object3D();target.position.set(...config.target);return target;}),[configs]);
  const housings=useMemo(()=>configs.map(config=>{
    const direction=new Vector3(...config.target).sub(new Vector3(...config.position)).normalize();
    return{position:new Vector3(...config.position).addScaledVector(direction,-.09),rotation:new Quaternion().setFromUnitVectors(new Vector3(0,0,1),direction)};
  }),[configs]);
  useLayoutEffect(()=>{
    const previous=scene.environment,intensity=scene.environmentIntensity,auto=gl.shadowMap.autoUpdate;
    scene.environment=null;scene.environmentIntensity=0;gl.shadowMap.autoUpdate=false;dirty.current=true;
    return()=>{scene.environment=previous;scene.environmentIntensity=intensity;gl.shadowMap.autoUpdate=auto;gl.shadowMap.needsUpdate=true;};
  },[gl,scene]);
  useLayoutEffect(()=>{
    for(const lamp of lamps.current){const shadow=lamp?.shadow;if(shadow?.map&&shadow.map.width!==mapSize){shadow.dispose();shadow.map=null;shadow.mapPass=null;}}
    dirty.current=true;
  },[revision,mapSize]);
  useFrame(()=>{
    const {parts,now}=readPhysics();let moving=false;
    for(const id in parts){const p=parts[id as keyof LooseParts];if(p&&now<(p.poof?.at??p.releasedAt+LOOSE_LIFETIME_MS)+SMOKE_DURATION_MS+100){moving=true;break;}}
    if(dirty.current||moving){gl.shadowMap.needsUpdate=true;dirty.current=false;}
  });
  const art=useMemo(()=>({body:new BoxGeometry(.62,.35,.15),lens:new PlaneGeometry(.51,.24),metal:new MeshStandardMaterial({color:'#303a46',roughness:.75}),glow:new MeshBasicMaterial({color:'#e8dfc7'})}),[]);
  useEffect(()=>()=>{art.body.dispose();art.lens.dispose();art.metal.dispose();art.glow.dispose();},[art]);
  return <>
    <ambientLight intensity={NIGHT_LIGHTING.ambient}/>
    <hemisphereLight args={['#aebbd0','#111827',NIGHT_LIGHTING.hemisphere]}/>
    <directionalLight name="night-moon" position={[-4,10,6]} color="#aebbd0" intensity={NIGHT_LIGHTING.moon}/>
    {configs.map((config,index)=><group key={config.id}>
      <primitive object={targets[index]}/>
      <spotLight ref={lamp=>{lamps.current[index]=lamp;}} name={`night-light-${config.id}`} position={config.position} target={targets[index]}
        color={config.color} intensity={config.intensity} distance={config.distance} decay={2} angle={config.angle} penumbra={.65} castShadow
        shadow-mapSize={[mapSize,mapSize]} shadow-camera-near={.06} shadow-camera-far={config.distance}
        shadow-bias={-.00012} shadow-normalBias={.012} shadow-radius={profile.shadowRadius}/>
      <group name={`fixture-${config.id}`} position={housings[index].position} quaternion={housings[index].rotation}>
        <mesh geometry={art.body} material={art.metal} raycast={()=>{}}/>
        <mesh position={[0,0,.078]} geometry={art.lens} material={art.glow} raycast={()=>{}}/>
      </group>
    </group>)}
  </>;
}
