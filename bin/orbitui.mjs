#!/usr/bin/env node
import { resolve } from "node:path";
import { runOrbitAudit } from "./audit-core.mjs";

const args = process.argv.slice(2);
const cmd = args[0];

if (cmd !== "audit") {
  console.error("Использование: orbitui audit [--dir <path>] [--json] [--strict]");
  process.exit(2);
}

let dir = process.cwd();
let asJson = false;
let strict = false;

for (let i = 1; i < args.length; i++) {
  if (args[i] === "--dir" && args[i + 1]) {
    dir = resolve(args[++i]);
  } else if (args[i] === "--json") {
    asJson = true;
  } else if (args[i] === "--strict") {
    strict = true;
  }
}

const result = runOrbitAudit(dir);

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`OrbitUI Audit: ${result.targetDir}`);
  console.log(`Подтверждённых нарушений: ${result.summary.confirmedCount}`);
  console.log(`Предупреждений: ${result.summary.warningCount}`);

  if (result.confirmed.length > 0) {
    console.log("\n[Подтверждённые нарушения]");
    for (const item of result.confirmed) {
      console.log(`- ${item.file}:${item.line} [${item.category}] ${item.description} -> ${item.recommendation}`);
    }
  }
  if (result.warnings.length > 0) {
    console.log("\n[Предупреждения]");
    for (const item of result.warnings) {
      console.log(`- ${item.file}:${item.line} [${item.category}] ${item.description} -> ${item.recommendation}`);
    }
  }
}

if (result.summary.confirmedCount > 0 || (strict && result.summary.warningCount > 0)) {
  process.exit(1);
}
