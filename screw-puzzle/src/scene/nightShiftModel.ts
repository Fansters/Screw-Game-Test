import {BufferGeometry,CylinderGeometry} from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createDesertModel} from './desertModel.ts';
import type {Piece,Vector} from './houseModel.ts';
import type {NightPartId,PartId,Screw} from '../game/types.ts';

const nightId=(part:PartId):NightPartId=>`night-${part.slice('desert-'.length)}`;

/** A separate lighting lab: same familiar setting, economical geometry, selected
 * interactive assemblies. Unfastened context and the worklamp stay fixed. */
export function createNightShiftModel(){
  const original=createDesertModel(),converted=new Map<BufferGeometry,BufferGeometry>();
  const pieces:Piece[]=original.model.pieces.map(p=>{
    let geometry:BufferGeometry|undefined;
    if(p.geometry){
      geometry=converted.get(p.geometry);
      if(!geometry){
        const parameters=(p.geometry as BufferGeometry&{parameters?:{segments?:number}}).parameters;
        p.geometry.computeBoundingBox();const box=p.geometry.boundingBox!,unit=(['x','y','z'] as const).every(axis=>Math.abs(box.max[axis]-box.min[axis]-1)<1e-5);
        geometry=parameters?.segments===3&&unit?new RoundedBoxGeometry(1,1,1,1,.12):p.geometry.clone();
        converted.set(p.geometry,geometry);
      }
    }
    return {...p,part:nightId(p.part),position:[...p.position],size:[...p.size],rotation:p.rotation?[...p.rotation]:undefined,geometry,
      kind:p.kind==='ico-detail'&&Math.max(...p.size)<.11?'ico':p.kind};
  });
  for(const geometry of new Set(original.model.pieces.flatMap(p=>p.geometry?[p.geometry]:[])))geometry.dispose();
  const pivots:Partial<Record<PartId,Vector>>={};
  for(const part of original.model.parts)pivots[nightId(part)]=[...original.model.pivots[part]!];
  const lamp:NightPartId='night-work-lamp',round=new RoundedBoxGeometry(1,1,1,1,.12),tube=new CylinderGeometry(1,1,1,12);
  pivots[lamp]=[4.45,1.35,1.05];
  pieces.push(
    {part:lamp,kind:'box',geometry:round,position:[4.45,.23,1.05],size:[.43,.10,.43],color:'#3d4650'},
    {part:lamp,kind:'cylinder',geometry:tube,position:[4.45,1.30,1.05],size:[.035,2.1,.035],color:'#6a7176'},
    {part:lamp,kind:'box',geometry:round,position:[4.51,2.40,1.05],size:[.16,.34,.40],color:'#ffc546'},
    {part:lamp,kind:'box',geometry:round,position:[4.42,2.40,1.05],size:[.025,.24,.30],color:'#f9b948'},
  );
  const candidates=/^desert-(canopy-|column-|gas-|pump-|barrel-|supply-crate$|crate-lid$|awning$|shop-window$|shop-door$|sidewalk-|car-luggage$|car-roof$)/;
  const mounts=original.mounts.filter(m=>candidates.test(m.attachedTo)).map(m=>({attachedTo:nightId(m.attachedTo),position:[...m.position] as Vector,normal:[...m.normal] as Vector}));
  return {model:{pieces,pivots,parts:[...original.model.parts.map(nightId),lamp]},mounts:mounts as (Pick<Screw,'position'|'normal'> & {attachedTo:NightPartId})[]};
}
