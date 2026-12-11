/**
 * Probe: resolve the DSH skill packages and report what is loadable.
 *
 * Run with the Desktop Electron binary as Node so that ASAR-aware module
 * resolution works:
 *   ELECTRON_RUN_AS_NODE=1 "<DSH_NODE_EXECUTABLE>" probe-skill-registry.mjs
 *
 * Read-only: resolves packages and reads their manifests/exports. It does not
 * mount providers, write files, or touch the profile.
 */
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'

const out = (s) => process.stdout.write(s + '\n')
const anchor = process.env.DSH_INSTALL_DIR
if (!anchor) {
  out('DSH_INSTALL_DIR unset')
  process.exit(2)
}

const require = createRequire(import.meta.url)

function resolvePkg(spec) {
  try {
    const manifest = require.resolve(spec + '/package.json', { paths: [anchor] })
    return path.dirname(manifest)
  } catch (e) {
    out(`MISS ${spec}: ${e.message}`)
    return undefined
  }
}

const targets = ['@deepseek-ai/dsh-skill', '@deepseek-ai/dsh-skill-filesystem', '@deepseek-ai/dsh-tool-skill']
for (const spec of targets) {
  const dir = resolvePkg(spec)
  if (dir === undefined) continue
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
  out(`${spec} v${pkg.version} -> ${dir}`)
  // The provider's default roots decide which directories the panel should see.
  const srcCandidate = path.join(dir, 'src', 'index.ts')
  if (fs.existsSync(srcCandidate)) {
    const src = fs.readFileSync(srcCandidate, 'utf8')
    const rankHits = [...src.matchAll(/^\s*const [A-Z_]*RANK = \d+$/gm)].map((m) => m[0].trim())
    if (rankHits.length > 0) out('  ranks: ' + rankHits.join('; '))
    const fields = [...src.matchAll(/^\s{2}([a-zA-Z]+): z\./gm)].map((m) => m[1])
    if (fields.length > 0) out('  config fields: ' + fields.join(', '))
  }
}
