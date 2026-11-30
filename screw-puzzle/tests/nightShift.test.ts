import assert from 'node:assert/strict';
import {test} from 'node:test';
import {DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three';
import {acquireLevel} from '../src/game/levelLoader.ts';
import {generateSoloPuzzle,soloLevelTemplate} from '../src/game/soloLevels.ts';
import {CAMPAIGN_LEVELS,readLevelProgress} from '../src/game/campaign.ts';
import {LEVEL_IDS,isLevelId} from '../src/game/types.ts';
import {soloRoute,soloRouteUrl} from '../src/game/soloRoute.ts';
import {casualBoardId,isCasualFinish} from '../src/game/casualLeaderboard.ts';
import {LEVEL_MODELS} from '../src/scene/levelModels.ts';
import {geometryFor} from '../src/scene/geometry.ts';
import {modelBatches} from '../src/scene/modelBatches.ts';
import {nightSurface} from '../src/scene/nightShiftArt.ts';
import {desertSurface} from '../src/scene/desertArt.ts';
import {nightShadowProfile,NIGHT_FLOODLIGHTS} from '../src/scene/nightShiftConfig.ts';
import {SCREW_RENDER_SCALE} from '../src/game/screwScale.ts';
import {SCREW_HEAD_FACE_Z} from '../src/scene/screwDimensions.ts';
import {isScrewAccessible,removeScrew} from '../src/game/rules.ts';

test('prototype route is explicit and excluded from campaign, co-op validation and public times',()=>{
  assert.equal(LEVEL_IDS.includes('nightshift' as typeof LEVEL_IDS[number]),false);
  assert.equal(isLevelId('nightshift'),false);assert.ok(!CAMPAIGN_LEVELS.some(l=>String(l.id)==='nightshift'));
  assert.equal(soloRoute('https://game.test/?prototype=nightshift'),'nightshift');
  assert.equal(soloRoute('https://game.test/?room=abc&prototype=nightshift'),null);
  assert.equal(soloRoute('https://game.test/?level=nightshift'),null);
  const normal=soloRouteUrl('https://game.test/?prototype=nightshift','desert');assert.equal(new URL(normal).searchParams.has('prototype'),false);assert.equal(soloRoute(normal),'desert');
  assert.equal(new URL(soloRouteUrl('https://game.test/?level=desert','nightshift')).searchParams.has('level'),false);
  assert.throws(()=>casualBoardId('nightshift'));assert.equal(readLevelProgress().has('nightshift'),false);
  assert.equal(isCasualFinish({runId:'00000000-0000-4000-8000-000000000001',boardId:'nightshift:layout-1:casual-1',level:'nightshift',elapsedMs:10000,extraBoxUses:0,findMatchUses:0,resumed:false,screwCount:24}),false);
});

test('both quality levels retain the four essential shadow maps within their budget',()=>{
  for(const mobile of[false,true]){const low=nightShadowProfile('low',mobile),high=nightShadowProfile('high',mobile);
    assert.equal(low.shadows,true);assert.equal(high.shadows,true);assert.equal(low.shadowMapSize,256);assert.equal(high.shadowMapSize,512);assert.equal(low.environment,false);assert.equal(high.environment,false);}
});

test('Night Shift has 24 clearable fixes, winning colour routes and under 200k render triangles without enclosing heads',async()=>{
  const lease=await acquireLevel('nightshift');
  try{
    const model=LEVEL_MODELS.nightshift,template=soloLevelTemplate('nightshift'),originals=new Map(model.pieces.map(p=>{const g=geometryFor(p);return[g,Array.from(g.attributes.position.array)] as const;}));
    const snapshot=JSON.stringify(template),batches=modelBatches('nightshift'),triangles=batches.reduce((n,b)=>n+b.geometry.attributes.position.count/3,0);
    assert.equal(template.length,24);assert.ok(triangles<=200000&&triangles>150000,String(triangles));
    const owners=new Set(template.map(s=>s.attachedTo));assert.ok(!owners.has('night-work-lamp'));
    for(const s of template)for(const blocker of s.obstructedBy??[])assert.ok(owners.has(blocker),'fixed scenery cannot lock '+s.id);
    for(const seed of[1,2,3,245,12345,987654]){const puzzle=generateSoloPuzzle('nightshift',seed);let game=puzzle.state;for(const id of puzzle.solution){assert.ok(isScrewAccessible(game,game.screws.find(s=>s.id===id)!));game=removeScrew(game,id);}assert.equal(game.status,'won');}
    const material=new MeshBasicMaterial({side:DoubleSide}),ray=new Raycaster();ray.far=.25;
    const sources=model.pieces.map(p=>{const mesh=new Mesh(geometryFor(p),material);mesh.position.set(...p.position);mesh.scale.set(...p.size);if(p.rotation)mesh.rotation.set(...p.rotation);mesh.updateMatrixWorld();return{part:p.part,mesh};});
    const rendered=batches.map(b=>({part:b.part,mesh:new Mesh(b.geometry,material)}));for(const r of rendered)r.mesh.updateMatrixWorld();
    for(const b of batches){assert.ok(Array.from(b.geometry.attributes.uv.array).every(Number.isFinite));assert.ok(Array.from(b.geometry.attributes.normal.array).every(Number.isFinite));if(b.part==='night-work-lamp')assert.equal(b.shadowCaster,false);}
    for(const s of template){const n=new Vector3(...s.normal),face=new Vector3(...s.position).addScaledVector(n,SCREW_RENDER_SCALE*SCREW_HEAD_FACE_Z);ray.set(face,n);if(!ray.intersectObjects(sources.filter(x=>x.part===s.attachedTo).map(x=>x.mesh),false).length)assert.equal(ray.intersectObjects(rendered.filter(x=>x.part===s.attachedTo).map(x=>x.mesh),false).length,0,s.id);}
    // The lamp-to-floor ray hits a real column, rather than an invented blocker.
    ray.far=12;const light=new Vector3(...NIGHT_FLOODLIGHTS[1].position),column=new Vector3(3.48,1.42,.70);ray.set(light,column.clone().sub(light).normalize());assert.ok(ray.intersectObjects(rendered.filter(x=>x.part==='night-column-3.48').map(x=>x.mesh),false).length);
    material.dispose();for(const[g,data]of originals)assert.deepEqual(Array.from(g.attributes.position.array),data);assert.equal(JSON.stringify(template),snapshot);
    console.log({nightSceneryTriangles:triangles,screws:template.length,batches:batches.length});
  }finally{lease.release();}
});

test('prototype and normal Route 67 own separate textures and release independently',async()=>{
  const night=await acquireLevel('nightshift'),day=await acquireLevel('desert');
  try{
    const a=nightSurface('night-supply-crate','#b67941'),b=desertSurface('desert-supply-crate','#b67941');assert.notEqual(a.map,b.map);
    let nightDisposed=0,dayDisposed=0;a.map!.addEventListener('dispose',()=>nightDisposed++);b.map!.addEventListener('dispose',()=>dayDisposed++);
    night.release();await new Promise(r=>setTimeout(r,750));assert.equal(nightDisposed,1);assert.equal(dayDisposed,0);assert.ok(LEVEL_MODELS.desert);assert.equal(soloLevelTemplate('desert').length,216);
  }finally{night.release();day.release();}
});
