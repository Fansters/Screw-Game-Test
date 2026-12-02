import type { LevelId } from "./types.ts";
import { installLevel } from "./installLevel.ts";
import { releaseLevelData } from "./levelData.ts";

export type LoadStage = "Downloading level" | "Building geometry";
async function build(level: LevelId, stage: (value: LoadStage) => void) {
  stage("Downloading level");
  switch (level) {
    case 'paris': {const [m,a]=await Promise.all([import('../scene/parisModel.ts'),import('../scene/parisAudit.ts')]);stage('Building geometry');installLevel(level,m.createParisModel(),{blockers:a.PARIS_BLOCKERS,exposed:a.PARIS_EXPOSED_IDS});return;}
    case 'nightshift': {const m=await import('../scene/nightShiftModel.ts');stage('Building geometry');installLevel(level,m.createNightShiftModel());return;}
    case "western": {
      const [m,a] = await Promise.all([import("../scene/westernModel.ts"),import("../scene/westernAudit.ts")]);
      stage("Building geometry"); installLevel(level,m.createWesternModel(),{blockers:a.WESTERN_BLOCKERS,exposed:a.WESTERN_EXPOSED_IDS}); return;
    }
    case "cottage": {
      const [m, t] = await Promise.all([import("../scene/houseModel.ts"), import("./levels.ts")]);
      stage("Building geometry"); const data = m.createCottageModel();
      installLevel(level, data, undefined, () => t.createCottageTemplate(data)); return;
    }
    case "campsite": { const m = await import("../scene/campsiteModel.ts"); stage("Building geometry"); installLevel(level, m.createCampsiteModel()); return; }
    case "titanic": { const m = await import("../scene/titanicModel.ts"); stage("Building geometry"); installLevel(level, m.createTitanicModel()); return; }
    case "desert": {
      const [m,a] = await Promise.all([import("../scene/desertModel.ts"),import("../scene/desertAudit.ts")]);
      stage("Building geometry"); installLevel(level,m.createDesertModel(),{blockers:a.DESERT_BLOCKERS,exposed:a.DESERT_EXPOSED_IDS}); return;
    }
    case "construction": {
      const [m,a] = await Promise.all([import("../scene/constructionModel.ts"),import("../scene/constructionAudit.ts")]);
      stage("Building geometry"); installLevel(level,m.createConstructionModel(),{blockers:a.CONSTRUCTION_BLOCKERS,exposed:a.CONSTRUCTION_EXPOSED_IDS}); return;
    }
    case "carnival": {
      const [m,a] = await Promise.all([import("../scene/carnivalModel.ts"),import("../scene/carnivalAudit.ts")]);
      stage("Building geometry"); installLevel(level,m.createCarnivalModel(),{blockers:a.CARNIVAL_BLOCKERS,exposed:a.CARNIVAL_EXPOSED_IDS}); return;
    }
    case "zoo": {
      const [m,a] = await Promise.all([import("../scene/zooModel.ts"),import("../scene/zooAudit.ts")]);
      stage("Building geometry"); installLevel(level,m.createZooModel(),{blockers:a.ZOO_BLOCKERS,exposed:a.ZOO_EXPOSED_IDS}); return;
    }
    case "space": throw new Error("This level has been retired. Choose another level.");
    case "castle": {
      const [m,a] = await Promise.all([import("../scene/castleModel.ts"),import("../scene/castleAudit.ts")]);
      stage("Building geometry"); installLevel(level,m.createCastleModel(),{blockers:a.CASTLE_BLOCKERS,exposed:a.CASTLE_EXPOSED_IDS}); return;
    }
    case "sakura": {
      const [m,a] = await Promise.all([import("../scene/sakuraModel.ts"),import("../scene/sakuraAudit.ts")]);
      stage("Building geometry"); installLevel(level,m.createSakuraModel(),{blockers:a.SAKURA_BLOCKERS,exposed:a.SAKURA_EXPOSED_IDS}); return;
    }
    case "autumn": {
      const [m,a] = await Promise.all([import("../scene/autumnModel.ts"),import("../scene/autumnAudit.ts")]);
      stage("Building geometry"); installLevel(level,m.createAutumnModel(),{blockers:a.AUTUMN_BLOCKERS,exposed:a.AUTUMN_EXPOSED_IDS}); return;
    }
    case "jungle": {
      const [m,a] = await Promise.all([import("../scene/jungleModel.ts"),import("../scene/jungleAudit.ts")]);
      stage("Building geometry"); installLevel(level,m.createJungleModel(),{blockers:a.JUNGLE_BLOCKERS,exposed:a.JUNGLE_EXPOSED_IDS}); return;
    }
    case "oasis": {
      const [m,a] = await Promise.all([import("../scene/oasisModel.ts"),import("../scene/oasisAudit.ts")]);
      stage("Building geometry"); installLevel(level,m.createOasisModel(),{blockers:a.OASIS_BLOCKERS,exposed:a.OASIS_EXPOSED_IDS}); return;
    }
    case "arctic": {
      const [m,a] = await Promise.all([import("../scene/arcticModel.ts"),import("../scene/arcticAudit.ts")]);
      stage("Building geometry"); installLevel(level,m.createArcticModel(),{blockers:a.ARCTIC_BLOCKERS,exposed:a.ARCTIC_EXPOSED_IDS}); return;
    }
  }
}
type Entry = { users: number; promise: Promise<void>; timer?: ReturnType<typeof setTimeout>; listeners: Set<(stage: LoadStage) => void> };
const entries = new Map<LevelId, Entry>();
export type LevelLease = { level: LevelId; release: () => void };
export async function acquireLevel(level: LevelId, onStage?: (value: LoadStage) => void): Promise<LevelLease> {
  let entry = entries.get(level);
  if (!entry) {
    entry = { users: 0, promise: Promise.resolve(), listeners: new Set() };
    const current = entry;
    entries.set(level, entry);
    entry.promise = build(level, value => current.listeners.forEach(listener => listener(value)));
  }
  clearTimeout(entry.timer); entry.users++;
  if (onStage) { entry.listeners.add(onStage); onStage("Downloading level"); }
  try { await entry.promise; }
  catch (error) {
    entry.users--;
    if (entry.users === 0) { releaseLevelData(level); entries.delete(level); }
    throw error;
  } finally { if (onStage) entry.listeners.delete(onStage); }
  let released = false;
  return { level, release: () => {
    if (released) return; released = true;
    if (--entry.users !== 0) return;
    // R3F unmounts its scene asynchronously. Allow it to stop drawing and free
    // its physics/materials before disposing shared source and merged buffers.
    entry.timer = setTimeout(() => {
      if (entry.users === 0 && entries.get(level) === entry) { releaseLevelData(level); entries.delete(level); }
    }, 650);
  } };
}
