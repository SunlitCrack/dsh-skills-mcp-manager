/**
 * /api/dsh-skills-mcp route family — the browser half's only data path.
 * Skills CRUD, MCP CRUD, and a one-shot connection test. Every route carries
 * a loopback-only trust fence (plus browser same-origin markers): these
 * endpoints read/write user files and spawn MCP servers, so a LAN-exposed dsh
 * web deployment must not serve them.
 * @module
 */

import type { IncomingMessage, ServerResponse } from 'node:http'
import { statSync } from 'node:fs'
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver'
import { McpManager, normalizeMcpServer, readMcpConfig, validateMcpServer, writeMcpConfig } from './mcp.ts'
import { deleteInstruction, listInstructions, projectScopeOf, readInstruction, writeInstruction } from './instructions.ts'
import { SkillsManager } from './skills.ts'
import type { SkillRegistryLike } from './skills.ts'
import { SKILLS_MCP_API } from './protocol.ts'
import type { McpServerConfig } from './protocol.ts'

/** Cap on JSON request bodies (server definitions and import lists are small). */
const MAX_JSON_BODY_BYTES = 1024 * 1024

function isLoopbackRequest(request: IncomingMessage): boolean {
  const address = request.socket.remoteAddress
  if (address !== '127.0.0.1' && address !== '::1' && address !== '::ffff:127.0.0.1') return false
  const host = request.headers.host
  if (typeof host !== 'string') return false
  let hostUrl: URL
  try { hostUrl = new URL('http://' + host) } catch { return false }
  if (hostUrl.hostname !== '127.0.0.1' && hostUrl.hostname !== 'localhost' && hostUrl.hostname !== '[::1]') return false
  if (request.headers['sec-fetch-site'] === 'cross-site') return false
  const origin = request.headers.origin
  if (origin === undefined) return true
  try { return new URL(origin).host === hostUrl.host } catch { return false }
}

function writeJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'referrer-policy': 'no-referrer' })
  res.end(JSON.stringify(body))
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown> | undefined> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    const buffer = chunk as Buffer
    size += buffer.length
    if (size > MAX_JSON_BODY_BYTES) return undefined
    chunks.push(buffer)
  }
  try {
    const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    return typeof parsed === 'object' && parsed !== null ? parsed as Record<string, unknown> : undefined
  } catch {
    return undefined
  }
}

function queryParam(url: URL, name: string): string | undefined {
  const value = url.searchParams.get(name)
  return value === null ? undefined : value
}

export interface RoutesDeps {
  skills: SkillsManager
  mcp: McpManager
  /** DSH skill registry; absent when the host does not provide one. */
  registry?: SkillRegistryLike | undefined
}

/**
 * Reject any `path` that is not an existing regular file, before a route hands
 * it to a filesystem operation.
 *
 * Registry entries can legitimately carry no instruction file, and a resource
 * *directory* must never reach `readSkill` (EISDIR → 500) or `deleteSkill`
 * (recursive removal of a plugin's assets). Returns the path on success, or
 * `null` after writing the 400 response.
 */
function requireSkillFile(res: ServerResponse, body: Record<string, unknown> | undefined): string | null {
  const path = typeof body?.path === 'string' ? body.path : ''
  if (!path) {
    writeJson(res, 400, { ok: false, error: 'path required' })
    return null
  }
  let stat
  try {
    stat = statSync(path)
  } catch {
    writeJson(res, 400, { ok: false, error: 'path does not exist: ' + path })
    return null
  }
  if (!stat.isFile()) {
    writeJson(res, 400, {
      ok: false,
      error: 'not a skill file: ' + path + ' (registered skills without an instruction file cannot be edited here)',
    })
    return null
  }
  return path
}

/**
 * Whether deleting the directory that holds this `SKILL.md` is scoped to one
 * skill.
 *
 * DSH's discovery rules accept a flat `<root>/SKILL.md` as a *file* skill. For
 * that shape `dirname(path)` is the scanned root itself, so a recursive delete
 * would remove every skill under it. The test is therefore positional: the
 * containing directory's name must not be one of the scanned-root names.
 */
function isBundleDirectory(path: string): boolean {
  if (!/(^|[\\/])SKILL\.md$/i.test(path)) return false
  const dir = path.replace(/[\\/]SKILL\.md$/i, '')
  const name = dir.split(/[\\/]/).pop() ?? ''
  if (name === '' || /^[A-Za-z]:$/.test(name)) return false
  // Scanned roots are named `skills`; a skill directory named `skills` would be
  // indistinguishable, and refusing it is far cheaper than deleting a root.
  return name.toLowerCase() !== 'skills'
}


/**
 * Build every /api/dsh-skills-mcp route (exact paths).
 * @param deps - skills engine, MCP connection manager, and skill registry.
 * @returns the route registrations.
 */
export function makeRoutes(deps: RoutesDeps): { routes: WebRoute[] } {
  const { skills, mcp, registry } = deps

  const guard = (req: IncomingMessage, res: ServerResponse, method: string): boolean => {
    if (!isLoopbackRequest(req)) {
      writeJson(res, 403, { ok: false, error: 'forbidden: loopback-only' })
      return false
    }
    if (req.method !== method) {
      writeJson(res, 405, { ok: false, error: 'method not allowed' })
      return false
    }
    return true
  }

  const handle = (method: string, path: string, fn: (req: IncomingMessage, res: ServerResponse, body: Record<string, unknown>, url: URL) => Promise<void>): WebRoute => ({
    kind: 'exact',
    path,
    handler: async (req, res) => {
      if (!guard(req, res, method)) return
      let body: Record<string, unknown> = {}
      if (method === 'POST') {
        const parsed = await readJsonBody(req)
        if (parsed === undefined) { writeJson(res, 400, { ok: false, error: 'invalid or oversized JSON body' }); return }
        body = parsed
      }
      try {
        await fn(req, res, body, new URL(req.url ?? '/', 'http://localhost'))
      } catch (e) {
        writeJson(res, 500, { ok: false, error: String((e as Error)?.message ?? e) })
      }
    },
  })

  const ok = (data: Record<string, unknown> = {}): Record<string, unknown> => ({ ok: true, ...data })

  return {
    routes: [
      // ── skills ───────────────────────────────────────────────────────────
      handle('GET', SKILLS_MCP_API.skills, async (_req, res, _body, url) => {
        const cwd = queryParam(url, 'cwd')
        const scope = projectScopeOf(cwd)
        // A caller that knows the agent scope gets the registry's merged view for
        // that agent. The panel itself has no agent identity, so it receives both
        // planes as separate sections rather than one list pretending to be all.
        const agentScope = queryParam(url, 'scope')
        const sections = agentScope !== undefined
          ? [{ plane: 'deployment' as const, ...(await skills.listEffectiveSkills(registry, cwd, agentScope)) }]
          : await skills.listSections(registry, cwd)
        writeJson(res, 200, ok({
          sections,
          projectRoot: scope?.root,
          markerFound: scope?.markerFound ?? false,
        }))
      }),

      handle('POST', SKILLS_MCP_API.skillRead, async (_req, res, body, _url) => {
        const path = requireSkillFile(res, body)
        if (path === null) return
        const skill = skills.readSkill(path)
        if (skill === null) { writeJson(res, 404, { ok: false, error: 'not a valid skill file: ' + path }); return }
        writeJson(res, 200, ok({ skill }))
      }),

      handle('POST', SKILLS_MCP_API.skillToggle, async (_req, res, body, _url) => {
        const path = requireSkillFile(res, body)
        if (path === null) return
        const enabled = body.enabled === true
        skills.setSkillEnabled(path, enabled)
        writeJson(res, 200, ok({ path, enabled }))
      }),

      handle('POST', SKILLS_MCP_API.skillDelete, async (_req, res, body, _url) => {
        const path = requireSkillFile(res, body)
        if (path === null) return
        const kind = body.kind === 'bundle' ? 'bundle' : 'file'
        // A bundle may only be removed when its directory is named after the
        // skill; otherwise `dirname(path)` could be a scanned root or a plugin's
        // resource directory, and the recursive delete would take everything.
        if (kind === 'bundle' && !isBundleDirectory(path)) {
          writeJson(res, 400, {
            ok: false,
            error: 'refusing to delete: SKILL.md is not inside a directory named after the skill, '
              + 'so removing it would take a whole root with it',
          })
          return
        }
        const removed = skills.deleteSkill(path, kind)
        writeJson(res, 200, ok({ path, removed }))
      }),

      handle('POST', SKILLS_MCP_API.skillScan, async (_req, res, body, _url) => {
        const dir = typeof body?.dir === 'string' ? body.dir : ''
        if (!dir) { writeJson(res, 400, { ok: false, error: 'directory is required' }); return }
        writeJson(res, 200, ok({ items: skills.scanSkills(dir) }))
      }),

      handle('POST', SKILLS_MCP_API.skillImport, async (_req, res, body, _url) => {
        const items = Array.isArray(body?.items) ? body.items as Array<{ sourcePath?: unknown; kind?: unknown }> : []
        if (items.length === 0) { writeJson(res, 400, { ok: false, error: 'nothing selected' }); return }
        const results = skills.importSkills(items.map((it) => ({
          sourcePath: typeof it.sourcePath === 'string' ? it.sourcePath : '',
          kind: it.kind === 'bundle' ? 'bundle' : 'file',
        })))
        writeJson(res, 200, ok({ results }))
      }),

      // ── mcp ──────────────────────────────────────────────────────────────
      handle('GET', SKILLS_MCP_API.mcp, async (_req, res, _body, _url) => {
        const { servers } = readMcpConfig()
        writeJson(res, 200, ok({ servers: mcp.summarize(servers) }))
      }),

      handle('POST', SKILLS_MCP_API.mcpSave, async (_req, res, body, _url) => {
        const server = body?.server as McpServerConfig | undefined
        const err = validateMcpServer(server)
        if (err) { writeJson(res, 400, { ok: false, error: err }); return }
        const normalized = normalizeMcpServer(server as McpServerConfig)
        const data = readMcpConfig()
        const idx = data.servers.findIndex((s) => s.name === normalized.name)
        if (idx >= 0) data.servers[idx] = normalized
        else data.servers.push(normalized)
        writeMcpConfig(data)
        await mcp.sync(data.servers)
        writeJson(res, 200, ok({ server: normalized }))
      }),

      handle('POST', SKILLS_MCP_API.mcpEnabled, async (_req, res, body, _url) => {
        const name = typeof body?.name === 'string' ? body.name : ''
        const enabled = body.enabled === true
        if (!name) { writeJson(res, 400, { ok: false, error: 'name required' }); return }
        const data = readMcpConfig()
        const s = data.servers.find((x) => x.name === name)
        if (s === undefined) { writeJson(res, 404, { ok: false, error: 'server not found: ' + name }); return }
        s.enabled = enabled
        writeMcpConfig(data)
        await mcp.sync(data.servers)
        writeJson(res, 200, ok({ name, enabled }))
      }),

      handle('POST', SKILLS_MCP_API.mcpDelete, async (_req, res, body, _url) => {
        const name = typeof body?.name === 'string' ? body.name : ''
        if (!name) { writeJson(res, 400, { ok: false, error: 'name required' }); return }
        const data = readMcpConfig()
        data.servers = data.servers.filter((x) => x.name !== name)
        writeMcpConfig(data)
        await mcp.sync(data.servers)
        writeJson(res, 200, ok({ name }))
      }),

      handle('POST', SKILLS_MCP_API.mcpTest, async (_req, res, body, _url) => {
        const server = body?.server as McpServerConfig | undefined
        const err = validateMcpServer(server)
        if (err) { writeJson(res, 400, { ok: false, error: err }); return }
        const result = await mcp.testConnect(server as McpServerConfig)
        writeJson(res, 200, ok({ test: result }))
      }),

      // ── instruction files ────────────────────────────────────────────────
      handle('GET', SKILLS_MCP_API.instructions, async (_req, res, _body, url) => {
        const cwd = queryParam(url, 'cwd')
        const scope = projectScopeOf(cwd)
        writeJson(res, 200, ok({
          slots: listInstructions(cwd),
          projectRoot: scope?.root,
          markerFound: scope?.markerFound ?? false,
        }))
      }),

      handle('POST', SKILLS_MCP_API.instructionRead, async (_req, res, body, _url) => {
        const path = typeof body?.path === 'string' ? body.path : ''
        if (path === '') { writeJson(res, 400, { ok: false, error: 'path required' }); return }
        writeJson(res, 200, ok({ file: readInstruction(path, typeof body?.cwd === 'string' ? body.cwd : undefined) }))
      }),

      handle('POST', SKILLS_MCP_API.instructionSave, async (_req, res, body, _url) => {
        const path = typeof body?.path === 'string' ? body.path : ''
        const content = typeof body?.content === 'string' ? body.content : ''
        if (path === '') { writeJson(res, 400, { ok: false, error: 'path required' }); return }
        writeJson(res, 200, ok({ slot: writeInstruction(path, content, typeof body?.cwd === 'string' ? body.cwd : undefined) }))
      }),

      handle('POST', SKILLS_MCP_API.instructionDelete, async (_req, res, body, _url) => {
        const path = typeof body?.path === 'string' ? body.path : ''
        if (path === '') { writeJson(res, 400, { ok: false, error: 'path required' }); return }
        writeJson(res, 200, ok({ slot: deleteInstruction(path, typeof body?.cwd === 'string' ? body.cwd : undefined) }))
      }),
    ],
  }
}
