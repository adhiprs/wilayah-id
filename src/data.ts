/**
 * wilayah-id — Data loader
 *
 * Loads and indexes the flat wilayah dataset for fast lookup.
 */

import type { Wilayah, WilayahLevel } from "./types.js";

// Loaded data cache
let _data: Wilayah[] | null = null;
let _byId: Map<string, Wilayah> | null = null;
let _byLevel: Map<WilayahLevel, Wilayah[]> | null = null;
let _byParent: Map<string, Wilayah[]> | null = null;

/** Raw JSON structure from the dataset file */
interface FlatDataFile {
  _attribution: string;
  data: Wilayah[];
}

/**
 * Load the wilayah dataset from the bundled JSON file.
 * Results are cached — subsequent calls return the same reference.
 */
export async function loadData(): Promise<Wilayah[]> {
  if (_data) return _data;

  // Use dynamic import for the JSON data file
  const { readFileSync } = await import("node:fs");
  const { resolve, dirname } = await import("node:path");
  const { fileURLToPath } = await import("node:url");

  const __dirname = dirname(fileURLToPath(import.meta.url));
  const dataPath = resolve(__dirname, "../data/all-flat.json");

  const raw = readFileSync(dataPath, "utf-8");
  const parsed: FlatDataFile = JSON.parse(raw);
  _data = parsed.data;
  return _data;
}

/**
 * Get the by-ID index. Loads data if needed.
 */
export async function getIndex(): Promise<Map<string, Wilayah>> {
  if (_byId) return _byId;
  const data = await loadData();
  _byId = new Map();
  for (const w of data) {
    _byId.set(w.id, w);
  }
  return _byId;
}

/**
 * Get the by-level index. Loads data if needed.
 */
export async function getLevelIndex(): Promise<Map<WilayahLevel, Wilayah[]>> {
  if (_byLevel) return _byLevel;
  const data = await loadData();
  _byLevel = new Map();
  for (const w of data) {
    const arr = _byLevel.get(w.level) || [];
    arr.push(w);
    _byLevel.set(w.level, arr);
  }
  return _byLevel;
}

/**
 * Get the by-parent index. Loads data if needed.
 * Provinces have parent=null and are stored under key "__root__".
 */
export async function getParentIndex(): Promise<Map<string, Wilayah[]>> {
  if (_byParent) return _byParent;
  const data = await loadData();
  _byParent = new Map();
  for (const w of data) {
    const key = w.parent?.id ?? "__root__";
    const arr = _byParent.get(key) || [];
    arr.push(w);
    _byParent.set(key, arr);
  }
  return _byParent;
}

/** Clear all cached data and indices */
export function clearCache(): void {
  _data = null;
  _byId = null;
  _byLevel = null;
  _byParent = null;
}
