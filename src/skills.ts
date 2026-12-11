/**
 * Skills filesystem engine — scans the four manageable skill roots, parses
 * SKILL.md frontmatter, and performs enable/disable (frontmatter rewrite),
 * delete, scan-for-import, and import. Runs in the Host process with direct
 * node:fs access (a real npm package no longer needs the shell+node hack the
 * dynamic plugin used).
 * @module
 */

import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import type { SkillCatalogInfo, SkillSection, ImportItem, ImportResult, ScannedSkill, SkillDetail, SkillKind, SkillLevel, SkillSource, SkillSummary } from './protocol.ts'

/**
 * The slice of `ctx.skills` this manager consumes.
 *
 * Deliberately structural rather than an import of `@deepseek-ai/dsh-skill`:
 * the registry Service is resolved by the host at runtime, and this manager
 * must keep building when that package is not installed.
 *
 * `scope` is load-bearing, not decorative. The registry merges two distinct
 * planes — a global layer that deployment-level providers write into, and one
 * layer per agent preset — and `snapshot()` only sees the layers its `scope`
 * selects. Omitting it reads the global layer alone, which is exactly the
 * layer where the host's `skill-filesystem` row is disabled (the web-app bundle
 * turns it off so presets own local discovery). A host-side panel that queries
 * without a scope therefore sees *fewer* skills than the agent does, not more.
 */
export interface SkillRegistryLike {
  snapshot(options?: { cwd?: string; scope?: unknown }): Promise<{
    skills: Array<{
      path?: string
      name: string
      description: string
      whenToUse?: string
      invocation?: { modelInvocable: boolean; userInvocable: boolean }
      source?: string
      provider?: string
      resourceBase?: { kind: string; path?: string; url?: string; description?: string }
    }>
    complete: boolean
  }>
  get?(name: string, options?: { cwd?: string; scope?: unknown }): Promise<{ content?: string } | undefined>
}

/** Result of one catalog listing: the rows plus how trustworthy they are. */
export interface SkillListing {
  items: SkillSummary[]
  catalog: SkillCatalogInfo
}


/** User-level skill roots (project roots are derived from the workspace cwd). */
export interface SkillRoots {
  home: string
  dshHome: string
  agentsHome: string
  userSkillsDir: string
  agentsSkillsDir: string
}

function dshHomeDir(): string {
  return process.env.DSH_HOME || join(homedir(), '.dsh')
}
function agentsHomeDir(): string {
  return process.env.DSH_AGENTS_HOME || join(homedir(), '.agents')
}

/** Resolve (and materialize) the user-level skill roots. */
export function getRoots(): SkillRoots {
  const home = homedir()
  const dshHome = dshHomeDir()
  const agentsHome = agentsHomeDir()
  const userSkillsDir = join(dshHome, 'skills')
  mkdirSync(userSkillsDir, { recursive: true })
  return { home, dshHome, agentsHome, userSkillsDir, agentsSkillsDir: join(agentsHome, 'skills') }
}

/**
 * Walk up from cwd to the nearest .git directory (the project root).
 *
 * Mirrors `@deepseek-ai/dsh-skill-filesystem`: when no marker exists all the way
 * up, the kernel takes **cwd itself** as the project root. Returning the drive
 * root instead pointed the project skill roots at `<drive>\.dsh\skills`, so a
 * session inside a project never saw that project's skills.
 * @param cwd - session working directory; defaults to the host process cwd.
 * @returns the project root, or `cwd` when no marker exists.
 */
export function findProjectRoot(cwd?: string): string {
  const start = resolve(cwd ?? process.cwd())
  let dir = start
  for (let i = 0; i < 100; i++) {
    if (existsSync(join(dir, '.git'))) return dir
    const parent = dirname(dir)
    if (parent === dir) return start
    dir = parent
  }
  return start
}

function levelOf(source: SkillSource): SkillLevel {
  return source === 'project-dsh' || source === 'project-agents' ? 'project' : 'user'
}

/**
 * Classify a skill by the file behind it.
 *
 * The registry gives a `path` only when a provider owns a real instruction
 * file. When it is absent, `resourceBase` may still point at a *directory* —
 * that is the skill's resource root, not its instruction file, so it must never
 * become `path`: `deleteSkill` treats `file` as a single file to remove and
 * `bundle` as a directory tree, and pointing either at a resource root would
 * delete a plugin's own assets.
 *
 * The return value also decides whether the panel offers enable/delete, so
 * `registered` (in-memory or resource-root-only skills) is deliberately a
 * separate kind from `valid` file-backed ones.
 */
function kindOf(path: string | undefined): SkillKind {
  if (path === undefined || path === '') return 'registered'
  // A flat `<name>.md` at a scanned root is a file skill; `SKILL.md` only
  // means "bundle" when it sits one level inside a directory named after the
  // skill. A bare `<root>/SKILL.md` is a flat file whose whole name happens to
  // be SKILL.md — deleting it as a bundle would take the entire root with it.
  if (!/\.md$/i.test(path)) return 'registered'
  return /(^|[\\/])SKILL\.md$/i.test(path) ? 'bundle' : 'file'
}

function scalarValue(v: string): unknown {
  if (v === 'true' || v === 'True' || v === 'TRUE') return true
  if (v === 'false' || v === 'False' || v === 'FALSE') return false
  if (v === 'null' || v === '~') return null
  if (/^-?\d+$/.test(v)) return parseInt(v, 10)
  return v
}

function parseBool(v: unknown): boolean | undefined {
  if (v === true || v === 1 || v === '1') return true
  if (v === false || v === 0 || v === '0') return false
  if (typeof v === 'string') {
    const s = v.toLowerCase()
    if (s === 'true' || s === 'yes' || s === 'on') return true
    if (s === 'false' || s === 'no' || s === 'off') return false
  }
  return undefined
}

interface Frontmatter { data: Record<string, unknown>; body: string }

/** Parse a YAML-style frontmatter block; null when absent or malformed. */
function parseFrontmatter(raw: string): Frontmatter | null {
  const lines = raw.split(/\r?\n/)
  if (lines.length === 0 || lines[0].trim() !== '---') return null
  let closeIdx = -1
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') { closeIdx = i; break }
  }
  if (closeIdx < 0) return null
  const data: Record<string, unknown> = {}
  for (let i = 1; i < closeIdx; i++) {
    const line = lines[i]
    const colon = line.indexOf(':')
    if (colon < 0) continue
    const key = line.slice(0, colon).trim()
    let val = line.slice(colon + 1).trim()
    if (val.length >= 2 && ((val[0] === '"' && val[val.length - 1] === '"') || (val[0] === "'" && val[val.length - 1] === "'"))) {
      val = val.slice(1, -1)
    }
    data[key] = scalarValue(val)
  }
  const body = lines.slice(closeIdx + 1).join('\n')
  return { data, body }
}

interface ParsedSkill { name: string; description: string; whenToUse: string; enabled: boolean; content: string }

/** Parse one skill document; null when it lacks a name/description. */
function parseSkillFile(raw: string): ParsedSkill | null {
  const fm = parseFrontmatter(raw)
  if (fm === null) return null
  const name = typeof fm.data.name === 'string' ? fm.data.name : ''
  const description = typeof fm.data.description === 'string' ? fm.data.description : ''
  if (name === '' || description === '') return null
  const whenToUse = typeof fm.data.whenToUse === 'string' ? fm.data.whenToUse : ''
  const disableModel = parseBool(fm.data['disable-model-invocation'])
  const userInvocable = parseBool(fm.data['user-invocable'])
  return {
    name,
    description,
    whenToUse,
    // A skill is enabled only while BOTH surfaces may use it. The two flags are
    // independent exclusions, so either one turning itself off disables the
    // skill: `disable-model-invocation: true` alone (user surface still open)
    // must not read as enabled, which an `||` would wrongly report.
    enabled: (disableModel !== true) && (userInvocable !== false),
    content: fm.body.trim(),
  }
}

/**
 * Rewrite the frontmatter so the skill lands in the requested visibility.
 *
 * Constraints this implementation is held to:
 *   - only the two contract keys are touched; a nested key that happens to share
 *     their name (under `metadata:`, say) is not the skill's own flag and stays;
 *   - line endings, inline comments and the user's own spelling survive, because
 *     toggling is an edit of one flag, not a reformat of the file;
 *   - enabling removes only the exclusions that were actually present, so a
 *     skill intentionally limited to the model surface does not silently gain
 *     the human surface;
 *   - the operation is idempotent: enabling an already-enabled skill returns the
 *     input byte-for-byte.
 */
function toggleInvocation(raw: string, enabled: boolean): string {
  const eol = raw.includes('\r\n') ? '\r\n' : '\n'
  const lines = raw.split(/\r?\n/)
  if (lines.length === 0 || lines[0].trim() !== '---') return raw
  let closeIdx = -1
  for (let i = 1; i < lines.length; i++) { if (lines[i].trim() === '---') { closeIdx = i; break } }
  if (closeIdx < 0) return raw

  // A contract key starts at column 0. `^\s*` would also match a nested key
  // such as `metadata:`'s children and delete a value this file never owned.
  const TOP_KEY = /^(disable-model-invocation|user-invocable)[ \t]*:/
  const keyOf = (line: string): 'disable' | 'user' | undefined => {
    const m = line.match(TOP_KEY)
    if (m === null) return undefined
    return m[1] === 'disable-model-invocation' ? 'disable' : 'user'
  }
  /** Parse the scalar after the colon, ignoring a trailing comment. */
  const valueOf = (line: string): boolean | undefined => {
    const m = line.match(/^[^:]+:[ \t]*([^#\r\n]*)/)
    return m === null ? undefined : parseBool(m[1].trim())
  }

  const keep: string[] = []
  let sawDisable = false
  let sawUser = false
  for (const line of lines.slice(1, closeIdx)) {
    const key = keyOf(line)
    if (key === undefined) { keep.push(line); continue }
    const value = valueOf(line)
    if (key === 'disable') {
      if (sawDisable) continue              // collapse a duplicate key
      if (enabled && value === true) continue   // enable drops the exclusion
      if (!enabled && value !== true) continue  // disable keeps only a real exclusion
      sawDisable = true
    } else {
      if (sawUser) continue
      if (enabled && value === false) continue
      if (!enabled && value !== false) continue
      sawUser = true
    }
    keep.push(line)
  }
  // Enabling removes exclusions; when the file carried none, return the input
  // untouched so the toggle stays byte-identical for an already-enabled skill.
  if (enabled) {
    const removedAnything = keep.length !== closeIdx - 1
    if (!removedAnything) return raw
  } else {
    if (!sawDisable) keep.push('disable-model-invocation: true')
    if (!sawUser) keep.push('user-invocable: false')
  }
  return [lines[0], ...keep, ...lines.slice(closeIdx)].join(eol)
}

export class SkillsManager {
  /** Scan one skill root directory into SkillSummary records. */
  scanRoot(dir: string, source: SkillSource): SkillSummary[] {
    const items: SkillSummary[] = []
    if (!existsSync(dir)) return items
    let entries
    try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return items }
    for (const entry of entries) {
      const name = entry.name
      if (!name || name === '.system' || name[0] === '.') continue
      if (entry.isDirectory()) {
        const mdPath = join(dir, name, 'SKILL.md')
        if (!existsSync(mdPath)) continue
        let raw: string
        try { raw = readFileSync(mdPath, 'utf8') } catch { continue }
        const parsed = parseSkillFile(raw)
        if (parsed === null) continue
        items.push({ ...parsed, source, level: levelOf(source), kind: 'bundle', path: mdPath })
      } else if (entry.isFile() && name.endsWith('.md')) {
        const filePath = join(dir, name)
        let raw: string
        try { raw = readFileSync(filePath, 'utf8') } catch { continue }
        const parsed = parseSkillFile(raw)
        if (parsed === null) continue
        items.push({ ...parsed, source, level: levelOf(source), kind: 'file', path: filePath })
      }
    }
    return items
  }

  /** List skills across project and/or user roots, de-duplicated by path. */
  listSkills(cwd?: string): SkillSummary[] {
    const roots = getRoots()
    const scans: Array<{ path: string; source: SkillSource }> = []
    if (cwd) {
      const projectRoot = findProjectRoot(cwd)
      scans.push(
        { path: join(projectRoot, '.dsh', 'skills'), source: 'project-dsh' },
        { path: join(projectRoot, '.agents', 'skills'), source: 'project-agents' },
        { path: roots.userSkillsDir, source: 'user-dsh' },
        { path: roots.agentsSkillsDir, source: 'user-agents' },
      )
    } else {
      scans.push(
        { path: roots.userSkillsDir, source: 'user-dsh' },
        { path: roots.agentsSkillsDir, source: 'user-agents' },
      )
    }
    const seen = new Set<string>()
    const items: SkillSummary[] = []
    for (const s of scans) {
      for (const it of this.scanRoot(s.path, s.source)) {
        if (seen.has(it.path)) continue
        seen.add(it.path)
        items.push(it)
      }
    }
    items.sort((a, b) => {
      if (a.level !== b.level) return a.level === 'user' ? -1 : 1
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0
    })
    return items
  }

  /**
   * Build both panel sections: what the deployment registered, and what the
   * local skill roots contain.
   *
   * The two planes cannot be merged into one authoritative list. The registry
   * answers per agent scope, and this panel runs in the host process with no
   * agent identity, so an unscoped query sees only the global (deployment)
   * layer. Meanwhile the agent's own filesystem provider lives in its preset
   * layer — the layer a host-side query cannot reach. Listing both, each with
   * its own provenance, is the honest presentation; silently showing one and
   * calling it "everything" is what made the panel wrong before.
   */
  async listSections(registry: SkillRegistryLike | undefined, cwd?: string): Promise<SkillSection[]> {
    const deployment = await this.listEffectiveSkills(registry, cwd)
    return [
      {
        plane: 'deployment',
        items: deployment.items,
        catalog: { ...deployment.catalog, plane: 'deployment' },
      },
      {
        plane: 'agent-roots',
        items: this.listSkills(cwd),
        catalog: {
          // A root scan is complete only for the roots it knows about.
          complete: true,
          providers: ['filesystem'],
          authoritative: false,
          plane: 'agent-roots',
          roots: this.describeRoots(cwd),
          fallbackReason: '直接扫描本机技能根目录；这些技能由各 agent 的 preset 层加载，宿主侧无法按 scope 查询',
        },
      },
    ]
  }

  /** Roots a root scan covers, with whether each exists on this machine. */
  private describeRoots(cwd: string | undefined): Array<{ path: string; source: string; exists: boolean }> {
    const roots = getRoots()
    const out: Array<{ path: string; source: string; exists: boolean }> = []
    if (cwd !== undefined) {
      const projectRoot = findProjectRoot(cwd)
      for (const [dir, source] of [[join(projectRoot, '.dsh', 'skills'), 'project-dsh'], [join(projectRoot, '.agents', 'skills'), 'project-agents']] as const) {
        out.push({ path: dir, source, exists: existsSync(dir) })
      }
    }
    out.push({ path: roots.userSkillsDir, source: 'user-dsh', exists: existsSync(roots.userSkillsDir) })
    out.push({ path: roots.agentsSkillsDir, source: 'user-agents', exists: existsSync(roots.agentsSkillsDir) })
    return out
  }

  /**
   * List the skills the host will actually load, from the DSH skill registry.
   *
   * Pass `scope` whenever the caller knows which agent is asking: without it the
   * registry answers from its global layer only, and in this deployment that
   * layer has no filesystem provider at all (the web-app bundle disables the
   * host row so each preset owns its own local discovery). An unscoped query is
   * therefore reported as *partial*, never as authoritative.
   *
   * Falls back to the root scan when the registry is unavailable, and says so
   * through `catalog.authoritative`, so the UI never presents a scan as if it
   * were the effective set.
   */
  async listEffectiveSkills(registry: SkillRegistryLike | undefined, cwd?: string, scope?: unknown): Promise<SkillListing> {
    if (registry === undefined) return this.fallbackListing(cwd, 'skill registry unavailable')
    let snapshot
    try {
      const options: { cwd?: string; scope?: unknown } = {}
      if (cwd !== undefined) options.cwd = cwd
      if (scope !== undefined) options.scope = scope
      snapshot = await registry.snapshot(options)
    } catch (e) {
      return this.fallbackListing(cwd, String((e as Error)?.message ?? e))
    }

    const items: SkillSummary[] = []
    const providers = new Set<string>()
    for (const entry of snapshot.skills) {
      const provider = entry.provider ?? 'unknown'
      providers.add(provider)
      const modelInvocable = entry.invocation?.modelInvocable ?? true
      const userInvocable = entry.invocation?.userInvocable ?? true
      // Only an instruction file may become `path`. `resourceBase` points at a
      // skill's resource *directory*, and treating it as a file path would let
      // the delete route remove a plugin's own assets.
      const path = entry.path ?? ''
      items.push({
        name: entry.name,
        description: entry.description,
        whenToUse: entry.whenToUse ?? '',
        enabled: modelInvocable && userInvocable,
        source: entry.source ?? 'unknown',
        level: levelOf(entry.source ?? 'user-dsh'),
        kind: kindOf(path),
        path,
        provider,
        modelInvocable,
        userInvocable,
      })
    }
    items.sort((a, b) => {
      if (a.level !== b.level) return a.level === 'user' ? -1 : 1
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0
    })
    return {
      items,
      catalog: {
        complete: snapshot.complete,
        providers: [...providers].sort(),
        // The global layer alone is not the agent's effective set: without a
        // scope this is a deployment-level view, which must not be labelled
        // authoritative.
        authoritative: scope !== undefined,
        plane: 'deployment',
        ...(scope === undefined
          ? { fallbackReason: '未提供 agent scope：仅列出部署级（global 层）提供方，缺少各 preset 的本地发现' }
          : {}),
      },
    }
  }

  /** Root-scan listing used when the registry cannot answer. */
  private fallbackListing(cwd: string | undefined, reason: string): SkillListing {
    return {
      items: this.listSkills(cwd),
      // A four-root scan can never claim completeness: custom dirs, bundled
      // roots and in-memory registrations are all outside it.
      catalog: { complete: false, providers: ['filesystem'], authoritative: false, plane: 'agent-roots', fallbackReason: reason },
    }
  }


  /** Read one skill document (body included). */
  readSkill(path: string): SkillDetail | null {
    if (!existsSync(path)) return null
    const raw = readFileSync(path, 'utf8')
    const parsed = parseSkillFile(raw)
    if (parsed === null) return null
    return { ...parsed, path }
  }

  /** Enable/disable a skill by rewriting its frontmatter invocation flags. */
  setSkillEnabled(path: string, enabled: boolean): void {
    const raw = readFileSync(path, 'utf8')
    const next = toggleInvocation(raw, enabled)
    writeFileSync(path, next, 'utf8')
  }

  /** Delete a skill (the whole bundle directory, or the flat .md file). */
  deleteSkill(path: string, kind: 'bundle' | 'file'): string {
    const target = kind === 'bundle' ? dirname(path) : path
    rmSync(target, { recursive: true, force: true })
    return target
  }

  /** Scan an arbitrary directory for importable skills. */
  scanSkills(dir: string): ScannedSkill[] {
    if (!existsSync(dir)) throw new Error('directory not found: ' + dir)
    const entries = readdirSync(dir, { withFileTypes: true })
    const items: ScannedSkill[] = []
    for (const entry of entries) {
      const name = entry.name
      if (!name || name[0] === '.') continue
      if (entry.isDirectory()) {
        const mdPath = join(dir, name, 'SKILL.md')
        if (!existsSync(mdPath)) continue
        let raw: string
        try { raw = readFileSync(mdPath, 'utf8') } catch { continue }
        const parsed = parseSkillFile(raw)
        if (parsed !== null) items.push({ name: parsed.name, description: parsed.description, sourcePath: join(dir, name), kind: 'bundle' })
      } else if (entry.isFile() && name.endsWith('.md') && name !== 'SKILL.md') {
        let raw: string
        try { raw = readFileSync(join(dir, name), 'utf8') } catch { continue }
        const parsed = parseSkillFile(raw)
        if (parsed !== null) items.push({ name: parsed.name, description: parsed.description, sourcePath: join(dir, name), kind: 'file' })
      }
    }
    return items
  }

  /** Import selected skills into ~/.dsh/skills (skip names that already exist). */
  importSkills(items: ImportItem[]): ImportResult[] {
    const destDir = getRoots().userSkillsDir
    mkdirSync(destDir, { recursive: true })
    const results: ImportResult[] = []
    for (const it of items) {
      const base = join(destDir, it.sourcePath.split(/[\\/]/).pop() || '')
      if (existsSync(base)) {
        results.push({ name: base, ok: false, reason: 'already exists' })
        continue
      }
      try {
        if (it.kind === 'bundle') cpSync(it.sourcePath, base, { recursive: true })
        else copyFileSync(it.sourcePath, base)
        results.push({ name: base, ok: true })
      } catch (e) {
        results.push({ name: base, ok: false, reason: String((e as Error)?.message ?? e) })
      }
    }
    return results
  }
}
