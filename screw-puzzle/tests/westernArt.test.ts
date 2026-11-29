import assert from 'node:assert/strict';
import {test} from 'node:test';
import {acquireLevel} from '../src/game/levelLoader.ts';
import {LEVEL_MODELS} from '../src/scene/levelModels.ts';
import {modelBatches} from '../src/scene/modelBatches.ts';
import {westernFinish,westernSurface} from '../src/scene/westernArt.ts';
import {soloLevelTemplate} from '../src/game/soloLevels.ts';
import {DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three';
import {SCREW_RENDER_SCALE} from '../src/game/screwScale.ts';
import {SCREW_HEAD_FACE_Z} from '../src/scene/screwDimensions.ts';

test('Western art retains source/mounts, finite UVs, visible heads and a bounded textured render budget',async()=>{
 const lease=await acquireLevel('western');try{
  const model=LEVEL_MODELS.western,fixings=JSON.stringify(soloLevelTemplate('western'));
  const before=new Map(model.pieces.map(p=>[p.geometry!,Array.from(p.geometry!.attributes.position.array)])),batches=modelBatches('western');let triangles=0,casters=0;
  for(const b of batches){const p=b.geometry.attributes.position,uv=b.geometry.attributes.uv;assert.equal(uv.count,p.count);assert.ok(Array.from(uv.array).every(Number.isFinite));assert.ok(Array.from(b.geometry.attributes.normal.array).every(Number.isFinite));triangles+=p.count/3;if(b.shadowCaster)casters++;}
  assert.ok(triangles>=250000&&triangles<=350000,String(triangles));assert.ok(casters>0&&casters<batches.length);
  for(const[g,data]of before)assert.deepEqual(Array.from(g.attributes.position.array),data);assert.equal(JSON.stringify(soloLevelTemplate('western')),fixings);
  const mat=new MeshBasicMaterial({side:DoubleSide}),ray=new Raycaster();ray.far=.25;
  const source=model.pieces.map(p=>{const m=new Mesh(p.geometry!,mat);m.position.set(...p.position);m.scale.set(...p.size);if(p.rotation)m.rotation.set(...p.rotation);m.updateMatrixWorld();return{part:p.part,mesh:m};});
  const render=batches.map(b=>({part:b.part,mesh:new Mesh(b.geometry,mat)}));for(const r of render)r.mesh.updateMatrixWorld();
  for(const screw of soloLevelTemplate('western')){const n=new Vector3(...screw.normal),face=new Vector3(...screw.position).addScaledVector(n,SCREW_RENDER_SCALE*SCREW_HEAD_FACE_Z);ray.set(face,n);if(!ray.intersectObjects(source.filter(o=>o.part===screw.attachedTo).map(o=>o.mesh),false).length)assert.equal(ray.intersectObjects(render.filter(o=>o.part===screw.attachedTo).map(o=>o.mesh),false).length,0,screw.id);}
  mat.dispose();
  const wood=westernSurface('western-wagon-body','#c58b4c'),stone=westernSurface('western-base-0','#d8794c'),canvas=westernSurface('western-wagon-canopy','#fff0cc'),metal=westernSurface('western-mine-cart','#56606c');
  assert.notEqual(wood.map,stone.map);assert.ok(canvas.roughness!>metal.roughness!);assert.equal(metal.metalness,.55);assert.equal(westernFinish('western-tower-water','#66b9c6'),'water');assert.equal(westernFinish('western-lantern-1','#efb93e'),'glass');
  let disposed=0;wood.map!.addEventListener('dispose',()=>disposed++);lease.release();await new Promise(r=>setTimeout(r,750));assert.equal(disposed,1);const next=await acquireLevel('western');try{assert.notEqual(westernSurface('western-wagon-body','#c58b4c').map,wood.map);}finally{next.release();}
  console.log({renderTriangles:triangles,batches:batches.length,shadowCasters:casters});
 }finally{lease.release();}
});
