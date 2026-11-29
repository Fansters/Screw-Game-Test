import type { Vector } from './houseModel.ts';
export type SakuraKind = 'base'|'garden'|'floor'|'wall'|'screen'|'door'|'post'|'hip-roof'|'gable-roof'|'finial'|'balustrade'|'steps'|'altar'|'chest'|'lid'|'mat'|'shelf'|'tea-set'|'cushion'|'tree-trunk'|'blossoms'|'torii-post'|'torii-beam'|'rope'|'plaque'|'stone-lantern'|'lantern-cap'|'fox'|'bamboo'|'banner'|'rickshaw-frame'|'rickshaw-body'|'rickshaw-seat'|'rickshaw-canopy'|'wheel'|'shafts'|'water'|'lilies'|'koi'|'rocks'|'bridge-foot'|'bridge-deck'|'bridge-rail'|'fence'|'paper-lanterns'|'umbrella'|'table'|'stool'|'sweets'|'kettle'|'crate'|'cat'|'barrel'|'sign'|'flowers'|'noren';
export type SakuraNode = {key:string;kind:SakuraKind;at:Vector;size:Vector;color:string;count:number;normal:Vector;rotation?:Vector;fixAt?:Vector;after?:string[]};
export const SAKURA_COLORS={red:'#d93944',coral:'#f45b69',roof:'#555787',roofLight:'#797aa9',gold:'#e9b643',cream:'#fff0cf',wood:'#885331',lightWood:'#bd8b50',stone:'#b5aec4',stoneLight:'#d8cedc',pink:'#f48fc1',blush:'#ffb4d6',petal:'#ffe0ec',grass:'#85b948',lime:'#bfd65e',water:'#189ab0',white:'#fff5e5',ink:'#393748',purple:'#9d51ad',green:'#4a9643'} as const;
/** Separate renderable/removable assemblies, not arbitrary puzzle locks.
 * Normals point at real faces; the audit supplies actual extraction covers. */
export function createSakuraPlan(){
 const nodes:SakuraNode[]=[],C=SAKURA_COLORS;
 function add(key:string,kind:SakuraKind,at:Vector,size:Vector,color:string=C.wood,count=1,normal:Vector=[0,0,1],rotation?:Vector){const n:SakuraNode={key,kind,at,size,color,count,normal,rotation};nodes.push(n);return n;}
 // Broad stone island, planted banks and paved paths; fixings on buried
 // modules use the footprint of real buildings rather than arbitrary locks.
 for(let z=0;z<3;z++)for(let x=0;x<3;x++){const i=z*3+x,at:Vector=[(x-1)*3.72,-.45,(z-1)*3.5];add(`base-${i}`,'base',at,[3.72,.85,3.5],C.stone,2,[0,1,0]);add(`garden-${i}`,'garden',[at[0],.055,at[2]],[3.72,.18,3.5],C.grass,2,[0,1,0]);}
 // Pagoda on an elevated, continuous stone plinth. Four access routes peel
 // through roofs/screens/lofts before the foundations, with furnished rooms.
 for(let i=0;i<3;i++)add(`pagoda-plinth-${i}`,'floor',[1.65,.315+i*.25,-2.58],[3.65-i*.12,.25,3.45-i*.12],C.stoneLight,2,[0,1,0]);
 for(let story=0;story<2;story++){
  const y=story?3.78:1.03,w=story?2.12:3.05,d=story?2.0:2.92,h=story?1.2:2.1;
  for(let lane=0;lane<2;lane++)add(`pagoda-floor-${story}-${lane}`,'floor',[1.65+(lane?1:-1)*w*.25,y,-2.58],[w*.5,.18,d],C.lightWood,2,[0,1,0]);
  for(const side of [-1,1]){
   add(`pagoda-wall-${story}-${side}`,'wall',[1.65+side*w*.5,y+h*.5,-2.58],[.14,h,d],C.red,2,[-side,0,0]);
   add(`pagoda-back-${story}-${side}`,'wall',[1.65+side*w*.25,y+h*.5,-2.58-d*.5],[w*.5,h,.14],C.red,2,[0,0,1]);
   add(`pagoda-front-${story}-${side}`,story?'screen':'door',[1.65+side*w*.25,y+h*.5,-2.58+d*.5],[w*.5-.025,h,.14],C.red,1,story?[0,0,-1]:[0,0,1]);
   for(const zsign of [-1,1])add(`pagoda-post-${story}-${side}-${zsign}`,'post',[1.65+side*(w*.5+.05),y+h*.5,-2.58+zsign*(d*.5+.05)],[.16,h+.2,.16],C.red,1,[0,1,0]);
  }
  for(let face=0;face<4;face++){
   const roof=add(`pagoda-roof-${story}-${face}`,'hip-roof',[1.65,story?5.56:3.65,-2.58],[story?3.05:4.35,story?.85:.82,story?3.05:4.35],C.roof,1,[0,1,0],[0,face*Math.PI/2,0]);
   roof.fixAt=[1.65,roof.at[1],-2.58+(story?1.2:.36)]; // transformed in model for each face
  }
  add(`pagoda-rail-${story}`,'balustrade',[1.65,story?3.96:1.19,-2.58],[story?2.7:3.7,.48,story?2.6:3.55],C.red,2,[0,1,0]);
  add(`pagoda-mat-${story}`,'mat',[1.65,y+.14,-2.55],[w*.7,.055,d*.65],C.lime,2,[0,1,0]);
  add(`pagoda-altar-${story}`,'altar',[1.65,y+.51,-2.95],[.85,.72,.52],C.gold,1,[0,1,0]);
  add(`pagoda-chest-${story}`,'chest',[1.02,y+.38,-2.35],[.62,.47,.5],C.red,1,[0,1,0]);
  add(`pagoda-lid-${story}`,'lid',[1.02,y+.64,-2.35],[.66,.13,.54],C.gold,1,[0,1,0]);
  add(`pagoda-cushion-${story}`,'cushion',[2.25,y+.24,-2.0],[.56,.18,.53],C.purple,1,[0,1,0]);
 }
 add('pagoda-finial','finial',[1.65,5.95,-2.58],[.54,1.05,.54],C.gold);
 for(let i=0;i<3;i++)add(`approach-${i}`,'steps',[1.65,.83-i*.24,-.56+i*.48],[1.8,.24,.5],C.stoneLight,1,[0,0,-1]);
 for(const side of [-1,1]){
  add(`fox-plinth-${side}`,'floor',[1.65+side*1.35,.57,-.46],[.72,.9,.75],C.stone,1,[0,1,0]);
  add(`fox-${side}`,'fox',[1.65+side*1.35,1.36,-.46],[.62,.88,.55],C.white,1,[0,1,0]);
 }
 add('pagoda-noren','noren',[1.65,2.45,-.97],[1.62,.64,.07],C.purple,1,[0,0,-1]);
 // Tall torii: curved cap, crossbeam, braided shimenawa and hanging tassels.
 for(const side of [-1,1])add(`torii-post-${side}`,'torii-post',[-2.55+side*1.18,1.67,-1.74],[.39,3.05,.4],C.red,1,[0,1,0]);
 add('torii-lintel','torii-beam',[-2.55,2.96,-1.74],[3.15,.3,.48],C.red,2,[0,1,0]);
 add('torii-cap','torii-beam',[-2.55,3.31,-1.74],[3.65,.32,.59],C.roof,1,[0,1,0]);
 add('torii-plaque','plaque',[-2.55,2.87,-1.38],[.57,.78,.12],C.gold,1,[0,0,-1]);
 add('torii-rope','rope',[-2.55,2.5,-1.42],[2.48,.7,.18],C.cream,1,[0,0,-1]);
 // Full blossom silhouettes and gnarled branches frame the skyline.
 for(const [name,x,y,z,s] of [['gate',-3.4,.2,-3.85,1.07],['left',-4.68,.2,-.3,.77],['right',4.53,.2,-2.8,.75]] as const){add(`tree-${name}-trunk`,'tree-trunk',[x,y+1.55*s,z],[.65*s,3.1*s,.7*s],C.wood,1,[0,1,0]);add(`tree-${name}-crown`,'blossoms',[x,y+3.14*s,z],[2.8*s,1.8*s,2.5*s],C.pink,1,[0,1,0]);}
 // Separate tea-stall structure and roof, with display ware behind the noren.
 add('tea-floor','floor',[-3.68,.28,1.36],[2.55,.25,2.12],C.lightWood,3,[0,1,0]);
 add('tea-back','wall',[-3.68,1.34,.37],[2.4,1.9,.14],C.cream,2,[0,0,1]);
 for(const side of [-1,1]){add(`tea-side-${side}`,'screen',[-3.68+side*1.18,1.34,1.36],[.14,1.9,1.98],C.cream,2,[-side,0,0]);for(const z of [-1,1])add(`tea-post-${side}-${z}`,'post',[-3.68+side*1.22,1.38,1.36+z*.97],[.14,1.8,.14],C.lightWood,1,[0,1,0]);add(`tea-roof-${side}`,'gable-roof',[-3.68+side*.68,2.55,1.36],[1.65,.22,2.55],C.roof,1,[0,1,0],[0,0,-side*.43]);}
 add('tea-counter','table',[-3.68,.86,2.23],[2.3,.9,.5],C.lightWood,2,[0,1,0]);
 add('tea-noren','noren',[-3.68,1.85,2.36],[2.27,.67,.07],C.roof,1,[0,0,1]);
 add('tea-shelf','shelf',[-3.68,1.2,.62],[1.9,1.45,.32],C.lightWood,2,[0,1,0]);
 add('tea-service','tea-set',[-3.8,1.39,2.2],[.95,.28,.35],C.lime,1,[0,1,0]);
 add('tea-kettle','kettle',[-3.04,1.45,2.15],[.42,.47,.35],C.roof,1,[0,1,0]);
 add('tea-tin','barrel',[-4.24,.67,.99],[.38,.58,.38],C.red,1,[0,1,0]);
 add('tea-dango','sweets',[-3.25,.49,1.52],[.66,.28,.45],C.pink,1,[0,1,0]);
 // A curved red bridge over a shallow, opaque turquoise koi stream.
 for(const side of [-1,1])add(`bridge-foot-${side}`,'bridge-foot',[side*.94,.35,1.36],[.34,.52,1.25],C.stone,2,[0,1,0]);
 for(let i=0;i<3;i++)add(`bridge-deck-${i}`,'bridge-deck',[(i-1)*.68,.72,1.36],[.69,.16,1.15],C.red,1,[0,0,1]);
 for(const side of [-1,1])add(`bridge-rail-${side}`,'bridge-rail',[0,1.02,1.36+side*.64],[2.55,.76,.13],C.red,1,[0,1,0]);
 for(let i=0;i<3;i++){add(`pond-${i}`,'water',[-.28,.205,1.42+i*1.06],[2.2,.16,1.08],C.water,2,[0,1,0]);add(`lily-${i}`,'lilies',[i===0?.3:-.35+(i%2?.47:-.32),.32,1.45+i*1.06],[.73,.18,.65],C.green,1,[0,1,0]);}
 add('koi-white','koi',[.55,.38,1.13],[.75,.28,.32],C.white,1,[0,1,0],[0,-.36,0]);
 add('koi-red','koi',[-.35,.35,1.8],[.71,.27,.3],C.white,1,[0,1,0],[0,.4,0]);
 for(const [i,x,z] of [[0,-1.35,2],[1,1.0,2.3],[2,-1.35,3.3],[3,.95,3.7]] as const)add(`pond-rock-${i}`,'rocks',[x,.38,z],[.65,.58,.7],C.stone,1,[0,-1,0]);
 // Rickshaw with a separate padded seat, folded canopy and spoked wheels.
 add('rickshaw-frame','rickshaw-frame',[3.75,.55,1.61],[1.35,.35,1.55],C.ink,2,[0,1,0]);
 add('rickshaw-body','rickshaw-body',[3.75,.92,1.4],[1.2,.75,1.06],C.gold,2,[0,1,0]);
 add('rickshaw-seat','rickshaw-seat',[3.75,1.11,1.52],[1.0,.38,.9],C.red,1,[0,1,0]);
 add('rickshaw-canopy','rickshaw-canopy',[3.75,1.91,1.18],[1.6,.71,1.28],C.roof,1,[0,1,0]);
 for(const side of [-1,1])add(`rickshaw-wheel-${side}`,'wheel',[3.75+side*.76,.66,1.7],[.63,.63,.16],C.ink,1,[side,0,0]);
 add('rickshaw-shafts','shafts',[3.75,.46,2.72],[1.1,.18,2.0],C.ink,1,[0,0,-1]);
 // Lantern string / banners use wooden attachments large enough for a head.
 add('lantern-string','paper-lanterns',[-1.5,1.78,.05],[3.4,1.08,.4],C.red,1,[0,1,0]);
 for(const [name,x,z,h] of [['entry',2.77,3.56,1.6],['right',4.77,2.77,1.7],['gate',-.73,-1.01,1.3],['pond',.62,4.25,1.3]] as const){add(`lamp-${name}`,'stone-lantern',[x,.18+h*.42,z],[.55,h,.55],name==='right'?C.wood:C.stone,1,[0,1,0]);add(`lamp-cap-${name}`,'lantern-cap',[x,.18+h*.94,z],[.81,.31,.81],name==='right'?C.roof:C.stoneLight,1,[0,1,0]);}
 for(let i=0;i<2;i++){add(`bamboo-${i}`,'bamboo',[4.64,.97,-.75+i*1.03],[.7,1.65,.66],C.green,1,[0,1,0]);add(`banner-${i}`,'banner',[4.68,1.63,-.15+i*1.1],[.59,1.22,.1],C.purple,1,[0,0,-1]);}
 // Foreground tea garden and lucky-cat stall add small-scale life.
 add('umbrella','umbrella',[-3.5,1.75,3.68],[2.3,2.8,2.3],C.coral,1,[0,1,0]);
 add('picnic-table','table',[-2.72,.61,4.0],[1.31,.8,.89],C.red,2,[0,1,0]);
 add('picnic-sweets','sweets',[-2.72,1.1,4.0],[.9,.22,.5],C.cream,1,[0,1,0]);
 add('garden-stool','stool',[-4.25,.39,3.55],[.48,.5,.48],C.lightWood,1,[0,-1,0]);
 add('cat-crate','crate',[4.0,.56,3.7],[.8,.84,.76],C.lightWood,2,[0,1,0]);
 add('lucky-cat','cat',[4.0,1.42,3.7],[.69,.92,.57],C.white,1,[0,1,0]);
 add('sake-barrel','barrel',[4.85,.57,4.15],[.63,.85,.64],C.cream,1,[0,-1,0]);
 add('wave-sign','sign',[2.13,.87,3.04],[.72,1.4,.17],C.lightWood,1,[0,-1,0]);
 for(const [i,x,z] of [[0,-4.96,3.75],[1,-4.96,-3.8],[2,4.99,3.7],[3,4.99,-3.8]] as const)add(`fence-side-${i}`,'fence',[x,.54,z],[2.45,.74,.12],C.gold,1,[0,-1,0],[0,Math.PI/2,0]);
 for(const [i,x,z] of [[0,-3.45,4.92],[1,-.9,4.92],[2,2.5,4.92],[3,4.5,4.92]] as const)add(`fence-front-${i}`,'fence',[x,.54,z],[1.9,.74,.12],C.gold,1,[0,-1,0]);
 for(const [i,x,z] of [[0,-4.55,2.8],[1,2.95,4.6],[2,3.65,-4.6],[3,-1.18,-3.4]] as const)add(`flower-bed-${i}`,'flowers',[x,.3,z],[.8,.38,.65],C.pink,1,[0,-1,0]);
 return nodes;
}
