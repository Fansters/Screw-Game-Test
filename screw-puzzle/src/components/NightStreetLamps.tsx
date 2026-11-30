import {useEffect,useMemo} from 'react';
import {NIGHT_STREET_LAMPS} from '../scene/nightShiftConfig';
import {createStreetLampResources} from '../scene/nightStreetLamps';

export default function NightStreetLamps(){
  const art=useMemo(createStreetLampResources,[]);
  useEffect(()=>()=>art.dispose(),[art]);
  return <group name="night-street-lamps">{NIGHT_STREET_LAMPS.map(lamp=><group key={lamp.id} name={`fixture-${lamp.id}`} position={lamp.pole} rotation={[0,lamp.yaw,0]}>
    <mesh geometry={art.body} material={art.metal} castShadow receiveShadow raycast={()=>{}}/>
    <mesh geometry={art.reflector} material={art.inside} receiveShadow raycast={()=>{}}/>
    <mesh name={`lens-${lamp.id}`} geometry={art.lens} material={art.glow} raycast={()=>{}}/>
  </group>)}</group>;
}
