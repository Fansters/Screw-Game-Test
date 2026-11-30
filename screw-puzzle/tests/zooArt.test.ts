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
import {zooSurface,zooFinish} from '../src/scene/zooArt.ts';
import {materialForQuality} from '../src/scene/materialQuality.ts';
import {hasEnhancedScenery} from '../src/scene/daylight.ts';

test('Zoo render upgrade preserves source solids, every fixing and exposed head, then releases textures and batches',async()=>{
  const lease=await acquireLevel('zoo');
  try{
    const model=LEVEL_MODELS.zoo,fixings=JSON.stringify(soloLevelTemplate('zoo'));
    const originals=new Map(model.pieces.map(p=>{const g=geometryFor(p);return[g,Array.from(g.attributes.position.array)] as const;}));
    assert.equal(hasEnhancedScenery('zoo'),true);assert.equal(hasEnhancedScenery('cottage'),false);const batches=modelBatches('zoo');let triangles=0;
    for(const b of batches){
      const g=b.geometry,p=g.attributes.position;
      assert.equal(g.attributes.uv.count,p.count);assert.equal(g.attributes.color.count,p.count);
      for(const a of [g.attributes.uv,g.attributes.normal,g.attributes.position,g.attributes.color])assert.ok(Array.from(a.array).every(Number.isFinite));
      triangles+=p.count/3;
    }
    assert.ok(triangles>=150000&&triangles<=205000,String(triangles));
    assert.ok(batches.some(b=>b.shadowCaster));assert.ok(batches.some(b=>!b.shadowCaster));
    const material=new MeshBasicMaterial({side:DoubleSide}),ray=new Raycaster();ray.far=.25;
    const source=model.pieces.map(p=>{const mesh=new Mesh(geometryFor(p),material);mesh.position.set(...p.position);mesh.scale.set(...p.size);if(p.rotation)mesh.rotation.set(...p.rotation);mesh.updateMatrixWorld();return{part:p.part,mesh};});
    const rendered=batches.map(b=>({part:b.part,mesh:new Mesh(b.geometry,material)}));for(const entry of rendered)entry.mesh.updateMatrixWorld();
    for(const s of soloLevelTemplate('zoo')){
      const normal=new Vector3(...s.normal),face=new Vector3(...s.position).addScaledVector(normal,SCREW_RENDER_SCALE*SCREW_HEAD_FACE_Z);ray.set(face,normal);
      if(!ray.intersectObjects(source.filter(x=>x.part===s.attachedTo).map(x=>x.mesh),false).length)
        assert.equal(ray.intersectObjects(rendered.filter(x=>x.part===s.attachedTo).map(x=>x.mesh),false).length,0,s.id+' must not become enclosed by render detail');
      if(!ray.intersectObjects(source.map(x=>x.mesh),false).length)
        assert.equal(ray.intersectObjects(rendered.map(x=>x.mesh),false).length,0,s.id+' must not gain a neighbouring visual blocker');
    }
    material.dispose();
    for(const[g,positions]of originals)assert.deepEqual(Array.from(g.attributes.position.array),positions);
    assert.equal(JSON.stringify(soloLevelTemplate('zoo')),fixings);
    assert.equal(soloLevelTemplate('zoo').length,231);
    const wood=zooSurface('zoo-bench-0','#b88653'),canvas=zooSurface('zoo-gate-banner-1','#9c76b9'),paint=zooSurface('zoo-ticket-roof','#b95146'),metal=zooSurface('zoo-lamp-0','#466168');
    assert.notEqual(wood.map,canvas.map);assert.ok(canvas.roughness!>metal.roughness!);
    assert.equal(zooFinish('zoo-giraffe-body','#eac06a'),'fur');
    assert.equal(zooFinish('zoo-cascade-0','#55c8ce'),'waterfall');
    assert.notEqual(zooSurface('zoo-cascade-0','#55c8ce').map,zooSurface('zoo-pool-water-0','#55c8ce').map);
    assert.ok(!paint.transparent&&paint.opacity!==0);assert.equal(materialForQuality(paint,'low').color,paint.color);
    assert.equal(materialForQuality(wood,'low').bumpMap,null);assert.ok(wood.bumpMap);
    let texturesDisposed=0,batchesDisposed=0;
    wood.map!.addEventListener('dispose',()=>texturesDisposed++);
    batches[0].geometry.addEventListener('dispose',()=>batchesDisposed++);
    lease.release();await new Promise(resolve=>setTimeout(resolve,750));
    assert.equal(texturesDisposed,1);assert.equal(batchesDisposed,1);
    console.log({zooTriangles:triangles,batches:batches.length,shadowCasters:batches.filter(b=>b.shadowCaster).length});
  }finally{lease.release();}
});
