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
import {castleSurface,castleFinish} from '../src/scene/castleArt.ts';
import {materialForQuality} from '../src/scene/materialQuality.ts';
import {hasEnhancedScenery} from '../src/scene/daylight.ts';

test('Castle render upgrade preserves source solids, every fixing and exposed head, then releases textures and batches',async()=>{
  const lease=await acquireLevel('castle');
  try{
    const model=LEVEL_MODELS.castle,fixings=JSON.stringify(soloLevelTemplate('castle'));
    const originals=new Map(model.pieces.map(p=>{const g=geometryFor(p);return[g,Array.from(g.attributes.position.array)] as const;}));
    assert.equal(hasEnhancedScenery('castle'),true);assert.equal(hasEnhancedScenery('cottage'),false);const batches=modelBatches('castle');let triangles=0;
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
    for(const s of soloLevelTemplate('castle')){
      const normal=new Vector3(...s.normal),face=new Vector3(...s.position).addScaledVector(normal,SCREW_RENDER_SCALE*SCREW_HEAD_FACE_Z);ray.set(face,normal);
      if(!ray.intersectObjects(source.filter(x=>x.part===s.attachedTo).map(x=>x.mesh),false).length)
        assert.equal(ray.intersectObjects(rendered.filter(x=>x.part===s.attachedTo).map(x=>x.mesh),false).length,0,s.id+' must not become enclosed by render detail');
      if(!ray.intersectObjects(source.map(x=>x.mesh),false).length)
        assert.equal(ray.intersectObjects(rendered.map(x=>x.mesh),false).length,0,s.id+' must not gain a neighbouring visual blocker');
    }
    material.dispose();
    for(const[g,positions]of originals)assert.deepEqual(Array.from(g.attributes.position.array),positions);
    assert.equal(JSON.stringify(soloLevelTemplate('castle')),fixings);
    assert.equal(soloLevelTemplate('castle').length,225);
    const wood=castleSurface('castle-market-counter','#db9b52'),canvas=castleSurface('castle-lion-banner-left','#ee3943'),metal=castleSurface('castle-spear-rack','#526475');
    assert.notEqual(wood.map,canvas.map);assert.ok(canvas.roughness!>metal.roughness!);
    assert.equal(castleFinish('castle-hay-bale-0','#db9b52'),'straw');
    assert.equal(castleFinish('castle-hall-roof-1-0','#ee3943'),'roof-tile');
    assert.equal(materialForQuality(wood,'low').bumpMap,null);assert.ok(wood.bumpMap);
    let texturesDisposed=0,batchesDisposed=0;
    wood.map!.addEventListener('dispose',()=>texturesDisposed++);
    batches[0].geometry.addEventListener('dispose',()=>batchesDisposed++);
    lease.release();await new Promise(resolve=>setTimeout(resolve,750));
    assert.equal(texturesDisposed,1);assert.equal(batchesDisposed,1);
    console.log({castleTriangles:triangles,batches:batches.length,shadowCasters:batches.filter(b=>b.shadowCaster).length});
  }finally{lease.release();}
});
