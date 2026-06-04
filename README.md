# wilayah-id

Indonesian administrative divisions data — **provinces, regencies, districts, and villages** — as a typed JavaScript/TypeScript library with CLI.

> **88,297 entries**: 34 provinces, 514 regencies/cities, 7,215 districts, 80,534 villages.

## Features

- 🔍 **Lookup** by code (e.g. `"11"` → Aceh, `"1101"` → Kab. Simeulue)
- 🔎 **Search** by name (Indonesian & English, case-insensitive)
- 🌳 **Hierarchy** — children, ancestors, full path string
- 📊 **Statistics** — dataset summary
- ✅ **Validation** — code format checking
- 🖥️ **CLI** — query from the terminal
- 📦 **Zero dependencies** — data bundled as JSON
- 📘 **Full TypeScript** types included

## Data Source

Data sourced from [Open Admin Data](https://openadmindata.org/id/) — [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/).

Source repository: [open-admin-data/indonesia-administrative-divisions](https://github.com/open-admin-data/indonesia-administrative-divisions)

## Install

```bash
npm install wilayah-id
```

## API Usage

```typescript
import {
  lookup,
  search,
  children,
  path,
  provinces,
  stats,
  validateCode,
} from "wilayah-id";

// Lookup by code
const aceh = await lookup("11");
// { id: "11", level: 1, name: { local: "Aceh", en: "Aceh" }, ... }

// Search by name
const results = await search("jakarta", { level: 1 });
// [DKI Jakarta]

// Get children of a province
const acehRegencies = await children("11");
// [Kab. Simeulue, Kab. Aceh Singkil, ...]

// Full administrative path
const fullPath = await path("1101010001");
// "Aceh > Kabupaten Simeulue > Teupah Selatan > Latiung"

// List all provinces
const provs = await provinces();
// 34 provinces

// Dataset statistics
const s = await stats();
// { total: 88297, provinces: 34, regencies: 514, districts: 7215, villages: 80534 }

// Validate code format
validateCode("1101"); // { valid: true, level: 2 }
validateCode("abc");  // { valid: false, error: "..." }
```

## CLI Usage

```bash
# Install globally for CLI
npm install -g wilayah-id

# Lookup
wilayah lookup 11

# Search
wilayah search "jakarta"

# Children
wilayah children 11

# Full path
wilayah path 1101010001

# List provinces
wilayah provinces

# List regencies (optionally filtered by parent)
wilayah regencies --parent 11

# Statistics
wilayah stats

# Validate code format
wilayah validate 1101010001
```

## Code Format

Indonesian administrative codes follow this pattern:

| Level | Length | Example | Name |
|-------|--------|---------|------|
| 1 | 2 digits | `11` | Province (Provinsi) |
| 2 | 4 digits | `1101` | Regency/City (Kabupaten/Kota) |
| 3 | 7 digits | `1101010` | District (Kecamatan) |
| 4 | 10 digits | `1101010001` | Village (Kelurahan/Desa) |

## API Reference

### Lookup

- `lookup(id: string)` → `Wilayah | undefined`
- `lookupMany(ids: string[])` → `(Wilayah | undefined)[]`
- `exists(id: string)` → `boolean`

### Level Queries

- `getByLevel(level: 1|2|3|4)` → `Wilayah[]`
- `provinces()` → `Wilayah[]` (level 1)
- `regencies()` → `Wilayah[]` (level 2)
- `districts()` → `Wilayah[]` (level 3)
- `villages()` → `Wilayah[]` (level 4)

### Hierarchy

- `children(parentId: string)` → `Wilayah[]`
- `ancestors(id: string)` → `Wilayah[]`
- `path(id: string, separator?: string)` → `string`
- `descendants(id: string)` → `Wilayah[]`

### Search

- `search(query: string, options?)` → `Wilayah[]`
  - `options.level` — filter by level
  - `options.parentId` — filter by parent
  - `options.limit` — max results (default 50)

### Utilities

- `stats()` → `{ total, provinces, regencies, districts, villages }`
- `validateCode(code: string)` → `{ valid, level?, error? }`

## Types

```typescript
interface Wilayah {
  id: string;                    // "11", "1101", "1101010", "1101010001"
  level: 1 | 2 | 3 | 4;        // Administrative level
  level_name: { local: string; en: string; };
  name: { local: string; en: string; slug: string; };
  code: { id: string; iso: string | null; };
  parent: { id: string; level: number; name: WilayahName; } | null;
  ancestors: WilayahAncestor[];
  children_count: { regency?: number; district?: number; village?: number; };
  zip_codes: string[];
  geo: { lat: string; lon: string; } | null;
  metadata: Record<string, unknown>;
}
```

## Development

```bash
git clone https://github.com/adhiprs/wilayah-id.git
cd wilayah-id
npm install
npm test
```

## License

- **Code**: MIT © Adhi Prasetya
- **Data**: CC-BY-4.0 © Open Admin Data
