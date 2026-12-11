import { deleteInstruction, listInstructions, projectScopeOf, readInstruction, resolveSlot, writeInstruction } from "./instructions.js";
import z from "schemastery";
import * as mcpClient from "@deepseek-ai/dsh-mcp-client";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
//#region src/mcp.ts
/** Defaults for the mcp-client connection (per-call timeout + reconnect policy). */
const TOOL_CALL_TIMEOUT_MS = 6e4;
const RECONNECT = {
	enabled: true,
	initialDelayMs: 500,
	maxDelayMs: 3e4,
	maxAttempts: 10
};
/** The ~/.dsh/mcp.json path this manager owns. */
function mcpConfigPath() {
	return join(process.env.DSH_HOME || join(homedir(), ".dsh"), "mcp.json");
}
/** Read the persisted servers document (never throws). */
function readMcpConfig() {
	const target = mcpConfigPath();
	try {
		if (!existsSync(target)) return { servers: [] };
		const raw = readFileSync(target, "utf8");
		if (!raw || raw.trim() === "") return { servers: [] };
		const data = JSON.parse(raw);
		return { servers: Array.isArray(data.servers) ? data.servers : [] };
	} catch {
		return { servers: [] };
	}
}
/** Persist the servers document (creating the directory when needed). */
function writeMcpConfig(data) {
	const target = mcpConfigPath();
	mkdirSync(dirname(target), { recursive: true });
	writeFileSync(target, JSON.stringify(data, null, 2), "utf8");
}
/** Validate one server definition; returns an error string, or null when valid. */
function validateMcpServer(server) {
	if (!server || typeof server !== "object") return "server must be an object";
	const s = server;
	const name = s.name;
	if (typeof name !== "string" || !/^[A-Za-z0-9_-]{1,32}$/.test(name)) return "invalid name (1-32 chars of A-Za-z0-9_-)";
	if (s.transport !== "stdio" && s.transport !== "streamable-http") return "transport must be 'stdio' or 'streamable-http'";
	if (s.transport === "stdio" && (typeof s.command !== "string" || s.command.trim() === "")) return "stdio transport requires command";
	if (s.transport === "streamable-http" && (typeof s.url !== "string" || s.url.trim() === "")) return "streamable-http transport requires url";
	return null;
}
/** Normalize a server into its persisted shape (drop transport-irrelevant fields). */
function normalizeMcpServer(server) {
	const normalized = {
		name: server.name,
		transport: server.transport,
		enabled: server.enabled !== false
	};
	if (server.transport === "stdio") {
		normalized.command = server.command;
		normalized.args = Array.isArray(server.args) ? server.args : [];
		normalized.env = server.env && typeof server.env === "object" && !Array.isArray(server.env) ? server.env : {};
		normalized.cwd = server.cwd || "";
	} else {
		normalized.url = server.url;
		normalized.headers = server.headers && typeof server.headers === "object" && !Array.isArray(server.headers) ? server.headers : {};
	}
	return normalized;
}
/** Map a persisted server definition to the mcp-client plugin Config. */
function toMcpClientConfig(s) {
	const base = {
		serverName: s.name,
		toolCallTimeoutMs: TOOL_CALL_TIMEOUT_MS,
		failOnStartupError: true,
		reconnect: RECONNECT
	};
	if (s.transport === "stdio") return {
		...base,
		transport: "stdio",
		command: s.command ?? "",
		args: s.args ?? [],
		env: s.env ?? {},
		cwd: s.cwd ?? ""
	};
	return {
		...base,
		transport: "streamable-http",
		url: s.url ?? "",
		headers: s.headers ?? {}
	};
}
/** Equality for re-connect decisions (config-relevant fields only). */
function configChanged(a, b) {
	return JSON.stringify(normalizeMcpServer(a)) !== JSON.stringify(normalizeMcpServer(b));
}
/**
* Owns the live mcp-client fibers keyed by server name. Loading/disposal is
* effect-safe: dispose() tears every fiber down (disconnect + tool unregister).
*/
var McpManager = class {
	ctx;
	live = /* @__PURE__ */ new Map();
	statuses = /* @__PURE__ */ new Map();
	constructor(ctx) {
		this.ctx = ctx;
	}
	/** Re-read the persisted document and converge the live fiber set onto it. */
	async reload() {
		await this.sync(readMcpConfig().servers);
	}
	/**
	* Converge the live fiber set onto the given enabled server list: dispose
	* removed/changed/disabled servers, then connect newly-enabled ones.
	* @param servers - the complete next server list (enabled flag respected).
	*/
	async sync(servers) {
		const next = /* @__PURE__ */ new Map();
		for (const s of servers) if (s.enabled !== false) next.set(s.name, s);
		for (const [name, entry] of [...this.live]) {
			const target = next.get(name);
			if (target === void 0 || configChanged(entry.config, target)) {
				this.live.delete(name);
				this.statuses.delete(name);
				try {
					await entry.fiber.dispose();
				} catch {}
			}
		}
		for (const [name, cfg] of next) {
			if (this.live.has(name)) continue;
			this.statuses.set(name, { status: "connecting" });
			let fiber;
			try {
				fiber = this.ctx.plugin(mcpClient, toMcpClientConfig(cfg));
			} catch (e) {
				this.statuses.set(name, {
					status: "failed",
					error: String(e?.message ?? e)
				});
				continue;
			}
			this.live.set(name, {
				config: normalizeMcpServer(cfg),
				fiber
			});
			fiber.then(() => {
				this.statuses.set(name, { status: "running" });
			}, (e) => {
				this.live.delete(name);
				this.statuses.set(name, {
					status: "failed",
					error: String(e?.message ?? e)
				});
			});
		}
	}
	/** Stop and dispose every live connection (plugin teardown). */
	async dispose() {
		for (const [name, entry] of [...this.live]) {
			this.live.delete(name);
			this.statuses.delete(name);
			try {
				await entry.fiber.dispose();
			} catch {}
		}
	}
	/**
	* One-shot connection probe for the test button: connect with
	* failOnStartupError so a failure rejects, then always dispose. A server
	* that is already live answers ok immediately — re-testing would collide on
	* its reserved serverName namespace.
	*/
	async testConnect(server) {
		const normalized = normalizeMcpServer(server);
		if (this.live.has(normalized.name)) return { ok: true };
		const fiber = this.ctx.plugin(mcpClient, toMcpClientConfig(normalized));
		try {
			await fiber;
			return { ok: true };
		} catch (e) {
			return {
				ok: false,
				error: String(e?.message ?? e)
			};
		} finally {
			try {
				await fiber.dispose();
			} catch {}
		}
	}
	/** Build the UI summary list (persisted config + live status). */
	summarize(servers) {
		return servers.map((s) => {
			const st = this.statuses.get(s.name);
			const enabled = s.enabled !== false;
			const status = !enabled ? "stopped" : st?.status ?? "connecting";
			return {
				...s,
				enabled,
				status,
				error: st?.error
			};
		});
	}
};
//#endregion
//#region src/protocol.ts
/** API paths shared by the host routes and the browser api client. */
const SKILLS_MCP_API = {
	skills: "/api/dsh-skills-mcp/skills",
	skillRead: "/api/dsh-skills-mcp/skills/read",
	skillToggle: "/api/dsh-skills-mcp/skills/toggle",
	skillDelete: "/api/dsh-skills-mcp/skills/delete",
	skillScan: "/api/dsh-skills-mcp/skills/scan",
	skillImport: "/api/dsh-skills-mcp/skills/import",
	mcp: "/api/dsh-skills-mcp/mcp",
	mcpSave: "/api/dsh-skills-mcp/mcp/save",
	mcpEnabled: "/api/dsh-skills-mcp/mcp/enabled",
	mcpDelete: "/api/dsh-skills-mcp/mcp/delete",
	mcpTest: "/api/dsh-skills-mcp/mcp/test",
	instructions: "/api/dsh-skills-mcp/instructions",
	instructionRead: "/api/dsh-skills-mcp/instructions/read",
	instructionSave: "/api/dsh-skills-mcp/instructions/save",
	instructionDelete: "/api/dsh-skills-mcp/instructions/delete"
};
//#endregion
//#region src/routes.ts
/** Cap on JSON request bodies (server definitions and import lists are small). */
const MAX_JSON_BODY_BYTES = 1024 * 1024;
function isLoopbackRequest(request) {
	const address = request.socket.remoteAddress;
	if (address !== "127.0.0.1" && address !== "::1" && address !== "::ffff:127.0.0.1") return false;
	const host = request.headers.host;
	if (typeof host !== "string") return false;
	let hostUrl;
	try {
		hostUrl = new URL("http://" + host);
	} catch {
		return false;
	}
	if (hostUrl.hostname !== "127.0.0.1" && hostUrl.hostname !== "localhost" && hostUrl.hostname !== "[::1]") return false;
	if (request.headers["sec-fetch-site"] === "cross-site") return false;
	const origin = request.headers.origin;
	if (origin === void 0) return true;
	try {
		return new URL(origin).host === hostUrl.host;
	} catch {
		return false;
	}
}
function writeJson(res, status, body) {
	res.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		"referrer-policy": "no-referrer"
	});
	res.end(JSON.stringify(body));
}
async function readJsonBody(req) {
	const chunks = [];
	let size = 0;
	for await (const chunk of req) {
		const buffer = chunk;
		size += buffer.length;
		if (size > MAX_JSON_BODY_BYTES) return void 0;
		chunks.push(buffer);
	}
	try {
		const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
		return typeof parsed === "object" && parsed !== null ? parsed : void 0;
	} catch {
		return;
	}
}
function queryParam(url, name) {
	const value = url.searchParams.get(name);
	return value === null ? void 0 : value;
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
function requireSkillFile(res, body) {
	const path = typeof body?.path === "string" ? body.path : "";
	if (!path) {
		writeJson(res, 400, {
			ok: false,
			error: "path required"
		});
		return null;
	}
	let stat;
	try {
		stat = statSync(path);
	} catch {
		writeJson(res, 400, {
			ok: false,
			error: "path does not exist: " + path
		});
		return null;
	}
	if (!stat.isFile()) {
		writeJson(res, 400, {
			ok: false,
			error: "not a skill file: " + path + " (registered skills without an instruction file cannot be edited here)"
		});
		return null;
	}
	return path;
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
function isBundleDirectory(path) {
	if (!/(^|[\\/])SKILL\.md$/i.test(path)) return false;
	const name = path.replace(/[\\/]SKILL\.md$/i, "").split(/[\\/]/).pop() ?? "";
	if (name === "" || /^[A-Za-z]:$/.test(name)) return false;
	return name.toLowerCase() !== "skills";
}
/**
* Build every /api/dsh-skills-mcp route (exact paths).
* @param deps - skills engine, MCP connection manager, and skill registry.
* @returns the route registrations.
*/
function makeRoutes(deps) {
	const { skills, mcp, registry } = deps;
	const guard = (req, res, method) => {
		if (!isLoopbackRequest(req)) {
			writeJson(res, 403, {
				ok: false,
				error: "forbidden: loopback-only"
			});
			return false;
		}
		if (req.method !== method) {
			writeJson(res, 405, {
				ok: false,
				error: "method not allowed"
			});
			return false;
		}
		return true;
	};
	const handle = (method, path, fn) => ({
		kind: "exact",
		path,
		handler: async (req, res) => {
			if (!guard(req, res, method)) return;
			let body = {};
			if (method === "POST") {
				const parsed = await readJsonBody(req);
				if (parsed === void 0) {
					writeJson(res, 400, {
						ok: false,
						error: "invalid or oversized JSON body"
					});
					return;
				}
				body = parsed;
			}
			try {
				await fn(req, res, body, new URL(req.url ?? "/", "http://localhost"));
			} catch (e) {
				writeJson(res, 500, {
					ok: false,
					error: String(e?.message ?? e)
				});
			}
		}
	});
	const ok = (data = {}) => ({
		ok: true,
		...data
	});
	return { routes: [
		handle("GET", SKILLS_MCP_API.skills, async (_req, res, _body, url) => {
			const cwd = queryParam(url, "cwd");
			const scope = projectScopeOf(cwd);
			const agentScope = queryParam(url, "scope");
			const sections = agentScope !== void 0 ? [{
				plane: "deployment",
				...await skills.listEffectiveSkills(registry, cwd, agentScope)
			}] : await skills.listSections(registry, cwd);
			writeJson(res, 200, ok({
				sections,
				projectRoot: scope?.root,
				markerFound: scope?.markerFound ?? false
			}));
		}),
		handle("POST", SKILLS_MCP_API.skillRead, async (_req, res, body, _url) => {
			const path = requireSkillFile(res, body);
			if (path === null) return;
			const skill = skills.readSkill(path);
			if (skill === null) {
				writeJson(res, 404, {
					ok: false,
					error: "not a valid skill file: " + path
				});
				return;
			}
			writeJson(res, 200, ok({ skill }));
		}),
		handle("POST", SKILLS_MCP_API.skillToggle, async (_req, res, body, _url) => {
			const path = requireSkillFile(res, body);
			if (path === null) return;
			const enabled = body.enabled === true;
			skills.setSkillEnabled(path, enabled);
			writeJson(res, 200, ok({
				path,
				enabled
			}));
		}),
		handle("POST", SKILLS_MCP_API.skillDelete, async (_req, res, body, _url) => {
			const path = requireSkillFile(res, body);
			if (path === null) return;
			const kind = body.kind === "bundle" ? "bundle" : "file";
			if (kind === "bundle" && !isBundleDirectory(path)) {
				writeJson(res, 400, {
					ok: false,
					error: "refusing to delete: SKILL.md is not inside a directory named after the skill, so removing it would take a whole root with it"
				});
				return;
			}
			const removed = skills.deleteSkill(path, kind);
			writeJson(res, 200, ok({
				path,
				removed
			}));
		}),
		handle("POST", SKILLS_MCP_API.skillScan, async (_req, res, body, _url) => {
			const dir = typeof body?.dir === "string" ? body.dir : "";
			if (!dir) {
				writeJson(res, 400, {
					ok: false,
					error: "directory is required"
				});
				return;
			}
			writeJson(res, 200, ok({ items: skills.scanSkills(dir) }));
		}),
		handle("POST", SKILLS_MCP_API.skillImport, async (_req, res, body, _url) => {
			const items = Array.isArray(body?.items) ? body.items : [];
			if (items.length === 0) {
				writeJson(res, 400, {
					ok: false,
					error: "nothing selected"
				});
				return;
			}
			const results = skills.importSkills(items.map((it) => ({
				sourcePath: typeof it.sourcePath === "string" ? it.sourcePath : "",
				kind: it.kind === "bundle" ? "bundle" : "file"
			})));
			writeJson(res, 200, ok({ results }));
		}),
		handle("GET", SKILLS_MCP_API.mcp, async (_req, res, _body, _url) => {
			const { servers } = readMcpConfig();
			writeJson(res, 200, ok({ servers: mcp.summarize(servers) }));
		}),
		handle("POST", SKILLS_MCP_API.mcpSave, async (_req, res, body, _url) => {
			const server = body?.server;
			const err = validateMcpServer(server);
			if (err) {
				writeJson(res, 400, {
					ok: false,
					error: err
				});
				return;
			}
			const normalized = normalizeMcpServer(server);
			const data = readMcpConfig();
			const idx = data.servers.findIndex((s) => s.name === normalized.name);
			if (idx >= 0) data.servers[idx] = normalized;
			else data.servers.push(normalized);
			writeMcpConfig(data);
			await mcp.sync(data.servers);
			writeJson(res, 200, ok({ server: normalized }));
		}),
		handle("POST", SKILLS_MCP_API.mcpEnabled, async (_req, res, body, _url) => {
			const name = typeof body?.name === "string" ? body.name : "";
			const enabled = body.enabled === true;
			if (!name) {
				writeJson(res, 400, {
					ok: false,
					error: "name required"
				});
				return;
			}
			const data = readMcpConfig();
			const s = data.servers.find((x) => x.name === name);
			if (s === void 0) {
				writeJson(res, 404, {
					ok: false,
					error: "server not found: " + name
				});
				return;
			}
			s.enabled = enabled;
			writeMcpConfig(data);
			await mcp.sync(data.servers);
			writeJson(res, 200, ok({
				name,
				enabled
			}));
		}),
		handle("POST", SKILLS_MCP_API.mcpDelete, async (_req, res, body, _url) => {
			const name = typeof body?.name === "string" ? body.name : "";
			if (!name) {
				writeJson(res, 400, {
					ok: false,
					error: "name required"
				});
				return;
			}
			const data = readMcpConfig();
			data.servers = data.servers.filter((x) => x.name !== name);
			writeMcpConfig(data);
			await mcp.sync(data.servers);
			writeJson(res, 200, ok({ name }));
		}),
		handle("POST", SKILLS_MCP_API.mcpTest, async (_req, res, body, _url) => {
			const server = body?.server;
			const err = validateMcpServer(server);
			if (err) {
				writeJson(res, 400, {
					ok: false,
					error: err
				});
				return;
			}
			const result = await mcp.testConnect(server);
			writeJson(res, 200, ok({ test: result }));
		}),
		handle("GET", SKILLS_MCP_API.instructions, async (_req, res, _body, url) => {
			const cwd = queryParam(url, "cwd");
			const scope = projectScopeOf(cwd);
			writeJson(res, 200, ok({
				slots: listInstructions(cwd),
				projectRoot: scope?.root,
				markerFound: scope?.markerFound ?? false
			}));
		}),
		handle("POST", SKILLS_MCP_API.instructionRead, async (_req, res, body, _url) => {
			const path = typeof body?.path === "string" ? body.path : "";
			if (path === "") {
				writeJson(res, 400, {
					ok: false,
					error: "path required"
				});
				return;
			}
			writeJson(res, 200, ok({ file: readInstruction(path, typeof body?.cwd === "string" ? body.cwd : void 0) }));
		}),
		handle("POST", SKILLS_MCP_API.instructionSave, async (_req, res, body, _url) => {
			const path = typeof body?.path === "string" ? body.path : "";
			const content = typeof body?.content === "string" ? body.content : "";
			if (path === "") {
				writeJson(res, 400, {
					ok: false,
					error: "path required"
				});
				return;
			}
			writeJson(res, 200, ok({ slot: writeInstruction(path, content, typeof body?.cwd === "string" ? body.cwd : void 0) }));
		}),
		handle("POST", SKILLS_MCP_API.instructionDelete, async (_req, res, body, _url) => {
			const path = typeof body?.path === "string" ? body.path : "";
			if (path === "") {
				writeJson(res, 400, {
					ok: false,
					error: "path required"
				});
				return;
			}
			writeJson(res, 200, ok({ slot: deleteInstruction(path, typeof body?.cwd === "string" ? body.cwd : void 0) }));
		})
	] };
}
//#endregion
//#region src/skills.ts
/**
* Skills filesystem engine — scans the four manageable skill roots, parses
* SKILL.md frontmatter, and performs enable/disable (frontmatter rewrite),
* delete, scan-for-import, and import. Runs in the Host process with direct
* node:fs access (a real npm package no longer needs the shell+node hack the
* dynamic plugin used).
* @module
*/
function dshHomeDir() {
	return process.env.DSH_HOME || join(homedir(), ".dsh");
}
function agentsHomeDir() {
	return process.env.DSH_AGENTS_HOME || join(homedir(), ".agents");
}
/** Resolve (and materialize) the user-level skill roots. */
function getRoots() {
	const home = homedir();
	const dshHome = dshHomeDir();
	const agentsHome = agentsHomeDir();
	const userSkillsDir = join(dshHome, "skills");
	mkdirSync(userSkillsDir, { recursive: true });
	return {
		home,
		dshHome,
		agentsHome,
		userSkillsDir,
		agentsSkillsDir: join(agentsHome, "skills")
	};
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
function findProjectRoot(cwd) {
	const start = resolve(cwd ?? process.cwd());
	let dir = start;
	for (let i = 0; i < 100; i++) {
		if (existsSync(join(dir, ".git"))) return dir;
		const parent = dirname(dir);
		if (parent === dir) return start;
		dir = parent;
	}
	return start;
}
function levelOf(source) {
	return source === "project-dsh" || source === "project-agents" ? "project" : "user";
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
function kindOf(path) {
	if (path === void 0 || path === "") return "registered";
	if (!/\.md$/i.test(path)) return "registered";
	return /(^|[\\/])SKILL\.md$/i.test(path) ? "bundle" : "file";
}
function scalarValue(v) {
	if (v === "true" || v === "True" || v === "TRUE") return true;
	if (v === "false" || v === "False" || v === "FALSE") return false;
	if (v === "null" || v === "~") return null;
	if (/^-?\d+$/.test(v)) return parseInt(v, 10);
	return v;
}
function parseBool(v) {
	if (v === true || v === 1 || v === "1") return true;
	if (v === false || v === 0 || v === "0") return false;
	if (typeof v === "string") {
		const s = v.toLowerCase();
		if (s === "true" || s === "yes" || s === "on") return true;
		if (s === "false" || s === "no" || s === "off") return false;
	}
}
/** Parse a YAML-style frontmatter block; null when absent or malformed. */
function parseFrontmatter(raw) {
	const lines = raw.split(/\r?\n/);
	if (lines.length === 0 || lines[0].trim() !== "---") return null;
	let closeIdx = -1;
	for (let i = 1; i < lines.length; i++) if (lines[i].trim() === "---") {
		closeIdx = i;
		break;
	}
	if (closeIdx < 0) return null;
	const data = {};
	for (let i = 1; i < closeIdx; i++) {
		const line = lines[i];
		const colon = line.indexOf(":");
		if (colon < 0) continue;
		const key = line.slice(0, colon).trim();
		let val = line.slice(colon + 1).trim();
		if (val.length >= 2 && (val[0] === "\"" && val[val.length - 1] === "\"" || val[0] === "'" && val[val.length - 1] === "'")) val = val.slice(1, -1);
		data[key] = scalarValue(val);
	}
	return {
		data,
		body: lines.slice(closeIdx + 1).join("\n")
	};
}
/** Parse one skill document; null when it lacks a name/description. */
function parseSkillFile(raw) {
	const fm = parseFrontmatter(raw);
	if (fm === null) return null;
	const name = typeof fm.data.name === "string" ? fm.data.name : "";
	const description = typeof fm.data.description === "string" ? fm.data.description : "";
	if (name === "" || description === "") return null;
	const whenToUse = typeof fm.data.whenToUse === "string" ? fm.data.whenToUse : "";
	const disableModel = parseBool(fm.data["disable-model-invocation"]);
	const userInvocable = parseBool(fm.data["user-invocable"]);
	return {
		name,
		description,
		whenToUse,
		enabled: disableModel !== true && userInvocable !== false,
		content: fm.body.trim()
	};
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
function toggleInvocation(raw, enabled) {
	const eol = raw.includes("\r\n") ? "\r\n" : "\n";
	const lines = raw.split(/\r?\n/);
	if (lines.length === 0 || lines[0].trim() !== "---") return raw;
	let closeIdx = -1;
	for (let i = 1; i < lines.length; i++) if (lines[i].trim() === "---") {
		closeIdx = i;
		break;
	}
	if (closeIdx < 0) return raw;
	const TOP_KEY = /^(disable-model-invocation|user-invocable)[ \t]*:/;
	const keyOf = (line) => {
		const m = line.match(TOP_KEY);
		if (m === null) return void 0;
		return m[1] === "disable-model-invocation" ? "disable" : "user";
	};
	/** Parse the scalar after the colon, ignoring a trailing comment. */
	const valueOf = (line) => {
		const m = line.match(/^[^:]+:[ \t]*([^#\r\n]*)/);
		return m === null ? void 0 : parseBool(m[1].trim());
	};
	const keep = [];
	let sawDisable = false;
	let sawUser = false;
	for (const line of lines.slice(1, closeIdx)) {
		const key = keyOf(line);
		if (key === void 0) {
			keep.push(line);
			continue;
		}
		const value = valueOf(line);
		if (key === "disable") {
			if (sawDisable) continue;
			if (enabled && value === true) continue;
			if (!enabled && value !== true) continue;
			sawDisable = true;
		} else {
			if (sawUser) continue;
			if (enabled && value === false) continue;
			if (!enabled && value !== false) continue;
			sawUser = true;
		}
		keep.push(line);
	}
	if (enabled) {
		if (!(keep.length !== closeIdx - 1)) return raw;
	} else {
		if (!sawDisable) keep.push("disable-model-invocation: true");
		if (!sawUser) keep.push("user-invocable: false");
	}
	return [
		lines[0],
		...keep,
		...lines.slice(closeIdx)
	].join(eol);
}
var SkillsManager = class {
	/** Scan one skill root directory into SkillSummary records. */
	scanRoot(dir, source) {
		const items = [];
		if (!existsSync(dir)) return items;
		let entries;
		try {
			entries = readdirSync(dir, { withFileTypes: true });
		} catch {
			return items;
		}
		for (const entry of entries) {
			const name = entry.name;
			if (!name || name === ".system" || name[0] === ".") continue;
			if (entry.isDirectory()) {
				const mdPath = join(dir, name, "SKILL.md");
				if (!existsSync(mdPath)) continue;
				let raw;
				try {
					raw = readFileSync(mdPath, "utf8");
				} catch {
					continue;
				}
				const parsed = parseSkillFile(raw);
				if (parsed === null) continue;
				items.push({
					...parsed,
					source,
					level: levelOf(source),
					kind: "bundle",
					path: mdPath
				});
			} else if (entry.isFile() && name.endsWith(".md")) {
				const filePath = join(dir, name);
				let raw;
				try {
					raw = readFileSync(filePath, "utf8");
				} catch {
					continue;
				}
				const parsed = parseSkillFile(raw);
				if (parsed === null) continue;
				items.push({
					...parsed,
					source,
					level: levelOf(source),
					kind: "file",
					path: filePath
				});
			}
		}
		return items;
	}
	/** List skills across project and/or user roots, de-duplicated by path. */
	listSkills(cwd) {
		const roots = getRoots();
		const scans = [];
		if (cwd) {
			const projectRoot = findProjectRoot(cwd);
			scans.push({
				path: join(projectRoot, ".dsh", "skills"),
				source: "project-dsh"
			}, {
				path: join(projectRoot, ".agents", "skills"),
				source: "project-agents"
			}, {
				path: roots.userSkillsDir,
				source: "user-dsh"
			}, {
				path: roots.agentsSkillsDir,
				source: "user-agents"
			});
		} else scans.push({
			path: roots.userSkillsDir,
			source: "user-dsh"
		}, {
			path: roots.agentsSkillsDir,
			source: "user-agents"
		});
		const seen = /* @__PURE__ */ new Set();
		const items = [];
		for (const s of scans) for (const it of this.scanRoot(s.path, s.source)) {
			if (seen.has(it.path)) continue;
			seen.add(it.path);
			items.push(it);
		}
		items.sort((a, b) => {
			if (a.level !== b.level) return a.level === "user" ? -1 : 1;
			return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
		});
		return items;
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
	async listSections(registry, cwd) {
		const deployment = await this.listEffectiveSkills(registry, cwd);
		return [{
			plane: "deployment",
			items: deployment.items,
			catalog: {
				...deployment.catalog,
				plane: "deployment"
			}
		}, {
			plane: "agent-roots",
			items: this.listSkills(cwd),
			catalog: {
				complete: true,
				providers: ["filesystem"],
				authoritative: false,
				plane: "agent-roots",
				roots: this.describeRoots(cwd),
				fallbackReason: "直接扫描本机技能根目录；这些技能由各 agent 的 preset 层加载，宿主侧无法按 scope 查询"
			}
		}];
	}
	/** Roots a root scan covers, with whether each exists on this machine. */
	describeRoots(cwd) {
		const roots = getRoots();
		const out = [];
		if (cwd !== void 0) {
			const projectRoot = findProjectRoot(cwd);
			for (const [dir, source] of [[join(projectRoot, ".dsh", "skills"), "project-dsh"], [join(projectRoot, ".agents", "skills"), "project-agents"]]) out.push({
				path: dir,
				source,
				exists: existsSync(dir)
			});
		}
		out.push({
			path: roots.userSkillsDir,
			source: "user-dsh",
			exists: existsSync(roots.userSkillsDir)
		});
		out.push({
			path: roots.agentsSkillsDir,
			source: "user-agents",
			exists: existsSync(roots.agentsSkillsDir)
		});
		return out;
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
	async listEffectiveSkills(registry, cwd, scope) {
		if (registry === void 0) return this.fallbackListing(cwd, "skill registry unavailable");
		let snapshot;
		try {
			const options = {};
			if (cwd !== void 0) options.cwd = cwd;
			if (scope !== void 0) options.scope = scope;
			snapshot = await registry.snapshot(options);
		} catch (e) {
			return this.fallbackListing(cwd, String(e?.message ?? e));
		}
		const items = [];
		const providers = /* @__PURE__ */ new Set();
		for (const entry of snapshot.skills) {
			const provider = entry.provider ?? "unknown";
			providers.add(provider);
			const modelInvocable = entry.invocation?.modelInvocable ?? true;
			const userInvocable = entry.invocation?.userInvocable ?? true;
			const path = entry.path ?? "";
			items.push({
				name: entry.name,
				description: entry.description,
				whenToUse: entry.whenToUse ?? "",
				enabled: modelInvocable && userInvocable,
				source: entry.source ?? "unknown",
				level: levelOf(entry.source ?? "user-dsh"),
				kind: kindOf(path),
				path,
				provider,
				modelInvocable,
				userInvocable
			});
		}
		items.sort((a, b) => {
			if (a.level !== b.level) return a.level === "user" ? -1 : 1;
			return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
		});
		return {
			items,
			catalog: {
				complete: snapshot.complete,
				providers: [...providers].sort(),
				authoritative: scope !== void 0,
				plane: "deployment",
				...scope === void 0 ? { fallbackReason: "未提供 agent scope：仅列出部署级（global 层）提供方，缺少各 preset 的本地发现" } : {}
			}
		};
	}
	/** Root-scan listing used when the registry cannot answer. */
	fallbackListing(cwd, reason) {
		return {
			items: this.listSkills(cwd),
			catalog: {
				complete: false,
				providers: ["filesystem"],
				authoritative: false,
				plane: "agent-roots",
				fallbackReason: reason
			}
		};
	}
	/** Read one skill document (body included). */
	readSkill(path) {
		if (!existsSync(path)) return null;
		const parsed = parseSkillFile(readFileSync(path, "utf8"));
		if (parsed === null) return null;
		return {
			...parsed,
			path
		};
	}
	/** Enable/disable a skill by rewriting its frontmatter invocation flags. */
	setSkillEnabled(path, enabled) {
		writeFileSync(path, toggleInvocation(readFileSync(path, "utf8"), enabled), "utf8");
	}
	/** Delete a skill (the whole bundle directory, or the flat .md file). */
	deleteSkill(path, kind) {
		const target = kind === "bundle" ? dirname(path) : path;
		rmSync(target, {
			recursive: true,
			force: true
		});
		return target;
	}
	/** Scan an arbitrary directory for importable skills. */
	scanSkills(dir) {
		if (!existsSync(dir)) throw new Error("directory not found: " + dir);
		const entries = readdirSync(dir, { withFileTypes: true });
		const items = [];
		for (const entry of entries) {
			const name = entry.name;
			if (!name || name[0] === ".") continue;
			if (entry.isDirectory()) {
				const mdPath = join(dir, name, "SKILL.md");
				if (!existsSync(mdPath)) continue;
				let raw;
				try {
					raw = readFileSync(mdPath, "utf8");
				} catch {
					continue;
				}
				const parsed = parseSkillFile(raw);
				if (parsed !== null) items.push({
					name: parsed.name,
					description: parsed.description,
					sourcePath: join(dir, name),
					kind: "bundle"
				});
			} else if (entry.isFile() && name.endsWith(".md") && name !== "SKILL.md") {
				let raw;
				try {
					raw = readFileSync(join(dir, name), "utf8");
				} catch {
					continue;
				}
				const parsed = parseSkillFile(raw);
				if (parsed !== null) items.push({
					name: parsed.name,
					description: parsed.description,
					sourcePath: join(dir, name),
					kind: "file"
				});
			}
		}
		return items;
	}
	/** Import selected skills into ~/.dsh/skills (skip names that already exist). */
	importSkills(items) {
		const destDir = getRoots().userSkillsDir;
		mkdirSync(destDir, { recursive: true });
		const results = [];
		for (const it of items) {
			const base = join(destDir, it.sourcePath.split(/[\\/]/).pop() || "");
			if (existsSync(base)) {
				results.push({
					name: base,
					ok: false,
					reason: "already exists"
				});
				continue;
			}
			try {
				if (it.kind === "bundle") cpSync(it.sourcePath, base, { recursive: true });
				else copyFileSync(it.sourcePath, base);
				results.push({
					name: base,
					ok: true
				});
			} catch (e) {
				results.push({
					name: base,
					ok: false,
					reason: String(e?.message ?? e)
				});
			}
		}
		return results;
	}
};
//#endregion
//#region src/index.ts
/** Stable cordis plugin name. */
const name = "skills-mcp-manager";
/** Services required before the surfaces can mount. `settings` is
* deliberately absent: the config surface is derived from this plugin's own
* Config schema, so a deployment without it still gets routes + MCP.
*
* `skills` is deliberately absent too. `inject` declares *required*
* dependencies — listing it here would stop the whole panel from mounting in a
* deployment without the skill registry, whereas the panel is still useful
* (MCP, instructions, a four-root scan). The registry is read optionally via
* `ctx.get` instead, and its absence is reported as a non-authoritative list. */
const inject = [
	"webServer",
	"tools",
	"systemPrompt"
];
const Config = z.object({
	enabled: z.boolean().default(true),
	announceToAgent: z.boolean().default(true)
});
const DEFAULT_ENABLED = true;
const DEFAULT_ANNOUNCE = true;
/** Order of the announcement section within the tool-guidance band. */
const SECTION_ORDER = 160;
/** Model-facing announcement: plugin presence, capabilities, and limits. */
const SKILLS_MCP_GUIDANCE = "本机已安装 dsh-skills-mcp-manager 插件（技能与 MCP 管理器）：设置页「Web UI 插件 → 技能与 MCP」。能力：浏览/启用/禁用/删除/导入技能（项目级 .dsh/skills、.agents/skills 与用户级 ~/.dsh/skills、~/.agents/skills）；管理 MCP 服务器（stdio 与 streamable-http）。MCP 是真实连接：启用的服务器经 @deepseek-ai/dsh-mcp-client 真正连接并把工具注册为 mcp__<server>__<tool>，启用/禁用会实际连接/断开。限制：MCP 服务器配置存 ~/.dsh/mcp.json（密码/env 明文、权限 0600 由用户自行保证）；技能启用/禁用通过改写 SKILL.md 前言实现；删除为物理删除，不可恢复。用户提到「技能管理 / 技能导入 / MCP 服务器 / MCP 连接」时即指本插件，请据此协作。";
/**
* Mount the skills engine, MCP manager, routes, and announcement.
* @param ctx - host plugin context carrying settings/webServer/tools/systemPrompt.
* @param config - resolved plugin config (schema defaults applied by the loader).
*/
function apply(ctx, config) {
	let current = () => config ?? {};
	const resolve = () => ({
		enabled: current().enabled ?? DEFAULT_ENABLED,
		announceToAgent: current().announceToAgent ?? DEFAULT_ANNOUNCE
	});
	const skills = new SkillsManager();
	const mcp = new McpManager(ctx);
	const { routes } = makeRoutes({
		skills,
		mcp,
		registry: ctx.get?.("skills") ?? ctx.skills
	});
	let disposeSection;
	let disposeRoutes;
	const sync = () => {
		const value = resolve();
		if (disposeSection !== void 0) {
			disposeSection();
			disposeSection = void 0;
		}
		if (disposeRoutes !== void 0) {
			disposeRoutes();
			disposeRoutes = void 0;
		}
		if (!value.enabled) {
			mcp.dispose();
			return;
		}
		if (value.announceToAgent) disposeSection = ctx.systemPrompt.section({
			name: "plugin:skills-mcp-manager",
			order: SECTION_ORDER,
			text: SKILLS_MCP_GUIDANCE
		});
		disposeRoutes = ctx.effect(() => {
			const disposers = routes.map((route) => ctx.webServer.register(route));
			return () => {
				for (const dispose of disposers) dispose();
			};
		}, "skills-mcp-manager: routes");
		mcp.reload();
	};
	ctx.effect(() => () => {
		mcp.dispose();
	}, "skills-mcp-manager: mcp");
	sync();
}
//#endregion
export { Config, SKILLS_MCP_GUIDANCE, SkillsManager, apply, deleteInstruction, getRoots, inject, listInstructions, makeRoutes, name, readInstruction, resolveSlot, writeInstruction };
