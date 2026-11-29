import { BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, Euler, Float32BufferAttribute, IcosahedronGeometry, Matrix4, Mesh, MeshBasicMaterial, Quaternion, Raycaster, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Piece, Vector } from './houseModel.ts';
import type { SakuraPartId, Screw } from '../game/types.ts';
import { createSakuraPlan, SAKURA_COLORS as C } from './sakuraPlan.ts';
import type { SakuraNode } from './sakuraPlan.ts';

export function createSakuraModel(){
 const plan=createSakuraPlan(),pieces:Piece[]=[],pivots:Partial<Record<SakuraPartId,Vector>>={};
 const white=(g:BufferGeometry)=>{g.setAttribute('color',new Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));return g;};
 const rounded=white(new RoundedBoxGeometry(1,1,1,1,.09)),flat=white(new BoxGeometry(1,1,1)),sphere=white(new SphereGeometry(1,20,12)),small=white(new SphereGeometry(1,8,5)),cylinder=white(new CylinderGeometry(1,1,1,20)),cone=white(new CylinderGeometry(.015,1,1,16)),rock=white(new IcosahedronGeometry(1,1)),ring=white(new TorusGeometry(1,.075,6,28));
 function shape(n:SakuraNode,g:BufferGeometry,at:Vector,size:Vector,color:string,rotation:Vector=[0,0,0],kind:Piece['kind']='box'){
  const frame=new Matrix4().makeRotationFromEuler(new Euler(...(n.rotation??[0,0,0]))),local=new Matrix4().makeRotationFromEuler(new Euler(...rotation)),p=new Vector3(...at).applyMatrix4(frame).add(new Vector3(...n.at)),e=new Euler().setFromRotationMatrix(frame.multiply(local));pieces.push({part:`sakura-${n.key}`,geometry:g,kind,position:p.toArray(),size,color,rotation:[e.x,e.y,e.z]});
 }
 const box=(n:SakuraNode,p:Vector,s:Vector,c:string,r?:Vector)=>shape(n,Math.min(...s)<.095?flat:rounded,p,s,c,r);
 const ball=(n:SakuraNode,p:Vector,s:Vector,c:string,r?:Vector)=>shape(n,Math.max(...s)>.4?sphere:small,p,s,c,r,'ico-detail');
 const cyl=(n:SakuraNode,p:Vector,r:number,h:number,c:string,rot?:Vector)=>shape(n,cylinder,p,[r,h,r],c,rot,'cylinder');
 function beam(n:SakuraNode,a:Vector,b:Vector,w:number,c:string){const A=new Vector3(...a),B=new Vector3(...b),d=B.clone().sub(A),e=new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0,1,0),d.clone().normalize()));box(n,A.add(B).multiplyScalar(.5).toArray(),[w,d.length(),w],c,[e.x,e.y,e.z]);}
 function curve(n:SakuraNode,points:Vector[],r:number,color:string,segments=12,sides=6){shape(n,white(new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p))),segments,r,sides,false)),[0,0,0],[1,1,1],color);}
 function blossom(n:SakuraNode,p:Vector,s:number,face:'up'|'front'|'back'='up'){
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5,x=Math.sin(a)*s*.47,z=Math.cos(a)*s*.47;
   ball(n,face!=='up'?[p[0]+x,p[1]+z,p[2]]:[p[0]+x,p[1],p[2]+z],face!=='up'?[s*.34,s*.38,s*.16]:[s*.34,s*.16,s*.38],i%2?C.blush:C.pink,face!=='up'?[0,0,-a]:[0,a,0]);}
  ball(n,face!=='up'?[p[0],p[1],p[2]+s*.15*(face==='back'?-1:1)]:[p[0],p[1]+s*.15,p[2]],[s*.17,s*.17,s*.17],C.cream);
 }
 function grass(n:SakuraNode,p:Vector,s:number){for(let i=0;i<5;i++){const a=i*1.257;ball(n,[p[0]+Math.sin(a)*s*.35,p[1]+s*.18,p[2]+Math.cos(a)*s*.35],[s*.16,s*.35,s*.08],i%2?C.lime:C.grass,[.25,a,.4]);}}
 function petals(n:SakuraNode,p:Vector,s:number,count=4){for(let i=0;i<count;i++){const a=i*2.4;ball(n,[p[0]+Math.sin(a)*s*.6,p[1]+i*.002,p[2]+Math.cos(a)*s*.6],[s*.22,s*.035,s*.14],i%3?C.blush:C.petal,[0,a,0]);}}
 function lattice(n:SakuraNode,w:number,h:number,d:number,side=false){
  const panel=(p:Vector,s:Vector,c:string)=>box(n,side?[p[2],p[1],p[0]]:p,side?[s[2],s[1],s[0]]:s,c);
  panel([0,0,0],[w,h,d],C.cream);for(const z of [-1,1]){panel([0,0,z*d*.51],[w*.85,h*.8,.018],C.cream);for(let i=0;i<5;i++)panel([(i-2)*w*.17,0,z*(d*.5+.025)],[.035,h*.86,.03],C.wood);for(let i=0;i<5;i++)panel([0,(i-2)*h*.17,z*(d*.5+.025)],[w*.86,.035,.03],C.wood);}
  for(const x of [-1,1])panel([x*w*.48,0,0],[.09,h+.03,d+.07],C.red);for(const y of [-1,1])panel([0,y*h*.47,0],[w+.05,.09,d+.07],C.red);
 }
 function roofY(t:number,u:number,h:number){return h*(-.9*t+.28*t**5+.12*Math.abs(u)**6*t**4);}
 function hipRoof(n:SakuraNode,w:number,h:number,d:number){
  const pos:number[]=[],idx:number[]=[],U=12,V=10;
  // Continuous curved hip patch, with real thickness and a separate underside.
  for(let skin=0;skin<2;skin++)for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const t=j/V,u=i/U*2-1;pos.push(u*w*.5*t,roofY(t,u,h)-skin*.075,t*d*.5);}
  const stride=(U+1)*(V+1);
  for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i;idx.push(a,a+U+1,a+1,a+1,a+U+1,a+U+2);const b=a+stride;idx.push(b+1,b+U+1,b,b+U+2,b+U+1,b+1);}
  for(let i=0;i<U;i++){const a=V*(U+1)+i;idx.push(a,a+stride,a+1,a+1,a+stride,a+stride+1);}
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();white(g);shape(n,g,[0,0,0],[1,1,1],C.roof);
  for(let lane=0;lane<11;lane++){const u=(lane/10*2-1)*.96,points:Vector[]=[];for(let j=1;j<=8;j++){const t=j/8;points.push([u*w*.5*t,roofY(t,u,h)+.055,t*d*.5]);}curve(n,points,.055,lane%3?C.roof:C.roofLight,12,7);for(let row=2;row<=4;row++){const t=row/4;box(n,[u*w*.5*t,roofY(t,u,h)+.064,t*d*.5],[w*.038*t,.025,.045],C.roofLight);}ball(n,[u*w*.5,roofY(1,u,h)+.04,d*.5],[.075,.075,.055],C.roofLight);}
  const edge:Vector[]=[];for(let i=0;i<9;i++){const u=i/4-1;edge.push([u*w*.5,roofY(1,u,h)-.06,d*.5]);}curve(n,edge,.065,C.roof,16,8);
  for(let i=0;i<8;i++){const x=(i-3.5)*w*.115;box(n,[x,roofY(1,x/(w*.5),h)-.17,d*.45],[.11,.17,.16],C.cream);}
  for(const side of [-1,1]){const x=side*w*.48,y=roofY(1,.96,h)-.19,z=d*.49;cyl(n,[x,y,z],.025,.19,C.gold);ball(n,[x,y-.17,z],[.11,.08,.11],C.gold);}
 }
 function paperLantern(n:SakuraNode,p:Vector,r:number,h:number,color:string){ball(n,p,[r,h*.48,r],color);for(let i=0;i<8;i++){const y=(i-3.5)*h*.105;const rr=r*Math.sqrt(Math.max(.05,1-(y/(h*.5))**2));shape(n,ring,[p[0],p[1]+y,p[2]],[rr,rr,rr],color==C.red?C.coral:C.gold,[Math.PI/2,0,0],'ring');}for(const side of [-1,1])cyl(n,[p[0],p[1]+side*h*.47,p[2]],r*.57,.07,C.ink);blossom(n,[p[0],p[1],p[2]+r*.93],r*.43,'front');}
 function wheel(n:SakuraNode,r:number,width:number){shape(n,ring,[0,0,0],[r,r,r],C.ink,[0,Math.PI/2,0],'ring');shape(n,ring,[0,0,0],[r*.83,r*.83,r*.83],C.roofLight,[0,Math.PI/2,0],'ring');for(let i=0;i<14;i++){const a=i*Math.PI/7;beam(n,[0,0,0],[0,Math.sin(a)*r*.9,Math.cos(a)*r*.9],.042,C.roofLight);}cyl(n,[0,0,0],r*.19,width,C.gold,[0,0,Math.PI/2]);}
 function fox(n:SakuraNode,w:number,h:number,d:number,lucky=false){
  ball(n,[0,-h*.12,0],[w*.36,h*.37,d*.35],C.white);ball(n,[0,h*.26,.03],[w*.43,h*.29,d*.39],C.white);for(const side of [-1,1]){
   shape(n,cone,[side*w*.25,h*.52,0],[w*.16,h*.32,d*.16],C.white,[0,0,-side*.2]);shape(n,cone,[side*w*.25,h*.53,d*.08],[w*.095,h*.2,d*.025],C.pink,[0,0,-side*.2]);ball(n,[side*w*.21,-h*.39,d*.16],[w*.14,h*.13,d*.17],C.white);
   curve(n,[[side*w*.12,h*.28,d*.37],[side*w*.2,h*.32,d*.38],[side*w*.27,h*.28,d*.35]],.016,C.ink,5,4);
   for(let j=0;j<2;j++)beam(n,[side*w*.24,h*.12-j*.055,d*.36],[side*w*.4,h*.15-j*.065,d*.35],.012,lucky?C.ink:C.red);
  }ball(n,[0,h*.17,d*.37],[.035,.03,.02],C.ink);box(n,[0,-.01,d*.28],[w*.36,.14,.065],C.red);box(n,[w*.1,-h*.15,d*.36],[.12,h*.24,.055],C.coral);
  if(lucky){ball(n,[-w*.35,h*.02,.06],[w*.16,h*.27,d*.14],C.white,[0,0,-.25]);ball(n,[-w*.39,h*.25,.06],[w*.16,h*.15,d*.15],C.white);cyl(n,[w*.1,-h*.16,d*.36],w*.24,.08,C.gold,[Math.PI/2,0,.2]);for(let i=0;i<3;i++)box(n,[w*.1,-h*.16+(i-1)*.065,d*.41],[.09,.02,.02],C.wood);}else{ball(n,[w*.28,-h*.14,-d*.19],[w*.23,h*.35,d*.25],C.white,[0,0,-.4]);}
 }
 for(const n of plan){const[w,h,d]=n.size;pivots[`sakura-${n.key}`]=n.at;
  switch(n.kind){
   case 'base':box(n,[0,0,0],[w,h,d],C.stone);for(let i=0;i<4;i++)for(const side of [-1,1])box(n,[(i-1.5)*w/4,0,side*d*.495],[w/4-.04,h-.06,.065],i%2?C.stone:C.stoneLight);break;
   case 'garden':{
    box(n,[0,0,0],[w,h,d],C.grass);for(let k=0;k<5;k++){const a=k*2.4;ball(n,[Math.sin(a)*w*.43,h*.55,Math.cos(a)*d*.43],[.32,.1,.26],k%2?C.grass:C.lime);}for(let i=0;i<12;i++){const x=Math.sin(i*7.3+n.at[2])*w*.43,z=Math.cos(i*3.1+n.at[0])*d*.42;petals(n,[x,h*.55,z],.23,3);if(i%4===0){grass(n,[x,h*.56,z],.24);blossom(n,[x,h*.55+.14,z],.16);}}
    for(let iz=0;iz<3;iz++)for(let ix=0;ix<3;ix++){const x=(ix-1)*1.15,z=(iz-1)*1.05,wx=n.at[0]+x,wz=n.at[2]+z;if(wx>-.9&&wx<1.2&&wz>1&&wz<4.2)continue;shape(n,rounded,[x,h*.6,z],[1.08,.09,.98],(ix+iz)%2?C.stoneLight:C.stone);if((ix+iz)%3===0)petals(n,[x,h*.6+.06,z],.28,3);}break;}
   case 'floor':box(n,[0,0,0],[w,h,d],n.color);if(n.key.startsWith('pagoda-plinth'))for(let i=0;i<7;i++)box(n,[(i-3)*w/7,0,d*.51],[w/7-.028,h*.85,.035],C.stone);else for(let i=0;i<8;i++)box(n,[(i-3.5)*w/8,h*.51,0],[w/8-.016,.02,d],n.color);break;
   case 'wall':{
    box(n,[0,0,0],[w,h,d],n.color);const side=w<d;if(side){for(const x of [-1,1]){for(let i=0;i<6;i++)box(n,[x*w*.54,0,(i-2.5)*d/6],[.035,h*.86,.035],C.lightWood);for(const y of [-1,0,1])box(n,[x*w*.54,y*h*.4,0],[.035,.07,d],C.cream);}}else{for(const z of [-1,1])for(let i=0;i<7;i++)box(n,[(i-3)*w/7,0,z*d*.54],[.035,h*.86,.035],C.lightWood);for(const y of [-1,1])box(n,[0,y*h*.45,0],[w,.08,d+.04],C.cream);}break;}
   case 'screen':lattice(n,w<d?d:w,h,Math.min(w,d),w<d);break;
   case 'door':lattice(n,w,h,d);for(const side of [-1,1])ball(n,[side*w*.28,0,d*.68],[.055,.055,.025],C.gold);break;
   case 'post':cyl(n,[0,0,0],w*.5,h,n.color);for(const y of [-h*.44,h*.44])cyl(n,[0,y,0],w*.6,.12,C.gold);break;
   case 'hip-roof':hipRoof(n,w,h,d);break;
   case 'gable-roof':box(n,[0,0,0],[w,h,d],C.roof);for(let i=0;i<9;i++){const z=(i-4)*d/9;curve(n,[[-w*.5,h*.75,z],[0,h*.6,z],[w*.5,h*.75,z]],.065,i%3?C.roof:C.roofLight,8,7);}for(const z of [-1,1])box(n,[0,-.02,z*d*.5],[w+.08,.13,.09],C.wood);break;
   case 'finial':{
    cyl(n,[0,-h*.3,0],w*.5,.12,C.gold);cyl(n,[0,0,0],w*.16,h*.8,C.gold);for(let i=0;i<4;i++)ball(n,[0,(i-1.5)*h*.16,0],[w*(.32-i*.03),h*.07,w*(.32-i*.03)],C.gold);ball(n,[0,h*.5,0],[w*.25,w*.29,w*.25],C.gold);break;}
   case 'balustrade':{
    for(const side of [-1,1])for(let i=0;i<7;i++){const x=(i-3)*w/6,z=(i-3)*d/6;box(n,[x,0,side*d*.5],[.06,h,.06],C.red);box(n,[side*w*.5,0,z],[.06,h,.06],C.red);}for(const side of [-1,1]){box(n,[0,h*.4,side*d*.5],[w+.13,.075,.1],C.red);box(n,[side*w*.5,h*.4,0],[.1,.075,d+.13],C.red);for(const z of [-1,1])ball(n,[side*w*.5,h*.57,z*d*.5],[.105,.105,.105],C.gold);}break;}
   case 'steps':{
    const bottom=.145;box(n,[0,(bottom-n.at[1]-h/2)/2,0],[w,n.at[1]+h/2-bottom,d],C.stone);box(n,[0,h*.5,0],[w+.02,.07,d+.04],C.stoneLight);petals(n,[w*.35,h*.55+.04,0],.19,2);break;}
   case 'altar':box(n,[0,-h*.35,0],[w,.16,d],C.red);for(const x of [-1,1])box(n,[x*w*.4,0,0],[.09,h*.7,d*.65],C.red);ball(n,[0,h*.15,0],[w*.22,h*.29,d*.25],C.gold);cyl(n,[0,h*.4,0],w*.2,.07,C.gold);for(const x of [-1,1]){cyl(n,[x*w*.35,h*.23,0],.06,.28,C.cream);ball(n,[x*w*.35,h*.43,0],[.04,.09,.04],C.gold);}break;
   case 'chest':box(n,[0,0,0],[w,h,d],C.red);for(const x of [-1,1])box(n,[x*w*.33,0,d*.53],[.055,h,.04],C.gold);box(n,[0,0,d*.56],[.15,.18,.04],C.gold);break;
   case 'lid':box(n,[0,0,0],[w,h,d],C.red);for(const x of [-1,1])box(n,[x*w*.33,h*.5,0],[.055,.03,d],C.gold);break;
   case 'mat':box(n,[0,0,0],[w,h,d],C.lime);for(let i=0;i<10;i++)box(n,[0,h*.51,(i-4.5)*d/10],[w,.008,.015],C.cream);for(const x of [-1,1])box(n,[x*w*.46,h*.55,0],[.08,.02,d],C.green);break;
   case 'shelf':for(const y of [-1,0,1])box(n,[0,y*h*.45,0],[w,.09,d],C.lightWood);for(const x of [-1,1])box(n,[x*w*.46,0,0],[.08,h,d],C.wood);for(let i=0;i<6;i++){cyl(n,[(i-2.5)*w*.15,-h*.25,0],.075,.29,i%2?C.green:C.red);cyl(n,[(i-2.5)*w*.15,-h*.08,0],.08,.04,C.gold);}break;
   case 'tea-set':box(n,[0,-h*.4,0],[w,.05,d],C.wood);for(let i=0;i<3;i++){const x=(i-1)*w*.3;cyl(n,[x,0,0],.12,h*.6,C.green);cyl(n,[x,h*.32,0],.095,.015,C.wood);shape(n,ring,[x+.12,-.01,0],[.07,.07,.07],C.cream,[0,Math.PI/2,0],'ring');}break;
   case 'cushion':ball(n,[0,0,0],[w*.54,h*.65,d*.54],C.purple);ball(n,[0,h*.45,0],[.04,.02,.04],C.gold);break;
   case 'tree-trunk':{
    ball(n,[0,h*.5,0],[w*.17,w*.17,w*.17],C.wood);curve(n,[[0,-h*.5,0],[-w*.18,-h*.15,0],[w*.2,h*.12,0],[0,h*.5,0]],w*.31,C.wood,14,9);for(let i=0;i<5;i++){const a=i*2.4;curve(n,[[0,-h*.05,0],[Math.sin(a)*w*.5,h*.23,Math.cos(a)*d*.4],[Math.sin(a)*w*1.5,h*.5,Math.cos(a)*d*1.35]],w*.11,C.wood,9,7);beam(n,[0,-h*.47,0],[Math.sin(a)*w*.9,-h*.47,Math.cos(a)*d*.9],w*.17,C.wood);}break;}
   case 'blossoms':{
    for(let i=0;i<25;i++){const a=i*2.399,r=Math.sqrt((i+.5)/25),p:Vector=[Math.sin(a)*r*w*.36,Math.cos(i*3.1)*h*.17,Math.cos(a)*r*d*.36];for(let lobe=0;lobe<5;lobe++){const b=lobe*1.257;ball(n,[p[0]+Math.sin(b)*w*.11,p[1]+Math.sin(lobe*2.1)*h*.025,p[2]+Math.cos(b)*d*.11],[w*.115,h*.20,d*.12],i%3?C.pink:C.blush);}blossom(n,[p[0],p[1]+h*.21,p[2]],.23);blossom(n,[p[0],p[1]+h*.04,p[2]+d*.22],.26,'front');blossom(n,[p[0],p[1]+h*.04,p[2]-d*.22],.23,'back');}break;}
   case 'torii-post':cyl(n,[0,0,0],w*.5,h,C.red);cyl(n,[0,-h*.45,0],w*.65,.3,C.ink);cyl(n,[0,h*.39,0],w*.64,.13,C.coral);break;
   case 'torii-beam':{
    const points:Vector[]=[];for(let i=0;i<9;i++){const t=i/4-1;points.push([t*w*.5,.15*Math.abs(t)**3,0]);}for(const z of [-d*.28,d*.28])curve(n,points.map(p=>[p[0],p[1],z]),h*.5,n.color,20,8);box(n,[0,0,0],[w*.78,h*.8,d],n.color);break;}
   case 'rope':{
    for(let strand=0;strand<3;strand++){const points:Vector[]=[];for(let i=0;i<50;i++){const t=i/49,a=t*Math.PI*24+strand*Math.PI*2/3;points.push([(t-.5)*w,.3*(2*t-1)**2+Math.sin(a)*.04,Math.cos(a)*.04]);}curve(n,points,.037,C.cream,65,5);}
    for(let i=0;i<3;i++){const x=(i-1)*w*.27;curve(n,[[x,.1,0],[x,-.15,0],[x,-.3,0]],.024,C.gold,5,5);shape(n,cone,[x,-.34,0],[.075,.16,.075],C.cream);}for(const x of [-1,1])cyl(n,[x*w*.47,.28,0],.12,.09,C.gold,[Math.PI/2,0,0]);break;}
   case 'plaque':box(n,[0,0,0],[w,h,d],C.gold);box(n,[0,0,d*.54],[w*.78,h*.84,.035],C.ink);blossom(n,[0,0,d*.75],w*.34,'front');break;
   case 'stone-lantern':{
    box(n,[0,-h*.4,0],[w*.85,h*.13,d*.85],n.color);box(n,[0,-h*.06,0],[w*.48,h*.62,d*.48],n.color);box(n,[0,h*.31,0],[w*.95,h*.13,d*.95],n.color);box(n,[0,h*.42,0],[w*.67,h*.32,d*.67],C.cream);for(const x of [-1,1])for(const z of [-1,1])box(n,[x*w*.36,h*.43,z*d*.36],[.045,h*.36,.045],n.color);break;}
   case 'lantern-cap':box(n,[0,0,0],[w,.1,d],n.color);shape(n,cone,[0,.13,0],[w*.64,.27,d*.64],n.color);ball(n,[0,.31,0],[.1,.08,.1],n.color);break;
   case 'fox':fox(n,w,h,d);break;
   case 'bamboo':{
    for(let i=0;i<3;i++){const x=(i-1)*w*.31,z=(i%2)*d*.3;for(let j=0;j<5;j++){const y=(j-2)*h/5;cyl(n,[x,y,z],.09,h/5-.025,C.green);cyl(n,[x,y+h/10,z],.105,.035,C.lime);}for(let j=0;j<6;j++){const a=j*2.4;ball(n,[x+Math.sin(a)*.19,h*.22+j*.06,z+Math.cos(a)*.17],[.24,.045,.08],j%2?C.green:C.lime,[.3,a,.4]);}}break;}
   case 'banner':box(n,[0,0,0],[w,h,.05],C.purple);beam(n,[-w*.6,h*.5,0],[w*.6,h*.5,0],.07,C.gold);for(let row=0;row<3;row++)curve(n,[[-w*.34,-h*.1-row*.14,.035],[0,h*.07-row*.14,.045],[w*.34,-h*.1-row*.14,.035]],.019,C.cream,12,4);box(n,[-w*.61,-h*.13,-.04],[.07,h*1.5,.07],C.wood);break;
   case 'rickshaw-frame':box(n,[0,0,0],[w,.15,d],C.ink);for(const x of [-1,1])beam(n,[x*w*.47,0,d*.4],[x*w*.42,h*1.5,-d*.4],.075,C.ink);break;
   case 'rickshaw-body':box(n,[0,-h*.35,0],[w,.2,d],C.gold);for(const x of [-1,1])box(n,[x*w*.45,0,0],[.13,h,d],C.ink);box(n,[0,h*.15,-d*.45],[w,h,.15],C.ink);break;
   case 'rickshaw-seat':for(let i=0;i<3;i++){box(n,[(i-1)*w*.31,0,0],[w*.3,h,d],C.red);box(n,[(i-1)*w*.31,h*.68,-d*.36],[w*.3,h*1.2,.17],C.coral,[.13,0,0]);}break;
   case 'rickshaw-canopy':{
    for(let i=0;i<7;i++){const x=(i-3)*w/7;curve(n,[[x,-h*.4,d*.5],[x,h*.14,d*.1],[x,h*.32,-d*.45]],w*.085,i%2?C.roof:C.roofLight,10,8);}for(const x of [-1,1])beam(n,[x*w*.43,-h*1.3,d*.1],[x*w*.43,h*.15,-d*.35],.065,C.ink);break;}
   case 'wheel':wheel(n,w,d);break;
   case 'shafts':for(const x of [-1,1])beam(n,[x*w*.5,0,-d*.5],[x*w*.38,-.1,d*.5],.075,C.ink);beam(n,[-w*.38,-.1,d*.5],[w*.38,-.1,d*.5],.06,C.wood);break;
   case 'water':box(n,[0,0,0],[w,h,d],C.water);for(let i=0;i<3;i++)shape(n,ring,[Math.sin(i*2.4)*w*.34,h*.52,Math.cos(i*3.1)*d*.31],[.15,.04,.15],i%2?'#63d2d3':'#a2e8db',[Math.PI/2,0,0],'ring');break;
   case 'lilies':for(let i=0;i<3;i++){const x=(i-1)*w*.23,z=i%2?d*.2:0;ball(n,[x,0,z],[w*.3,.035,d*.3],i%2?C.lime:C.green);}blossom(n,[0,.07,0],w*.3);break;
   case 'koi':{
    ball(n,[0,0,0],[w*.43,h*.48,d*.48],C.white);ball(n,[-w*.2,h*.29,0],[w*.18,h*.21,d*.38],C.red);ball(n,[w*.2,h*.29,.02],[w*.12,h*.2,d*.35],C.coral);for(const side of [-1,1]){ball(n,[w*.06,-h*.05,side*d*.44],[w*.16,.025,d*.38],C.cream,[0,side*.4,0]);ball(n,[w*.31,h*.15,side*d*.29],[.025,.03,.022],C.ink);ball(n,[-w*.47,0,side*d*.25],[w*.19,h*.13,d*.3],C.coral,[0,side*.4,0]);}break;}
   case 'rocks':for(let i=0;i<3;i++)shape(n,rock,[Math.sin(i*2.4)*w*.2,Math.cos(i*2)*h*.12,Math.cos(i*2.4)*d*.2],[w*.4,h*.46,d*.4],i%2?C.stone:C.stoneLight,[.1,i*.6,.1]);break;
   case 'bridge-foot':box(n,[0,0,0],[w,h,d],C.stone);break;
   case 'bridge-deck':for(let i=0;i<5;i++){const x=(i-2)*w/5,globalX=n.at[0]+x;box(n,[x,.22*(1-(globalX/1.05)**2),0],[w/5-.009,h,d],C.red,[0,0,-globalX*.35]);}break;
   case 'bridge-rail':{
    curve(n,[[-w*.44,-.25,0],[0,-.02,0],[w*.44,-.25,0]],.10,C.red,18,7);
    for(const y of [0,.3])curve(n,[[-w*.48,-.1+y,0],[-w*.24,.17+y,0],[0,.27+y,0],[w*.24,.17+y,0],[w*.48,-.1+y,0]],.075,C.red,20,7);for(const x of [-1,1]){box(n,[x*w*.47,.09,0],[.15,h,.16],C.red);ball(n,[x*w*.47,h*.65,0],[.12,.12,.12],C.gold);}for(let i=-2;i<=2;i++)box(n,[i*w*.15,.21-.12*Math.abs(i)/2,0],[.05,.32,.06],C.coral);break;}
   case 'fence':for(const x of [-1,1]){cyl(n,[x*w*.46,0,0],.065,h,C.gold);cyl(n,[x*w*.46,h*.46,0],.075,.08,C.cream);}for(const y of [-1,1]){beam(n,[-w*.46,y*h*.25,0],[w*.46,y*h*.25,0],.07,C.gold);for(const x of [-1,1])shape(n,ring,[x*w*.46,y*h*.25,0],[.085,.085,.085],C.cream,[0,Math.PI/2,0],'ring');}break;
   case 'paper-lanterns':{
    for(const x of [-1,1])box(n,[x*w*.5,0,0],[.12,h*2,.12],C.lightWood);curve(n,[[-w*.5,h*.5,0],[-w*.25,h*.2,0],[0,h*.07,0],[w*.25,h*.2,0],[w*.5,h*.5,0]],.025,C.wood,20,5);for(let i=0;i<5;i++){const x=(i-2)*w*.2,y=h*.07+Math.abs(i-2)**2*h*.035;paperLantern(n,[x,y-.34,0],.19,.46,i%2?C.cream:C.red);}break;}
   case 'umbrella':{
    cyl(n,[0,-h*.29,0],.055,h*.92,C.wood);const points:Vector[]=[];for(let j=0;j<13;j++){const t=j/12;points.push([t*w*.5,h*.28-.36*t**.6,0]);}for(let i=0;i<16;i++){const a=i*Math.PI/8;curve(n,points.map(p=>[p[0]*Math.sin(a),p[1],p[0]*Math.cos(a)]),.035,C.gold,12,5);}
    const pos:number[]=[],idx:number[]=[];for(let j=0;j<=10;j++)for(let i=0;i<=48;i++){const t=j/10,a=i*Math.PI/24;pos.push(Math.sin(a)*t*w*.5,h*.28-.36*t**.6,Math.cos(a)*t*d*.5);}for(let j=0;j<10;j++)for(let i=0;i<48;i++){const q=j*49+i;idx.push(q,q+49,q+1,q+1,q+49,q+50);}const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const normals=Array.from(g.attributes.normal.array),offset=pos.length/3,back:number[]=[];for(let i=0;i<idx.length;i+=3)back.push(idx[i+2]+offset,idx[i+1]+offset,idx[i]+offset);g.setAttribute('position',new Float32BufferAttribute([...pos,...pos],3));g.setAttribute('normal',new Float32BufferAttribute([...normals,...normals.map(x=>-x)],3));g.setIndex([...idx,...back]);white(g);shape(n,g,[0,0,0],[1,1,1],C.coral);break;}
   case 'table':{
    box(n,[0,h*.4,0],[w,.13,d],n.color);for(const x of [-1,1])for(const z of [-1,1])box(n,[x*w*.4,-.05,z*d*.35],[.1,h*.8,.1],C.wood);if(n.key==='tea-counter')for(let i=0;i<9;i++)box(n,[(i-4)*w/9,0,d*.46],[w/9-.025,h*.77,.07],C.lightWood);if(n.key==='picnic-table')box(n,[0,h*.31,d*.48],[w,h*.45,.055],C.red);break;}
   case 'stool':cyl(n,[0,h*.3,0],w*.5,.1,C.lightWood);for(let i=0;i<3;i++){const a=i*2.094;beam(n,[Math.sin(a)*w*.35,-h*.4,Math.cos(a)*d*.35],[Math.sin(a)*w*.25,h*.3,Math.cos(a)*d*.25],.065,C.wood);}break;
   case 'sweets':box(n,[0,-h*.4,0],[w,.055,d],C.green);for(let i=0;i<3;i++){beam(n,[(i-1)*w*.23,-.015,-d*.43],[(i-1)*w*.23,-.015,d*.43],.015,C.lightWood);for(let j=0;j<3;j++)ball(n,[(i-1)*w*.23,.04,(j-1)*d*.28],[.09,.09,.09],[C.pink,C.cream,C.lime][j]);}break;
   case 'kettle':ball(n,[0,0,0],[w*.4,h*.35,d*.4],C.roof);cyl(n,[0,h*.3,0],w*.28,.045,C.gold);ball(n,[0,h*.4,0],[.055,.045,.055],C.gold);curve(n,[[w*.27,0,0],[w*.48,h*.12,0],[w*.58,h*.3,0]],.065,C.roof,8,7);shape(n,ring,[-w*.34,h*.05,0],[w*.3,h*.3,w*.3],C.gold,[0,Math.PI/2,0],'ring');break;
   case 'crate':box(n,[0,0,0],[w,h,d],C.lightWood);for(const z of [-1,1]){for(let i=0;i<5;i++)box(n,[(i-2)*w/5,0,z*d*.51],[w/5-.022,h,.035],C.wood);beam(n,[-w*.43,-h*.4,z*d*.55],[w*.43,h*.4,z*d*.55],.075,C.lightWood);}break;
   case 'cat':fox(n,w,h,d,true);break;
   case 'barrel':cyl(n,[0,0,0],w*.5,h,n.color);for(let i=0;i<14;i++){const a=i*Math.PI/7;box(n,[Math.sin(a)*w*.5,0,Math.cos(a)*d*.5],[.018,h*.9,.022],C.lightWood,[0,a,0]);}for(const y of [-h*.4,h*.4])shape(n,ring,[0,y,0],[w*.52,w*.52,d*.52],C.gold,[Math.PI/2,0,0],'ring');blossom(n,[0,0,d*.51],w*.25,'front');break;
   case 'sign':box(n,[0,0,0],[w,h*.75,d],C.lightWood);box(n,[0,.03,d*.55],[w*.8,h*.6,.025],C.roof);for(const x of [-1,1])beam(n,[x*w*.4,-h*.5,-.1],[x*w*.4,h*.44,0],.075,C.wood);for(let row=0;row<3;row++)curve(n,[[-w*.34,-.16-row*.12,d*.58],[-w*.1,.11-row*.12,d*.58],[w*.08,-.01-row*.12,d*.58],[w*.35,-.15-row*.12,d*.58]],.025,C.cream,15,4);break;
   case 'flowers':for(let i=0;i<5;i++){const a=i*2.4,x=Math.sin(a)*w*.28,z=Math.cos(a)*d*.28;grass(n,[x,0,z],.24);blossom(n,[x,h*.32,z],.18);}break;
   case 'noren':for(let i=0;i<3;i++){const x=(i-1)*w/3;box(n,[x,0,0],[w/3-.025,h,.045],n.color);if(n.key==='tea-noren'){if(i===1){ball(n,[x,0,.04],[w*.1,h*.18,.025],C.cream);curve(n,[[x+w*.1,-.04,.04],[x+w*.16,.02,.04],[x+w*.12,.1,.04]],.025,C.cream,8,5);}else blossom(n,[x,0,.04],h*.24,'front');}else blossom(n,[x,0,.04],h*.28,'front');}box(n,[0,h*.5,0],[w+.08,.06,.08],C.gold);break;
  }
 }
 const mat=new MeshBasicMaterial({side:DoubleSide}),ray=new Raycaster(),meshes=new Map<string,Mesh[]>();
 for(const p of pieces){const m=new Mesh(p.geometry!,mat);m.position.set(...p.position);m.scale.set(...p.size);if(p.rotation)m.rotation.set(...p.rotation);m.updateMatrixWorld();const list=meshes.get(p.part)??[];list.push(m);meshes.set(p.part,list);}
 const mounts:(Pick<Screw,'position'|'normal'|'solutionAfter'> & {attachedTo:SakuraPartId})[]=[];
 for(const n of plan){
  const frame=new Euler(...(n.rotation??[0,0,0])),normal=new Vector3(...n.normal).applyEuler(frame).normalize(),base=new Vector3(...n.at);
  const axes=[new Vector3(1,0,0),new Vector3(0,1,0),new Vector3(0,0,1)].map((v,i)=>({v:v.applyEuler(frame),size:n.size[i]})).filter(a=>Math.abs(a.v.dot(normal))<.8).sort((a,b)=>b.size-a.size),tangent=axes[0].v,span=axes[0].size*.60/Math.max(1,n.count-1);
  for(let i=0;i<n.count;i++){
   const origin=base.clone().addScaledVector(tangent,(i-(n.count-1)/2)*span);
   if(n.fixAt)origin.copy(new Vector3(...n.fixAt).sub(base).applyEuler(frame).add(base));
   if(n.kind==='base'||n.kind==='garden'){
    const anchors:Vector[][]=[
     [[-3.8,.05,-3.85],[-3.2,.05,-3.85]],[[.8,.05,-3.5],[1.8,.05,-3.5]],[[3.0,.05,-3.5],[3.3,.05,-2.2]],
     [[-4.25,.05,.85],[-3.15,.05,1.36]],[[1.1,.05,-1.3],[1.9,.05,-1.3]],[[3.45,.05,1.3],[4.05,.05,1.3]],
     [[-3.8,.05,2.1],[-3.1,.05,2.1]],[[.2,.05,2.6],[.2,.05,3.8]],[[3.7,.05,3.7],[4.2,.05,3.7]]];
    origin.set(...anchors[Number(n.key.split('-')[1])][i]);origin.y=n.at[1];
   }
   let reach=18;
   if(n.kind==='balustrade'){if(n.key.endsWith('0')){normal.set(0,-1,0);origin.set(n.at[0]+(i?1:-1)*n.size[0]*.5,n.at[1],n.at[2]);}else{normal.set(i?-1:1,0,0);origin.set(n.at[0]+(i?1:-1)*n.size[0]*.5,n.at[1],n.at[2]);reach=.22;}}
   if(n.kind==='bridge-deck'){origin.x=n.at[0]*.8;origin.y=n.at[1]+.22*(1-(origin.x/1.05)**2);}
   if(n.kind==='stool')origin.z+=n.size[2]*.35;
   if(n.kind==='water'){const lily=plan.find(p=>p.key===`lily-${n.key.split('-')[1]}`)!;origin.set(lily.at[0]+(i?1:-1)*.22,n.at[1],lily.at[2]);}
   if(n.key==='rickshaw-frame')origin.set(n.at[0]+(i?1:-1)*.32,n.at[1],1.4);
   if(n.key==='picnic-table')origin.set(n.at[0]+(i?1:-1)*.22,n.at[1],n.at[2]);
   if(n.key==='lantern-string')origin.x=n.at[0]-n.size[0]*.5;
   const own=meshes.get(`sakura-${n.key}`)!;ray.set(origin.clone().addScaledVector(normal,reach),normal.clone().negate());ray.far=36;let hit=ray.intersectObjects(own,false)[0];
   if(!hit)for(const m of own){ray.set(m.position.clone().addScaledVector(normal,18),normal.clone().negate());hit=ray.intersectObjects(own,false)[0];if(hit)break;}
   if(!hit)throw Error(`No Sakura mounting face ${n.key}`);
   // Proof paths open the actual room before selecting its inward faces. These
   // hints never become runtime removal locks or distant extraction covers.
   const after:string[]=[];
   if(/^pagoda-(floor|wall|back|front|post|mat|altar|chest|lid|cushion)/.test(n.key)){
    const story=Number(n.key.split('-')[2]);after.push(...[0,1,2,3].map(f=>`pagoda-roof-1-${f}`));if(!story)after.push(...[0,1,2,3].map(f=>`pagoda-roof-0-${f}`));
   }
   if(/^tea-(floor|back|side|post|counter|shelf|service|kettle|tin|dango)/.test(n.key))after.push('tea-roof--1','tea-roof-1','tea-noren');
   if(n.kind==='koi')after.push('bridge-deck-0','bridge-deck-1','bridge-deck-2');
   if(n.kind==='tree-trunk')after.push(n.key.replace('trunk','crown'));
   if(n.key==='pagoda-rail-0')after.push('garden-1','garden-2','base-1','base-2');
   mounts.push({attachedTo:`sakura-${n.key}`,position:hit.point.clone().addScaledVector(normal,.008).toArray(),normal:normal.toArray(),solutionAfter:after.length?after.map(a=>`sakura-${a}` as SakuraPartId):undefined});
  }
 }
 mat.dispose();return {model:{pieces,pivots,parts:plan.map(n=>`sakura-${n.key}` as SakuraPartId)},mounts,plan};
}

