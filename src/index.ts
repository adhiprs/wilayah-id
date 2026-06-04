/**
 * wilayah-id — Main export
 */

export type {
  Wilayah,
  WilayahLevel,
  WilayahName,
  WilayahCode,
  WiliahGeo,
  WilayahAncestor,
  WilayahParent,
  WilayahChildrenCount,
} from "./types.js";

export { LEVEL_NAMES } from "./types.js";
export { loadData, clearCache } from "./data.js";
export {
  lookup,
  lookupMany,
  getByLevel,
  provinces,
  regencies,
  districts,
  villages,
  children,
  ancestors,
  path,
  descendants,
  search,
  stats,
  validateCode,
  exists,
} from "./api.js";
