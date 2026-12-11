/**
 * /api/dsh-skills-mcp route family — the browser half's only data path.
 * Skills CRUD, MCP CRUD, and a one-shot connection test. Every route carries
 * a loopback-only trust fence (plus browser same-origin markers): these
 * endpoints read/write user files and spawn MCP servers, so a LAN-exposed dsh
 * web deployment must not serve them.
 * @module
 */
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver';
import { McpManager } from './mcp.ts';
import { SkillsManager } from './skills.ts';
import type { SkillRegistryLike } from './skills.ts';
export interface RoutesDeps {
    skills: SkillsManager;
    mcp: McpManager;
    /** DSH skill registry; absent when the host does not provide one. */
    registry?: SkillRegistryLike | undefined;
}
/**
 * Build every /api/dsh-skills-mcp route (exact paths).
 * @param deps - skills engine, MCP connection manager, and skill registry.
 * @returns the route registrations.
 */
export declare function makeRoutes(deps: RoutesDeps): {
    routes: WebRoute[];
};
//# sourceMappingURL=routes.d.ts.map