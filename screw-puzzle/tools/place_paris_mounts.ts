/** Offline geometry-driven mounting authoring. Generated data, not gameplay locks. */
import{createParisModel}from'../src/scene/parisModel.ts';import{registerModel}from'../src/scene/levelModels.ts';import{findScrewObstructions}from'../src/scene/obstructions.ts';import{SCREW_SCALE}from'../src/game/screwScale.ts';import{SCREW_HEAD_FACE_Z}from'../src/scene/screwDimensions.ts';import{Box3,DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3}from'three';import type{PartId}from'../src/game/types.ts';import type{Vector}from'../src/scene/houseModel.ts';import{writeFileSync}from'node:fs';
const b=createParisModel(false);registerModel('paris',b.model);const material=new MeshBasicMaterial({side:DoubleSide}),ray=new Raycaster(),normals:Vector[]=[[0,1,0],[0,0,1],[1,0,0],[-1,0,0],[0,0,-1],[0,-1,0]];
const solids=b.model.pieces.map(p=>{const mesh=new Mesh(p.geometry!,material);mesh.position.set(...p.position);mesh.scale.set(...p.size);if(p.rotation)mesh.rotation.set(...p.rotation);mesh.updateMatrixWorld();return{part:p.part,mesh,bounds:new Box3().setFromObject(mesh)};}),meshes=solids.map(s=>s.mesh),owner=new Map(solids.map(s=>[s.mesh,s.part]));
const views:Vector3[]=[];for(const e of[.15,.6,1,1.35,-.3,-.4])for(let i=0;i<16;i++)views.push(new Vector3(Math.cos(i*Math.PI/8)*Math.cos(e)*18,.9+Math.sin(e)*18,Math.sin(i*Math.PI/8)*Math.cos(e)*18));
type Candidate={part:PartId;position:Vector;normal:Vector;blockers:PartId[];paths:PartId[][];score:number;initial:boolean};
const candidates=new Map<PartId,Candidate[]>();let total=0;
for(const part of b.model.parts){
 const own=solids.filter(s=>s.part===part),ownMeshes=own.map(s=>s.mesh),seed=b.mounts.find(m=>m.attachedTo===part)!,targets:{at:Vector;normal:Vector;area:number}[]=[{at:seed.position,normal:seed.normal,area:1}];
 const big=[...own].sort((a,c)=>{const x=a.bounds.getSize(new Vector3()).toArray().sort((a,c)=>c-a),y=c.bounds.getSize(new Vector3()).toArray().sort((a,c)=>c-a);return y[0]*y[1]-x[0]*x[1];}).slice(0,4);
 for(const s of big){const size=s.bounds.getSize(new Vector3()),center=s.bounds.getCenter(new Vector3());for(const normal of normals){const axes=[0,1,2].filter(a=>!normal[a]),area=size.getComponent(axes[0])*size.getComponent(axes[1]);if(area<.065)continue;for(const offset of[0,-.25,.25]){const at=center.clone();at.setComponent(axes[0],at.getComponent(axes[0])+size.getComponent(axes[0])*offset);targets.push({at:at.toArray(),normal,area});}}}
 const found:Candidate[]=[];
 for(const target of targets){const n=new Vector3(...target.normal);ray.set(new Vector3(...target.at).addScaledVector(n,20),n.clone().negate());ray.far=40;const hit=ray.intersectObjects(ownMeshes,false)[0];if(!hit)continue;const pos=hit.point.clone().addScaledVector(n,.006),position=pos.toArray() as Vector;if(found.some(c=>new Vector3(...c.position).distanceTo(pos)<.14&&new Vector3(...c.normal).dot(n)>.95))continue;
 const blockers=findScrewObstructions({attachedTo:part,position,normal:target.normal},SCREW_SCALE),face=pos.clone().addScaledVector(n,SCREW_SCALE*SCREW_HEAD_FACE_Z),paths:PartId[][]=[];
 // Prefer usable elevated views; retain a few side views for wall-mounted heads.
 const cameras=views.filter(v=>n.dot(v.clone().sub(face).normalize())>.20).sort((a,c)=>n.dot(c.clone().sub(face).normalize())-n.dot(a.clone().sub(face).normalize())).slice(0,10);
 for(const camera of cameras){const d=face.clone().sub(camera),distance=d.length();ray.set(camera,d.normalize());ray.far=distance-.003;const covers=[...new Set(ray.intersectObjects(meshes,false).map(h=>owner.get(h.object as Mesh)!))];if(covers.includes(part))continue;paths.push(covers);}
 if(!paths.length)continue;let initial=blockers.length===0&&paths.some(p=>!p.length);if(!initial&&!blockers.length){for(const camera of views){const d=face.clone().sub(camera),distance=d.length();if(n.dot(d)>=-distance*.08)continue;ray.set(camera,d.normalize());ray.far=distance-.003;if(!ray.intersectObjects(meshes,false).length){initial=true;break;}}}found.push({part,position,normal:target.normal,blockers,paths,initial,score:target.area});
 }
 candidates.set(part,found);total+=found.length;
 console.log('Candidates',part,found.length);
}
const peeled=new Set<PartId>(),chosen:Candidate[]=[],depth=new Map<PartId,number>();
const prefer=new Set(['paris-french-flag','paris-cafe-chimney-0','paris-cafe-chimney-1','paris-kiosk-finial','paris-flower-cart-2','paris-tree-crown-0','paris-tree-crown-1','paris-fountain-5','paris-bridge-keystone','paris-flowers-0','paris-flowers-1','paris-flowers-2']);
const close=(c:Candidate)=>chosen.some(a=>new Vector3(...a.position).distanceTo(new Vector3(...c.position))<.37);
let roots=0;const mounts=[];
while(peeled.size<b.model.parts.length){
 const options=[];
 for(const p of b.model.parts){if(peeled.has(p))continue;for(const c of candidates.get(p)!){if(c.blockers.some(p=>!peeled.has(p))||close(c))continue;const paths=c.paths.filter(path=>path.every(p=>peeled.has(p))).sort((a,c)=>a.length-c.length);if(paths.length<2)continue;const dependencies=[...new Set([...c.blockers,...paths[0],...paths[1]])];const d=Math.max(0,...dependencies.map(p=>(depth.get(p)??0)+1));const score=(c.initial?-1000:0)+(prefer.has(p)?50:0)+Math.min(d,8)*12+Math.min(c.score,2)*2+(c.normal[1]<.9?3:0);options.push({c,dependencies,d,score});}}
 if(!options.length){console.log('STUCK',JSON.stringify(b.model.parts.filter(p=>!peeled.has(p)).map(p=>({p,candidates:candidates.get(p)?.length,ready:candidates.get(p)?.filter(c=>c.blockers.every(p=>peeled.has(p))).length}))));break;}
 options.sort((a,c)=>c.score-a.score);const best=options[0];if(best.c.initial)roots++;peeled.add(best.c.part);chosen.push(best.c);depth.set(best.c.part,best.d);mounts.push({attachedTo:best.c.part,position:best.c.position,normal:best.c.normal,solutionAfter:best.dependencies});
}
console.log('RESULT',JSON.stringify({parts:b.model.parts.length,chosen:chosen.length,candidates:total,roots,maxDepth:Math.max(...depth.values())}));
if(peeled.size===b.model.parts.length){const ordered=b.model.parts.map(p=>mounts.find(m=>m.attachedTo===p)!);writeFileSync(new URL('../src/scene/parisMounts.ts',import.meta.url),`// Generated by node tools/place_paris_mounts.ts. Actual geometry/view-derived guidance only.\nimport type{ParisPartId}from'../game/types.ts';import type{Vector}from'./houseModel.ts';\nexport const PARIS_MOUNTS:{attachedTo:ParisPartId;position:Vector;normal:Vector;solutionAfter:ParisPartId[]}[]=${JSON.stringify(ordered)};\n`);}
material.dispose();
