export type GraphicsQuality = 'low' | 'high';
export const DEFAULT_GRAPHICS_QUALITY: GraphicsQuality = 'high';
export const GRAPHICS_QUALITY_KEY = 'screw-it:graphics-quality:v1';
export const isGraphicsQuality = (value: unknown): value is GraphicsQuality => value === 'low' || value === 'high';

/** Presentation only. Never alter geometry, puzzle rules, picking or physics.
 * A future light-based puzzle must explicitly retain its essential shadows. */
export function graphicsProfile(quality: GraphicsQuality, mobile: boolean, essentialShadows = false) {
  const high = quality === 'high';
  return {
    dpr: high ? [1, mobile ? 1.25 : 1.5] as [number, number] : .85,
    shadows: high || essentialShadows,
    shadowMapSize: high ? mobile ? 1024 : 2048 : 512,
    shadowRadius: high ? mobile ? 1.8 : 3.5 : 1,
    surfaceDetails: high,
    environment: high,
    sparks: high ? 10 : 4,
    smokePuffs: high ? 8 : 4,
  };
}

type QualityStorage = { getItem: (key: string) => string | null; setItem: (key: string, value: string) => void };
type Snapshot = { quality: GraphicsQuality; persistent: boolean };
function parseStored(value: string | null): GraphicsQuality | null {
  if (value === null) return DEFAULT_GRAPHICS_QUALITY;
  try { const saved: unknown = JSON.parse(value); return isGraphicsQuality(saved) ? saved : null; }
  catch { return null; }
}

export function createGraphicsQualityStore(storage?: QualityStorage) {
  let quality = DEFAULT_GRAPHICS_QUALITY, persistent = Boolean(storage);
  try { quality = parseStored(storage?.getItem(GRAPHICS_QUALITY_KEY) ?? null) ?? DEFAULT_GRAPHICS_QUALITY; }
  catch { persistent = false; }
  let snapshot: Snapshot = { quality, persistent };
  const listeners = new Set<() => void>();
  function publish(next: Snapshot) {
    if (next.quality === snapshot.quality && next.persistent === snapshot.persistent) return;
    snapshot = next; listeners.forEach(listener => listener());
  }
  return {
    getSnapshot: () => snapshot,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    set: (next: GraphicsQuality) => {
      if (!isGraphicsQuality(next)) return;
      let saved = false;
      try { if (storage) { storage.setItem(GRAPHICS_QUALITY_KEY, JSON.stringify(next)); saved = true; } }
      catch { /* Apply for this session even when browser storage is unavailable. */ }
      publish({ quality: next, persistent: saved });
    },
    acceptStored: (value: string | null) => {
      const next = parseStored(value);
      if (next) publish({ quality: next, persistent: true });
    },
  };
}
