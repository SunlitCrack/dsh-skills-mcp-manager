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
export type SkillSource = 'project-dsh' | 'project-agents' | 'user-dsh' | 'user-agents' | 'custom' | 'bundled' | 'runtime' | (string & {});
/** Skill level, used for grouping in the UI. */
export type SkillLevel = 'project' | 'user';
/** How the skill's file is laid out on disk. `virtual` has no file at all. */
export type SkillKind = 'bundle' | 'file' | 'virtual';
/** One skill as listed in the UI. */
export interface SkillSummary {
    name: string;
    description: string;
    whenToUse: string;
    enabled: boolean;
    source: SkillSource;
    level: SkillLevel;
    kind: SkillKind;
    /** Absolute filesystem path of the SKILL.md (bundle) or the .md file. */
    path: string;
    /** Provider that owns the winning catalog entry (`filesystem`, `runtime`, …). */
    provider?: string;
    /** Whether a model-facing catalog may load it. */
    modelInvocable?: boolean;
    /** Whether a human-facing command may load it. */
    userInvocable?: boolean;
    /**
     * Present only on entries that lost name resolution to a higher-ranked
     * source. The winning entry keeps the bare name; losers carry the note.
     */
    shadowedBy?: string;
}
/** Catalog-level facts the UI shows above the list. */
export interface SkillCatalogInfo {
    /**
     * False when at least one root failed discovery. A short list must not be
     * read as "these are all the skills" in that state.
     */
    complete: boolean;
    /** Registry providers that answered this lookup. */
    providers: string[];
    /** True when the list came from the DSH registry rather than a direct scan. */
    authoritative: boolean;
    /** Why the registry was unavailable, when it was. */
    fallbackReason?: string;
}
/** A skill with its full body, for the detail view. */
export interface SkillDetail {
    name: string;
    description: string;
    whenToUse: string;
    enabled: boolean;
    content: string;
    path: string;
}
/** A candidate skill found by scanning an arbitrary directory. */
export interface ScannedSkill {
    name: string;
    description: string;
    sourcePath: string;
    kind: 'bundle' | 'file';
}
/** One item selected for import. */
export interface ImportItem {
    sourcePath: string;
    kind: 'bundle' | 'file';
}
/** Result of importing one skill. */
export interface ImportResult {
    name: string;
    ok: boolean;
    reason?: string;
}
/** MCP transport kinds the manager supports. */
export type McpTransport = 'stdio' | 'streamable-http';
/** One persisted MCP server definition (mirrors ~/.dsh/mcp.json entries). */
export interface McpServerConfig {
    name: string;
    transport: McpTransport;
    enabled?: boolean;
    command?: string;
    args?: string[];
    env?: Record<string, string>;
    cwd?: string;
    url?: string;
    headers?: Record<string, string>;
}
/** Connection state the manager reports for one server. */
export type McpConnectionStatus = 'connecting' | 'running' | 'failed' | 'stopped';
/** Instruction-file seat shapes (owned by the host module; type-only re-export). */
export type { InstructionSlot, InstructionDetail } from './instructions.ts';
/** One MCP server as returned to the UI (full config + live connection state). */
export interface McpServerSummary extends McpServerConfig {
    status: McpConnectionStatus;
    error?: string;
}
/** API paths shared by the host routes and the browser api client. */
export declare const SKILLS_MCP_API: {
    readonly skills: "/api/dsh-skills-mcp/skills";
    readonly skillRead: "/api/dsh-skills-mcp/skills/read";
    readonly skillToggle: "/api/dsh-skills-mcp/skills/toggle";
    readonly skillDelete: "/api/dsh-skills-mcp/skills/delete";
    readonly skillScan: "/api/dsh-skills-mcp/skills/scan";
    readonly skillImport: "/api/dsh-skills-mcp/skills/import";
    readonly mcp: "/api/dsh-skills-mcp/mcp";
    readonly mcpSave: "/api/dsh-skills-mcp/mcp/save";
    readonly mcpEnabled: "/api/dsh-skills-mcp/mcp/enabled";
    readonly mcpDelete: "/api/dsh-skills-mcp/mcp/delete";
    readonly mcpTest: "/api/dsh-skills-mcp/mcp/test";
    readonly instructions: "/api/dsh-skills-mcp/instructions";
    readonly instructionRead: "/api/dsh-skills-mcp/instructions/read";
    readonly instructionSave: "/api/dsh-skills-mcp/instructions/save";
    readonly instructionDelete: "/api/dsh-skills-mcp/instructions/delete";
};
//# sourceMappingURL=protocol.d.ts.map