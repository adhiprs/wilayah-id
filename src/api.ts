/**
 * wilayah-id — Core API
 *
 * Lookup, search, and hierarchy functions for Indonesian administrative divisions.
 */

import type { Wilayah, WilayahLevel } from "./types.js";
import { loadData, getIndex, getLevelIndex, getParentIndex } from "./data.js";

// ─── Lookup ────────────────────────────────────────────────────────

/**
 * Find a wilayah by its ID code.
 * @example
 * lookup("11")        // → Aceh (province)
 * lookup("1101")      // → Kab. Simeulue (regency)
 * lookup("1101010")   // → Teupah Selatan (district)
 * lookup("1101010001")// → Afia (village)
 */
export async function lookup(id: string): Promise<Wilayah | undefined> {
  const index = await getIndex();
  return index.get(id);
}

/**
 * Find multiple wilayah by their IDs.
 */
export async function lookupMany(ids: string[]): Promise<(Wilayah | undefined)[]> {
  const index = await getIndex();
  return ids.map((id) => index.get(id));
}

// ─── Level queries ─────────────────────────────────────────────────

/**
 * Get all wilayah at a specific level.
 * @param level 1=Province, 2=Regency/City, 3=District, 4=Village
 */
export async function getByLevel(level: WilayahLevel): Promise<Wilayah[]> {
  const index = await getLevelIndex();
  return index.get(level) || [];
}

/** Get all provinces */
export async function provinces(): Promise<Wilayah[]> {
  return getByLevel(1);
}

/** Get all regencies/cities */
export async function regencies(): Promise<Wilayah[]> {
  return getByLevel(2);
}

/** Get all districts */
export async function districts(): Promise<Wilayah[]> {
  return getByLevel(3);
}

/** Get all villages */
export async function villages(): Promise<Wilayah[]> {
  return getByLevel(4);
}

// ─── Hierarchy ─────────────────────────────────────────────────────

/**
 * Get children of a wilayah by its ID.
 * Returns an empty array for villages (level 4) which have no children.
 */
export async function children(parentId: string): Promise<Wilayah[]> {
  const index = await getParentIndex();
  return index.get(parentId) || [];
}

/**
 * Get the full ancestor chain for a wilayah (province → ... → parent).
 * Returns in order from province down to immediate parent.
 */
export async function ancestors(id: string): Promise<Wilayah[]> {
  const w = await lookup(id);
  if (!w) return [];
  const index = await getIndex();
  return w.ancestors
    .map((a) => index.get(a.id))
    .filter((x): x is Wilayah => x !== undefined);
}

/**
 * Get the full path (ancestors + self) as a readable string.
 * @param separator Separator between levels (default: " > ")
 */
export async function path(id: string, separator = " > "): Promise<string> {
  const w = await lookup(id);
  if (!w) return "";
  const ancestorNames = w.ancestors.map((a) => a.name.local);
  return [...ancestorNames, w.name.local].join(separator);
}

/**
 * Get all descendants of a wilayah (recursive).
 * Warning: for provinces this returns ALL villages underneath.
 */
export async function descendants(id: string): Promise<Wilayah[]> {
  const kids = await children(id);
  if (kids.length === 0) return [];
  const result: Wilayah[] = [...kids];
  for (const child of kids) {
    result.push(...(await descendants(child.id)));
  }
  return result;
}

// ─── Search ────────────────────────────────────────────────────────

/**
 * Search wilayah by name (case-insensitive).
 * Searches both local (Indonesian) and English names.
 *
 * @param query Search string
 * @param options.level Filter by level
 * @param options.parentId Filter by parent ID
 * @param options.limit Max results (default 50)
 */
export async function search(
  query: string,
  options: {
    level?: WilayahLevel;
    parentId?: string;
    limit?: number;
  } = {}
): Promise<Wilayah[]> {
  const data = await loadData();
  const q = query.toLowerCase();
  const limit = options.limit ?? 50;

  let results = data.filter((w) => {
    const nameMatch =
      w.name.local.toLowerCase().includes(q) ||
      w.name.en.toLowerCase().includes(q) ||
      w.name.slug.toLowerCase().includes(q);
    if (!nameMatch) return false;
    if (options.level !== undefined && w.level !== options.level) return false;
    if (options.parentId !== undefined && w.parent?.id !== options.parentId)
      return false;
    return true;
  });

  return results.slice(0, limit);
}

// ─── Stats ─────────────────────────────────────────────────────────

/**
 * Get summary statistics of the dataset.
 */
export async function stats(): Promise<{
  total: number;
  provinces: number;
  regencies: number;
  districts: number;
  villages: number;
}> {
  const [p, r, d, v] = await Promise.all([
    provinces(),
    regencies(),
    districts(),
    villages(),
  ]);
  return {
    total: p.length + r.length + d.length + v.length,
    provinces: p.length,
    regencies: r.length,
    districts: d.length,
    villages: v.length,
  };
}

// ─── Validation ────────────────────────────────────────────────────

/**
 * Validate a wilayah code format.
 * - Province: 2 digits (e.g. "11")
 * - Regency: 4 digits (e.g. "1101")
 * - District: 7 digits (e.g. "1101010")
 * - Village: 10 digits (e.g. "1101010001")
 */
export function validateCode(code: string): {
  valid: boolean;
  level?: WilayahLevel;
  error?: string;
} {
  if (!/^\d+$/.test(code)) {
    return { valid: false, error: "Code must contain only digits" };
  }
  const len = code.length;
  if (len === 2) return { valid: true, level: 1 };
  if (len === 4) return { valid: true, level: 2 };
  if (len === 7) return { valid: true, level: 3 };
  if (len === 10) return { valid: true, level: 4 };
  return {
    valid: false,
    error: `Invalid code length: ${len}. Expected 2 (province), 4 (regency), 7 (district), or 10 (village) digits.`,
  };
}

/**
 * Check if a wilayah code exists in the dataset.
 */
export async function exists(id: string): Promise<boolean> {
  const index = await getIndex();
  return index.has(id);
}
