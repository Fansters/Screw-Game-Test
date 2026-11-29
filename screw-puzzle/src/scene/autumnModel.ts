import { BufferGeometry, ExtrudeGeometry, Shape, CylinderGeometry, DoubleSide, Euler, Float32BufferAttribute, IcosahedronGeometry, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, Quaternion, Raycaster, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Piece, Vector } from './houseModel.ts';
import type { AutumnPartId, Screw } from '../game/types.ts';
import { AUTUMN_COLORS as C, createAutumnPlan } from './autumnPlan.ts';
import type { AutumnNode } from './autumnPlan.ts';

export function createAutumnModel() {
 const plan=createAutumnPlan(), pieces:Piece[]=[], pivots:Partial<Record<AutumnPartId,Vector>>={};
 const white=(g:BufferGeometry)=>{g.setAttribute('color',new Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));return g;};
 const cube=white(new RoundedBoxGeometry(1,1,1,1,.065)), sphere=white(new SphereGeometry(1,20,12)), small=white(new SphereGeometry(1,10,6)), cylinder=white(new CylinderGeometry(1,1,1,24)), rock=white(new IcosahedronGeometry(1,1));
 const dome=white(new SphereGeometry(1,32,16,0,Math.PI*2,0,Math.PI/2));
 const ring=white(new TorusGeometry(1,.055,6,32));
 const cone=white(new CylinderGeometry(.05,1,1,24));
 // Rounded lobed maple leaf, with a raised centre and individual back normals.
 const leaf=new BufferGeometry(),v:number[]=[0,.065,0],idx:number[]=[];
 for(let i=0;i<20;i++){const a=i*Math.PI/10,r=i%4===0?.53:i%2?.3:.45;v.push(Math.sin(a)*r,.025*Math.cos(a*2),Math.cos(a)*r);}
 for(let i=0;i<20;i++)idx.push(0,i+1,(i+1)%20+1);
 leaf.setAttribute('position',new Float32BufferAttribute(v,3));leaf.setIndex(idx);leaf.computeVertexNormals();
 const norms=Array.from(leaf.attributes.normal.array),back=idx.flatMap((_,i)=>i%3?[]:[idx[i+2]+21,idx[i+1]+21,idx[i]+21]);
 leaf.setAttribute('position',new Float32BufferAttribute([...v,...v],3));leaf.setAttribute('normal',new Float32BufferAttribute([...norms,...norms.map(x=>-x)],3));leaf.setIndex([...idx,...back]);white(leaf);
 function shape(n:AutumnNode,g:BufferGeometry,at:Vector,size:Vector,color:string,rotation:Vector=[0,0,0],kind:Piece['kind']='box') {
  const frame=new Matrix4().makeRotationFromEuler(new Euler(...(n.rotation??[0,0,0]))),local=new Matrix4().makeRotationFromEuler(new Euler(...rotation)),p=new Vector3(...at).applyMatrix4(frame).add(new Vector3(...n.at)),e=new Euler().setFromRotationMatrix(frame.multiply(local));
  pieces.push({part:`autumn-${n.key}`,geometry:g,kind,position:p.toArray(),size,color,rotation:[e.x,e.y,e.z]});
 }
 const box=(n:AutumnNode,p:Vector,s:Vector,c:string,r?:Vector)=>shape(n,cube,p,s,c,r);
 const ball=(n:AutumnNode,p:Vector,s:Vector,c:string,r?:Vector)=>shape(n,Math.max(...s)>.45?sphere:small,p,s,c,r,'ico-detail');
 const cyl=(n:AutumnNode,p:Vector,r:number,h:number,c:string,rot?:Vector)=>shape(n,cylinder,p,[r,h,r],c,rot,'cylinder');
 function beam(n:AutumnNode,a:Vector,b:Vector,w:number,c:string) {const A=new Vector3(...a),B=new Vector3(...b),d=B.clone().sub(A),e=new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0,1,0),d.clone().normalize()));box(n,A.add(B).multiplyScalar(.5).toArray(),[w,d.length(),w],c,[e.x,e.y,e.z]);}
 function plankPanel(n:AutumnNode,w:number,h:number,d:number,c:string,vertical=true) {
  box(n,[0,0,0],[w,h,d],c);
  const count=Math.max(2,Math.round((vertical?w:h)/.25));
  for(let i=0;i<count;i++)for(const side of [-1,1])box(n,vertical?[-w/2+(i+.5)*w/count,0,side*(d/2+.006)]:[0,-h/2+(i+.5)*h/count,side*(d/2+.006)],vertical?[w/count-.018,h,.025]:[w,h/count-.015,.025],i%3?c:C.lightRed);
 }
 function leaves(n:AutumnNode,p:Vector,scale:number,number:number) {for(let i=0;i<number;i++){const a=i*2.399;shape(n,leaf,[p[0]+Math.sin(a)*scale*.45,p[1]+.015*(i%3),p[2]+Math.cos(a)*scale*.45],[scale,.8*scale,scale],[C.orange,C.gold,C.rust][i%3],[.1*(i%3),a,.08]);}}
 function greens(n:AutumnNode,p:Vector,s:number) {for(let i=0;i<5;i++){const a=i*1.257;ball(n,[p[0]+Math.sin(a)*s*.4,p[1]+s*.22,p[2]+Math.cos(a)*s*.4],[s*.21,s*.4,s*.11],i%2?C.green:C.lime,[.3,a,.35]);}}
 function flower(n:AutumnNode,p:Vector,s:number) {greens(n,p,s);for(let i=0;i<5;i++)ball(n,[p[0]+Math.sin(i*1.257)*s*.3,p[1]+s*.4,p[2]+Math.cos(i*1.257)*s*.3],[s*.2,s*.09,s*.2],C.cream);ball(n,[p[0],p[1]+s*.44,p[2]],[s*.16,s*.09,s*.16],C.gold);}
 function pumpkin(n:AutumnNode,p:Vector,r:number,c:string) {for(let i=0;i<9;i++){const a=i*Math.PI*2/9;ball(n,[p[0]+Math.sin(a)*r*.48,p[1],p[2]+Math.cos(a)*r*.48],[r*.53,r*.8,r*.53],i%3?c:C.gold);}cyl(n,[p[0],p[1]+r*.8,p[2]],r*.12,r*.28,C.wood,[.15,0,.12]);greens(n,[p[0]+r*.55,p[1]-r*.5,p[2]],r*.55);}
 function lantern(n:AutumnNode,p:Vector,s:number) {box(n,p,[s*.62,s*.85,s*.62],C.yellow);for(const x of [-1,1])for(const z of [-1,1])box(n,[p[0]+x*s*.37,p[1],p[2]+z*s*.37],[s*.09,s,s*.09],C.iron);for(const y of [-1,1])box(n,[p[0],p[1]+y*s*.51,p[2]],[s,s*.16,s],C.iron);shape(n,cone,[p[0],p[1]+s*.7,p[2]],[s*.7,s*.3,s*.7],C.iron);}
 function wheel(n:AutumnNode,r:number,width:number) {
  cyl(n,[0,0,0],r,width,n.color,[0,0,Math.PI/2]);for(let i=0;i<20;i++){const a=i*Math.PI/10;box(n,[0,Math.cos(a)*r*.96,Math.sin(a)*r*.96],[width*1.15,r*.19,r*.21],C.iron,[a,0,i%2?.18:-.18]);}
  for(const side of [-1,1]){cyl(n,[side*width*.54,0,0],r*.57,.04,C.gold,[0,0,Math.PI/2]);cyl(n,[side*width*.64,0,0],r*.2,.07,C.honey,[0,0,Math.PI/2]);}
 }
 for(const n of plan){const [w,h,d]=n.size;pivots[`autumn-${n.key}`]=n.at;
  switch(n.kind){
   case 'earth':box(n,[0,0,0],[w,h,d],n.color);for(let i=0;i<9;i++)shape(n,rock,[Math.sin(i*4.4)*w*.44,-.18,Math.cos(i*2.3)*d*.43],[.16,.09,.13],C.honey);break;
   case 'grass': {
    box(n,[0,0,0],[w,h,d],C.grass);
    for(let i=0;i<32;i++){const x=Math.sin(i*9.3+n.at[0])*w*.45,z=Math.cos(i*4.1+n.at[2])*d*.45;leaves(n,[x,h*.55,z],.22+(i%3)*.05,2);if(i%7===0)flower(n,[x,h*.55,z],.24);}
    // A sinuous path of individually rounded flagstones through the farm.
    for(let i=0;i<4;i++){const z=n.at[2]+(i-1.5)*.7,x=.2+Math.sin(z*.85)*.38;if(Math.abs(x-n.at[0])<w*.5&&z>-.05){box(n,[x-n.at[0],h*.58,z-n.at[2]],[1.28,.055,.8],C.honey);for(const side of [-1,1])ball(n,[x-n.at[0]+side*.69,h*.76,z-n.at[2]+.14],[.16,.055,.12],C.cream);}}
    if(n.key==='grass-6'||n.key==='grass-8')for(let i=0;i<3;i++){const x=(i-1)*.55; cyl(n,[x,.2,.9],.065,.3,C.cream);ball(n,[x,.39,.9],[.18,.13,.18],C.red);for(let j=0;j<4;j++)ball(n,[x+Math.sin(j*1.57)*.09,.48,.9+Math.cos(j*1.57)*.09],[.025,.018,.025],C.cream);}
    break;}
   case 'floor':for(let i=0;i<9;i++)box(n,[(i-4)*w/9,0,0],[w/9-.012,h,d],i%3?n.color:C.wood);break;
   case 'wall':{
    if(n.key.startsWith('barn-gable')) { const outline=new Shape(); outline.moveTo(-2.12,-.48);outline.lineTo(-2.12,-.32);outline.lineTo(-1.08,.82);outline.lineTo(0,1.23);outline.lineTo(1.08,.82);outline.lineTo(2.12,-.32);outline.lineTo(2.12,-.48);outline.closePath(); const g=white(new ExtrudeGeometry(outline,{depth:.16,bevelEnabled:false,steps:1}));shape(n,g,[0,0,-.08],[1,1,1],C.red);box(n,[0,-.58,0],[4.15,.45,.18],C.red);for(let i=-8;i<=8;i++){const x=i*.24,top=Math.abs(x)<1.08?1.23-Math.abs(x)*.38:.82-(Math.abs(x)-1.08)*1.08;box(n,[x,(top-.78)/2,.087],[.018,top+.78,.024],C.lightRed);}break;}
    plankPanel(n,w,h,d,n.color,w>.5);for(const x of [-1,1])box(n,[x*(w/2-.045),0,d/2+.028],[.09,h+.04,.08],C.cream);for(const y of [-1,1])box(n,[0,y*(h/2-.045),d/2+.028],[w+.06,.09,.08],C.cream);break;}
   case 'door':plankPanel(n,w,h,d,n.color);for(const x of [-1,1])box(n,[x*w*.44,0,d*.6],[.1,h,.08],C.cream);for(const y of [-1,1])box(n,[0,y*h*.45,d*.6],[w,.11,.08],C.cream);beam(n,[-w*.4,-h*.4,d*.67],[w*.4,h*.4,d*.67],.12,C.cream);for(const y of [-.7,.7])box(n,[-w*.42,y,d*.9],[.24,.075,.055],C.iron);ball(n,[w*.29,0,d*.8],[.055,.055,.04],C.honey);break;
   case 'roof':{
    box(n,[0,0,0],[w,h,d],C.roof);const rows=Math.ceil(w/.38),cols=Math.ceil(d/.65);for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)box(n,[(r+.5)*w/rows-w/2,h*.55,(c+.5)*d/cols-d/2],[w/rows-.012,.025,d/cols-.025],(r+c)%4?C.roof:C.slate);for(const z of [-1,1])box(n,[0,0,z*d*.5],[w+.1,.21,.11],C.cream);leaves(n,[w*.25,h*.7,d*.23],.26,3);break;}
   case 'beam':box(n,[0,0,0],[w,h,d],n.color);break;
   case 'window':{
    box(n,[0,0,0],[w,h,d],n.color);box(n,[0,0,d/2+.015],[w*.72,h*.72,.035],C.yellow);for(const x of [-1,1])box(n,[x*w*.42,0,d/2+.05],[w*.09,h,.07],C.cream);for(const y of [-1,0,1])box(n,[0,y*h*.43,d/2+.055],[w,.065,.08],C.cream);box(n,[0,0,d/2+.06],[.06,h,.08],C.cream);leaves(n,[0,-h*.57,d/2+.08],w*.8,8);break;}
   case 'hay':{
    box(n,[0,0,0],[w,h,d],C.gold);for(let i=0;i<12;i++){const x=(i-5.5)*w/12;box(n,[x,0,d*.51],[.018,h*.92,.022],i%2?C.yellow:C.honey);box(n,[x,h*.51,0],[.018,.018,d*.9],C.yellow);}for(const x of [-w*.28,w*.28]){box(n,[x,0,d*.53],[.035,h,.025],C.cream);box(n,[x,h*.53,0],[.035,.025,d],C.cream);}break;}
   case 'barrel':{
    const g=white(new LatheGeometry([new Vector2(0,-.5),new Vector2(.4,-.5),new Vector2(.5,-.3),new Vector2(.52,0),new Vector2(.5,.3),new Vector2(.4,.5),new Vector2(0,.5)],24));shape(n,g,[0,0,0],[w,h,d],C.honey);for(const y of [-.32,.32])shape(n,ring,[0,y*h,0],[w*.5,h*.5,d*.5],C.iron,[Math.PI/2,0,0],'ring');for(let i=0;i<12;i++){const a=i*Math.PI/6;box(n,[Math.sin(a)*w*.5,0,Math.cos(a)*d*.5],[.018,h*.85,.025],C.wood,[0,a,0]);}break;}
   case 'sack':ball(n,[0,-h*.08,0],[w*.58,h*.5,d*.58],C.cream);cyl(n,[0,h*.38,0],w*.21,.12,C.honey);ball(n,[0,h*.46,0],[w*.3,h*.08,d*.28],C.cream);break;
   case 'crate':for(let i=0;i<4;i++)for(const z of [-1,1])box(n,[0,(i-1.5)*h/4,z*d*.46],[w,h/4-.02,.09],C.honey);for(const x of [-1,1])box(n,[x*w*.46,0,0],[.08,h,d],C.wood);box(n,[0,-h*.45,0],[w,.1,d],C.wood);for(let i=0;i<7;i++){const x=Math.sin(i*4.7)*w*.3,z=Math.cos(i*2.4)*d*.3;ball(n,[x,h*.45,z],[.13,.14,.13],i%2?C.red:C.green);greens(n,[x,h*.57,z],.09);}break;
   case 'tree-trunk':{
    cyl(n,[0,0,0],w*.42,h,n.color);for(let i=0;i<5;i++){const a=i*1.257;beam(n,[0,-h*.49,0],[Math.sin(a)*w*.8,-h*.49,Math.cos(a)*d*.8],w*.2,C.wood);beam(n,[0,h*.1,0],[Math.sin(a)*w*1.2,h*.49,Math.cos(a)*d*1.2],w*.26,C.honey);}break;}
   case 'tree-crown':{
    for(let i=0;i<25;i++){const a=i*2.399,r=Math.sqrt((i+.5)/25);const p:Vector=[Math.cos(a)*r*w*.39,Math.sin(i*3.1)*h*.2,Math.sin(a)*r*d*.39];ball(n,p,[w*.22,h*.33,d*.23],[C.orange,C.gold,C.rust][i%3]);for(let j=0;j<7;j++){const b=j*2.4;shape(n,leaf,[p[0]+Math.sin(b)*w*.18,p[1]+h*.23,p[2]+Math.cos(b)*d*.18],[.55,.6,.55],[C.orange,C.gold,C.rust][(i+j)%3],[.3,b,.1]);}}break;}
   case 'mill':{
    cyl(n,[0,0,0],w*.5,h,C.cream);for(let row=0;row<3;row++)for(let j=0;j<10;j++){const a=j*Math.PI/5+row*.2;shape(n,rock,[Math.sin(a)*w*.48,(row-1)*h*.28,Math.cos(a)*d*.48],[.13,.16,.08],j%3?C.cream:'#d5bda3',[0,a,0]);}break;}
   case 'mill-cap':shape(n,cone,[0,0,0],[w*.5,h,d*.5],C.red);for(let i=0;i<3;i++){const y=(i-1)*h*.26,r=w*.5*(1-(i+.5)/3);cyl(n,[0,y,0],r,.035,C.lightRed);}break;
   case 'balcony':{
    cyl(n,[0,-h*.4,0],w*.5,.1,C.wood);for(let i=0;i<22;i++){const a=i*Math.PI/11;beam(n,[Math.sin(a)*w*.48,-h*.4,Math.cos(a)*d*.48],[Math.sin(a)*w*.48,h*.4,Math.cos(a)*d*.48],.045,C.honey);}shape(n,ring,[0,h*.42,0],[w*.5,w*.5,d*.5],C.wood,[Math.PI/2,0,0],'ring');break;}
   case 'sail':{
    // Local sail extends outward from the shared rotor centre. No giant hidden
    // bounding slab joins the four sails or makes their screws overlap.
    box(n,[0,h*.52,0],[.085,h*1.14,.11],C.wood);box(n,[w*.28,h*.65,.012],[w*.8,h*.78,.045],C.cream);for(let i=0;i<5;i++)box(n,[w*.28,h*(.28+i*.18),.045],[w*.85,.045,.035],C.honey);for(const x of [-w*.12,w*.69])box(n,[x,h*.65,.045],[.045,h*.82,.045],C.honey);break;}
   case 'silo':cyl(n,[0,0,0],w*.5,h,C.cream);for(const y of [-h*.44,0,h*.44])cyl(n,[0,y,0],w*.52,.055,C.honey);for(let i=0;i<14;i++){const a=i*Math.PI/7;box(n,[Math.sin(a)*w*.496,0,Math.cos(a)*d*.496],[.025,h-.04,.025],C.honey,[0,a,0]);}break;
   case 'dome':shape(n,dome,[0,-h*.49,0],[w*.5,h*.9,d*.5],C.lightRed);cyl(n,[0,-h*.48,0],w*.52,.08,C.cream);cyl(n,[0,h*.43,0],.11,.16,C.iron);for(let i=0;i<12;i++){const a=i*Math.PI/6;for(let j=0;j<4;j++){const b=(j+.5)/4*Math.PI/2;ball(n,[Math.sin(a)*w*.502*Math.sin(b),-h*.49+h*.9*Math.cos(b),Math.cos(a)*d*.502*Math.sin(b)],[.018,.025,.018],C.rust);}}break;
   case 'ladder':for(const x of [-1,1])box(n,[x*w*.45,0,0],[.07,h,.1],C.wood);for(let i=0;i<10;i++)box(n,[0,(i-4.5)*h/10,.04],[w,.065,.1],C.honey);break;
   case 'tractor':box(n,[0,0,0],[w,h,d],n.color);if(n.key==='tractor-engine'){for(let i=0;i<7;i++)box(n,[(i-3)*.09,0,d*.52],[.035,h*.72,.04],C.cream);box(n,[0,-h*.35,d*.6],[w*1.3,.12,.18],C.cream);for(const x of [-1,1]){cyl(n,[x*w*.42,h*.3,d*.52],.14,.08,C.cream,[Math.PI/2,0,0]);cyl(n,[x*w*.42,h*.3,d*.57],.1,.025,C.yellow,[Math.PI/2,0,0]);}}break;
   case 'hood':box(n,[0,0,0],[w,h,d],C.red);box(n,[0,h*.52,0],[w*.73,.035,d*.82],C.lightRed);for(const x of [-1,1])box(n,[x*w*.5,-h*.3,0],[.025,h*.8,d*.7],C.red);break;
   case 'cab':{
    box(n,[0,h*.49,0],[w+.06,.15,d+.08],C.red);for(const x of [-1,1])for(const z of [-1,1])box(n,[x*w*.43,0,z*d*.43],[.08,h,.08],C.red);for(const z of [-1,1])box(n,[0,.05,z*d*.43],[w*.81,h*.76,.035],C.glass);for(const x of [-1,1])box(n,[x*w*.43,.05,0],[.035,h*.76,d*.8],C.glass);box(n,[0,-h*.45,0],[w,.16,d],C.red);break;}
   case 'wheel':if(n.key==='mill-hub'){cyl(n,[0,0,0],w,.12,C.honey,[Math.PI/2,0,0]);}else wheel(n,w,d);break;
   case 'fence':case 'gate':{
    for(const x of [-1,1]){box(n,[x*w*.46,0,0],[.16,h,.18],C.wood);box(n,[x*w*.46,h*.51,0],[.23,.09,.23],C.cream);}for(const y of [-1,1])box(n,[0,y*h*.26,0],[w,.13,.12],C.honey);if(n.kind==='gate'){for(let i=0;i<7;i++)box(n,[(i-3)*w*.12,0,0],[w*.115,h*.75,.13],C.honey);beam(n,[-w*.4,-h*.3,.09],[w*.4,h*.3,.09],.1,C.cream);}break;}
   case 'lantern':lantern(n,[0,0,0],w);if(n.key==='lantern-left'){box(n,[-.34,-.65,0],[.12,2.3,.12],C.honey);box(n,[-.1,.45,0],[.7,.12,.15],C.honey);beam(n,[-.32,.05,0],[.2,.44,0],.065,C.wood);}break;
   case 'pumpkin':pumpkin(n,[0,0,0],w*.48,n.color);break;
   case 'vegetables':{
    box(n,[0,0,0],[w,h,d],C.earth);for(let row=0;row<3;row++){box(n,[0,h*.53,(row-1)*d*.3],[w,.08,.12],C.wood);for(let i=0;i<4;i++){const x=(i-1.5)*w*.22,z=(row-1)*d*.3;
     if(n.key.endsWith('0')){cyl(n,[x,.5,z],.035,.8,C.green);ball(n,[x,.74,z],[.11,.27,.1],C.gold);greens(n,[x,.4,z],.26);}
     else if(n.key.endsWith('1')){shape(n,cone,[x,.29,z],[.09,.3,.09],C.orange,[Math.PI,0,0]);greens(n,[x,.42,z],.19);}
     else{ball(n,[x,.3,z],[.19,.18,.18],C.lime);greens(n,[x,.23,z],.28);}
    }}break;}
   case 'scarecrow':{
    box(n,[0,-.2,0],[.09,1.9,.1],C.wood);box(n,[0,0,0],[.43,.73,.32],C.blue);ball(n,[0,.68,0],[.3,.31,.25],C.cream);cyl(n,[0,1,0],.51,.07,C.honey);shape(n,cone,[0,1.15,0],[.29,.32,.29],C.gold);box(n,[0,.25,0],[1.48,.16,.17],C.red);for(const x of [-1,1]){box(n,[x*.15,-.53,0],[.18,.42,.2],C.blue);ball(n,[x*.1,.72,.24],[.035,.045,.025],C.iron);for(let i=0;i<5;i++)beam(n,[x*.7,.25,0],[x*(.8+i*.015),.11+i*.07,0],.022,C.gold);}ball(n,[0,.62,.27],[.04,.05,.035],C.orange);for(const x of [-.14,.14])box(n,[x,.12,.17],[.07,.31,.045],C.gold);break;}
   case 'sign':box(n,[0,-h*.25,0],[.14,h*.65,.12],C.wood);box(n,[0,h*.2,0],[w,h*.39,d],C.honey);pumpkin(n,[0,h*.2,d*.6],.19,C.orange);break;
   case 'bench':box(n,[0,0,0],[w,.1,d],n.color);box(n,[0,h*.3,-d*.4],[w,h*.5,.1],n.color);break;
   case 'cupola':box(n,[0,0,0],[w,h,d],C.cream);for(const z of [-1,1])box(n,[0,h*.1,z*d*.51],[w*.6,h*.46,.025],C.yellow);shape(n,cone,[0,h*.65,0],[w*.85,h*.6,d*.85],C.red);break;
   case 'weathercock':beam(n,[0,-h*.5,0],[0,h*.38,0],.055,C.iron);beam(n,[-w*.65,-h*.24,0],[w*.65,-h*.24,0],.045,C.gold);ball(n,[0,h*.14,0],[.2,.22,.11],C.gold);ball(n,[-.12,h*.42,0],[.12,.13,.09],C.gold);shape(n,cone,[-.27,h*.42,0],[.065,.14,.065],C.gold,[0,0,Math.PI/2]);for(let i=0;i<3;i++)ball(n,[.19+i*.06,h*.31+i*.04,0],[.11,.18,.04],C.gold,[0,0,-.4]);for(let i=0;i<3;i++)ball(n,[-.13+i*.06,h*.57,0],[.035,.06,.04],C.red);break;
   case 'rug':box(n,[0,0,0],[w,h,d],C.rust);for(const x of [-1,1])box(n,[x*w*.4,h*.6,0],[.06,.01,d],C.cream);break;
   case 'shelf':for(const y of [-1,0,1])box(n,[0,y*h*.45,0],[w,.08,d],C.wood);for(const x of [-1,1])box(n,[x*w*.47,0,0],[.07,h,d],C.honey);for(let i=0;i<5;i++)cyl(n,[(i-2)*w*.17,-h*.25,0],.09,.28,C.cream);break;
   case 'tools':for(let i=0;i<3;i++){box(n,[0,0,(i-1)*d*.3],[.035,h,.035],C.honey);box(n,[0,-h*.4,(i-1)*d*.3],[w,.18,.04],C.iron);}break;
  }
 }
 // Real-mesh mounting projection; the intended face stays stable even on
 // curved leaves, ribs and stones. Sparse assemblies search actual pieces.
 const material=new MeshBasicMaterial({side:DoubleSide}),ray=new Raycaster(),meshes=new Map<string,Mesh[]>();
 for(const p of pieces){const m=new Mesh(p.geometry!,material);m.position.set(...p.position);m.scale.set(...p.size);if(p.rotation)m.rotation.set(...p.rotation);m.updateMatrixWorld();const list=meshes.get(p.part)??[];list.push(m);meshes.set(p.part,list);}
 const mounts:(Pick<Screw,'position'|'normal'|'solutionAfter'> & {attachedTo:AutumnPartId})[]=[];
 for(const n of plan){
  const cover=plan.find(c=>c.key===n.cover),normal=new Vector3(...(n.fix?.normal??[0,0,1])),base=new Vector3(...(n.fix?.at??n.at));
  if(!n.fix&&cover){const delta=new Vector3(...cover.at).sub(base);const axes=n.size.map((s,i)=>Math.abs(delta.getComponent(i))/s);const axis=axes.indexOf(Math.max(...axes));normal.set(0,0,0).setComponent(axis,Math.sign(delta.getComponent(axis))||1);}
  if(n.rotation)normal.applyEuler(new Euler(...n.rotation));normal.normalize();
  if(n.kind==='rug'||n.key==='tractor-engine')normal.set(0,1,0);
  if(n.key==='tractor-exhaust')normal.set(0,-1,0);
  if(n.key==='mill-window')normal.set(0,0,-1);
  if(n.key.startsWith('barn-front-'))normal.set(0,0,-1);
  if(n.kind==='fence'||n.kind==='gate')base.y+=n.size[1]*.26;
  const own=meshes.get(`autumn-${n.key}`)!;
  const axes=[new Vector3(1,0,0),new Vector3(0,1,0),new Vector3(0,0,1)].map((v,i)=>({v:v.applyEuler(new Euler(...(n.rotation??[0,0,0]))),size:n.size[i]})).filter(a=>Math.abs(a.v.dot(normal))<.8).sort((a,b)=>b.size-a.size);
  const tangent=axes[0].v,span=axes[0].size*.64/Math.max(1,n.count-1);
  for(let i=0;i<n.count;i++){
   const origin=base.clone().addScaledVector(tangent,(i-(n.count-1)/2)*span);
   if(n.kind==='grass'){const anchors:Vector[][]=[
    [[-3.8,.04,-2.8],[-3.1,.04,-2.8]],[[0,.04,-3.5],[1,.04,-3.5]],[[3.9,.04,-3.94],[4.4,.04,-3.94]],
    [[-3.3,.04,1.05],[-2.7,.04,1.05]],[[.4,.04,-1],[1.6,.04,-1]],[[3.3,.04,1.05],[4,.04,1.05]],
    [[-3.65,.04,4.35],[-4.4,.04,4.3]],[[-.7,.04,4.95],[.7,.04,4.95]],[[3.3,.04,3.29],[4,.04,3.29]]];origin.set(...anchors[Number(n.key.split('-')[1])][i]);}
   if(n.kind==='sail')origin.add(new Vector3(.22,n.size[1]*.72,0).applyEuler(new Euler(...(n.rotation??[0,0,0]))));
   if(n.key==='mill-hub')normal.set(0,0,1);
   ray.set(origin.clone().addScaledVector(normal,18),normal.clone().negate());ray.far=36;let hit=ray.intersectObjects(own,false)[0];
   if(!hit)for(const m of own){ray.set(m.position.clone().addScaledVector(normal,18),normal.clone().negate());hit=ray.intersectObjects(own,false)[0];if(hit)break;}
   if(!hit)throw Error(`Missing autumn mounting face ${n.key}`);
   const roofParts=plan.filter(p=>p.key.startsWith('barn-roof-')).map(p=>`autumn-${p.key}` as AutumnPartId);
   const roomPart=/^barn-(floor|loft|wall|front|gable|rug)|^inside-hay|^loft-hay|^feed-shelf|^barn-tools|^produce-crate-1$/.test(n.key);
   const after:AutumnPartId[]=roomPart?[...roofParts]:[];
   if(/^inside-hay|^barn-floor|^barn-rug|^feed-shelf|^barn-tools|^produce-crate-1$/.test(n.key))after.push(...plan.filter(p=>p.key.startsWith('barn-loft-')).map(p=>`autumn-${p.key}` as AutumnPartId));
   if(n.key==='grass-4')after.push(...roofParts,...plan.filter(p=>p.key.startsWith('barn-floor-')||p.key.startsWith('barn-loft-')).map(p=>`autumn-${p.key}` as AutumnPartId));
   mounts.push({attachedTo:`autumn-${n.key}`,position:hit.point.clone().addScaledVector(normal,.008).toArray(),normal:normal.toArray(),solutionAfter:after.length?after:undefined});
  }
 }
 material.dispose();
 return {model:{pieces,pivots,parts:plan.map(n=>`autumn-${n.key}` as AutumnPartId)},mounts,plan};
}
