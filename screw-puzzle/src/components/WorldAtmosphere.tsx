import {useEffect,useLayoutEffect,useMemo,useRef}from'react';
import{useFrame,useThree}from'@react-three/fiber';
import{Box3,BufferGeometry,DataTexture,Float32BufferAttribute,Mesh,MeshStandardMaterial,RGBAFormat,Vector3}from'three';
import type{Points}from'three';
import type{PartId}from'../game/types';
import{LEVEL_MODELS}from'../scene/levelModels';
import{geometryFor}from'../scene/geometry';
import{useGraphicsQuality}from'./graphicsQuality';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
/** Tiny owned particles and steady surface breathing; no moving screwed solids. */
export default function WorldAtmosphere({level,removedParts}:{level:'cottage'|'arctic'|'paris';removedParts:readonly PartId[]}){
 const{scene}=useThree(),quality=useGraphicsQuality(),removed=useMemo(()=>new Set(removedParts),[removedParts]),drift=useRef<Points>(null),steam=useRef<Points>(null),glow=useRef<{part:PartId;mesh:Mesh}[]>([]);
 const art=useMemo(()=>{
  const model=LEVEL_MODELS[level],chimney=level==='cottage'?'chimney':level==='arctic'?'arctic-chimney':'paris-cafe-chimney-0',bounds=new Box3();
  for(const p of model.pieces.filter(p=>p.part===chimney)){const m=new Mesh(geometryFor(p));m.position.set(...p.position);m.scale.set(...p.size);if(p.rotation)m.rotation.set(...p.rotation);m.updateMatrixWorld();bounds.union(new Box3().setFromObject(m));}
  const at=bounds.getCenter(new Vector3());at.y=bounds.max.y;
  const a=new BufferGeometry(),b=new BufferGeometry();a.setAttribute('position',new Float32BufferAttribute(new Float32Array(24),3));b.setAttribute('position',new Float32BufferAttribute(new Float32Array(12),3));
  const bytes=new Uint8Array(16*16*4);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const k=(y*16+x)*4;bytes[k]=bytes[k+1]=bytes[k+2]=255;bytes[k+3]=Math.round(Math.max(0,1-Math.hypot(x-7.5,y-7.5)/7.5)**2*255);}const map=new DataTexture(bytes,16,16,RGBAFormat);map.needsUpdate=true;
  return{a,b,map,at,chimney:chimney as PartId,anchor:(level==='paris'?'paris-tree-crown-0':level==='arctic'?'arctic-ice-summit':'snowbank-front') as PartId};
 },[level]);
 useEffect(()=>()=>{art.a.dispose();art.b.dispose();art.map.dispose();},[art]);
 useLayoutEffect(()=>{const meshes:{part:PartId;mesh:Mesh}[]=[];scene.traverse(o=>{const part=o.parent?.userData.part;if(o instanceof Mesh&&part&&(Array.isArray(o.material)?o.material:[o.material]).some(m=>m instanceof MeshStandardMaterial&&m.emissive.getHex()>0))meshes.push({part,mesh:o});});glow.current=meshes;art.a.setDrawRange(0,quality==='high'?8:3);art.b.setDrawRange(0,quality==='high'?4:2);},[scene,quality,art]);
 useFrame(({clock})=>{
  const t=clock.elapsedTime,moving=!reduced.matches;
  if(drift.current){drift.current.visible=moving&&!removed.has(art.anchor);const p=art.a.attributes.position;for(let i=0;i<art.a.drawRange.count;i++){const f=(t*.06+i*.137)%1;p.setXYZ(i,Math.sin(i*2.4+t*.12)*(level==='cottage'?3:4.7),.3+(1-f)*(level==='cottage'?4:5),Math.cos(i*1.6+t*.08)*3.9);}p.needsUpdate=true;}
  if(steam.current){steam.current.visible=moving&&!removed.has(art.chimney);const p=art.b.attributes.position;for(let i=0;i<art.b.drawRange.count;i++){const f=(t*.15+i*.25)%1;p.setXYZ(i,art.at.x+Math.sin(i+t*.4)*f*.16,art.at.y+.06+f*.42,art.at.z+Math.cos(i+t*.3)*f*.12);}p.needsUpdate=true;}
  for(const{part,mesh}of glow.current){if(removed.has(part))continue;for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material])if(m instanceof MeshStandardMaterial&&m.emissive.getHex()>0)m.emissiveIntensity=(level==='paris'?.14:.16)+(moving?.012*Math.sin(t*.6+mesh.id):0);}
 });
 return <group name="world-atmosphere-effects">
  <points name="world-drift" ref={drift} geometry={art.a} frustumCulled={false} raycast={()=>{}}><pointsMaterial map={art.map} size={level==='paris'?.022:.035} color={level==='paris'?'#d8ccae':'#edf8ff'} transparent opacity={.22} depthWrite={false}/></points>
  <points name="world-steam" ref={steam} geometry={art.b} frustumCulled={false} raycast={()=>{}}><pointsMaterial map={art.map} size={.13} color="#e4e6df" transparent opacity={.10} depthWrite={false}/></points>
 </group>;
}
