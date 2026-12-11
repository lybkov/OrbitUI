import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      formats: ["es"],
      fileName: () => "index.js",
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
    globals: true,
    setupFiles: "./tests/setup.ts",
    exclude: ["node_modules/**", "tests/e2e/**"],
  },
});
