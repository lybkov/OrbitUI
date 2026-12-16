import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { runOrbitAudit } from "../bin/audit-core.mjs";

describe("orbitui audit CLI core (M9.4.1)", () => {
  it("allows valid OrbitUI adapters, compatible versions (0.20.1), and Tailwind classes", () => {
    const dir = mkdtempSync(join(tmpdir(), "orbit-audit-valid-"));
    try {
      mkdirSync(join(dir, "src", "components", "ui"), { recursive: true });
      writeFileSync(
        join(dir, "package.json"),
        JSON.stringify({
          dependencies: { "@lybkov/orbitui": "^0.20.1" },
          devDependencies: { tailwindcss: "^4.0.0" },
        }),
      );
      writeFileSync(
        join(dir, "src", "components", "ui", "CardAdapter.tsx"),
        `import { Card as OrbitCard } from "@lybkov/orbitui";\nexport function Card({ children }: { children: React.ReactNode }) { return <OrbitCard className="flex p-4 orb:flex">{children}</OrbitCard>; }\n`,
      );

      const res = runOrbitAudit(dir, {
        orbitRoot: process.cwd(),
        orbitStylesNormalized: ".orb:flex{}",
      });
      expect(res.summary.confirmedCount).toBe(0);
      expect(res.summary.warningCount).toBe(0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("detects incompatible versions regardless of number (0.18.0, 1.0.0) and non-existent orb:* classes even with Tailwind", () => {
    const dir = mkdtempSync(join(tmpdir(), "orbit-audit-broken-"));
    try {
      mkdirSync(join(dir, "src", "components", "ui"), { recursive: true });
      mkdirSync(join(dir, "src", "styles"), { recursive: true });
      writeFileSync(
        join(dir, "package.json"),
        JSON.stringify({
          dependencies: { "@lybkov/orbitui": "0.18.0" },
          devDependencies: { tailwindcss: "^4.0.0" },
        }),
      );
      writeFileSync(
        join(dir, "src", "components", "ui", "Display.tsx"),
        [
          `export function Card() { return <div className="sm:orb:p-6 orb:missing-cls orb:!rounded-none" style={{ gap: "var(--space-4)", color: "var(--unknown-xyz)" }} />; }`,
          `const dyn = "orb:\${x}";`,
          `// TODO_STUB`,
        ].join("\n"),
      );
      writeFileSync(
        join(dir, "src", "styles", "custom.css"),
        `:root { --card-radius: 2px; }\n.orb-card { padding: 0; }\n`,
      );

      const res = runOrbitAudit(dir, {
        orbitRoot: process.cwd(),
        orbitStylesNormalized: ".orb:flex{}",
      });
      const confirmedCats = new Set(res.confirmed.map((i) => i.category));
      expect(confirmedCats.has("incompatible_version")).toBe(true);
      expect(confirmedCats.has("deprecated_token")).toBe(true);
      expect(confirmedCats.has("undefined_css_var")).toBe(true);
      expect(confirmedCats.has("nonexistent_class")).toBe(true);
      expect(confirmedCats.has("unauthorized_override")).toBe(true);
      expect(confirmedCats.has("duplicate_component")).toBe(true);
      expect(confirmedCats.has("unused_stub")).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("treats major version 1.0.0 as incompatible when contract is 0.20.x", () => {
    const dir = mkdtempSync(join(tmpdir(), "orbit-audit-major-"));
    try {
      mkdirSync(join(dir, "src"), { recursive: true });
      writeFileSync(
        join(dir, "package.json"),
        JSON.stringify({ dependencies: { "@lybkov/orbitui": "1.0.0" } }),
      );
      const res = runOrbitAudit(dir, {
        orbitRoot: process.cwd(),
        orbitStylesNormalized: ".orb:flex{}",
      });
      expect(res.confirmed.some((i) => i.category === "incompatible_version")).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
