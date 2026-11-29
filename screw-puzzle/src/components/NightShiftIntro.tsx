import {useEffect,useRef} from 'react';
export default function NightShiftIntro({onBegin,onBack}:{onBegin:()=>void;onBack:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const d=dialog.current;d?.showModal();return()=>d?.close();},[]);
  return <dialog ref={dialog} className="help-dialog night-intro" aria-labelledby="night-intro-title" onCancel={event=>{event.preventDefault();onBack();}}>
    <small>LIGHTING LAB · SOLO</small><h2 id="night-intro-title">Night Shift</h2>
    <p>Find 24 screws by moonlight and a warm worklamp. Shadows are real; the worklamp and background scenery stay fixed.</p>
    <p>Find a Match and readability settings are available. Low quality keeps light-blocking shadows. This test has no saved progress or public times.</p>
    <div className="dialog-actions"><button className="room-button" type="button" onClick={onBegin} autoFocus>Begin lighting test</button><button className="room-button secondary" type="button" onClick={onBack}>Level select</button></div>
  </dialog>;
}
