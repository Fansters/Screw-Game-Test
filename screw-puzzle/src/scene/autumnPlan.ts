import type { Vector } from './houseModel.ts';
export type AutumnKind = 'earth'|'grass'|'floor'|'wall'|'door'|'roof'|'beam'|'window'|'hay'|'barrel'|'sack'|'crate'|'tree-trunk'|'tree-crown'|'mill'|'mill-cap'|'balcony'|'sail'|'silo'|'dome'|'ladder'|'tractor'|'cab'|'wheel'|'hood'|'fence'|'gate'|'lantern'|'pumpkin'|'vegetables'|'scarecrow'|'sign'|'bench'|'cupola'|'weathercock'|'rug'|'shelf'|'tools';
export type AutumnNode = { key:string; kind:AutumnKind; at:Vector; size:Vector; color:string; rotation?:Vector; cover?:string; fix?:{at?:Vector; normal:Vector}; count:number };
export const AUTUMN_COLORS = { red:'#c94836', lightRed:'#ef6650', cream:'#fff0cb', wood:'#89502b', honey:'#bf853e', roof:'#454756', slate:'#666477', grass:'#8faf34', lime:'#c1d843', orange:'#f78717', gold:'#ffc137', rust:'#df501d', earth:'#a96936', iron:'#353b47', glass:'#64b6c7', yellow:'#ffcf4c', green:'#3e782d', blue:'#4d8eaf' } as const;
/** Assembly-scale contacts and mounting intentions. Only measured geometry
 * blocks a player; cover names choose sensible mounting faces, never locks. */
export function createAutumnPlan() {
 const nodes:AutumnNode[]=[], C=AUTUMN_COLORS;
 function add(key:string,kind:AutumnKind,at:Vector,size:Vector,color:string=C.wood,cover?:string,count=1,rotation?:Vector) { const n:AutumnNode={key,kind,at,size,color,cover,count,rotation};nodes.push(n);return n; }
 const fix=(n:AutumnNode,normal:Vector,at?:Vector)=>{n.fix={normal,at};return n;};
 // Nine earth/grass modules form a gently rounded, full island. Buried fixings
 // sit beneath the actual farm assemblies, rather than hidden by fake locks.
 for(let iz=0;iz<3;iz++)for(let ix=0;ix<3;ix++) {
  const i=iz*3+ix,x=(ix-1)*3.72,z=(iz-1)*3.5;
  fix(add(`earth-${i}`,'earth',[x,-.48,z],[3.72,.9,3.5],C.earth,`grass-${i}`,2),[0,1,0]);
  fix(add(`grass-${i}`,'grass',[x,.04,z],[3.72,.19,3.5],C.grass,undefined,2),[0,1,0]);
 }
 // Barn footprint x=-.9..3.1, z=-4.25..-.05. Front opens onto the path.
 for(let i=0;i<3;i++)fix(add(`barn-floor-${i}`,'floor',[1,.27,-3.5+i*1.3],[4,.24,1.3],C.honey,`barn-loft-${i}`,3),[0,1,0]);
 for(const side of [-1,1])for(let lane=0;lane<2;lane++) {
  const name=side<0?'left':'right',x=1+side*2,z=-3.19+lane*2.1;
  fix(add(`barn-wall-${name}-${lane}`,'wall',[x,1.8,z],[.2,2.85,2.1],C.red,`barn-roof-${name}-lower`,3),[-side,0,0]);
 }
 for(let i=0;i<2;i++)fix(add(`barn-wall-back-${i}`,'wall',[i?2:0,1.8,-4.25],[2,2.85,.2],C.red,undefined,2),[0,0,1]);
 for(const side of [-1,1]) {
  const name=side<0?'left':'right';
  add(`barn-front-${name}`,'wall',[1+side*1.6,1.8,-.05],[.8,2.85,.2],C.red,undefined,2);
  add(`barn-door-${name}`,'door',[1+side*.59,1.48,.08],[1.15,2.3,.18],C.red,undefined,1);
  fix(add(`barn-roof-${name}-lower`,'roof',[1+side*1.72,3.64,-2.15],[1.63,.18,4.8],C.roof,undefined,1,[0,0,-side*.88]),[0,1,0]);
  fix(add(`barn-roof-${name}-upper`,'roof',[1+side*.67,4.48,-2.15],[1.52,.18,4.8],C.roof,undefined,1,[0,0,-side*.37]),[0,1,0]);
 }
 add('barn-gable-front','wall',[1,3.45,-.05],[2.55,.95,.16],C.red,undefined,1);
 add('barn-gable-back','wall',[1,3.45,-4.25],[2.55,.95,.16],C.red,undefined,1);
 for(let i=0;i<3;i++)fix(add(`barn-loft-${i}`,'floor',[1,2.74,-3.5+i*1.3],[3.8,.16,1.28],C.honey,undefined,2),[0,1,0]);
 add('barn-window','window',[1,3.45,.06],[1.02,.85,.16],C.cream);
 add('barn-cupola','cupola',[1,5.11,-2.35],[.83,.95,.8],C.cream);
 add('weathercock','weathercock',[1,6.12,-2.35],[.65,.72,.35],C.gold);
 add('dormer','window',[2.5,4.04,-1.23],[.65,.85,.6],C.red,undefined,1,[0,Math.PI/2,0]);
 // A distinct lean-to on the right, with individual support/pallet/roof layers.
 for(const z of [-3.55,-.25])fix(add(`shed-post-${z}`,'beam',[4.48,1.25,z],[.18,2.3,.18],C.honey),[1,0,0]);
 fix(add('shed-roof','roof',[3.87,2.58,-1.9],[1.75,.16,3.8],C.roof,undefined,2,[0,0,-.19]),[0,1,0]);
 fix(add('shed-pallet','floor',[3.9,.28,-1.9],[1.6,.24,3.3],C.honey,undefined,2),[0,1,0]);
 // Interior fixings face into the room or up beneath real loft boards.
 for(const [i,x,z] of [[0,-.1,-3.4],[1,2.15,-3.4],[2,-.1,-1.7],[3,2.15,-1.7]] as const) {
  fix(add(`inside-hay-${i}`,'hay',[x,.77,z],[.82,.75,.8],C.gold,undefined,2),[0,1,0]);
  fix(add(`loft-hay-${i}`,'hay',[x,3.15,z],[.77,.65,.72],C.gold),[0,1,0]);
 }
 add('feed-shelf','shelf',[1,1,-3.93],[1.5,1.2,.35],C.wood,undefined,2);
 add('barn-tools','tools',[-.65,1.05,-2.5],[.3,1.2,.55],C.iron);
 add('barn-rug','rug',[1,.44,-1.5],[1.1,.06,1.1],C.rust,undefined,1);
 // Windmill stands clear of the barn silhouette. Each sail is one cloth/wood
 // assembly, with a separate removable hub and shallow staged tower courses.
 for(let i=0;i<3;i++)fix(add(`mill-course-${i}`,'mill',[-3.45,.87+i*1.35,-2.8],[1.42-i*.12,1.35,1.42-i*.12],C.cream,`mill-course-${i+1}`,3),[0,1,0]);
 add('mill-cap','mill-cap',[-3.45,4.62,-2.8],[1.65,1.4,1.65],C.red,undefined,1);
 add('mill-balcony','balcony',[-3.45,2.8,-2.8],[1.9,.68,1.9],C.wood,undefined,1);
 for(let i=0;i<4;i++)add(`mill-sail-${i}`,'sail',[-3.45,4.4,-1.91],[.67,2.05,.11],C.cream,undefined,1,[0,0,i*Math.PI/2+.68]);
 add('mill-hub','wheel',[-3.45,4.4,-1.71],[.32,.32,.18],C.honey);
 add('mill-window','window',[-3.45,1.3,-2.05],[.52,.78,.15],C.cream);
 // Silo, broad hoops, dome and ladder; course heads are sheltered by the next
 // touching course, not by a remote roof several metres away.
 for(let i=0;i<3;i++)fix(add(`silo-course-${i}`,'silo',[4.17,.95+i*1.35,-3.94],[1.26,1.35,1.26],C.cream,undefined,2),[0,1,0]);
 add('silo-dome','dome',[4.17,4.39,-3.94],[1.4,1.4,1.4],C.lightRed);
 add('silo-ladder','ladder',[4.94,2.05,-3.94],[.48,3.8,.16],C.wood);
 // Three substantial tree assemblies; leaf clusters and scattered maple
 // leaves are detail owned by their canopy/ground, never separate tiny parts.
 for(const [name,x,z,s] of [['left',-4.62,.35,1],['back',-.6,-4.5,1.12],['right',4.8,-1.8,.82]] as const) {
  fix(add(`tree-${name}-trunk`,'tree-trunk',[x,1.62*s,z],[.55*s,3.1*s,.65*s],C.wood,`tree-${name}-crown`),[0,1,0]);
  add(`tree-${name}-crown`,'tree-crown',[x,3.31*s,z],[2.4*s,1.8*s,2.35*s],C.orange,undefined,1);
 }
 // Tractor points toward the foreground; wheels face the sides, cab/glass and
 // engine cover hide useful controls/chassis targets until dismantled.
 fix(add('tractor-chassis','tractor',[-2.95,.68,1.72],[1.18,.35,2.3],C.red,undefined,2),[0,1,0]);
 add('tractor-engine','tractor',[-2.95,1.03,2.19],[.82,.65,1.16],C.iron);
 fix(add('tractor-hood','hood',[-2.95,1.4,2.12],[.95,.25,1.35],C.red),[0,1,0]);
 add('tractor-cab','cab',[-2.95,1.71,1.05],[1.18,1.35,1.14],C.red,undefined,2);
 add('tractor-seat','bench',[-2.95,1.18,1.08],[.53,.4,.48],C.iron);
 for(const side of [-1,1])for(const back of [false,true]) {
  const r=back?.65:.43;
  fix(add(`tractor-wheel-${side}-${back}`,'wheel',[-2.95+side*.72,back?.8:.59,back?1.05:2.56],[r,r,.28],C.iron),[side,0,0]);
 }
 add('tractor-exhaust','beam',[-3.28,1.88,1.94],[.13,.9,.13],C.iron);
 // Harvest props and vegetable beds leave a clear winding central footpath.
 for(const [i,x,z] of [[0,-1.24,.5],[1,-1.2,-.4],[2,3.8,-.4],[3,4.13,-2.13]] as const)add(`hay-bale-${i}`,'hay',[x,.63,z],[.85,.9,.78],C.gold);
 for(const [i,x,z] of [[0,4,-1.23],[1,3.75,3.65]] as const)add(`barrel-${i}`,'barrel',[x,.64,z],[.64,.95,.64],C.honey);
 for(let i=0;i<2;i++)add(`sack-${i}`,'sack',[4.3,.65,-2.95+i*.64],[.45,.9,.46],C.cream);
 for(const [i,x,z] of [[0,-4.3,3.4],[1,1,-3.35]] as const)fix(add(`produce-crate-${i}`,'crate',[x,i?.75:.55,z],[.92,.64,.7],C.honey),[0,1,0]);
 for(const [i,x,z,s] of [[0,-3.65,4.35,.65],[1,-4.4,4.3,.38],[2,-2.95,4.45,.42]] as const)add(`pumpkin-${i}`,'pumpkin',[x,.18+s*.7,z],[s*2,s*1.5,s*2],i===1?C.gold:C.orange);
 for(let i=0;i<3;i++)fix(add(`vegetable-bed-${i}`,'vegetables',[3.63,.35,1.05+i*1.12],[1.65,.4,1.02],C.earth,undefined,1),[0,1,0]);
 add('scarecrow','scarecrow',[2.15,1.32,1.82],[1.6,2.3,.55],C.blue);
 add('pumpkin-sign','sign',[-1.65,.99,3.6],[1.05,1.6,.19],C.honey);
 for(const side of [-1,1])for(let i=0;i<3;i++)add(`fence-${side}-${i}`,'fence',[side*5.1,.69,-2.8+i*2.65],[2.55,1.05,.13],C.honey,undefined,1,[0,Math.PI/2,0]);
 for(const side of [-1,1])add(`front-fence-${side}`,'fence',[side*3.21,.69,4.95],[3.55,1.05,.14],C.honey,undefined,1);
 add('farm-gate','gate',[.15,.68,4.95],[2.55,1.05,.16],C.honey,undefined,2);
 for(const [name,x,z] of [['left',-4.85,2.5],['barn-left',-.5,-.01],['barn-right',2.5,-.01],['shed',4.4,-.17]] as const)add(`lantern-${name}`,'lantern',[x,name==='left'?1.92:2.0,z],[.35,.58,.35],C.iron);
 return nodes;
}
