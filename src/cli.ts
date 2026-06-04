#!/usr/bin/env node
/**
 * wilayah-id CLI — Query Indonesian administrative divisions from the terminal.
 *
 * Usage:
 *   wilayah lookup 11              # Lookup by code
 *   wilayah search "jakarta"       # Search by name
 *   wilayah children 11            # Get children of a wilayah
 *   wilayah path 1101010001        # Full path string
 *   wilayah provinces              # List all provinces
 *   wilayah regencies [--parent 11]
 *   wilayah districts [--parent 1101]
 *   wilayah villages [--parent 1101010]
 *   wilayah stats                  # Dataset statistics
 *   wilayah validate 1101010001    # Validate code format
 */

import { parseArgs } from "node:util";
import {
  lookup,
  search,
  children,
  ancestors,
  path,
  provinces,
  regencies,
  districts,
  villages,
  stats,
  validateCode,
} from "./api.js";
import type { Wilayah } from "./types.js";

function formatWilayah(w: Wilayah, verbose = false): string {
  const lines = [
    `${w.name.local} (${w.name.en})`,
    `  Code:  ${w.code.id}`,
    `  Level: ${w.level} — ${w.level_name.local}`,
  ];
  if (w.parent) {
    lines.push(`  Parent: ${w.parent.name.local} (${w.parent.id})`);
  }
  if (w.geo?.lat && w.geo?.lon) {
    lines.push(`  Geo: ${w.geo.lat}, ${w.geo.lon}`);
  }
  if (w.zip_codes.length > 0) {
    lines.push(`  ZIP: ${w.zip_codes.join(", ")}`);
  }
  const cc = w.children_count;
  const childParts: string[] = [];
  if (cc.regency) childParts.push(`${cc.regency} regencies`);
  if (cc.district) childParts.push(`${cc.district} districts`);
  if (cc.village) childParts.push(`${cc.village} villages`);
  if (childParts.length > 0) {
    lines.push(`  Children: ${childParts.join(", ")}`);
  }
  return lines.join("\n");
}

function formatTable(items: Wilayah[]): string {
  if (items.length === 0) return "(no results)";
  const lines = items.map(
    (w) => `${w.code.id.padEnd(10)} ${w.level_name.local.padEnd(16)} ${w.name.local}`
  );
  return lines.join("\n");
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === "help" || command === "--help") {
    console.log(`
wilayah-id — Indonesian administrative divisions CLI

Commands:
  lookup <code>           Lookup a wilayah by its code
  search <query>          Search by name
  children <code>         List children of a wilayah
  path <code>             Show full administrative path
  provinces               List all provinces
  regencies [--parent X]  List regencies (optionally filtered by parent)
  districts [--parent X]  List districts (optionally filtered by parent)
  villages [--parent X]   List villages (optionally filtered by parent)
  stats                   Show dataset statistics
  validate <code>         Validate a code format
`);
    return;
  }

  try {
    switch (command) {
      case "lookup": {
        const code = args[1];
        if (!code) {
          console.error("Usage: wilayah lookup <code>");
          process.exit(1);
        }
        const result = await lookup(code);
        if (!result) {
          console.error(`Not found: ${code}`);
          process.exit(1);
        }
        console.log(formatWilayah(result));
        break;
      }

      case "search": {
        const query = args.slice(1).join(" ");
        if (!query) {
          console.error("Usage: wilayah search <query>");
          process.exit(1);
        }
        const results = await search(query, { limit: 20 });
        console.log(`Found ${results.length} results:\n`);
        console.log(formatTable(results));
        break;
      }

      case "children": {
        const code = args[1];
        if (!code) {
          console.error("Usage: wilayah children <code>");
          process.exit(1);
        }
        const kids = await children(code);
        console.log(`${kids.length} children of ${code}:\n`);
        console.log(formatTable(kids));
        break;
      }

      case "path": {
        const code = args[1];
        if (!code) {
          console.error("Usage: wilayah path <code>");
          process.exit(1);
        }
        const p = await path(code);
        if (!p) {
          console.error(`Not found: ${code}`);
          process.exit(1);
        }
        console.log(p);
        break;
      }

      case "provinces": {
        const list = await provinces();
        console.log(`${list.length} provinces:\n`);
        console.log(formatTable(list));
        break;
      }

      case "regencies": {
        const parentIdx = args.indexOf("--parent");
        let list = await regencies();
        if (parentIdx !== -1 && args[parentIdx + 1]) {
          const pid = args[parentIdx + 1];
          list = list.filter((w) => w.parent?.id === pid);
        }
        console.log(`${list.length} regencies:\n`);
        console.log(formatTable(list));
        break;
      }

      case "districts": {
        const parentIdx = args.indexOf("--parent");
        let list = await districts();
        if (parentIdx !== -1 && args[parentIdx + 1]) {
          const pid = args[parentIdx + 1];
          list = list.filter((w) => w.parent?.id === pid);
        }
        console.log(`${list.length} districts:\n`);
        console.log(formatTable(list));
        break;
      }

      case "villages": {
        const parentIdx = args.indexOf("--parent");
        let list = await villages();
        if (parentIdx !== -1 && args[parentIdx + 1]) {
          const pid = args[parentIdx + 1];
          list = list.filter((w) => w.parent?.id === pid);
        }
        console.log(`${list.length} villages:\n`);
        console.log(formatTable(list.slice(0, 100)));
        if (list.length > 100) console.log(`... and ${list.length - 100} more`);
        break;
      }

      case "stats": {
        const s = await stats();
        console.log("Dataset Statistics:");
        console.log(`  Total entries: ${s.total.toLocaleString()}`);
        console.log(`  Provinces:     ${s.provinces}`);
        console.log(`  Regencies:     ${s.regencies}`);
        console.log(`  Districts:     ${s.districts}`);
        console.log(`  Villages:      ${s.villages.toLocaleString()}`);
        break;
      }

      case "validate": {
        const code = args[1];
        if (!code) {
          console.error("Usage: wilayah validate <code>");
          process.exit(1);
        }
        const result = validateCode(code);
        if (result.valid) {
          console.log(`Valid code: ${code} (level ${result.level})`);
        } else {
          console.log(`Invalid: ${result.error}`);
        }
        break;
      }

      default:
        console.error(`Unknown command: ${command}`);
        console.error('Run "wilayah help" for usage.');
        process.exit(1);
    }
  } catch (err) {
    console.error("Error:", err instanceof Error ? err.message : err);
    process.exit(1);
  }
}

main();
