import {CanvasTexture,EquirectangularReflectionMapping,SRGBColorSpace,Vector3} from 'three';

export const NIGHT_SKY_COLOURS={top:'#090f1b',horizon:'#111b29',bottom:'#060a12'} as const;
export const NIGHT_MOON_DIRECTION=new Vector3(.596,-.141,-.791).normalize();
export const NIGHT_SKY_STARS=Array.from({length:900},(_,i)=>{
  const y=1-2*(i+.5)/900,a=i*2.3999632297,r=Math.sqrt(1-y*y);
  return new Vector3(Math.cos(a)*r,y,Math.sin(a)*r);
}).filter(p=>p.distanceTo(NIGHT_MOON_DIRECTION)>.095);

/** One baked panorama. Three renders it with the final camera orientation,
 * without a camera-follow group, frame callback, sky mesh or separate stars. */
export function createNightSkyTexture(){
  const canvas=document.createElement('canvas');canvas.width=3072;canvas.height=1536;const ctx=canvas.getContext('2d')!;
  ctx.scale(1.5,1.5);
  const gradient=ctx.createLinearGradient(0,0,0,1024);gradient.addColorStop(0,NIGHT_SKY_COLOURS.top);gradient.addColorStop(.5,NIGHT_SKY_COLOURS.horizon);gradient.addColorStop(1,NIGHT_SKY_COLOURS.bottom);ctx.fillStyle=gradient;ctx.fillRect(0,0,2048,1024);
  const project=(v:Vector3)=>[(.5+Math.atan2(v.z,v.x)/(2*Math.PI))*2048,(.5-Math.asin(v.y)/Math.PI)*1024];
  NIGHT_SKY_STARS.forEach((v,i)=>{const[x,y]=project(v);ctx.fillStyle=`rgba(198,209,228,${.35+(i%5)*.10})`;ctx.beginPath();ctx.arc(x,y,.6+(i%3)*.20,0,Math.PI*2);ctx.fill();});
  const moon=document.createElement('canvas');moon.width=moon.height=128;const c=moon.getContext('2d')!;c.fillStyle='#8c9bae';c.beginPath();c.arc(64,64,50,0,Math.PI*2);c.fill();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(86,44,48,0,Math.PI*2);c.fill();
  const[x,y]=project(NIGHT_MOON_DIRECTION),height=46,width=height/Math.sqrt(1-NIGHT_MOON_DIRECTION.y**2);ctx.drawImage(moon,x-width/2,y-height/2,width,height);
  const texture=new CanvasTexture(canvas);texture.colorSpace=SRGBColorSpace;texture.mapping=EquirectangularReflectionMapping;texture.name='night-sky-panorama';return texture;
}
