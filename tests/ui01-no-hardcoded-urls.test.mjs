import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("UI-01 T13: No hardcoded service URLs in OrbitUI src/", () => {
  it("contains no hardcoded lybkov.ru service URLs in src/", () => {
    const srcRoot = path.resolve(process.cwd(), "src");
    const walk = (dir) =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? walk(full) : [full];
      });
    const files = walk(srcRoot).filter((f) => /\.(ts|tsx|mjs)$/.test(f));
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      expect(content, `Unexpected hardcoded service URL in ${file}`).not.toMatch(/lybkov\.ru/);
    }
  });
});
