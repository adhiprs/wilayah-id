/**
 * wilayah-id — Indonesian administrative divisions
 *
 * Types for the wilayah data model.
 *
 * Levels:
 *   1 = Province (Provinsi)
 *   2 = Regency/City (Kabupaten/Kota)
 *   3 = District (Kecamatan)
 *   4 = Village (Kelurahan/Desa)
 */

export interface WilayahName {
  local: string;
  en: string;
  slug: string;
}

export interface WilayahCode {
  id: string;
  iso: string | null;
}

export interface WiliahGeo {
  lat: string;
  lon: string;
}

export interface WilayahAncestor {
  id: string;
  level: number;
  name: WilayahName;
}

export interface WilayahParent {
  id: string;
  level: number;
  name: WilayahName;
}

export interface WilayahChildrenCount {
  regency?: number;
  district?: number;
  village?: number;
}

export interface Wilayah {
  /** Unique identifier (e.g. "11" for Aceh, "1101" for Kab. Simeulue) */
  id: string;
  /** Administrative level: 1=Province, 2=Regency/City, 3=District, 4=Village */
  level: 1 | 2 | 3 | 4;
  /** Level name in local (Indonesian) and English */
  level_name: {
    local: string;
    en: string;
  };
  /** Name in local, English, and slug form */
  name: WilayahName;
  /** Administrative code */
  code: WilayahCode;
  /** Parent division, null for provinces */
  parent: WilayahParent | null;
  /** Ancestor chain from province down */
  ancestors: WilayahAncestor[];
  /** Count of child divisions */
  children_count: WilayahChildrenCount;
  /** ZIP / postal codes */
  zip_codes: string[];
  /** Geographic coordinates */
  geo: WiliahGeo | null;
  /** Additional metadata */
  metadata: Record<string, unknown>;
}

export type WilayahLevel = 1 | 2 | 3 | 4;

export const LEVEL_NAMES: Record<WilayahLevel, { local: string; en: string }> = {
  1: { local: "Provinsi", en: "Province" },
  2: { local: "Kabupaten/Kota", en: "Regency/City" },
  3: { local: "Kecamatan", en: "District" },
  4: { local: "Kelurahan/Desa", en: "Village" },
};
