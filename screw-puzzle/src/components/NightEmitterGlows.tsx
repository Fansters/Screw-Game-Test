import {useEffect,useLayoutEffect,useMemo} from 'react';
import {AdditiveBlending,BufferGeometry,Color,DataTexture,Float32BufferAttribute,RGBAFormat} from 'three';
import type {PartId} from '../game/types';
import {LEVEL_MODELS} from '../scene/levelModels';
import {nightEmitter} from '../scene/nightShiftArt';

/** Optical halos complement the actual grouped lights; they do not illuminate
 * surfaces or bypass foreground depth. No full-screen bloom pass is needed. */
export default function NightEmitterGlows({removedParts}:{removedParts:readonly PartId[]}){
  const art=useMemo(()=>{
    const data=new Uint8Array(32*32*4);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const k=(y*32+x)*4,r=Math.hypot(x-15.5,y-15.5)/15.5;data[k]=data[k+1]=data[k+2]=255;data[k+3]=Math.round(Math.max(0,1-r)**2*140);}
    const map=new DataTexture(data,32,32,RGBAFormat);map.needsUpdate=true;
    const sources=LEVEL_MODELS.nightshift.pieces.filter(p=>(p.kind==='ico-detail'||p.kind==='ico')&&nightEmitter(p.part,p.color));
    const batches=[true,false].map(small=>{
      const pieces=sources.filter(p=>(p.part==='night-motel-sign')===small),geometry=new BufferGeometry(),positions=pieces.flatMap(p=>p.position),colors=pieces.flatMap(p=>new Color(nightEmitter(p.part,p.color)!.color).toArray());
      geometry.setAttribute('position',new Float32BufferAttribute(positions,3));geometry.setAttribute('color',new Float32BufferAttribute(colors,3));return{pieces,geometry,size:small?.25:.52};
    });return{map,batches};
  },[]);
  useLayoutEffect(()=>{const removed=new Set(removedParts);for(const b of art.batches){const p=b.geometry.attributes.position;b.pieces.forEach((piece,i)=>p.setXYZ(i,piece.position[0],removed.has(piece.part)?-1000:piece.position[1],piece.position[2]));p.needsUpdate=true;}},[art,removedParts]);
  useEffect(()=>()=>{art.map.dispose();art.batches.forEach(b=>b.geometry.dispose());},[art]);
  return <group name="night-emitter-glows">{art.batches.map((b,i)=><points key={i} geometry={b.geometry} frustumCulled={false} raycast={()=>{}}><pointsMaterial map={art.map} vertexColors size={b.size} transparent opacity={.55} depthWrite={false} depthTest blending={AdditiveBlending} toneMapped={false}/></points>)}</group>;
}
