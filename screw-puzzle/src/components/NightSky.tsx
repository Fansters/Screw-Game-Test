import {NIGHT_STARS} from '../scene/nightSky';

/** Illustrated backdrop, independent of camera orbit and render resolution. */
export default function NightSky(){
  return <div className="night-sky-backdrop" aria-hidden="true">
    <div className="night-stars">{NIGHT_STARS.map((star,i)=><span key={i} style={{left:`${star.x}%`,top:`${star.y}%`,width:star.size,height:star.size,opacity:star.opacity}}/>)}</div>
    <svg className="night-backdrop-moon" viewBox="0 0 100 100">
      <defs><mask id="night-crescent"><circle cx="50" cy="50" r="40" fill="white"/><circle cx="68" cy="34" r="38" fill="black"/></mask></defs>
      <circle cx="50" cy="50" r="40" fill="#b9c5d7" mask="url(#night-crescent)"/>
      <path d="M23 28a39 39 0 0 0 26 61" fill="none" stroke="#d0d9e5" strokeWidth="1.3" opacity=".4"/>
    </svg>
  </div>;
}
