/**
 * Skills filesystem engine — scans the four manageable skill roots, parses
 * SKILL.md frontmatter, and performs enable/disable (frontmatter rewrite),
 * delete, scan-for-import, and import. Runs in the Host process with direct
 * node:fs access (a real npm package no longer needs the shell+node hack the
 * dynamic plugin used).
 * @module
 */
import type { SkillCatalogInfo, ImportItem, ImportResult, ScannedSkill, SkillDetail, SkillSource, SkillSummary } from './protocol.ts';
/**
 * The slice of `ctx.skills` this manager consumes.
 *
 * Deliberately structural rather than an import of `@deepseek-ai/dsh-skill`:
 * the registry Service is a peer dependency resolved by the host at runtime,
 * and this manager must keep building when that package is not installed.
 * Only `snapshot()` and `get()` are needed.
 */
export interface SkillRegistryLike {
    snapshot(options?: {
        cwd?: string;
    }): Promise<{
        skills: Array<{
            path?: string;
            name: string;
            description: string;
            whenToUse?: string;
            invocation?: {
                modelInvocable: boolean;
                userInvocable: boolean;
            };
            source?: string;
            provider?: string;
            resourceBase?: {
                kind: string;
                path?: string;
                url?: string;
            };
        }>;
        complete: boolean;
    }>;
    get?(name: string, options?: {
        cwd?: string;
    }): Promise<{
        content?: string;
    } | undefined>;
}
/** Result of one catalog listing: the rows plus how trustworthy they are. */
export interface SkillListing {
    items: SkillSummary[];
    catalog: SkillCatalogInfo;
}
/** User-level skill roots (project roots are derived from the workspace cwd). */
export interface SkillRoots {
    home: string;
    dshHome: string;
    agentsHome: string;
    userSkillsDir: string;
    agentsSkillsDir: string;
}
/** Resolve (and materialize) the user-level skill roots. */
export declare function getRoots(): SkillRoots;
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
export declare function findProjectRoot(cwd?: string): string;
export declare class SkillsManager {
    /** Scan one skill root directory into SkillSummary records. */
    scanRoot(dir: string, source: SkillSource): SkillSummary[];
    /** List skills across project and/or user roots, de-duplicated by path. */
    listSkills(cwd?: string): SkillSummary[];
    /**
     * List the skills the host will actually load, from the DSH skill registry.
     *
     * This is the authoritative view: the registry merges every provider, applies
     * source rank so a shadowed copy never appears, and reports resolved
     * invocation flags. A direct scan of the four roots cannot reproduce that —
     * it would list copies the registry already discarded and would miss skills
     * that come from `customSkillDirs`, bundled roots, or in-memory plugins.
     *
     * Falls back to the root scan when the registry is unavailable, and says so
     * through `catalog.authoritative`, so the UI never presents a scan as if it
     * were the effective set.
     */
    listEffectiveSkills(registry: SkillRegistryLike | undefined, cwd?: string): Promise<SkillListing>;
    /** Root-scan listing used when the registry cannot answer. */
    private fallbackListing;
    /** Read one skill document (body included). */
    readSkill(path: string): SkillDetail | null;
    /** Enable/disable a skill by rewriting its frontmatter invocation flags. */
    setSkillEnabled(path: string, enabled: boolean): void;
    /** Delete a skill (the whole bundle directory, or the flat .md file). */
    deleteSkill(path: string, kind: 'bundle' | 'file'): string;
    /** Scan an arbitrary directory for importable skills. */
    scanSkills(dir: string): ScannedSkill[];
    /** Import selected skills into ~/.dsh/skills (skip names that already exist). */
    importSkills(items: ImportItem[]): ImportResult[];
}
//# sourceMappingURL=skills.d.ts.map