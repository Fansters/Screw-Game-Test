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
import {desertSurface,desertFinish,desertRenderPiece,desertArtGeometry} from '../src/scene/desertArt.ts';
import {materialForQuality} from '../src/scene/materialQuality.ts';
import {hasEnhancedScenery} from '../src/scene/daylight.ts';

test('Route 67 render upgrade preserves source solids, every fixing and exposed head, then releases textures and batches',async()=>{
  const lease=await acquireLevel('desert');
  try{
    const model=LEVEL_MODELS.desert,fixings=JSON.stringify(soloLevelTemplate('desert'));
    const routeX=model.pivots['desert-route-sign']![0];
    assert.equal(model.pieces.filter(p=>!desertRenderPiece(p,routeX)).length,2,'replace both legacy stems after the final sign translation');
    const second=model.pieces.find(p=>p.part==='desert-route-sign'&&p.kind==='ring'&&p.position[0]>routeX)!;
    const seven=desertArtGeometry(second,geometryFor(second),routeX);
    assert.equal(seven.index!.count/3,24,'the second glyph is the top bar and diagonal seven');seven.dispose();
    const originals=new Map(model.pieces.map(p=>{const g=geometryFor(p);return[g,Array.from(g.attributes.position.array)] as const;}));
    assert.equal(hasEnhancedScenery('desert'),true);assert.equal(hasEnhancedScenery('cottage'),false);const batches=modelBatches('desert');let triangles=0;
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
    for(const s of soloLevelTemplate('desert')){
      const normal=new Vector3(...s.normal),face=new Vector3(...s.position).addScaledVector(normal,SCREW_RENDER_SCALE*SCREW_HEAD_FACE_Z);ray.set(face,normal);
      if(!ray.intersectObjects(source.filter(x=>x.part===s.attachedTo).map(x=>x.mesh),false).length)
        assert.equal(ray.intersectObjects(rendered.filter(x=>x.part===s.attachedTo).map(x=>x.mesh),false).length,0,s.id+' must not become enclosed by render detail');
    }
    material.dispose();
    for(const[g,positions]of originals)assert.deepEqual(Array.from(g.attributes.position.array),positions);
    assert.equal(JSON.stringify(soloLevelTemplate('desert')),fixings);
    assert.equal(soloLevelTemplate('desert').length,216);
    const wood=desertSurface('desert-supply-crate','#b67941'),canvas=desertSurface('desert-shop-awning','#e95f4c'),paint=desertSurface('desert-car-side-1','#479b91'),metal=desertSurface('desert-car-grille','#6a7176');
    assert.notEqual(wood.map,canvas.map);assert.ok(canvas.roughness!>metal.roughness!);
    assert.equal(desertFinish('desert-motel-sign','#ffc546'),'glass');
    assert.ok(!paint.transparent&&paint.opacity!==0);assert.equal(materialForQuality(paint,'low').color,paint.color);
    assert.equal(materialForQuality(wood,'low').bumpMap,null);assert.ok(wood.bumpMap);
    let texturesDisposed=0,batchesDisposed=0;
    wood.map!.addEventListener('dispose',()=>texturesDisposed++);
    batches[0].geometry.addEventListener('dispose',()=>batchesDisposed++);
    lease.release();await new Promise(resolve=>setTimeout(resolve,750));
    assert.equal(texturesDisposed,1);assert.equal(batchesDisposed,1);
    console.log({desertTriangles:triangles,batches:batches.length,shadowCasters:batches.filter(b=>b.shadowCaster).length});
  }finally{lease.release();}
});

