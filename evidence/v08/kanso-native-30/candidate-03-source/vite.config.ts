import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { excalidrawTaiwanese } from "./scripts/excalidraw-locale.mjs";
import { excalidrawHistory } from "./scripts/excalidraw-history.mjs";
import { excalidrawKeyboard } from "./scripts/excalidraw-keyboard.mjs";
const browsingCache = "kanso-app-v8";
export default defineConfig({
  define: { "import.meta.env.KANSO_BROWSING_CACHE": JSON.stringify(browsingCache) },
  plugins: [react(), excalidrawTaiwanese(), excalidrawHistory(), excalidrawKeyboard(), {
    name: "kanso-offline-editors",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const assets = new Set<string>();
      function include(file: string) {
        if (assets.has(file)) return;
        assets.add(file);
        const chunk = bundle[file];
        if (chunk?.type !== "chunk") return;
        for (const dependency of chunk.imports) include(dependency);
        for (const css of chunk.viteMetadata?.importedCss || []) assets.add(css);
      }
      for (const chunk of Object.values(bundle)) {
        if (chunk.type === "chunk" && (chunk.isEntry || /\/components\/(BlockEditor|MarkdownEditor|NoteTasks|PersonalTasks)\.tsx$/.test(chunk.facadeModuleId || "")))
          include(chunk.fileName);
      }
      const worker = readFileSync(new URL("./public/sw.js", import.meta.url), "utf8");
      const shell = { cacheName: browsingCache, assets: [...assets].sort().map(file => "/" + file) };
      this.emitFile({ type: "asset", fileName: "sw.js", source: "self.KANSO_OFFLINE_SHELL = " + JSON.stringify(shell) + ";\n" + worker });
    },
  }],
  css: {
    postcss: {
      plugins: [{
        postcssPlugin: "kanso-unused-blocknote-suggestions",
        Rule(rule: { selectors: string[]; remove: () => void }) {
          // Suggested-edits nodes are not enabled in Kanso. These three upstream
          // :has() rules make Blink invalidate the whole editor for each virtual row.
          const selectors = rule.selectors;
          const retained = selectors.filter(selector => !/\.bn-suggestion-node(?:--delete)?:has\(\.bn-block-content\)\s*>\s*(?:\*|:first-child:{1,2}before)$/.test(selector));
          if (retained.length === selectors.length) return;
          if (retained.length) rule.selectors = retained;
          else rule.remove();
        },
      }],
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
    proxy: {
      "/api": { target: "http://127.0.0.1:4310", ws: true },
      "/mcp": "http://127.0.0.1:4310",
      "/attachments": "http://127.0.0.1:4310",
      "/sync": { target: "ws://127.0.0.1:4310", ws: true },
    },
  },
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 1800,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{
            debugName: "editors",
            // Keep shared dependencies independent of the editors that use them.
            entriesAware: true,
            name(id) {
              if (id.includes("@excalidraw")) return "excalidraw";
              if (id.includes("@blocknote") || id.includes("@mantine"))
                return "block-editor";
              if (id.includes("mermaid")) return "mermaid";
              if (id.includes("@codemirror") || id.includes("@lezer"))
                return "code-editor";
              return null;
            },
          }],
        },
      },
    },
  },
});
