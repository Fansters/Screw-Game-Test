import assert from 'node:assert/strict';
import {test} from 'node:test';
import {NIGHT_STARS} from '../src/scene/nightSky.ts';
import {createStreetLampResources} from '../src/scene/nightStreetLamps.ts';
import {NIGHT_LOCAL_LIGHTS,NIGHT_STREET_LAMPS,nightLocalShadowSize,nightStreetShadowSize,nightShadowProfile} from '../src/scene/nightShiftConfig.ts';
import {nightSurface} from '../src/scene/nightShiftArt.ts';
import {registerModel,releaseModel} from '../src/scene/levelModels.ts';
import {Color} from 'three';

test('sky decoration stays sharp and visible in screen space without 3D light resources',()=>{
  assert.equal(NIGHT_STARS.length,76);
  for(const star of NIGHT_STARS){assert.ok(star.x>0&&star.x<100&&star.y>0&&star.y<100);assert.ok(star.size>=1.5&&star.opacity>=.48&&star.opacity<1);}
});
test('four corner lamps have bounded real shadow maps and emit from below their lenses',()=>{
  assert.equal(NIGHT_STREET_LAMPS.length,4);assert.equal(NIGHT_LOCAL_LIGHTS.length,4);
  for(const q of ['low','high'] as const){const primary=nightShadowProfile(q,false).shadowMapSize,local=nightLocalShadowSize(q),street=nightStreetShadowSize(q);assert.ok(primary**2+4*local**2+4*street**2<=2.25*1024**2);assert.ok(local<street&&street<primary);}
  for(const lamp of NIGHT_STREET_LAMPS){assert.ok(lamp.intensity>=40&&lamp.intensity<=60);assert.ok(lamp.target[1]<lamp.position[1]);assert.ok(Math.abs(lamp.position[1]-(lamp.pole[1]+4.415))<.02);assert.ok(Math.abs(lamp.pole[0])>=4.6&&Math.abs(lamp.pole[2])>=4.6);}
  const art=createStreetLampResources();art.body.computeBoundingBox();assert.ok(art.body.boundingBox.max.y>4.7);
  for(const geometry of[art.body,art.reflector,art.lens])assert.ok(Array.from(geometry.attributes.position.array).every(Number.isFinite));
  let disposed=0;for(const resource of [art.body,art.reflector,art.lens,art.metal,art.inside,art.glow])resource.addEventListener('dispose',()=>disposed++);art.dispose();assert.equal(disposed,6);
});
test('emissive headlights do not make other gold paint glow through shared recipe caches',()=>{
  const lit=nightSurface('night-car-grille','#ffc546'),unlit=nightSurface('night-pump-0','#ffc546');
  assert.ok(lit.emissiveIntensity!>0);assert.equal(unlit.emissiveIntensity,0);assert.equal((unlit.emissive as Color).getHex(),0);assert.notEqual(lit,unlit);
  registerModel('nightshift',{pieces:[],pivots:{},parts:[]});releaseModel('nightshift');
});
