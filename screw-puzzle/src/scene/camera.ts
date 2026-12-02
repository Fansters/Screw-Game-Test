import { Vector3 } from "three";
import type { LevelId } from "../game/campaign.ts";

export type CameraView = "title" | "house";
export const TITLE_CAMERA: [number, number, number] = [0, 5.6, 6.5];
export const CAMERA_POSES = {
  title: { position: TITLE_CAMERA, target: [0, 4.5, 0] },
  house: { position: [10.5, 8.5, 13.5], target: [0, 0.9, 0] },
} satisfies Record<CameraView, { position: [number, number, number]; target: [number, number, number] }>;

export const PLAY_CAMERA_POSES = {
  paris: { position: [11.4, 10.4, 20.8], target: [0,2.4,0] },
  nightshift: { position: [-7.5,8.1,16.5], target: [0,1.25,0] },
  western: { position: [11.7, 11.8, 21.8], target: [0, 2.15, 0] },
  sakura: { position: [11.5, 11.5, 20.5], target: [0, 2.15, 0] },
  autumn: { position: [12, 11.5, 21.8], target: [0, 2.2, 0] },
  jungle: { position: [11.6, 12.2, 21.8], target: [0, 2.4, 0] },
  oasis: { position: [10.8, 11.8, 20.8], target: [0, 1.8, 0] },
  arctic: { position: [11.5, 12.0, 21.0], target: [0, 2.0, 0] },
  castle: { position: [11.5, 11.8, 21.0], target: [0, 2.0, 0] },
  space: { position: [11.2, 11.0, 20.2], target: [0, 2.0, 0] },
  zoo: { position: [11.0, 11.4, 20.6], target: [0, 2.0, 0] },
  carnival: { position: [11.8, 12.0, 21.2], target: [0, 3.0, 0] },
  construction: { position: [11.5, 10.5, 18], target: [0, 1.7, 0] },
  desert: { position: [-8.0, 9.6, 18.4], target: [0, 1.25, 0] },
  cottage: CAMERA_POSES.house,
  titanic: { position: [10.0, 10.2, 20.0], target: [0.5, 0.65, 0] },
  campsite: { position: [11.8, 10.4, 16.7], target: [0, 1.1, 0] },
} satisfies Record<LevelId, typeof CAMERA_POSES.house>;
const centers = {
  paris: new Vector3(...PLAY_CAMERA_POSES.paris.target),
  nightshift: new Vector3(...PLAY_CAMERA_POSES.nightshift.target),
  western: new Vector3(...PLAY_CAMERA_POSES.western.target),
  sakura: new Vector3(...PLAY_CAMERA_POSES.sakura.target),
  autumn: new Vector3(...PLAY_CAMERA_POSES.autumn.target),
  jungle: new Vector3(...PLAY_CAMERA_POSES.jungle.target),
  oasis: new Vector3(...PLAY_CAMERA_POSES.oasis.target),
  arctic: new Vector3(...PLAY_CAMERA_POSES.arctic.target),
  castle: new Vector3(...PLAY_CAMERA_POSES.castle.target),
  space: new Vector3(...PLAY_CAMERA_POSES.space.target),
  zoo: new Vector3(...PLAY_CAMERA_POSES.zoo.target),
  carnival: new Vector3(...PLAY_CAMERA_POSES.carnival.target),
  construction: new Vector3(...PLAY_CAMERA_POSES.construction.target),
  desert: new Vector3(...PLAY_CAMERA_POSES.desert.target),
  cottage: new Vector3(...PLAY_CAMERA_POSES.cottage.target),
  titanic: new Vector3(...PLAY_CAMERA_POSES.titanic.target),
  campsite: new Vector3(...PLAY_CAMERA_POSES.campsite.target),
};
const overviewDistances = {
  paris: centers.paris.distanceTo(new Vector3(...PLAY_CAMERA_POSES.paris.position)),
  nightshift: centers.nightshift.distanceTo(new Vector3(...PLAY_CAMERA_POSES.nightshift.position)),
  western: centers.western.distanceTo(new Vector3(...PLAY_CAMERA_POSES.western.position)),
  sakura: centers.sakura.distanceTo(new Vector3(...PLAY_CAMERA_POSES.sakura.position)),
  autumn: centers.autumn.distanceTo(new Vector3(...PLAY_CAMERA_POSES.autumn.position)),
  jungle: centers.jungle.distanceTo(new Vector3(...PLAY_CAMERA_POSES.jungle.position)),
  oasis: centers.oasis.distanceTo(new Vector3(...PLAY_CAMERA_POSES.oasis.position)),
  arctic: centers.arctic.distanceTo(new Vector3(...PLAY_CAMERA_POSES.arctic.position)),
  castle: centers.castle.distanceTo(new Vector3(...PLAY_CAMERA_POSES.castle.position)),
  space: centers.space.distanceTo(new Vector3(...PLAY_CAMERA_POSES.space.position)),
  zoo: centers.zoo.distanceTo(new Vector3(...PLAY_CAMERA_POSES.zoo.position)),
  carnival: centers.carnival.distanceTo(new Vector3(...PLAY_CAMERA_POSES.carnival.position)),
  construction: centers.construction.distanceTo(new Vector3(...PLAY_CAMERA_POSES.construction.position)),
  desert: centers.desert.distanceTo(new Vector3(...PLAY_CAMERA_POSES.desert.position)),
  cottage: centers.cottage.distanceTo(new Vector3(...PLAY_CAMERA_POSES.cottage.position)),
  titanic: centers.titanic.distanceTo(new Vector3(...PLAY_CAMERA_POSES.titanic.position)),
  campsite: centers.campsite.distanceTo(new Vector3(...PLAY_CAMERA_POSES.campsite.position)),
};

export function recenterZoomOut(position: Vector3, target: Vector3, previousTarget: Vector3, previousDistance: number, level: LevelId = "cottage") {
  const distance = position.distanceTo(target);
  if (distance - previousDistance < 0.00001) return;
  const remaining = overviewDistances[level] - previousDistance;
  const weight = remaining > 0 ? Math.min(1, (distance - previousDistance) / remaining) : 1;
  const center = previousTarget.clone().lerp(centers[level], weight);
  // Translate both together to keep the current view angle and orbit distance.
  position.add(center).sub(target);
  target.copy(center);
}

