import {parisSurface} from '../scene/parisArt';
import {isNightWorld} from '../scene/nightShiftConfig';
import {winterSurface} from '../scene/winterArt';
import {castleSurface} from '../scene/castleArt';
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { DoubleSide, FrontSide } from "three";
import type { LevelId } from "../game/campaign";
import type { PartId } from "../game/types";
import { LEVEL_MODELS, partPivot } from "../scene/levelModels";
import { modelBatches } from "../scene/modelBatches";
import { sakuraSurface } from "../scene/sakuraArt";
import {westernSurface} from "../scene/westernArt";
import {campSurface} from "../scene/campArt";
import {desertSurface} from "../scene/desertArt";
import {hasEnhancedScenery} from "../scene/daylight";
import {nightSurface} from '../scene/nightShiftArt';
import {carnivalSurface} from '../scene/carnivalArt';
import {oasisSurface} from '../scene/oasisArt';
import {autumnSurface} from '../scene/autumnArt';
import {constructionSurface} from '../scene/constructionArt';
import {zooSurface} from '../scene/zooArt';
import {materialForQuality} from "../scene/materialQuality";
import {useGraphicsQuality} from "./graphicsQuality";
import {graphicsProfile} from "../game/graphicsQuality";
import type {GraphicsQuality} from "../game/graphicsQuality";
import { levelMaterialColor } from "../scene/levelColors";
import { SPACE_GLASS_COLOR } from "../scene/spacePalette";
import { FALL_DURATION_MS } from "../game/fallTiming";
import { showPartAppearance } from "../scene/partAppearance";
import { isLooseVisible, loosePartPose, LOOSE_LIFETIME_MS, SMOKE_DURATION_MS, smokeScale } from "../scene/loosePhysics";
import type { LooseMotion, LooseParts } from "../scene/loosePhysics";
import SmokePuff from "./SmokePuff";
type ReadPhysics = () => { parts: LooseParts; now: number };
function FallingPart({ id, hidden, active, faded, outlined, quality, readPhysics, looseNow, onFallFinished, children }: {
  id: PartId; hidden: boolean; active: boolean; onFallFinished: (id: PartId) => void; children: ReactNode;
  faded: boolean; outlined: boolean; readPhysics: ReadPhysics; looseNow: () => number;
  quality: GraphicsQuality;
}) {
  const root = useRef<Group>(null);
  const surface = useRef<Group>(null);
  const [retired, setRetired] = useState(false);
  const [smoke, setSmoke] = useState<LooseMotion["poof"]>();
  const finished = useRef(false);
  const pivot = partPivot(id);
  useLayoutEffect(() => {
    if (surface.current && (faded || outlined)) return showPartAppearance(surface.current, faded, outlined);
  }, [hidden, faded, outlined, quality]);
  useFrame(() => {
    if (!root.current || !hidden || retired) return;
    const { parts, now } = readPhysics();
    const loose = parts[id];
    if (!loose) {
      root.current.visible = false;
      if (active && !finished.current) {
        finished.current = true;
        onFallFinished(id);
      }
      setRetired(true);
      return;
    }
    const { position, rotation } = loosePartPose(id, loose, now);
    const visible = isLooseVisible(loose, now, position[1]);
    root.current.visible = visible;
    if (visible) {
      root.current.position.set(...position);
      root.current.quaternion.set(...rotation).normalize();
    }
    if (active && !finished.current && (!visible || now >= loose.releasedAt + FALL_DURATION_MS)) {
      finished.current = true;
      onFallFinished(id);
    }
    const end = loose.poof?.at ?? loose.releasedAt + LOOSE_LIFETIME_MS;
    if (now >= end + SMOKE_DURATION_MS) setRetired(true);
    else if (loose.poof && now >= end && !smoke) setSmoke(loose.poof);
  });
  if (retired) return null;
  return <>
    <group ref={root} position={pivot}>
      <group ref={surface} name={`part-${id}`} position={[-pivot[0], -pivot[1], -pivot[2]]}
        userData={{ pickBlocker: true, part: id, loose: hidden }}>{children}</group>
    </group>
    {smoke && <SmokePuff position={smoke.position} startAt={smoke.at} now={looseNow} scale={smokeScale(id)} />}
  </>;
}
export default function House({ level, removedParts, fallingParts, fadedPart, outlinedPart, readPhysics, looseNow, onFallFinished }: {
  level: LevelId; removedParts: PartId[]; fallingParts: PartId[]; onFallFinished: (id: PartId) => void;
  fadedPart?: PartId; outlinedPart?: PartId; readPhysics: ReadPhysics; looseNow: () => number;
}) {
  const parts: readonly PartId[] = LEVEL_MODELS[level].parts;
  const quality=useGraphicsQuality(),shadows=graphicsProfile(quality,false,isNightWorld(level)).shadows&&(hasEnhancedScenery(level)||isNightWorld(level));
  const batchesByPart = useMemo(() => {
    const batches = modelBatches(level);
    return new Map(parts.map((part) => [part, batches.filter((batch) => batch.part === part)]));
  }, [level, parts]);
  return <group>
    {parts.map((part) => <FallingPart key={part} id={part} hidden={removedParts.includes(part)} active={fallingParts.includes(part)}
      faded={part === fadedPart} outlined={part === outlinedPart} quality={quality} readPhysics={readPhysics} looseNow={looseNow} onFallFinished={onFallFinished}>
      {batchesByPart.get(part)!.map((batch) => <mesh key={`${batch.color}:${batch.smooth}`} geometry={batch.geometry} castShadow={shadows && batch.shadowCaster} receiveShadow={shadows}
        userData={{sceneryCastShadow:shadows&&batch.shadowCaster}}>
        {level==='paris'?<meshStandardMaterial {...materialForQuality(parisSurface(part,batch.color),quality)}/>:level==='cottage'||level==='arctic'?<meshStandardMaterial {...materialForQuality(winterSurface(part,batch.color),quality)}/>:level==='castle'?<meshStandardMaterial {...materialForQuality(castleSurface(part,batch.color),quality)}/>:level==='zoo'?<meshStandardMaterial {...materialForQuality(zooSurface(part,batch.color),quality)}/>:level==='construction'?<meshStandardMaterial {...materialForQuality(constructionSurface(part,batch.color),quality)}/>:level==='autumn'?<meshStandardMaterial {...materialForQuality(autumnSurface(part,batch.color),quality)}/>:level==='oasis'?<meshStandardMaterial {...materialForQuality(oasisSurface(part,batch.color),quality)}/>:level==='carnival'?<meshStandardMaterial {...materialForQuality(carnivalSurface(part,batch.color),quality)}/>:isNightWorld(level)?<meshStandardMaterial {...materialForQuality(nightSurface(part,batch.color),quality)}/>:level === "desert" ? <meshStandardMaterial {...materialForQuality(desertSurface(part,batch.color),quality)} /> : level === "campsite" ? <meshStandardMaterial {...materialForQuality(campSurface(part,batch.color),quality)} /> : level === "western" ? <meshStandardMaterial {...materialForQuality(westernSurface(part,batch.color),quality)} /> : level === "sakura" ? <meshStandardMaterial {...materialForQuality(sakuraSurface(part,batch.color),quality)} /> : <>
        <meshStandardMaterial color={levelMaterialColor(batch.color)} roughness={part.startsWith("space-") && batch.color === SPACE_GLASS_COLOR ? .15 : part.startsWith("ship-water-") || /^zoo-(pool-water|stream|cascade)/.test(part) ? 0.24 : 0.8}
          side={/^space-(radar-bowl|comms-dish-)/.test(part) ? DoubleSide : FrontSide}
          transparent={part.startsWith("space-") && batch.color === SPACE_GLASS_COLOR}
          opacity={part.startsWith("space-") && batch.color === SPACE_GLASS_COLOR ? .38 : 1}
          depthWrite={!(part.startsWith("space-") && batch.color === SPACE_GLASS_COLOR)}
          emissive={part.startsWith("space-") && ["#fff3a3", "#62e5ee"].includes(batch.color) ? batch.color : part.startsWith("zoo-") && batch.color === "#fff1a0" ? "#ffe488" : part.startsWith("fair-") && batch.color === "#fff3a0" ? "#ffe488" : part.startsWith("desert-") && batch.color === "#ffc546" ? "#eaa22d" : part === "camp-campfire" ? "#d96212" : /^camp-(lantern-|stump-lantern)/.test(part) && batch.color === "#f9d47a" ? "#b78424" : "#000000"}
          emissiveIntensity={.25}
          flatShading={!batch.smooth} vertexColors={batch.smooth} /></>}
      </mesh>)}
    </FallingPart>)}
  </group>;
}
