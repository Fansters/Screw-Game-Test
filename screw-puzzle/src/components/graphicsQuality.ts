import { useSyncExternalStore } from 'react';
import { createGraphicsQualityStore, GRAPHICS_QUALITY_KEY } from '../game/graphicsQuality';

let storage: Storage | undefined;
try { storage = window.localStorage; } catch { /* Session-only choice still works. */ }
const store = createGraphicsQualityStore(storage);
export const updateGraphicsQuality = store.set;
export function useGraphicsSettings() { return useSyncExternalStore(store.subscribe, store.getSnapshot); }
export function useGraphicsQuality() { return useGraphicsSettings().quality; }
const onStorage = (event: StorageEvent) => {
  if (event.storageArea && event.storageArea !== storage) return;
  if (event.key === GRAPHICS_QUALITY_KEY || event.key === null) store.acceptStored(event.newValue);
};
window.addEventListener('storage', onStorage);
if (import.meta.hot) import.meta.hot.dispose(() => window.removeEventListener('storage', onStorage));
