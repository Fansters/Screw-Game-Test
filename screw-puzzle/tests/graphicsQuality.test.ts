import assert from 'node:assert/strict';
import {test} from 'node:test';
import {BoxGeometry,Color,Group,Mesh,MeshStandardMaterial,Texture} from 'three';
import {createGraphicsQualityStore,GRAPHICS_QUALITY_KEY,graphicsProfile} from '../src/game/graphicsQuality.ts';
import {materialForQuality} from '../src/scene/materialQuality.ts';
import {showPartAppearance} from '../src/scene/partAppearance.ts';

test('graphics default to High, reject corrupt saved choices and persist separately from gameplay/preferences',()=>{
 const values=new Map<string,string>([['screw-it:preferences:v1','{"uiScale":1.1}'],['saved-run','unchanged']]);
 const storage={getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>{values.set(key,value);}};
 for(const bad of['not json','"ultra"','{"quality":"low"}','1']){values.set(GRAPHICS_QUALITY_KEY,bad);assert.equal(createGraphicsQualityStore(storage).getSnapshot().quality,'high');}
 const store=createGraphicsQualityStore(storage);store.set('low');assert.equal(createGraphicsQualityStore(storage).getSnapshot().quality,'low');assert.equal(values.get('saved-run'),'unchanged');assert.equal(values.get('screw-it:preferences:v1'),'{"uiScale":1.1}');
 store.set('high');assert.equal(createGraphicsQualityStore(storage).getSnapshot().quality,'high');
});

test('graphics choices work when storage throws and only changed snapshots notify live consumers',()=>{
 const store=createGraphicsQualityStore({getItem:()=>{throw Error('denied');},setItem:()=>{throw Error('full');}});
 assert.deepEqual(store.getSnapshot(),{quality:'high',persistent:false});let calls=0;const off=store.subscribe(()=>calls++);
 store.set('low');assert.deepEqual(store.getSnapshot(),{quality:'low',persistent:false});assert.equal(calls,1);const snapshot=store.getSnapshot();store.set('low');assert.equal(store.getSnapshot(),snapshot);
 off();store.set('high');assert.equal(calls,1);
});

test('cross-tab choices are validated, ignore malformed updates and handle cleared storage',()=>{
 const store=createGraphicsQualityStore();store.acceptStored('"low"');assert.equal(store.getSnapshot().quality,'low');
 for(const bad of['bad','"medium"','{}'])store.acceptStored(bad);assert.equal(store.getSnapshot().quality,'low');
 store.acceptStored(null);assert.equal(store.getSnapshot().quality,'high');
});

test('Low reduces graphics work on every screen while essential lighting keeps a shadow floor',()=>{
 for(const mobile of[false,true]){const high=graphicsProfile('high',mobile),low=graphicsProfile('low',mobile);assert.ok(typeof low.dpr==='number'&&low.dpr<1);assert.ok(Array.isArray(high.dpr)&&high.dpr[0]===1);assert.equal(high.shadows,true);assert.equal(low.shadows,false);assert.equal(low.environment,false);assert.ok(low.sparks<high.sparks);assert.ok(low.smokePuffs<high.smokePuffs);
  const nightLow=graphicsProfile('low',mobile,true);assert.equal(nightLow.shadows,true);assert.ok(nightLow.shadowMapSize>0&&nightLow.shadowMapSize<high.shadowMapSize);}
});

test('Low material recipes preserve colour, opacity and emissive cues without mutating High or shared textures',()=>{
 const color=new Color('#a64d32'),map=new Texture(),bumpMap=new Texture(),displacementMap=new Texture();const high={color,map,bumpMap,bumpScale:.02,normalMap:bumpMap,envMapIntensity:.8,metalness:.7,roughness:.3,emissive:new Color('#ffc671'),emissiveIntensity:.45,vertexColors:true,opacity:.7,transparent:true,depthWrite:false,displacementMap};
 const low=materialForQuality(high,'low');assert.equal(low.map,map);assert.equal(low.color,color);assert.equal(low.emissive,high.emissive);assert.equal(low.emissiveIntensity,high.emissiveIntensity);assert.equal(low.opacity,high.opacity);assert.equal(low.transparent,true);assert.equal(low.depthWrite,false);assert.equal(low.displacementMap,displacementMap);assert.equal(low.bumpMap,null);assert.equal(low.normalMap,null);assert.equal(low.envMapIntensity,0);assert.equal(low.metalness,0);assert.equal(high.bumpMap,bumpMap);assert.equal(high.metalness,.7);assert.equal(materialForQuality(high,'low'),low);
 const restored=materialForQuality(high,'high');assert.equal(restored.bumpMap,bumpMap);assert.equal(restored.envMap,null);assert.equal(restored.normalMap,bumpMap);assert.equal(restored.roughnessMap,null);assert.equal(restored.metalnessMap,null);assert.equal(materialForQuality(high,'high'),restored);assert.ok(!('envMap' in high));
 map.dispose();bumpMap.dispose();displacementMap.dispose();
});

test('ending a peek restores current quality shadow policy and the original material in both directions',()=>{
 const root=new Group(),geometry=new BoxGeometry(),material=new MeshStandardMaterial(),mesh=new Mesh(geometry,material);root.add(mesh);
 for(const[before,after]of[[true,false],[false,true]]){mesh.castShadow=before;mesh.userData.sceneryCastShadow=before;const restore=showPartAppearance(root,true,false);assert.equal(mesh.castShadow,before);const clone=mesh.material as MeshStandardMaterial;assert.equal(clone.opacity,.5);assert.equal(clone.transparent,true);let disposed=0;clone.addEventListener('dispose',()=>disposed++);mesh.userData.sceneryCastShadow=after;restore();assert.equal(mesh.castShadow,after);assert.equal(mesh.material,material);assert.equal(disposed,1);}
 geometry.dispose();material.dispose();
});
