// Synchronous preload for the Node room server and geometry audits only.
// Browser entry points must use levelLoader.ts instead.
import { installLevel } from "./installLevel.ts";
import { levelData } from "./levelData.ts";
import { createCottageModel } from "../scene/houseModel.ts";
export type { Piece, Vector } from "../scene/houseModel.ts";
import { createCottageTemplate } from "./levels.ts";
export { HOUSE, ROOF_PITCH, STAIR_WIDTH, stairTread } from "../scene/houseConfig.ts";
export { SCREW_SCALE } from "./screwScale.ts";
import { createCampsiteModel } from "../scene/campsiteModel.ts";
import { createTitanicModel } from "../scene/titanicModel.ts";
import { createDesertModel } from "../scene/desertModel.ts";
import { DESERT_BLOCKERS, DESERT_EXPOSED_IDS } from "../scene/desertAudit.ts";
import { createConstructionModel } from "../scene/constructionModel.ts";
import { CONSTRUCTION_BLOCKERS, CONSTRUCTION_EXPOSED_IDS } from "../scene/constructionAudit.ts";
import { createCarnivalModel } from "../scene/carnivalModel.ts";
import { CARNIVAL_BLOCKERS, CARNIVAL_EXPOSED_IDS } from "../scene/carnivalAudit.ts";
import { createZooModel } from "../scene/zooModel.ts";
import { ZOO_BLOCKERS, ZOO_EXPOSED_IDS } from "../scene/zooAudit.ts";
import { createSpaceModel } from "../scene/spaceModel.ts";
import { createCastleModel } from "../scene/castleModel.ts";
import { CASTLE_BLOCKERS, CASTLE_EXPOSED_IDS } from "../scene/castleAudit.ts";
import { createArcticModel } from "../scene/arcticModel.ts";
import { ARCTIC_BLOCKERS, ARCTIC_EXPOSED_IDS } from "../scene/arcticAudit.ts";
import { SPACE_BLOCKERS, SPACE_EXPOSED_IDS } from "../scene/spaceAudit.ts";
const cottage=createCottageModel(); installLevel("cottage",cottage,undefined,()=>createCottageTemplate(cottage));
export const PIECES=cottage.model.pieces, PART_PIVOTS=cottage.model.pivots, FRONT_OPENINGS=cottage.FRONT_OPENINGS, resizeFurniturePoint=cottage.resizeFurniturePoint;
export const DEMO_LEVEL=levelData("cottage").template;
const campsite=createCampsiteModel(); installLevel("campsite",campsite);
export const CAMPSITE_MODEL=campsite.model, CAMPSITE_MOUNTS=campsite.mounts;
const titanic=createTitanicModel(); installLevel("titanic",titanic);
export const TITANIC_MODEL=titanic.model, TITANIC_MOUNTS=titanic.mounts;
const desert=createDesertModel(); installLevel("desert",desert,{blockers:DESERT_BLOCKERS,exposed:DESERT_EXPOSED_IDS});
export const DESERT_MODEL=desert.model, DESERT_MOUNTS=desert.mounts;
const construction=createConstructionModel(); installLevel("construction",construction,{blockers:CONSTRUCTION_BLOCKERS,exposed:CONSTRUCTION_EXPOSED_IDS});
export const CONSTRUCTION_MODEL=construction.model, CONSTRUCTION_MOUNTS=construction.mounts;
const carnival=createCarnivalModel(); installLevel("carnival",carnival,{blockers:CARNIVAL_BLOCKERS,exposed:CARNIVAL_EXPOSED_IDS});
export const CARNIVAL_MODEL=carnival.model, CARNIVAL_MOUNTS=carnival.mounts;
export const CARNIVAL_WHEEL_REFERENCE_RADIUS=carnival.CARNIVAL_WHEEL_REFERENCE_RADIUS;
export const CARNIVAL_WHEEL_RADIUS=carnival.CARNIVAL_WHEEL_RADIUS;
const zoo=createZooModel(); installLevel("zoo",zoo,{blockers:ZOO_BLOCKERS,exposed:ZOO_EXPOSED_IDS});
export const ZOO_MODEL=zoo.model, ZOO_MOUNTS=zoo.mounts;
export const ZOO_ANIMAL_BASE_SEGMENTS=zoo.ZOO_ANIMAL_BASE_SEGMENTS;
export const ZOO_ANIMAL_SEGMENTS=zoo.ZOO_ANIMAL_SEGMENTS;
export const ZOO_ANIMAL_RINGS=zoo.ZOO_ANIMAL_RINGS;
export const ZOO_ANIMAL_GEOMETRY=zoo.ZOO_ANIMAL_GEOMETRY;
const space=createSpaceModel(); installLevel("space",space,{blockers:SPACE_BLOCKERS,exposed:SPACE_EXPOSED_IDS});
export const SPACE_MODEL=space.model, SPACE_MOUNTS=space.mounts;
export const SPACE_BASE_SEGMENTS=space.SPACE_BASE_SEGMENTS;
export const SPACE_SEGMENTS=space.SPACE_SEGMENTS;
export const SPACE_RINGS=space.SPACE_RINGS;
export const SPACE_CURVED_GEOMETRY=space.SPACE_CURVED_GEOMETRY;
const castle=createCastleModel(); installLevel("castle",castle,{blockers:CASTLE_BLOCKERS,exposed:CASTLE_EXPOSED_IDS});
export const CASTLE_MODEL=castle.model, CASTLE_MOUNTS=castle.mounts;
const arctic=createArcticModel(); installLevel("arctic",arctic,{blockers:ARCTIC_BLOCKERS,exposed:ARCTIC_EXPOSED_IDS});
export const ARCTIC_MODEL=arctic.model, ARCTIC_MOUNTS=arctic.mounts;

import { createOasisModel } from "../scene/oasisModel.ts";
import { OASIS_BLOCKERS, OASIS_EXPOSED_IDS } from "../scene/oasisAudit.ts";
const oasis=createOasisModel(); installLevel("oasis",oasis,{blockers:OASIS_BLOCKERS,exposed:OASIS_EXPOSED_IDS});
export const OASIS_MODEL=oasis.model, OASIS_MOUNTS=oasis.mounts;

import {createJungleModel} from "../scene/jungleModel.ts";
import {JUNGLE_BLOCKERS,JUNGLE_EXPOSED_IDS} from "../scene/jungleAudit.ts";
const jungle=createJungleModel();installLevel("jungle",jungle,{blockers:JUNGLE_BLOCKERS,exposed:JUNGLE_EXPOSED_IDS});
export const JUNGLE_MODEL=jungle.model,JUNGLE_MOUNTS=jungle.mounts;

import {createAutumnModel} from "../scene/autumnModel.ts";
import {AUTUMN_BLOCKERS,AUTUMN_EXPOSED_IDS} from "../scene/autumnAudit.ts";
const autumn=createAutumnModel();installLevel("autumn",autumn,{blockers:AUTUMN_BLOCKERS,exposed:AUTUMN_EXPOSED_IDS});
export const AUTUMN_MODEL=autumn.model,AUTUMN_MOUNTS=autumn.mounts;

import {createSakuraModel} from "../scene/sakuraModel.ts";
import {SAKURA_BLOCKERS,SAKURA_EXPOSED_IDS} from "../scene/sakuraAudit.ts";
const sakura=createSakuraModel();installLevel("sakura",sakura,{blockers:SAKURA_BLOCKERS,exposed:SAKURA_EXPOSED_IDS});
export const SAKURA_MODEL=sakura.model,SAKURA_MOUNTS=sakura.mounts;

import {createWesternModel} from "../scene/westernModel.ts";
import {WESTERN_BLOCKERS,WESTERN_EXPOSED_IDS} from "../scene/westernAudit.ts";
const western=createWesternModel();installLevel("western",western,{blockers:WESTERN_BLOCKERS,exposed:WESTERN_EXPOSED_IDS});
export const WESTERN_MODEL=western.model,WESTERN_MOUNTS=western.mounts;

import{createParisModel}from'../scene/parisModel.ts';import{PARIS_BLOCKERS,PARIS_EXPOSED_IDS}from'../scene/parisAudit.ts';
const paris=createParisModel();installLevel('paris',paris,{blockers:PARIS_BLOCKERS,exposed:PARIS_EXPOSED_IDS});export const PARIS_MODEL=paris.model;
