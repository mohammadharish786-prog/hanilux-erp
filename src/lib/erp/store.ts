// Demo service layer: browser localStorage only. Swap this module for a real data adapter later.
import { useSyncExternalStore } from "react";
import type { Db } from "./types";
import { createDemoDb } from "./demo-data";

const KEY = "hanilux-staging-demo-v1";
let state: Db = createDemoDb();
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = JSON.parse(raw) as Db;
  } catch { /* ignore corrupt demo storage */ }
}
function persist() {
  try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* quota */ }
}
const emit = () => listeners.forEach((l) => l());

export function uid(prefix = "id") {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

/** Apply a change and record it in the activity log. */
export function mutate(module: string, action: string, fn: (d: Db) => Db) {
  load();
  const next = fn(state);
  state = { ...next, activity: [{ id: uid("a"), at: new Date().toISOString(), module, action }, ...next.activity].slice(0, 300) };
  persist();
  emit();
}

export function resetDemo() {
  state = createDemoDb();
  persist();
  emit();
}

const serverSnap = createDemoDb();
export function useDb(): Db {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); if (!loaded) { load(); queueMicrotask(emit); } return () => listeners.delete(cb); },
    () => state,
    () => serverSnap,
  );
}