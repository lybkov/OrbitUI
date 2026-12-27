import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const pkg = JSON.parse(readFileSync(resolve(__dirname, "package.json"), "utf-8")) as { version: string };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __ORBITUI_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: {
        index: resolve(__dirname, "src/index.ts"),
        debug: resolve(__dirname, "src/debug.ts"),
      },
      formats: ["es"],
      cssFileName: "styles",
    },
    rollupOptions: {
      external: (id) => {
        if (id === "react" || id === "react-dom" || id === "react/jsx-runtime") return true;
        if (id.startsWith("@radix-ui/")) return true;
        if (id.startsWith("@dnd-kit/")) return true;
        if (id === "@tanstack/react-query" || id === "echarts" || id === "ipaddr.js" || id === "lucide-react") {
          return true;
        }
        return false;
      },
      output: {
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: "[name].js",
        assetFileNames: (assetInfo) => {
          if (assetInfo.names?.some((n) => n.endsWith(".css")) || assetInfo.name?.endsWith(".css")) {
            return "styles.css";
          }
          return "assets/[name]-[hash][extname]";
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    css: { include: /tokens\.css/ },
    globals: true,
    setupFiles: "./tests/setup.ts",
    exclude: ["node_modules/**", "tests/e2e/**"],
  },
});
