import assert from 'node:assert/strict';
import {test} from 'node:test';
import {NIGHT_SKY_STARS,NIGHT_MOON_DIRECTION,NIGHT_SKY_COLOURS} from '../src/scene/nightSky.ts';
import {NIGHT_FLOODLIGHTS,nightShadowProfile} from '../src/scene/nightShiftConfig.ts';
import {nightSurface} from '../src/scene/nightShiftArt.ts';
import {registerModel,releaseModel} from '../src/scene/levelModels.ts';
import {Color} from 'three';

test('panorama directions cover a full sphere and the dark gradient stays below the former sky',()=>{
  assert.ok(NIGHT_SKY_STARS.length>890&&NIGHT_SKY_STARS.length<=900);
  for(const star of NIGHT_SKY_STARS){assert.ok(Math.abs(star.length()-1)<1e-8);assert.ok(star.distanceTo(NIGHT_MOON_DIRECTION)>.095);}
  for(const axis of ['x','y','z'] as const){assert.ok(NIGHT_SKY_STARS.some(s=>s[axis]>.9));assert.ok(NIGHT_SKY_STARS.some(s=>s[axis]<-.9));}
  assert.ok(new Color(NIGHT_SKY_COLOURS.horizon).getHSL({h:0,s:0,l:0}).l<new Color('#25394c').getHSL({h:0,s:0,l:0}).l);
});
test('four fixed side floods reduce power ten percent and retain bounded real shadows on both presets',()=>{
  assert.equal(NIGHT_FLOODLIGHTS.length,4);
  for(const quality of ['low','high'] as const){const profile=nightShadowProfile(quality,false);assert.ok(profile.shadows);assert.ok(4*profile.shadowMapSize**2<=1024**2);}
  for(const lamp of NIGHT_FLOODLIGHTS){assert.equal(lamp.intensity,52*.9);assert.ok(lamp.target[1]<lamp.position[1]);assert.equal(lamp.position.filter(n=>Math.abs(n)===5.6).length,2);assert.ok(lamp.distance>8);}
});
test('emissive headlights do not make other gold paint glow through shared recipe caches',()=>{
  const lit=nightSurface('night-car-grille','#ffc546'),unlit=nightSurface('night-pump-0','#ffc546');
  assert.ok(lit.emissiveIntensity!>0);assert.equal(unlit.emissiveIntensity,0);assert.equal((unlit.emissive as Color).getHex(),0);assert.notEqual(lit,unlit);
  registerModel('nightshift',{pieces:[],pivots:{},parts:[]});releaseModel('nightshift');
});
