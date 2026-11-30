import {CatmullRomCurve3,CircleGeometry,CylinderGeometry,DoubleSide,LatheGeometry,MeshBasicMaterial,MeshStandardMaterial,TorusGeometry,TubeGeometry,Vector2,Vector3} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

/** A recognisable tapered post, curved arm and bell shade. The lens faces down;
 * the real emitter sits immediately below it, clear of the metal housing. */
export function createStreetLampResources(){
  const bodyParts=[
    new CylinderGeometry(.14,.19,.16,12).translate(0,.08,0),
    new CylinderGeometry(.07,.105,.32,12).translate(0,.30,0),
    new CylinderGeometry(.045,.068,3.5,12).translate(0,2.13,0),
    new TubeGeometry(new CatmullRomCurve3([new Vector3(0,3.82,0),new Vector3(0,4.32,0),new Vector3(.18,4.56,0),new Vector3(.57,4.65,0),new Vector3(.78,4.55,0)]),18,.045,8,false),
    new LatheGeometry([[0,.19],[.10,.19],[.17,.12],[.25,-.02],[.29,-.08],[.29,-.12]].map(([x,y])=>new Vector2(x,y)),20).translate(.78,4.55,0),
  ].map(g=>{const n=g.index?g.toNonIndexed():g.clone();g.dispose();return n;});
  const body=mergeGeometries(bodyParts)!;bodyParts.forEach(g=>g.dispose());
  const reflector=new CylinderGeometry(.20,.25,.055,20,1,true).translate(.78,4.425,0);
  const lensParts=[new CircleGeometry(.22,24).rotateX(Math.PI/2).translate(.78,4.415,0),new TorusGeometry(.286,.012,6,32).rotateX(Math.PI/2).translate(.78,4.431,0)].map(g=>{const n=g.toNonIndexed();g.dispose();return n;});
  const lens=mergeGeometries(lensParts)!;lensParts.forEach(g=>g.dispose());
  const metal=new MeshStandardMaterial({color:'#68716d',roughness:.68,metalness:.22}),inside=new MeshStandardMaterial({color:'#c9c9bc',roughness:.72,side:DoubleSide}),glow=new MeshBasicMaterial({color:'#f4e8cf',toneMapped:false,side:DoubleSide});
  return{body,reflector,lens,metal,inside,glow,dispose(){body.dispose();reflector.dispose();lens.dispose();metal.dispose();inside.dispose();glow.dispose();}};
}
