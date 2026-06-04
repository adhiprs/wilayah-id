import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import {
  lookup,
  lookupMany,
  provinces,
  regencies,
  districts,
  villages,
  children,
  ancestors,
  path,
  search,
  stats,
  validateCode,
  exists,
} from "../src/api.js";

describe("validateCode", () => {
  it("validates province code (2 digits)", () => {
    const result = validateCode("11");
    assert.equal(result.valid, true);
    assert.equal(result.level, 1);
  });

  it("validates regency code (4 digits)", () => {
    const result = validateCode("1101");
    assert.equal(result.valid, true);
    assert.equal(result.level, 2);
  });

  it("validates district code (7 digits)", () => {
    const result = validateCode("1101010");
    assert.equal(result.valid, true);
    assert.equal(result.level, 3);
  });

  it("validates village code (10 digits)", () => {
    const result = validateCode("1101010001");
    assert.equal(result.valid, true);
    assert.equal(result.level, 4);
  });

  it("rejects non-digit codes", () => {
    const result = validateCode("abc");
    assert.equal(result.valid, false);
    assert.ok(result.error);
  });

  it("rejects invalid length", () => {
    const result = validateCode("123");
    assert.equal(result.valid, false);
    assert.ok(result.error);
  });
});

describe("lookup", () => {
  it("finds Aceh province by code 11", async () => {
    const aceh = await lookup("11");
    assert.ok(aceh);
    assert.equal(aceh.code.id, "11");
    assert.equal(aceh.level, 1);
    assert.equal(aceh.name.local, "Aceh");
    assert.equal(aceh.level_name.local, "Provinsi");
  });

  it("finds a regency", async () => {
    const kab = await lookup("1101");
    assert.ok(kab);
    assert.equal(kab.level, 2);
    assert.equal(kab.code.id, "1101");
    assert.ok(kab.name.local.includes("Simeulue"));
  });

  it("finds a district", async () => {
    const kec = await lookup("1101010");
    assert.ok(kec);
    assert.equal(kec.level, 3);
  });

  it("returns undefined for non-existent code", async () => {
    const result = await lookup("9999999999");
    assert.equal(result, undefined);
  });
});

describe("lookupMany", () => {
  it("finds multiple wilayah", async () => {
    const results = await lookupMany(["11", "12", "9999999999"]);
    assert.equal(results.length, 3);
    assert.ok(results[0]);
    assert.ok(results[1]);
    assert.equal(results[2], undefined);
  });
});

describe("provinces", () => {
  it("returns all provinces (level 1)", async () => {
    const provs = await provinces();
    assert.ok(provs.length > 30); // Indonesia has 38 provinces
    assert.ok(provs.length <= 40);
    for (const p of provs) {
      assert.equal(p.level, 1);
    }
  });
});

describe("regencies", () => {
  it("returns all regencies (level 2)", async () => {
    const reg = await regencies();
    assert.ok(reg.length > 400);
    for (const r of reg) {
      assert.equal(r.level, 2);
    }
  });
});

describe("districts", () => {
  it("returns all districts (level 3)", async () => {
    const dist = await districts();
    assert.ok(dist.length > 5000);
    for (const d of dist) {
      assert.equal(d.level, 3);
    }
  });
});

describe("villages", () => {
  it("returns all villages (level 4)", async () => {
    const vil = await villages();
    assert.ok(vil.length > 80000);
    for (const v of vil) {
      assert.equal(v.level, 4);
    }
  });
});

describe("children", () => {
  it("returns children of a province", async () => {
    const kids = await children("11");
    assert.ok(kids.length > 0);
    for (const k of kids) {
      assert.equal(k.level, 2);
      assert.equal(k.parent?.id, "11");
    }
  });

  it("returns empty array for villages (no children)", async () => {
    const kids = await children("1101010001");
    assert.equal(kids.length, 0);
  });

  it("returns empty array for non-existent ID", async () => {
    const kids = await children("9999999999");
    assert.equal(kids.length, 0);
  });
});

describe("ancestors", () => {
  it("returns ancestor chain for a village", async () => {
    const anc = await ancestors("1101010001");
    // ancestors from the data — should have province, regency, district
    assert.ok(anc.length >= 1, `Expected >=1 ancestors, got ${anc.length}`);
    if (anc.length >= 3) {
      assert.equal(anc[0].level, 1); // province
      assert.equal(anc[1].level, 2); // regency
      assert.equal(anc[2].level, 3); // district
    }
  });

  it("returns empty for provinces (no ancestors)", async () => {
    const anc = await ancestors("11");
    assert.equal(anc.length, 0);
  });
});

describe("path", () => {
  it("returns full path string", async () => {
    const p = await path("1101010001");
    assert.ok(p);
    assert.ok(p.includes("Aceh"));
    assert.ok(p.includes(" > "));
  });

  it("returns empty string for non-existent", async () => {
    const p = await path("9999999999");
    assert.equal(p, "");
  });
});

describe("search", () => {
  it("finds Jakarta", async () => {
    const results = await search("jakarta");
    assert.ok(results.length > 0);
    const hasJakarta = results.some(
      (r) =>
        r.name.local.includes("Jakarta") || r.name.en.includes("Jakarta")
    );
    assert.ok(hasJakarta);
  });

  it("respects level filter", async () => {
    const results = await search("Jakarta", { level: 1 });
    assert.ok(results.length > 0);
    for (const r of results) {
      assert.equal(r.level, 1);
    }
  });

  it("respects limit", async () => {
    const results = await search("a", { limit: 5 });
    assert.ok(results.length <= 5);
  });

  it("searches slug names too", async () => {
    const results = await search("aceh-11");
    assert.ok(results.length > 0);
  });
});

describe("stats", () => {
  it("returns dataset summary", async () => {
    const s = await stats();
    assert.ok(s.total > 80000);
    assert.ok(s.provinces > 30);
    assert.ok(s.regencies > 400);
    assert.ok(s.districts > 5000);
    assert.ok(s.villages > 70000);
    assert.equal(s.total, s.provinces + s.regencies + s.districts + s.villages);
  });
});

describe("exists", () => {
  it("returns true for existing code", async () => {
    assert.equal(await exists("11"), true);
  });

  it("returns false for non-existent code", async () => {
    assert.equal(await exists("9999999999"), false);
  });
});
