import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { runOrbitAudit } from "../bin/audit-core.mjs";

describe("orbitui audit CLI core (M9.5.1)", () => {
  it("loads token contract from dist/styles.css without src/ and validates SemVer ranges", () => {
    const fakeOrbit = mkdtempSync(join(tmpdir(), "orbit-pkg-"));
    const appDir = mkdtempSync(join(tmpdir(), "orbit-app-"));
    try {
      mkdirSync(join(fakeOrbit, "dist"), { recursive: true });
      writeFileSync(join(fakeOrbit, "dist", "styles.css"), ":root { --bg: #fff; --card-radius: 12px; } .orb\\:flex { display: flex; }");

      mkdirSync(join(appDir, "src"), { recursive: true });
      writeFileSync(join(appDir, "package.json"), JSON.stringify({ dependencies: { "@lybkov/orbitui": "^0.20.2" } }));
      writeFileSync(join(appDir, "src", "App.tsx"), `export function App() { return <div className="orb:flex" style={{ color: "var(--bg)" }} />; }\n`);

      const okRes = runOrbitAudit(appDir, { orbitRoot: fakeOrbit });
      expect(okRes.summary.confirmedCount).toBe(0);

      writeFileSync(join(appDir, "src", "App.tsx"), `export function App() { return <div style={{ color: "var(--missing-tok)" }} />; }\n`);
      const badTokRes = runOrbitAudit(appDir, { orbitRoot: fakeOrbit });
      expect(badTokRes.confirmed.some((i) => i.category === "undefined_css_var")).toBe(true);
    } finally {
      rmSync(fakeOrbit, { recursive: true, force: true });
      rmSync(appDir, { recursive: true, force: true });
    }
  });

  it("does not treat name collision without raw HTML substitution as confirmed duplicate", () => {
    const dir = mkdtempSync(join(tmpdir(), "orbit-dup-"));
    try {
      mkdirSync(join(dir, "src", "components"), { recursive: true });
      writeFileSync(join(dir, "package.json"), JSON.stringify({ dependencies: { "@lybkov/orbitui": "~0.20.2" } }));
      writeFileSync(
        join(dir, "src", "components", "Card.tsx"),
        `export function Card({ children }: { children: React.ReactNode }) { return <div>{children}</div>; }\n`,
      );
      const warnRes = runOrbitAudit(dir, { orbitRoot: process.cwd(), orbitStylesNormalized: ".orb:flex{}" });
      expect(warnRes.confirmed.some((i) => i.category === "duplicate_component")).toBe(false);
      expect(warnRes.warnings.some((i) => i.category === "duplicate_component")).toBe(true);

      writeFileSync(
        join(dir, "src", "components", "Select.tsx"),
        `export function Select() { return <select><option>A</option></select>; }\n`,
      );
      const confRes = runOrbitAudit(dir, { orbitRoot: process.cwd(), orbitStylesNormalized: ".orb:flex{}" });
      expect(confRes.confirmed.some((i) => i.category === "duplicate_component")).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("checks all SemVer scenarios (exact, ^, ~, ranges, OR, prerelease, .tgz)", () => {
    const dir = mkdtempSync(join(tmpdir(), "orbit-ver-"));
    try {
      mkdirSync(join(dir, "src"), { recursive: true });
      for (const bad of ["^0.19.0", "~0.19.1", "0.18.0", "1.0.0", "0.21.0-beta.1", ">=0.18.0 <0.19.0"]) {
        writeFileSync(join(dir, "package.json"), JSON.stringify({ dependencies: { "@lybkov/orbitui": bad } }));
        const res = runOrbitAudit(dir, { orbitRoot: process.cwd(), orbitStylesNormalized: ".orb:flex{}" });
        expect(res.confirmed.some((i) => i.category === "incompatible_version")).toBe(true);
      }
      for (const good of ["0.20.4", "^0.20.0", "~0.20.0", ">=0.20.0 <0.21.0", "0.20.x || 0.21.x"]) {
        writeFileSync(join(dir, "package.json"), JSON.stringify({ dependencies: { "@lybkov/orbitui": good } }));
        const res = runOrbitAudit(dir, { orbitRoot: process.cwd(), orbitStylesNormalized: ".orb:flex{}" });
        expect(res.confirmed.some((i) => i.category === "incompatible_version")).toBe(false);
      }
      mkdirSync(join(dir, "node_modules", "@lybkov", "orbitui"), { recursive: true });
      writeFileSync(join(dir, "node_modules", "@lybkov", "orbitui", "package.json"), JSON.stringify({ version: "0.20.4" }));
      writeFileSync(join(dir, "package.json"), JSON.stringify({ dependencies: { "@lybkov/orbitui": "file:vendor/custom-name.tgz" } }));
      const tgzOk = runOrbitAudit(dir, { orbitRoot: process.cwd(), orbitStylesNormalized: ".orb:flex{}" });
      expect(tgzOk.confirmed.some((i) => i.category === "incompatible_version")).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
