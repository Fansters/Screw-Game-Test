import assert from 'node:assert/strict';
import {test} from 'node:test';
import {nightSurface} from '../src/scene/nightShiftArt.ts';
import {desertSurface} from '../src/scene/desertArt.ts';
import {releaseModel,registerModel} from '../src/scene/levelModels.ts';
import {NIGHT_LIGHTING,NIGHT_FLOODLIGHTS,nightShadowProfile} from '../src/scene/nightShiftConfig.ts';
import {Color} from 'three';

test('night paint retains its daytime albedo without emissive colour boosting or changing day recipes',()=>{
  const day=desertSurface('desert-pump-0','#e95f4c'),before={roughness:day.roughness,color:(day.color as Color).getHex()},night=nightSurface('night-pump-0','#e95f4c');
  assert.equal((night.color as Color).getHex(),before.color);assert.equal((night.emissive as Color).getHex(),0);assert.equal(night.emissiveIntensity,0);assert.ok(night.roughness!>day.roughness!);assert.equal(day.roughness,before.roughness);
  const lamp=new Color(NIGHT_FLOODLIGHTS[0].color);assert.ok(Math.max(lamp.r,lamp.g,lamp.b)/Math.min(lamp.r,lamp.g,lamp.b)<1.3,'near-white light preserves colour channels');
  assert.ok(NIGHT_LIGHTING.ambient+NIGHT_LIGHTING.hemisphere+NIGHT_LIGHTING.moon>.22&&NIGHT_LIGHTING.ambient+NIGHT_LIGHTING.hemisphere+NIGHT_LIGHTING.moon<.28,'unlit shapes become readable while fill stays far below daylight');
  assert.equal(nightShadowProfile('low',false).shadows,true);assert.equal(nightShadowProfile('high',false).shadows,true);
  registerModel('nightshift',{pieces:[],pivots:{},parts:[]});releaseModel('nightshift');
  registerModel('desert',{pieces:[],pivots:{},parts:[]});releaseModel('desert');
});
