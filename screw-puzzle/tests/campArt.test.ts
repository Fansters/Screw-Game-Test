import assert from 'node:assert/strict';
import {test} from 'node:test';
import {DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three';
import {acquireLevel} from '../src/game/levelLoader.ts';
import {soloLevelTemplate} from '../src/game/soloLevels.ts';
import {SCREW_RENDER_SCALE} from '../src/game/screwScale.ts';
import {SCREW_HEAD_FACE_Z} from '../src/scene/screwDimensions.ts';
import {geometryFor} from '../src/scene/geometry.ts';
import {LEVEL_MODELS} from '../src/scene/levelModels.ts';
import {modelBatches} from '../src/scene/modelBatches.ts';
import {campSurface,campFinish} from '../src/scene/campArt.ts';
import {materialForQuality} from '../src/scene/materialQuality.ts';
import {daylightLighting} from '../src/scene/daylight.ts';

test('daylight uses a bounded reflection fill and compensates Low without changing sun direction or strength',()=>{
  const high=daylightLighting('high'),low=daylightLighting('low');
  assert.equal(high.sun,low.sun);assert.equal(high.fill,low.fill);
  assert.ok(high.environment>0&&high.environment<=.15);assert.equal(low.environment,0);
  assert.ok(low.ambient>high.ambient&&low.ambient-high.ambient<.2);
  assert.ok(low.hemisphere>high.hemisphere&&low.hemisphere-high.hemisphere<.3);
});

test('Camp render upgrade preserves source solids, every fixing and exposed head, then releases textures and batches',async()=>{
  const lease=await acquireLevel('campsite');
  try{
    const model=LEVEL_MODELS.campsite,fixings=JSON.stringify(soloLevelTemplate('campsite'));
    const originals=new Map(model.pieces.map(p=>{const g=geometryFor(p);return[g,Array.from(g.attributes.position.array)] as const;}));
    const batches=modelBatches('campsite');let triangles=0;
    for(const b of batches){
      const g=b.geometry,p=g.attributes.position;
      assert.equal(g.attributes.uv.count,p.count);assert.equal(g.attributes.color.count,p.count);
      for(const a of [g.attributes.uv,g.attributes.normal,g.attributes.position,g.attributes.color])assert.ok(Array.from(a.array).every(Number.isFinite));
      triangles+=p.count/3;
    }
    assert.ok(triangles>=250000&&triangles<=350000,String(triangles));
    assert.ok(batches.some(b=>b.shadowCaster));assert.ok(batches.some(b=>!b.shadowCaster));
    const material=new MeshBasicMaterial({side:DoubleSide}),ray=new Raycaster();ray.far=.25;
    const source=model.pieces.map(p=>{const mesh=new Mesh(geometryFor(p),material);mesh.position.set(...p.position);mesh.scale.set(...p.size);if(p.rotation)mesh.rotation.set(...p.rotation);mesh.updateMatrixWorld();return{part:p.part,mesh};});
    const rendered=batches.map(b=>({part:b.part,mesh:new Mesh(b.geometry,material)}));for(const entry of rendered)entry.mesh.updateMatrixWorld();
    for(const s of soloLevelTemplate('campsite')){
      const normal=new Vector3(...s.normal),face=new Vector3(...s.position).addScaledVector(normal,SCREW_RENDER_SCALE*SCREW_HEAD_FACE_Z);ray.set(face,normal);
      if(!ray.intersectObjects(source.filter(x=>x.part===s.attachedTo).map(x=>x.mesh),false).length)
        assert.equal(ray.intersectObjects(rendered.filter(x=>x.part===s.attachedTo).map(x=>x.mesh),false).length,0,s.id+' must not become enclosed by render detail');
    }
    material.dispose();
    for(const[g,positions]of originals)assert.deepEqual(Array.from(g.attributes.position.array),positions);
    assert.equal(JSON.stringify(soloLevelTemplate('campsite')),fixings);
    assert.equal(soloLevelTemplate('campsite').length,240);
    const wood=campSurface('camp-tree-0-trunk','#a86e3e'),canvas=campSurface('camp-tent-roof-1','#f3ba37'),water=campSurface('camp-lake-0','#4aaabd'),metal=campSurface('camp-chassis','#5d6d69');
    assert.notEqual(wood.map,canvas.map);assert.ok(canvas.roughness!>metal.roughness!);
    assert.equal(campFinish('camp-lantern-0','#f9d47a'),'glass');
    assert.ok(!water.transparent&&water.opacity!==0);assert.equal(materialForQuality(water,'low').color,water.color);
    assert.equal(materialForQuality(wood,'low').bumpMap,null);assert.ok(wood.bumpMap);
    let texturesDisposed=0,batchesDisposed=0;
    wood.map!.addEventListener('dispose',()=>texturesDisposed++);
    batches[0].geometry.addEventListener('dispose',()=>batchesDisposed++);
    lease.release();await new Promise(resolve=>setTimeout(resolve,750));
    assert.equal(texturesDisposed,1);assert.equal(batchesDisposed,1);
    console.log({campTriangles:triangles,batches:batches.length,shadowCasters:batches.filter(b=>b.shadowCaster).length});
  }finally{lease.release();}
});
