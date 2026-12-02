import {parisArtGeometry} from './parisArt.ts';
import {winterArtGeometry} from './winterArt.ts';
import {castleArtGeometry} from './castleArt.ts';
import { sakuraArtGeometry, sakuraContactPainter } from "./sakuraArt.ts";
import {westernArtGeometry} from "./westernArt.ts";
import {campArtGeometry} from "./campArt.ts";
import {desertArtGeometry,desertRenderPiece} from "./desertArt.ts";
import {hasEnhancedScenery} from "./daylight.ts";
import {nightArtGeometry,nightRenderPiece} from './nightShiftArt.ts';
import {carnivalArtGeometry} from './carnivalArt.ts';
import {oasisArtGeometry,oasisSmallDetails} from './oasisArt.ts';
import {autumnArtGeometry} from './autumnArt.ts';
import {constructionArtGeometry} from './constructionArt.ts';
import {zooArtGeometry} from './zooArt.ts';
import {levelData} from '../game/levelData.ts';
import { Object3D, Vector3 } from "three";
import type { BufferGeometry } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { LevelId } from "../game/campaign.ts";
import type { PartId } from "../game/types.ts";
import { geometryFor } from "./geometry.ts";
import { LEVEL_MODELS, onLevelRelease } from "./levelModels.ts";

// Preserve independently falling parts, but draw same-color details together.
// The original pieces remain the source for obstruction calculations.
function buildBatches(level: LevelId) {
  const groups = new Map<string, { part: PartId; color: string; smooth: boolean; shadowCaster: boolean; pieces: BufferGeometry[] }>();
  const transform = new Object3D();
  const dimensionsVector = new Vector3();
  const detailed = hasEnhancedScenery(level)||level==='nightshift';
  const routeCenterX=level==='desert'?LEVEL_MODELS.desert.pivots['desert-route-sign']![0]:level==='nightshift'?LEVEL_MODELS.nightshift.pivots['night-route-sign']![0]:0;
  const contactPaint = detailed ? sakuraContactPainter(LEVEL_MODELS[level].pieces) : undefined;
  const pieces=LEVEL_MODELS[level].pieces;
  const renderPieces=level==='oasis'?[...pieces,...oasisSmallDetails(pieces,levelData(level).template)]:pieces;
  for (const piece of renderPieces) {
    if(level==='desert'&&!desertRenderPiece(piece,routeCenterX))continue;
    if(level==='nightshift'&&!nightRenderPiece(piece,routeCenterX))continue;
    const original = geometryFor(piece);
    const art = level === "sakura" ? sakuraArtGeometry(piece, original) : level === "western" ? westernArtGeometry(piece, original) : level === "campsite" ? campArtGeometry(piece, original) : level === "desert" ? desertArtGeometry(piece,original,routeCenterX) : level==='nightshift'?nightArtGeometry(piece,original,routeCenterX):level==='carnival'?carnivalArtGeometry(piece,original):level==='oasis'?oasisArtGeometry(piece,original):level==='autumn'?autumnArtGeometry(piece,original):level==='construction'?constructionArtGeometry(piece,original):level==='zoo'?zooArtGeometry(piece,original):level==='castle'?castleArtGeometry(piece,original):level==='cottage'||level==='arctic'?winterArtGeometry(piece,original):level==='paris'?parisArtGeometry(piece,original):undefined;
    const source = art ?? original;
    const geometry = source.index ? source.toNonIndexed() : source.clone();
    art?.dispose();
    // Detailed worlds retain UVs; older worlds keep solid-colour batching.
    if (!detailed) geometry.deleteAttribute("uv");
    transform.position.set(...piece.position); transform.scale.set(...piece.size);
    transform.rotation.set(...(piece.rotation ?? [0, 0, 0])); transform.updateMatrix();
    geometry.applyMatrix4(transform.matrix);
    // Branding glyphs use a different rendered numeral over the unchanged
    // mechanical badge. Avoid baking contact from the old numeral onto it.
    if(piece.part!=='desert-route-sign'&&piece.part!=='night-route-sign')contactPaint?.(piece,geometry);
    const smooth = geometry.hasAttribute("color");
    const key = `${piece.part}:${piece.color}:${smooth}`;
    if (!groups.has(key)) groups.set(key, { part: piece.part, color: piece.color, smooth, shadowCaster: false, pieces: [] });
    const group=groups.get(key)!;
    if(detailed&&piece.part!=='night-work-lamp') { geometry.computeBoundingBox(); const dimensions=geometry.boundingBox!.getSize(dimensionsVector).toArray().sort((a,b)=>b-a); group.shadowCaster ||= dimensions[0]*dimensions[1]>.09 && dimensions[2]>.025; }
    group.pieces.push(geometry);
  }
  return [...groups.values()].map((group) => {
    const geometry = mergeGeometries(group.pieces);
    group.pieces.forEach((piece) => piece.dispose());
    if (!geometry) throw new Error(`Could not merge ${group.part} details`);
    return { part: group.part, color: group.color, smooth: group.smooth, shadowCaster: group.shadowCaster, geometry };
  });
}
const batchesByLevel: Partial<Record<LevelId, ReturnType<typeof buildBatches>>> = {};
export function modelBatches(level: LevelId) { return batchesByLevel[level] ??= buildBatches(level); }
onLevelRelease(level => { batchesByLevel[level]?.forEach(batch => batch.geometry.dispose()); delete batchesByLevel[level]; });
if (import.meta.hot) import.meta.hot.dispose(() => Object.values(batchesByLevel).flat().forEach((batch) => batch.geometry.dispose()));
