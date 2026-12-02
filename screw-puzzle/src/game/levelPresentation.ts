import type { LevelId } from "./types.ts";

// Menu metadata stays independent of 3D models: browsing never builds a level.
export const LEVEL_PRESENTATION = {
  paris: { screws: 150, preview: "/images/levels/paris.jpg", tag: "City of lights", description: "A moonlit Eiffel Tower, hidden café rooms and a canal full of clever reveals.", accent: "#bab8df" },
  western: { screws: 216, preview: "/images/levels/western.jpg", tag: "Gold, grit & hidden trails", description: "A frontier saloon, sheriff's office and gold mine beyond the dusty corral.", accent: "#e8b77c" },
  sakura: { screws: 216, preview: "/images/levels/sakura.jpg", tag: "Petals & hidden paths", description: "A tiled pagoda, cherry blossoms and a koi garden full of layered secrets.", accent: "#eeb1cf" },
  autumn: { screws: 180, preview: "/images/levels/autumn.jpg", tag: "A golden harvest", description: "A red barn, working farm and autumn leaves full of colourful discoveries.", accent: "#edb660" },
  cottage: { screws: 240, preview: "/images/levels/cottage.jpg", tag: "Cosy & layered", description: "Snowy rooftops, festive details and hidden rooms to uncover.", accent: "#b7d8b0" },
  campsite: { screws: 240, preview: "/images/levels/campsite.jpg", tag: "Lakeside escape", description: "Explore the tent, camper and little surprises along the shore.", accent: "#c2dca3" },
  desert: { screws: 216, preview: "/images/levels/desert.jpg", tag: "Take Route 67", description: "A colourful roadside stop with a garage, pumps and desert secrets.", accent: "#edb696" },
  construction: { screws: 204, preview: "/images/levels/construction.jpg", tag: "Work in progress", description: "Take apart the crane, bulldozer and a building full of layers.", accent: "#efcf8e" },
  carnival: { screws: 240, preview: "/images/levels/carnival.jpg", tag: "Big wheel, big fun", description: "Colourful stalls, a carousel and a towering panorama wheel.", accent: "#e6b5cf" },
  zoo: { screws: 231, preview: "/images/levels/zoo.jpg", tag: "Wild discoveries", description: "Animal habitats, a waterfall and a lookout packed with surprises.", accent: "#a7cebb" },
  castle: { screws: 225, preview: "/images/levels/castle.jpg", tag: "A royal adventure", description: "A grand castle, hidden chambers and a lively medieval courtyard.", accent: "#dfb067" },
  arctic: { screws: 150, preview: "/images/levels/arctic.jpg", tag: "A frosty expedition", description: "Penguins, seals and a red research hut above sparkling icy caves.", accent: "#8dd7ed" },
  jungle: { screws: 144, preview: "/images/levels/jungle.jpg", tag: "A lush first discovery", description: "A sun temple, treetop bridge and sparkling waterfalls in a jungle full of life.", accent: "#b5d868" },
  oasis: { screws: 198, preview: "/images/levels/oasis.jpg", tag: "Secrets in the sand", description: "A temple arch, camel caravan and hidden oasis full of layered discoveries.", accent: "#efbf72" },
} satisfies Partial<Record<LevelId, { screws: number; preview: string; tag: string; description: string; accent: string }>>;

export function savedScrewCount(moves: readonly string[]) {
  return moves.filter(move => move !== "boost" && move !== "peek" && !move.startsWith("find:")).length;
}
