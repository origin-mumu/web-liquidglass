import { copyFileSync } from "node:fs";
import { resolve } from "node:path";

import vue from "@vitejs/plugin-vue";
import { defineConfig, type Plugin } from "vite";

/**
 * The stylesheet is inlined into the bundle (see `src/index.ts`), as the React
 * package's is; it's also shipped on its own, for a page that would rather
 * link it. Vite emits no CSS asset of its own once it's inlined, so this puts
 * the file there.
 */
const shipStyles = (): Plugin => ({
  name: "glisse-ship-styles",
  apply: "build",
  closeBundle() {
    copyFileSync(resolve("src/styles.css"), resolve("dist/styles.css"));
  },
});

// The demo is what `vite` serves; `vite build` packs the library.
export default defineConfig({
  plugins: [vue(), shipStyles()],
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: () => "glisse-vue.js",
    },
    rollupOptions: {
      external: ["vue"],
    },
    cssCodeSplit: false,
  },
});
