import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { runOrbitAudit } from "../bin/audit-core.mjs";

describe("orbitui audit CLI core", () => {
  it("passes on clean fixture and detects confirmed violations on broken fixture", () => {
    const cleanDir = mkdtempSync(join(tmpdir(), "orbit-audit-clean-"));
    const brokenDir = mkdtempSync(join(tmpdir(), "orbit-audit-broken-"));
    try {
      mkdirSync(join(cleanDir, "src"), { recursive: true });
      writeFileSync(
        join(cleanDir, "package.json"),
        JSON.stringify({ dependencies: { "@lybkov/orbitui": "^0.20.0" } }),
      );
      writeFileSync(
        join(cleanDir, "src", "App.tsx"),
        `import { PageContainer, PageHeading } from "@lybkov/orbitui";\nexport function App() { return <PageContainer heading={<PageHeading title="OK" />}><div /></PageContainer>; }\n`,
      );

      const cleanResult = runOrbitAudit(cleanDir, {
        orbitRoot: process.cwd(),
        orbitStylesNormalized: ".orb:flex{}",
      });
      expect(cleanResult.summary.confirmedCount).toBe(0);
      expect(cleanResult.summary.warningCount).toBe(0);

      mkdirSync(join(brokenDir, "src", "components", "ui"), { recursive: true });
      writeFileSync(
        join(brokenDir, "package.json"),
        JSON.stringify({ dependencies: { "@lybkov/orbitui": "0.19.1" } }),
      );
      writeFileSync(
        join(brokenDir, "src", "components", "ui", "Display.tsx"),
        [
          `export function Card() { return <div className="sm:orb:p-6 orb:nonexistent-cls" style={{ gap: "var(--space-4)", color: "var(--unknown-xyz)" }} />; }`,
          `// TODO_STUB`,
        ].join("\n"),
      );

      const brokenResult = runOrbitAudit(brokenDir, {
        orbitRoot: process.cwd(),
        orbitStylesNormalized: ".orb:flex{}",
      });
      const categories = new Set(brokenResult.confirmed.map((i) => i.category));
      expect(categories.has("incompatible_version")).toBe(true);
      expect(categories.has("deprecated_token")).toBe(true);
      expect(categories.has("undefined_css_var")).toBe(true);
      expect(categories.has("nonexistent_class")).toBe(true);
      expect(categories.has("duplicate_component")).toBe(true);
      expect(categories.has("unused_stub")).toBe(true);
    } finally {
      rmSync(cleanDir, { recursive: true, force: true });
      rmSync(brokenDir, { recursive: true, force: true });
    }
  });
});
