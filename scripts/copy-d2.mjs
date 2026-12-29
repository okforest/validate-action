// Copies the parts of D2.js the action runs from node_modules into dist/d2/,
// where the bundle imports it (tsdown.config.ts). D2 can't go through the
// bundler: it finds its worker and its WebAssembly by their place next to it.
import { cpSync, rmSync } from "node:fs"
import { fileURLToPath } from "node:url"

const from = new URL("../node_modules/@d2lang/d2/", import.meta.url)
const to = new URL("../dist/d2/", import.meta.url)

rmSync(to, { recursive: true, force: true })
for (const path of [
  "package.json",
  "LICENSE.txt",
  "THIRD_PARTY_NOTICES.txt",
  "dist/node-esm",
  "dist/wasm",
]) {
  cpSync(fileURLToPath(new URL(path, from)), fileURLToPath(new URL(path, to)), { recursive: true })
}
console.log("dist/d2: copied D2.js")
