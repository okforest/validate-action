import { defineConfig } from "tsdown"

// The bundle GitHub runs: dist/index.js plus lazily loaded chunks (Mermaid's
// diagram parsers), committed onto release tags because actions run straight
// from the repository with no install step. D2 is copied beside it, not
// bundled (scripts/copy-d2.mjs), so its import points there.
export default defineConfig({
  entry: { index: "src/index.ts" },
  format: ["esm"],
  platform: "node",
  target: "node24",
  outExtensions: () => ({ js: ".js" }),
  deps: { alwaysBundle: [/.*/], neverBundle: ["@d2lang/d2"] },
  outputOptions: { paths: { "@d2lang/d2": "./d2/dist/node-esm/index.js" } },
  clean: true,
})
