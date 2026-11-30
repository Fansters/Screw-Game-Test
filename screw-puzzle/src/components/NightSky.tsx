import {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {WebGLCubeRenderTarget} from 'three';
import {createNightSkyTexture} from '../scene/nightSky';

export default function NightSky(){
  const {scene,gl}=useThree();
  useLayoutEffect(()=>{
    const previous=scene.background,intensity=scene.backgroundIntensity,blur=scene.backgroundBlurriness;
    // Bound the cube explicitly: automatic equirectangular conversion would
    // create 1024px faces from this panorama. Conversion happens once, not on orbit.
    const source=createNightSkyTexture(),cube=new WebGLCubeRenderTarget(512);
    cube.fromEquirectangularTexture(gl,source);source.dispose();
    scene.background=cube.texture;scene.backgroundIntensity=1;scene.backgroundBlurriness=0;
    return()=>{scene.background=previous;scene.backgroundIntensity=intensity;scene.backgroundBlurriness=blur;cube.dispose();};
  },[scene,gl]);
  return null;
}
