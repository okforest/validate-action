// Writes src/betterleaks-pin.ts from a Betterleaks release's checksums:
// `pnpm pin:betterleaks` for the latest, or `pnpm pin:betterleaks 2.0.3`.
// Unlike D2, Betterleaks isn't an npm package, so no lockfile holds its pin
// and Dependabot can't bump it: the file is committed, and
// .github/workflows/betterleaks.yaml opens an issue when it falls behind.
import { readFileSync, writeFileSync } from "node:fs"

const RELEASES = "https://github.com/betterleaks/betterleaks/releases"

/** Node's `platform-arch`, and the release's archive for it. */
const ARCHIVES = {
  "darwin-arm64": "darwin_arm64.tar.gz",
  "darwin-x64": "darwin_x64.tar.gz",
  "linux-arm64": "linux_arm64.tar.gz",
  "linux-x64": "linux_x64.tar.gz",
  "win32-arm64": "windows_arm64.zip",
  "win32-x64": "windows_x64.zip",
}

export function pinSource(version, checksums) {
  const archives = Object.entries(ARCHIVES).map(([platform, suffix]) => {
    const name = `betterleaks_${version}_${suffix}`
    const sha256 = checksums
      .split("\n")
      .map((line) => line.trim().split(/\s+/))
      .find(([, file]) => file === name)?.[0]
    if (!/^[0-9a-f]{64}$/.test(sha256 ?? "")) throw new Error(`No checksum for ${name}`)
    return `    "${platform}": {
      url: "${RELEASES}/download/v${version}/${name}",
      sha256: "${sha256}",
    },`
  })
  return `// Written by scripts/pin-betterleaks.mjs (\`pnpm pin:betterleaks\`); do not edit by hand.

/** The Betterleaks release the action downloads, and the checksums it must match. */
export const BETTERLEAKS_PIN = {
  version: "${version}",
  archives: {
${archives.join("\n")}
  },
}
`
}

async function get(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  return response
}

if (import.meta.url === `file://${process.argv[1]}`) {
  // The latest release's page redirects to its tag.
  const version =
    process.argv[2]?.replace(/^v/, "") ??
    /\/tag\/v([\d.]+)$/.exec((await get(`${RELEASES}/latest`)).url)?.[1]
  if (!version) throw new Error("Could not find the latest Betterleaks release")
  const checksums = await (await get(`${RELEASES}/download/v${version}/checksums.txt`)).text()
  const target = new URL("../src/betterleaks-pin.ts", import.meta.url)
  const source = pinSource(version, checksums)
  let current = ""
  try {
    current = readFileSync(target, "utf8")
  } catch {}
  if (current === source) {
    console.log(`Betterleaks ${version} is already pinned.`)
  } else {
    writeFileSync(target, source)
    console.log(`src/betterleaks-pin.ts: pinned Betterleaks ${version}`)
  }
}
