import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { SCREW_COLORS } from '../game/colors';
import type { ScrewColor } from '../game/types';

export type MatchColorChoice={slot:number;color:ScrewColor;owner:string;count:number;own:boolean};
export default function MatchColorPicker({choices,message,onChoose,onCancel}:{choices:readonly MatchColorChoice[];message:string;onChoose:(color:ScrewColor)=>void;onCancel:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),outside=useRef(false);
 useEffect(()=>{const element=dialog.current;element?.showModal();return()=>element?.close();},[]);
 function isOutside(x:number,y:number){const r=dialog.current!.getBoundingClientRect();return x<r.left||x>r.right||y<r.top||y>r.bottom;}
 return <dialog ref={dialog} className="help-dialog match-color-picker" aria-labelledby="match-color-title" aria-describedby="match-color-note"
  onCancel={e=>{e.preventDefault();onCancel();}}
  onPointerDown={e=>{outside.current=e.target===e.currentTarget&&isOutside(e.clientX,e.clientY);}}
  onClick={e=>{if(outside.current&&e.target===e.currentTarget&&isOutside(e.clientX,e.clientY))onCancel();outside.current=false;}}>
  <h2 id="match-color-title">Find a screw</h2>
  <p id="match-color-note">Which box needs a match?</p>
  <div className="match-color-choices">{choices.map((choice,index)=><button key={`${choice.slot}:${choice.color}`} type="button" autoFocus={index===0}
   className={`match-color-choice${choice.own?' own-match-choice':''}`} style={{'--match-choice-color':SCREW_COLORS[choice.color].color} as CSSProperties}
   aria-label={`Find ${SCREW_COLORS[choice.color].label} for ${choice.owner}, ${choice.count} of 3 filled`} onClick={()=>onChoose(choice.color)}>
   <span className="match-color-swatch" aria-hidden="true"><span>+</span></span>
   <span className="match-color-copy"><strong>{SCREW_COLORS[choice.color].label}</strong><small>{choice.owner}</small></span>
   <span className="match-color-progress" aria-hidden="true">{choice.count}<small>/3</small></span>
  </button>)}</div>
  <p className="match-color-feedback" role="status">{message||'Your partner sees the hint too. You choose who to help.'}</p>
  <button type="button" className="match-color-cancel" onClick={onCancel}>Keep playing</button>
 </dialog>;
}
