import type {Vector} from './houseModel.ts';
export type WesternKind='base'|'sand'|'mesa'|'deck'|'wall'|'front'|'window'|'door'|'roof'|'post'|'rail'|'steps'|'sign'|'hat'|'bar'|'shelf'|'table'|'stool'|'piano'|'rug'|'bed'|'safe'|'lid'|'bars'|'desk'|'tank'|'tank-roof'|'tower-floor'|'brace'|'ladder'|'water'|'mine-rock'|'mine-frame'|'mine-door'|'ore-cart'|'gold'|'track'|'wagon-frame'|'wagon-body'|'canopy'|'wheel'|'drawbar'|'horse'|'trough'|'fence'|'crate'|'barrel'|'sack'|'cactus'|'flowers'|'lantern'|'skull'|'hitch'|'poster';
export type WesternNode={key:string;kind:WesternKind;at:Vector;size:Vector;color:string;count:number;normal:Vector;rotation?:Vector;fix?:Vector[];after?:string[]};
export const WESTERN_COLORS={sand:'#efbf78',sandLight:'#ffdaa0',terracotta:'#d8794c',rock:'#b97b61',red:'#b83d45',coral:'#e45e55',roof:'#826578',roofLight:'#ad8591',blue:'#3e617c',blueLight:'#6b91a8',cream:'#fff0cc',wood:'#93552f',plank:'#c58b4c',darkWood:'#663d2b',gold:'#efb93e',metal:'#56606c',ink:'#30343e',green:'#639b43',lime:'#b8cd58',pink:'#ed78b0',water:'#66b9c6',white:'#fff4df'} as const;
/** Contact layout first. Extra detail belongs to these removable assemblies;
 * after is proof guidance, never an invisible player-facing lock. */
export function createWesternPlan(){
 const nodes:WesternNode[]=[],C=WESTERN_COLORS;
 function add(key:string,kind:WesternKind,at:Vector,size:Vector,color:string=C.wood,count=1,normal:Vector=[0,0,1],rotation?:Vector,fix?:Vector[]){const n:WesternNode={key,kind,at,size,color,count,normal,rotation,fix};nodes.push(n);return n;}
 // Continuous nine-piece sandstone island. Sand sheets carry small stones,
 // footprints and plants; their fasteners sit beneath real scenery footprints.
 const buried:Vector[][]=[[[-.8,0,.8],[-.2,0,.8]],[[-.87,0,-1.26],[.57,0,.06]],[[0,0,-.55],[.65,0,-.55]],[[-.5,0,.65],[.1,0,.65]],[[.6,0,-.9],[1.3,0,-.9]],[[.04,0,-1.5],[1.25,0,-1.5]],[[-1.08,0,.23],[.88,0,.23]],[[.3,0,-.67],[.75,0,-.67]],[[-1,0,-1.51],[-.58,0,-1.51]]];
 for(let z=0;z<3;z++)for(let x=0;x<3;x++){const i=z*3+x,at:Vector=[(x-1)*3.7,-.42,(z-1)*3.5];add(`base-${i}`,'base',at,[3.7,.84,3.5],C.terracotta,2,[0,1,0],undefined,buried[i]);add(`sand-${i}`,'sand',[at[0],.07,at[2]],[3.7,.17,3.5],C.sand,2,[0,1,0],undefined,buried[i]);}
 // Saloon: two furnished storeys, separate inward-facing siding, full-width
 // doors, recessed windows, balcony, split roof and layered false front.
 for(let story=0;story<2;story++){
  const y=.42+story*2.0,roof=story?4.36:2.29;
  for(let lane=0;lane<2;lane++)add(`saloon-floor-${story}-${lane}`,'deck',[-2.65+(lane?1:-1)*1.0,y,-1.65],[2.0,.22,3.3],C.plank,2,[0,1,0],undefined,[[-.45,0,-.5],[.45,0,.5]]);
  for(const side of [-1,1]){
   add(`saloon-side-${story}-${side}`,'wall',[-2.65+side*2.0,y+.95,-1.65],[.16,1.9,3.3],C.red,2,[-side,0,0],undefined,[[0,-.42,-.65],[0,.42,.65]]);
   add(`saloon-back-${story}-${side}`,'wall',[-2.65+side*1.0,y+.95,-3.3],[2,1.9,.16],C.red,2,[0,0,1]);
   add(`saloon-front-${story}-${side}`,'front',[-2.65+side*1.32,y+.95,0],[1.36,1.9,.18],C.red,1,[0,0,-1]);
   add(`saloon-window-${story}-${side}`,'window',[-2.65+side*1.32,y+1.03,.13],[.77,1.05,.17],C.gold,1,[0,0,-1]);
   add(`saloon-door-${story}-${side}`,'door',[-2.65+side*.325,y+.91,.04],[.64,1.82,.18],C.plank,1,[0,0,-1]);
  }
  add(`saloon-rug-${story}`,'rug',[-2.45,y+.145,-1.45],[1.75,.055,1.2],C.red,1,[0,1,0]);
  if(story){add('saloon-bed','bed',[-3.2,y+.42,-2.26],[1.1,.65,1.55],C.blue,1,[0,1,0]);add('saloon-trunk','safe',[-1.5,y+.36,-2.5],[.75,.5,.65],C.wood,1,[0,1,0]);add('saloon-trunk-lid','lid',[-1.5,y+.67,-2.5],[.79,.14,.69],C.wood,1,[0,1,0]);}
  else{add('saloon-bar','bar',[-2.65,y+.56,-2.45],[2.55,.95,.7],C.plank,2,[0,1,0]);add('saloon-bottles','shelf',[-2.65,y+1.15,-3.1],[2.65,1.45,.33],C.wood,2,[0,1,0]);add('saloon-piano','piano',[-4.08,y+.62,-1.6],[.74,1.15,1.2],C.darkWood,1,[0,1,0]);add('saloon-table','table',[-1.28,y+.48,-1.25],[.78,.8,.78],C.plank,1,[0,1,0]);for(let j=0;j<2;j++)add(`saloon-stool-${j}`,'stool',[-2.5+j*.95,y+.3,-1.4],[.42,.5,.42],C.wood,1,[0,1,0]);}
  if(story)for(let lane=0;lane<2;lane++)add(`saloon-roof-${lane}`,'roof',[-2.65+(lane?1:-1)*1.03,roof,-1.65],[2.06,.23,3.65],C.roof,2,[0,1,0],undefined,[[0,0,-.85],[0,0,.8]]);
 }
 add('saloon-porch','deck',[-2.65,.43,.65],[4.55,.25,1.35],C.plank,2,[0,0,-1],undefined,[[-1,0,-.63],[1,0,-.63]]);
 add('saloon-balcony','deck',[-2.65,2.43,.65],[4.55,.22,1.35],C.plank,2,[0,0,-1],undefined,[[-1,0,-.63],[1,0,-.63]]);
 for(const side of [-1,1])for(let story=0;story<2;story++)add(`saloon-post-${story}-${side}`,'post',[-2.65+side*2.12,1.42+story*2,.98],[.18,1.85,.18],C.cream,1,[0,1,0]);
 add('saloon-balcony-rail','rail',[-2.65,2.84,1.2],[4.48,.72,.15],C.cream,2,[0,-1,0],undefined,[[-1.7,0,0],[1.7,0,0]]);
 for(const side of [-1,1])add(`saloon-balcony-side-${side}`,'rail',[-2.65+side*2.18,2.84,.63],[1.15,.72,.15],C.cream,1,[0,-1,0],[0,Math.PI/2,0]);
 add('saloon-sign','sign',[-2.65,4.69,.23],[2.78,1.18,.22],C.red,2,[0,0,1]);
 add('saloon-hat','hat',[-2.65,5.48,.02],[2.38,.9,1.36],C.wood,2,[0,-1,0],undefined,[[-.65,0,.23],[.65,0,.23]]);
 add('saloon-steps','steps',[-2.65,.31,1.66],[1.7,.43,.8],C.plank,1,[0,0,-1]);
 // Sheriff: real bar/window opening, a closed back/side, desk and cell.
 add('sheriff-floor','deck',[1.38,.42,-1.45],[2.75,.24,3.1],C.plank,2,[0,1,0]);
 for(const side of [-1,1])add(`sheriff-side-${side}`,'wall',[1.38+side*1.375,1.67,-1.45],[.16,2.35,3.1],C.blue,2,[-side,0,0]);
 add('sheriff-back','wall',[1.38,1.67,-3],[2.75,2.35,.16],C.blue,2,[0,0,1]);
 add('sheriff-facade','front',[1.38,1.67,.12],[2.75,2.35,.18],C.blue,2,[0,0,-1]);
 add('sheriff-door','door',[.75,1.47,.25],[.93,1.85,.16],C.blueLight,1,[0,0,1]);
 add('sheriff-window','bars',[2.04,1.85,.29],[.86,1.14,.15],C.metal,1,[0,0,-1]);
 add('sheriff-cell','bars',[1.72,1.48,-1.68],[2.0,1.85,.16],C.metal,2,[0,0,-1]);
 add('sheriff-cot','bed',[1.66,.88,-2.5],[1.5,.45,.75],C.blue,1,[0,1,0]);
 add('sheriff-desk','desk',[1.9,.94,-.8],[.9,.85,.65],C.plank,1,[0,1,0]);
 add('sheriff-safe','safe',[.45,.99,-2.55],[.65,.91,.65],C.metal,1,[0,0,-1]);
 add('sheriff-roof','roof',[1.38,2.94,-1.45],[3.05,.2,3.45],C.blue,2,[0,1,0]);
 add('sheriff-awning','roof',[1.38,2.57,.68],[3.07,.14,1.15],C.blueLight,1,[0,1,0],[.15,0,0]);
 add('sheriff-sign','sign',[1.38,3.36,.14],[2.83,.86,.19],C.blue,2,[0,0,1]);
 add('sheriff-porch','deck',[1.38,.42,.76],[3.08,.24,1.27],C.plank,2,[0,1,0],undefined,[[-.9,0,-.25],[.4,0,-.25]]);
 add('sheriff-steps','steps',[1.3,.28,1.6],[1.35,.4,.65],C.plank,1,[0,0,-1]);
 add('wanted-poster','poster',[.05,1.7,.29],[.46,.64,.055],C.cream,1,[0,0,1]);
 // Water tower: four real trestle legs, cross braces, raised deck, separated
 // tank staves, water and a removable conical cap.
 for(const sx of [-1,1])for(const sz of [-1,1])add(`tower-leg-${sx}-${sz}`,'post',[-.15+sx*.72,2.45,-4.1+sz*.66],[.23,4.5,.23],C.wood,1,[0,1,0]);
 for(let face=0;face<4;face++)add(`tower-brace-${face}`,'brace',[-.15,2.5,-4.1],[1.45,3.95,1.32],C.plank,1,[0,1,0],[0,face*Math.PI/2,0]);
 add('tower-platform','tower-floor',[-.15,4.59,-4.1],[2.4,.22,2.25],C.plank,2,[0,1,0]);
 for(let side=0;side<4;side++)add(`tank-${side}`,'tank',[-.15,5.39,-4.1],[1.92,1.42,1.92],C.plank,1,[0,1,0],[0,side*Math.PI/2,0]);
 add('tower-water','water',[-.15,5.98,-4.1],[1.72,.1,1.72],C.water,1,[0,1,0]);
 add('tower-roof','tank-roof',[-.15,6.3,-4.1],[2.25,.65,2.25],C.red,1,[0,1,0]);
 add('tower-ladder','ladder',[1.08,3.03,-3.85],[.5,5.25,.16],C.plank,1,[-1,0,0]);
 // The mine is built as separate arch shoulders/crown; no invisible cube
 // fills its opening. Timber frame -> shutter -> ore cart -> deep gold seam.
 for(const side of [-1,1])add(`mine-rock-${side}`,'mine-rock',[4.42+side*.85,1.17,-1.73],[.6,2.05,1.6],C.rock,2,[-side,0,0]);
 add('mine-crown','mesa',[4.42,2.51,-1.73],[2.08,.91,1.65],C.terracotta,1,[0,1,0]);
 add('mine-frame','mine-frame',[4.42,1.38,-.88],[1.92,2.37,.25],C.wood,2,[0,1,0]);
 add('mine-shutter','mine-door',[4.42,1.32,-1.03],[1.14,1.97,.1],C.darkWood,1,[0,0,1]);
 add('mine-seam','gold',[4.42,.6,-2.01],[.94,.64,.7],C.gold,1,[0,1,0]);
 add('mine-cart','ore-cart',[4.42,.63,-.16],[1.0,.75,.8],C.metal,1,[0,1,0]);
 add('mine-cart-gold','gold',[4.42,1.02,-.16],[.93,.48,.73],C.gold,1,[0,1,0]);
 add('mine-sign','sign',[4.42,2.69,-.68],[1.03,.66,.14],C.plank,1,[0,0,1]);
 for(let i=0;i<4;i++)add(`track-${i}`,'track',[2.75, .24,3.75-i*1.26],[4.3,.16,1.27],C.metal,1,[0,-1,0]);
 // Layered sandstone mesas frame the skyline rather than hiding the town.
 for(const [i,x,z,w,h] of [[0,-4.1,-4.12,2.75,3.7],[1,3.9,-4.12,2.65,4.0]] as const)for(let tier=0;tier<3;tier++)add(`mesa-${i}-${tier}`,'mesa',[x,.17+h*(tier+.5)/3,z],[w*(1-tier*.20),h/3,1.62*(1-tier*.12)],tier%2?C.rock:C.terracotta,1,[0,1,0]);
 // Covered wagon: proper curved cloth canopy, hoops, plank bed, spoked
 // wheels and leather baggage; individual pieces uncover its lower fixings.
 add('wagon-frame','wagon-frame',[-3.8,.7,3.0],[1.78,.3,2.2],C.darkWood,2,[0,1,0]);
 add('wagon-body','wagon-body',[-3.8,1.15,3],[1.7,.75,2.14],C.plank,2,[0,1,0]);
 add('wagon-canopy','canopy',[-3.8,1.82,2.94],[1.78,1.5,2.22],C.cream,1,[0,1,0]);
 for(const side of [-1,1])for(const end of [-1,1])add(`wagon-wheel-${side}-${end}`,'wheel',[-3.8+side*.98,.65,3+end*.73],[.55,.55,.17],C.wood,1,[side,0,0]);
 add('wagon-drawbar','drawbar',[-3.8,.43,4.22],[1.0,.2,1.07],C.darkWood,1,[0,-1,0]);
 add('wagon-crate','crate',[-3.75,1.14,2.77],[.88,.55,.67],C.wood,1,[0,1,0]);
 // Horse corral has space to orbit around the horse, water trough and bales.
 add('horse','horse',[1.72,1.12,2.69],[1.5,1.85,.67],C.wood,2,[0,0,1],undefined,[[-.36,0,0],[.36,0,0]]);
 add('trough','trough',[.35,.56,2.83],[1.02,.68,.56],C.plank,1,[0,1,0]);
 add('trough-water','water',[.35,.86,2.83],[.84,.035,.4],C.water,1,[0,1,0]);
 for(const [i,x,z,w,angle] of [[0,1.75,3.69,3.45,0],[1,3.4,2.65,2.08,Math.PI/2],[2,.1,2.02,1.4,Math.PI/2]] as const)add(`corral-${i}`,'fence',[x,.62,z],[w,.91,.14],C.wood,2,[0,-1,0],[0,angle,0]);
 add('corral-bale','crate',[2.91,.5,1.99],[.73,.62,.67],C.gold,1,[0,1,0]);
 add('corral-bale-top','crate',[2.91,1.02,1.99],[.66,.4,.6],C.gold,1,[0,1,0]);
 // Life-size foreground props: hitch, skull, equipment and desert blooms.
 for(const [i,x,z,w] of [[0,-1.7,4.58,1.6],[1,.2,4.58,1.6]] as const)add(`fence-${i}`,'fence',[x,.58,z],[w,.82,.16],C.wood,1,[0,-1,0]);
 add('hitch','hitch',[-.45,1.05,1.63],[1.08,1.72,.19],C.wood,1,[0,-1,0]);
 add('skull','skull',[-2.97,.39,4.64],[.92,.53,.55],C.white,1,[0,-1,0]);
 for(const [i,x,y,z] of [[0,-4.86,1.7,-.15],[1,-.45,2.58,.66],[2,2.94,2.15,.74],[3,3.61,2.12,-.56]] as const)add(`lantern-${i}`,'lantern',[x,y,z],[.35,.66,.35],C.gold,1,i===0||i===3?[1,0,0]:i===2?[-1,0,0]:[0,1,0]);
 for(const [i,x,z] of [[0,-5,2.0],[1,-1.0,3.32],[2,4.48,2.2],[3,5.0,.71],[4,3.3,-3.92],[5,-4.95,-3.52]] as const)add(`cactus-${i}`,'cactus',[x,.76,z],[.7,1.3,.66],C.green,1,[0,-1,0]);
 for(const [i,x,z] of [[0,-4.83,1.61],[1,-.9,4.23],[2,4.95,2.82]] as const)add(`flower-${i}`,'flowers',[x,.27,z],[.64,.31,.57],C.pink,1,[0,-1,0]);
 for(const [i,x,z] of [[0,-5.0,1.28],[1,-1.0,.95],[2,2.43,.98]] as const)add(`barrel-${i}`,'barrel',[x,i===0?.62:1.0,z],[.53,.87,.53],C.plank,1,[0,-1,0]);
 add('sheriff-money','sack',[1.14,.83,.87],[.44,.53,.4],C.sandLight,1,[0,-1,0]);
 add('western-signpost','hitch',[4.53,1.0,2.73],[1.65,1.67,.2],C.plank,1,[0,-1,0]);
 // Generation-only view hints open furnished rooms before their inward faces.
 for(const n of nodes){if(/^saloon-(floor|side|back|front|window|door|rug|bed|bar|bottles|piano|table|stool|trunk)/.test(n.key))n.after=['saloon-roof-0','saloon-roof-1','saloon-sign','saloon-hat'];if(/^sheriff-(floor|side|back|facade|window|cell|cot|desk|safe)/.test(n.key))n.after=['sheriff-roof','sheriff-sign'];}
 for(const n of nodes){if(/^saloon-(?:(?:floor|side|back|front|window|door|rug)-0|bar$|bottles$|piano$|table$|stool-)/.test(n.key))n.after=[...(n.after??[]),'saloon-floor-1-0','saloon-floor-1-1'];if(n.key==='barrel-2')n.after=['sheriff-porch'];if(n.kind==='mine-rock'||n.key==='mine-seam')n.after=['mine-crown','mine-frame','mine-shutter'];}
 return nodes;
}
