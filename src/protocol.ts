/**
 * Shared wire contract between the host and browser halves. Types only (no
 * value exports needed by the host side); the API path constants are the one
 * value both halves import so a route rename is a single edit.
 * @module
 */

/**
 * Skill source labels. The first four are the filesystem roots this manager
 * writes to; the rest can only come from the DSH skill registry, which is why
 * the union stays open (`string & {}`).
 */
export type SkillSource =
  | 'project-dsh'
  | 'project-agents'
  | 'user-dsh'
  | 'user-agents'
  | 'custom'
  | 'bundled'
  | 'runtime'
  | (string & {})

/** Skill level, used for grouping in the UI. */
export type SkillLevel = 'project' | 'user'

/**
 * How the skill's instruction file is laid out on disk.
 *
 * - `bundle`    — `<dir>/<name>/SKILL.md`: the file lives inside a directory bundle
 * - `file`      — a flat `<name>.md` at a scanned root
 * - `registered`— no editable instruction file: an in-memory plugin registration,
 *                 or a provider that exposes only a resource directory. The panel
 *                 must not offer enable/delete for this kind.
 */
export type SkillKind = 'bundle' | 'file' | 'registered'

/** One skill as listed in the UI. */
export interface SkillSummary {
  name: string
  description: string
  whenToUse: string
  enabled: boolean
  source: SkillSource
  level: SkillLevel
  kind: SkillKind
  /** Absolute filesystem path of the SKILL.md (bundle) or the .md file. */
  path: string
  /** Provider that owns the winning catalog entry (`filesystem`, `runtime`, …). */
  provider?: string
  /** Whether a model-facing catalog may load it. */
  modelInvocable?: boolean
  /** Whether a human-facing command may load it. */
  userInvocable?: boolean
  /**
   * Present only when an entry lost name resolution. The DSH registry drops
   * losers before returning a snapshot, so this is populated only if a future
   * provider surfaces them; today it is always absent.
   */
  shadowedBy?: string
}

/** Catalog-level facts the UI shows above the list. */
export interface SkillCatalogInfo {
  /**
   * False when at least one root failed discovery. A short list must not be
   * read as "these are all the skills" in that state.
   */
  complete: boolean
  /** Registry providers that answered this lookup. */
  providers: string[]
  /** True when the list came from the DSH registry rather than a direct scan. */
  authoritative: boolean
  /** Why the registry was unavailable, when it was. */
  fallbackReason?: string
  /**
   * Which plane this section describes.
   *
   * - `deployment` — the registry's global layer: providers mounted by the
   *   deployment (bundled plugins, in-memory registrations). This is what the
   *   host-side panel can see reliably.
   * - `agent-roots` — a direct scan of the local skill roots. The agent's own
   *   preset-layer filesystem provider serves these; the host panel cannot
   *   query that layer because it has no agent scope.
   */
  plane: 'deployment' | 'agent-roots'
  /** Local roots that contributed to an `agent-roots` section. */
  roots?: Array<{ path: string; source: string; exists: boolean }>
}

/** One section of the skills panel: a plane plus its rows and provenance. */
export interface SkillSection {
  plane: 'deployment' | 'agent-roots'
  items: SkillSummary[]
  catalog: SkillCatalogInfo
}


/** A skill with its full body, for the detail view. */
export interface SkillDetail {
  name: string
  description: string
  whenToUse: string
  enabled: boolean
  content: string
  path: string
}

/** A candidate skill found by scanning an arbitrary directory. */
export interface ScannedSkill {
  name: string
  description: string
  sourcePath: string
  kind: 'bundle' | 'file'
}
/** One item selected for import. */
export interface ImportItem {
  sourcePath: string
  kind: 'bundle' | 'file'
}

/** Result of importing one skill. */
export interface ImportResult {
  name: string
  ok: boolean
  reason?: string
}

/** MCP transport kinds the manager supports. */
export type McpTransport = 'stdio' | 'streamable-http'

/** One persisted MCP server definition (mirrors ~/.dsh/mcp.json entries). */
export interface McpServerConfig {
  name: string
  transport: McpTransport
  enabled?: boolean
  command?: string
  args?: string[]
  env?: Record<string, string>
  cwd?: string
  url?: string
  headers?: Record<string, string>
}

/** Connection state the manager reports for one server. */
export type McpConnectionStatus = 'connecting' | 'running' | 'failed' | 'stopped'

/** Instruction-file seat shapes (owned by the host module; type-only re-export). */
export type { InstructionSlot, InstructionDetail } from './instructions.ts'

/** One MCP server as returned to the UI (full config + live connection state). */
export interface McpServerSummary extends McpServerConfig {
  status: McpConnectionStatus
  error?: string
}

/** API paths shared by the host routes and the browser api client. */
export const SKILLS_MCP_API = {
  skills: '/api/dsh-skills-mcp/skills',
  skillRead: '/api/dsh-skills-mcp/skills/read',
  skillToggle: '/api/dsh-skills-mcp/skills/toggle',
  skillDelete: '/api/dsh-skills-mcp/skills/delete',
  skillScan: '/api/dsh-skills-mcp/skills/scan',
  skillImport: '/api/dsh-skills-mcp/skills/import',
  mcp: '/api/dsh-skills-mcp/mcp',
  mcpSave: '/api/dsh-skills-mcp/mcp/save',
  mcpEnabled: '/api/dsh-skills-mcp/mcp/enabled',
  mcpDelete: '/api/dsh-skills-mcp/mcp/delete',
  mcpTest: '/api/dsh-skills-mcp/mcp/test',
  instructions: '/api/dsh-skills-mcp/instructions',
  instructionRead: '/api/dsh-skills-mcp/instructions/read',
  instructionSave: '/api/dsh-skills-mcp/instructions/save',
  instructionDelete: '/api/dsh-skills-mcp/instructions/delete',
} as const
