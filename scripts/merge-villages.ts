import { readFileSync, writeFileSync } from "node:fs";

const flat = JSON.parse(readFileSync("data/all-flat.json", "utf-8"));
const hierarchy = JSON.parse(readFileSync("data/hierarchy.json", "utf-8"));

const villages = [];
for (const prov of hierarchy.data) {
  for (const reg of prov.regency || []) {
    for (const dist of reg.district || []) {
      for (const vil of dist.village || []) {
        villages.push({
          id: vil.id,
          level: 4,
          level_name: { local: "Kelurahan/Desa", en: "Village" },
          name: vil.name,
          code: vil.code,
          parent: { id: dist.id, level: 3, name: dist.name },
          ancestors: [
            { id: prov.id, level: 1, name: prov.name },
            { id: reg.id, level: 2, name: reg.name },
            { id: dist.id, level: 3, name: dist.name },
          ],
          children_count: {},
          zip_codes: [],
          geo: null,
          metadata: {},
          source: {},
        });
      }
    }
  }
}

console.log("Extracted villages:", villages.length);

const merged = { ...flat, data: [...flat.data, ...villages] };
writeFileSync("data/all-flat.json", JSON.stringify(merged));
console.log("Total entries:", merged.data.length);

const levels = { 1: 0, 2: 0, 3: 0, 4: 0 };
merged.data.forEach((w) => levels[w.level]++);
console.log("By level:", JSON.stringify(levels));
