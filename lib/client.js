window.__ModuleLoader__.load({
	id: "@sunlitcrack/dsh-skills-mcp-manager",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		var __css = ":root {\n  --smcp-accent: light-dark(#5b5bd6, #8b8bf0);\n  --smcp-accent-soft: light-dark(#5b5bd61a, #8b8bf029);\n  --smcp-blue: light-dark(#2f6fed, #7aa2ff);\n  --smcp-blue-soft: light-dark(#2f6fed1f, #7aa2ff29);\n  --smcp-amber: light-dark(#b3701a, #e0a94a);\n  --smcp-amber-soft: light-dark(#b3701a1f, #e0a94a29);\n  --smcp-ok: light-dark(#2f9e63, #5bd08a);\n  --smcp-ok-soft: light-dark(#2f9e631f, #5bd08a29);\n  --smcp-danger: light-dark(#d93a40, #ff6b6f);\n  --smcp-danger-soft: light-dark(#d93a401a, #ff6b6f29);\n  --smcp-line: light-dark(#14141e1a, #ffffff1f);\n  --smcp-line-soft: light-dark(#14141e0f, #ffffff12);\n  --smcp-line-strong: light-dark(#14141e2e, #fff3);\n  --smcp-fill: light-dark(#14141e06, #ffffff09);\n  --smcp-fill-hover: light-dark(#14141e0d, #ffffff0f);\n  --smcp-radius: 11px;\n}\n\n.Q-kOOW_card {\n  border: 1px solid var(--smcp-line);\n  background: var(--smcp-fill);\n  color-scheme: light dark;\n  border-radius: 14px;\n  list-style: none;\n  overflow: hidden;\n}\n\n.Q-kOOW_header {\n  width: 100%;\n  color: inherit;\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n  background: none;\n  border: 0;\n  justify-content: space-between;\n  align-items: center;\n  gap: 10px;\n  padding: 13px 16px;\n  display: flex;\n}\n\n.Q-kOOW_header:hover {\n  background: var(--smcp-fill-hover);\n}\n\n.Q-kOOW_headText {\n  flex-direction: column;\n  gap: 3px;\n  min-width: 0;\n  display: flex;\n}\n\n.Q-kOOW_name {\n  color: inherit;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-weight: 600;\n  overflow: hidden;\n}\n\n.Q-kOOW_description {\n  color: color-mix(in srgb, currentColor 62%, transparent);\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-size: 12px;\n  line-height: 1.35;\n  overflow: hidden;\n}\n\n.Q-kOOW_chevron, .Q-kOOW_chevronOpen {\n  color: color-mix(in srgb, currentColor 55%, transparent);\n  flex: none;\n  font-size: 13px;\n  transition: transform .12s;\n}\n\n.Q-kOOW_chevronOpen {\n  transform: rotate(180deg);\n}\n\n.Q-kOOW_body {\n  border-top: 1px solid var(--smcp-line-soft);\n  color-scheme: light dark;\n  flex-direction: column;\n  gap: 16px;\n  padding: 16px;\n  display: flex;\n}\n\n.Q-kOOW_notExposed, .Q-kOOW_readOnly, .Q-kOOW_note {\n  color: color-mix(in srgb, currentColor 62%, transparent);\n  font-size: 12px;\n}\n\n.Q-kOOW_error {\n  color: var(--smcp-danger);\n  font-size: 12px;\n}\n\n.Q-kOOW_config {\n  flex-direction: column;\n  gap: 10px;\n  display: flex;\n}\n\n.Q-kOOW_field {\n  flex-direction: column;\n  gap: 3px;\n  display: flex;\n}\n\n.Q-kOOW_toggle {\n  cursor: pointer;\n  align-items: center;\n  gap: 8px;\n  display: flex;\n}\n\n.Q-kOOW_toggle input {\n  cursor: pointer;\n  accent-color: var(--smcp-accent);\n}\n\n.Q-kOOW_toggleLabel {\n  font-size: 13px;\n  font-weight: 600;\n}\n\n.Q-kOOW_hint {\n  color: color-mix(in srgb, currentColor 62%, transparent);\n  margin: 0;\n  font-size: 12px;\n}\n\n.Q-kOOW_sectionPage {\n  color-scheme: light dark;\n  flex-direction: column;\n  gap: 12px;\n  display: flex;\n}\n\n.Q-kOOW_pageHeading {\n  letter-spacing: -.01em;\n  margin: 0;\n  font-size: 18px;\n  font-weight: 650;\n}\n\n.Q-kOOW_pageIntro {\n  color: color-mix(in srgb, currentColor 62%, transparent);\n  margin: 0;\n  font-size: 12.5px;\n}\n\n.Q-kOOW_manager {\n  color-scheme: light dark;\n  flex-direction: column;\n  gap: 14px;\n  display: flex;\n}\n\n.Q-kOOW_tabs {\n  border: 1px solid var(--smcp-line);\n  background: var(--smcp-fill);\n  border-radius: 12px;\n  gap: 6px;\n  width: fit-content;\n  padding: 4px;\n  display: flex;\n}\n\n.Q-kOOW_tab, .Q-kOOW_tabActive {\n  cursor: pointer;\n  font: inherit;\n  color: color-mix(in srgb, currentColor 62%, transparent);\n  background: none;\n  border: none;\n  border-radius: 9px;\n  padding: 6px 16px;\n  font-size: 13px;\n  transition: background .12s, color .12s;\n}\n\n.Q-kOOW_tab:hover {\n  color: inherit;\n}\n\n.Q-kOOW_tabActive {\n  color: inherit;\n  background: light-dark(#fff, #ffffff1a);\n  font-weight: 600;\n  box-shadow: 0 1px 2px #14141e1a;\n}\n\n.Q-kOOW_disabledBanner {\n  border: 1px solid color-mix(in srgb, var(--smcp-danger) 45%, transparent);\n  color: var(--smcp-danger);\n  border-radius: 10px;\n  margin: 0;\n  padding: 9px 12px;\n  font-size: 12px;\n}\n\n.Q-kOOW_panel {\n  flex-direction: column;\n  gap: 20px;\n  display: flex;\n}\n\n.Q-kOOW_section {\n  flex-direction: column;\n  gap: 10px;\n  display: flex;\n}\n\n.Q-kOOW_h {\n  margin: 0;\n  font-size: 14px;\n  font-weight: 650;\n}\n\n.Q-kOOW_hGrow {\n  flex: auto;\n  margin: 0;\n  font-size: 14px;\n  font-weight: 650;\n}\n\n.Q-kOOW_inline {\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n  display: flex;\n}\n\n.Q-kOOW_group {\n  align-items: center;\n  gap: 9px;\n  margin: 12px 0 2px;\n  display: flex;\n}\n\n.Q-kOOW_groupName {\n  color: color-mix(in srgb, currentColor 62%, transparent);\n  letter-spacing: .03em;\n  font-size: 11.5px;\n  font-weight: 650;\n}\n\n.Q-kOOW_count {\n  color: color-mix(in srgb, currentColor 62%, transparent);\n  background: var(--smcp-fill);\n  border: 1px solid var(--smcp-line-soft);\n  border-radius: 999px;\n  padding: 1px 7px;\n  font-size: 11px;\n}\n\n.Q-kOOW_groupLine {\n  background: var(--smcp-line-soft);\n  flex: auto;\n  height: 1px;\n}\n\n.Q-kOOW_groupH {\n  margin: 10px 0 0;\n  font-size: 13px;\n  font-weight: 650;\n}\n\n.Q-kOOW_rowList {\n  flex-direction: column;\n  gap: 8px;\n  display: flex;\n}\n\n.Q-kOOW_row {\n  border: 1px solid var(--smcp-line);\n  border-radius: var(--smcp-radius);\n  background: var(--smcp-fill);\n  align-items: center;\n  gap: 12px;\n  padding: 11px 13px;\n  transition: border-color .12s, background .12s, box-shadow .12s, transform .12s;\n  display: flex;\n}\n\n.Q-kOOW_row:hover {\n  border-color: var(--smcp-line-strong);\n  transform: translateY(-1px);\n  box-shadow: 0 2px 8px light-dark(#14141e12, #00000059);\n}\n\n.Q-kOOW_row + .Q-kOOW_row, .Q-kOOW_row + .Q-kOOW_detail, .Q-kOOW_detail + .Q-kOOW_row {\n  margin-top: 8px;\n}\n\n.Q-kOOW_main {\n  flex: auto;\n  min-width: 0;\n}\n\n.Q-kOOW_desc {\n  color: color-mix(in srgb, currentColor 62%, transparent);\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  margin-top: 2px;\n  font-size: 12px;\n  overflow: hidden;\n}\n\n.Q-kOOW_iconSlot {\n  letter-spacing: .02em;\n  text-transform: uppercase;\n  border-radius: 9px;\n  flex: none;\n  place-items: center;\n  width: 34px;\n  height: 34px;\n  font-size: 12px;\n  font-weight: 700;\n  display: grid;\n}\n\n.Q-kOOW_icoSkill {\n  background: var(--smcp-accent-soft);\n  color: var(--smcp-accent);\n}\n\n.Q-kOOW_icoMcp {\n  background: var(--smcp-blue-soft);\n  color: var(--smcp-blue);\n}\n\n.Q-kOOW_icoIns {\n  background: var(--smcp-amber-soft);\n  color: var(--smcp-amber);\n}\n\n.Q-kOOW_badge {\n  background: var(--smcp-fill);\n  border: 1px solid var(--smcp-line-soft);\n  color: color-mix(in srgb, currentColor 62%, transparent);\n  white-space: nowrap;\n  border-radius: 999px;\n  padding: 2.5px 9px;\n  font-size: 11px;\n}\n\n.Q-kOOW_badgeOk {\n  background: var(--smcp-ok-soft);\n  color: var(--smcp-ok);\n  border-color: #0000;\n  font-weight: 600;\n}\n\n.Q-kOOW_badgeDim {\n  background: none;\n  border-style: dashed;\n}\n\n.Q-kOOW_badgeWarn {\n  background: var(--smcp-amber-soft);\n  color: var(--smcp-amber);\n  border-color: #0000;\n  font-weight: 600;\n}\n\n.Q-kOOW_status {\n  background: var(--smcp-fill);\n  border: 1px solid var(--smcp-line-soft);\n  color: color-mix(in srgb, currentColor 62%, transparent);\n  white-space: nowrap;\n  border-radius: 999px;\n  padding: 2px 8px;\n  font-size: 11px;\n}\n\n.Q-kOOW_switch {\n  cursor: pointer;\n  background: color-mix(in srgb, currentColor 32%, transparent);\n  border: 0;\n  border-radius: 999px;\n  flex: none;\n  width: 36px;\n  height: 20px;\n  padding: 0;\n  transition: background .15s;\n  position: relative;\n}\n\n.Q-kOOW_switch:after {\n  content: \"\";\n  background: light-dark(#fff, #f2f2f5);\n  border-radius: 50%;\n  width: 16px;\n  height: 16px;\n  transition: left .15s;\n  position: absolute;\n  top: 2px;\n  left: 2px;\n}\n\n.Q-kOOW_switchOn {\n  background: var(--smcp-accent);\n}\n\n.Q-kOOW_switchOn:after {\n  left: 18px;\n}\n\n.Q-kOOW_switch:disabled {\n  opacity: .5;\n  cursor: default;\n}\n\n.Q-kOOW_btn {\n  font: inherit;\n  border: 1px solid var(--smcp-line-strong);\n  background: var(--smcp-fill);\n  color: inherit;\n  cursor: pointer;\n  white-space: nowrap;\n  border-radius: 8px;\n  padding: 5px 11px;\n  font-size: 12px;\n  font-weight: 500;\n  transition: background .12s, border-color .12s, opacity .12s;\n}\n\n.Q-kOOW_btn:hover {\n  background: var(--smcp-fill-hover);\n}\n\n.Q-kOOW_btn:disabled {\n  opacity: .5;\n  cursor: default;\n}\n\n.Q-kOOW_btnActive {\n  background: var(--smcp-fill-hover);\n}\n\n.Q-kOOW_btnPrimary {\n  background: var(--smcp-accent);\n  border-color: var(--smcp-accent);\n  color: #fff;\n  font-weight: 600;\n}\n\n.Q-kOOW_btnPrimary:hover {\n  filter: brightness(1.06);\n}\n\n.Q-kOOW_btnDanger {\n  color: var(--smcp-danger);\n  opacity: .72;\n  background: none;\n  border-color: #0000;\n}\n\n.Q-kOOW_btnDanger:hover {\n  opacity: 1;\n  background: var(--smcp-danger-soft);\n}\n\n.Q-kOOW_btnDanger:disabled {\n  opacity: .4;\n}\n\n.Q-kOOW_detail {\n  border: 1px solid var(--smcp-line-soft);\n  border-radius: var(--smcp-radius);\n  background: var(--smcp-fill);\n  margin: 0;\n  padding: 12px 14px;\n}\n\n.Q-kOOW_pre {\n  border: 1px solid var(--smcp-line-soft);\n  white-space: pre-wrap;\n  word-break: break-word;\n  background: light-dark(#14141e08, #00000040);\n  border-radius: 9px;\n  max-height: 320px;\n  margin: 8px 0 0;\n  padding: 12px;\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n  font-size: 12px;\n  line-height: 1.65;\n  overflow: auto;\n}\n\n.Q-kOOW_scanList {\n  flex-direction: column;\n  gap: 8px;\n  display: flex;\n}\n\n.Q-kOOW_input, .Q-kOOW_inputGrow, .Q-kOOW_inputMono {\n  font: inherit;\n  border: 1px solid var(--smcp-line-strong);\n  background: var(--smcp-fill);\n  color: inherit;\n  box-sizing: border-box;\n  border-radius: 9px;\n  width: 100%;\n  padding: 7px 10px;\n  font-size: 13px;\n}\n\n.Q-kOOW_input:focus, .Q-kOOW_inputGrow:focus, .Q-kOOW_inputMono:focus {\n  border-color: var(--smcp-accent);\n  box-shadow: 0 0 0 3px var(--smcp-accent-soft);\n  outline: none;\n}\n\n.Q-kOOW_inputGrow {\n  flex: auto;\n  width: auto;\n  min-width: 240px;\n}\n\n.Q-kOOW_inputMono {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n}\n\n.Q-kOOW_filterSelect {\n  font: inherit;\n  border: 1px solid var(--smcp-line-strong);\n  background: var(--smcp-fill);\n  color: inherit;\n  border-radius: 9px;\n  flex: none;\n  width: auto;\n  padding: 7px 10px;\n  font-size: 13px;\n}\n\ntextarea.Q-kOOW_input {\n  resize: vertical;\n}\n\n.Q-kOOW_form {\n  flex-direction: column;\n  gap: 10px;\n  display: flex;\n}\n\n.Q-kOOW_fieldLabel {\n  flex-direction: column;\n  gap: 4px;\n  display: flex;\n}\n\n.Q-kOOW_fieldName {\n  color: color-mix(in srgb, currentColor 62%, transparent);\n  font-size: 12px;\n}\n";
		var __cssTagId = "@sunlitcrack/dsh-skills-mcp-manager/style.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(__cssTagId) + "]") === null) {
		  var __cssTag = document.createElement("style");
		  __cssTag.dataset.plugin = "@sunlitcrack/dsh-skills-mcp-manager";
		  __cssTag.dataset.pluginCss = __cssTagId;
		  __cssTag.textContent = __css;
		  document.head.appendChild(__cssTag);
		}
		
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/locales.ts
		/** Simplified Chinese dictionary (the key-set source of truth). */
		const zh = {
			title: "技能与 MCP",
			description: "管理技能与 MCP 服务器（MCP 为真实连接）。",
			expand: "展开",
			collapse: "收起",
			notExposed: "当前部署未向此客户端提供该插件的设置命名空间。",
			readOnly: "设置文档为只读，无法保存更改。",
			unsaved: "未保存",
			discard: "放弃更改",
			save: "保存",
			saving: "保存中…",
			saveFailed: "保存未成功，请重试。",
			inherit: "继承",
			overridden: "已覆盖",
			reset: "重置",
			invalid: "输入无效",
			enabled: "启用插件",
			enabledHint: "关闭后，路由与 MCP 连接会全部停止。",
			announce: "向 Agent 公告",
			announceHint: "在系统提示中向每个 Agent 说明本插件的存在与能力。",
			on: "开",
			off: "关"
		};
		/** English dictionary, checked complete against the zh key set. */
		const en = {
			title: "Skills & MCP",
			description: "Manage skills and MCP servers (MCP connects for real).",
			expand: "Show",
			collapse: "Hide",
			notExposed: "This deployment does not expose the plugin settings namespace to this client.",
			readOnly: "The settings document is read-only; changes cannot be saved.",
			unsaved: "Unsaved",
			discard: "Discard",
			save: "Save",
			saving: "Saving…",
			saveFailed: "The save did not land; please retry.",
			inherit: "Inherit",
			overridden: "Overridden",
			reset: "Reset",
			invalid: "Invalid",
			enabled: "Enable plugin",
			enabledHint: "When off, routes and MCP connections all stop.",
			announce: "Announce to agent",
			announceHint: "Describe this plugin and its capabilities in every agent system prompt.",
			on: "On",
			off: "Off"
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
		//#region src/client/api.ts
		/**
		* Browser-side API client for the /api/dsh-skills-mcp route family. The only
		* data path the card components use — plain fetch, same origin.
		*/
		/** Error carrying the route's JSON error message. */
		var SkillsMcpApiError = class extends Error {
			constructor(message) {
				super(message);
				this.name = "SkillsMcpApiError";
			}
		};
		async function readJson(response) {
			let body;
			try {
				body = await response.json();
			} catch {
				throw new SkillsMcpApiError("HTTP " + response.status + ": invalid JSON response");
			}
			if (!response.ok) throw new SkillsMcpApiError(typeof body === "object" && body !== null && typeof body.error === "string" ? body.error : "HTTP " + response.status);
			return body;
		}
		async function post(path, payload) {
			return readJson(await fetch(path, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(payload)
			}));
		}
		async function get(path) {
			return readJson(await fetch(path));
		}
		/** The browser half's only data entry point. */
		var SkillsMcpApi = class {
			async listSkills(cwd) {
				const q = cwd ? "?cwd=" + encodeURIComponent(cwd) : "";
				const body = await get(SKILLS_MCP_API.skills + q);
				return {
					sections: body.sections ?? [],
					projectRoot: body.projectRoot ?? "",
					markerFound: body.markerFound ?? false
				};
			}
			async readSkill(path) {
				return (await post(SKILLS_MCP_API.skillRead, { path })).skill;
			}
			async toggleSkill(path, enabled) {
				await post(SKILLS_MCP_API.skillToggle, {
					path,
					enabled
				});
			}
			async deleteSkill(path, kind) {
				await post(SKILLS_MCP_API.skillDelete, {
					path,
					kind
				});
			}
			async scanSkills(dir) {
				return (await post(SKILLS_MCP_API.skillScan, { dir })).items;
			}
			async importSkills(items) {
				return (await post(SKILLS_MCP_API.skillImport, { items })).results;
			}
			async listMcp() {
				return (await get(SKILLS_MCP_API.mcp)).servers;
			}
			async saveMcp(server) {
				await post(SKILLS_MCP_API.mcpSave, { server });
			}
			async setMcpEnabled(name, enabled) {
				await post(SKILLS_MCP_API.mcpEnabled, {
					name,
					enabled
				});
			}
			async deleteMcp(name) {
				await post(SKILLS_MCP_API.mcpDelete, { name });
			}
			async testMcp(server) {
				return (await post(SKILLS_MCP_API.mcpTest, { server })).test;
			}
			/** Every instruction-file seat the harness would consider for this workspace. */
			async listInstructions(cwd) {
				const q = cwd ? "?cwd=" + encodeURIComponent(cwd) : "";
				const body = await get(SKILLS_MCP_API.instructions + q);
				return {
					slots: body.slots,
					projectRoot: body.projectRoot ?? "",
					markerFound: body.markerFound ?? false
				};
			}
			async readInstruction(path, cwd) {
				return (await post(SKILLS_MCP_API.instructionRead, {
					path,
					cwd
				})).file;
			}
			async saveInstruction(path, content, cwd) {
				return (await post(SKILLS_MCP_API.instructionSave, {
					path,
					content,
					cwd
				})).slot;
			}
			async deleteInstruction(path, cwd) {
				await post(SKILLS_MCP_API.instructionDelete, {
					path,
					cwd
				});
			}
		};
		//#endregion
		//#region src/client/settings-card.module.css
		var settings_card_module_default = {
			"badge": "Q-kOOW_badge",
			"badgeDim": "Q-kOOW_badgeDim",
			"badgeOk": "Q-kOOW_badgeOk",
			"badgeWarn": "Q-kOOW_badgeWarn",
			"body": "Q-kOOW_body",
			"btn": "Q-kOOW_btn",
			"btnActive": "Q-kOOW_btnActive",
			"btnDanger": "Q-kOOW_btnDanger",
			"btnPrimary": "Q-kOOW_btnPrimary",
			"card": "Q-kOOW_card",
			"chevron": "Q-kOOW_chevron",
			"chevronOpen": "Q-kOOW_chevronOpen",
			"config": "Q-kOOW_config",
			"count": "Q-kOOW_count",
			"desc": "Q-kOOW_desc",
			"description": "Q-kOOW_description",
			"detail": "Q-kOOW_detail",
			"disabledBanner": "Q-kOOW_disabledBanner",
			"error": "Q-kOOW_error",
			"field": "Q-kOOW_field",
			"fieldLabel": "Q-kOOW_fieldLabel",
			"fieldName": "Q-kOOW_fieldName",
			"filterSelect": "Q-kOOW_filterSelect",
			"form": "Q-kOOW_form",
			"group": "Q-kOOW_group",
			"groupH": "Q-kOOW_groupH",
			"groupLine": "Q-kOOW_groupLine",
			"groupName": "Q-kOOW_groupName",
			"h": "Q-kOOW_h",
			"header": "Q-kOOW_header",
			"headText": "Q-kOOW_headText",
			"hGrow": "Q-kOOW_hGrow",
			"hint": "Q-kOOW_hint",
			"icoIns": "Q-kOOW_icoIns",
			"icoMcp": "Q-kOOW_icoMcp",
			"iconSlot": "Q-kOOW_iconSlot",
			"icoSkill": "Q-kOOW_icoSkill",
			"inline": "Q-kOOW_inline",
			"input": "Q-kOOW_input",
			"inputGrow": "Q-kOOW_inputGrow",
			"inputMono": "Q-kOOW_inputMono",
			"main": "Q-kOOW_main",
			"manager": "Q-kOOW_manager",
			"name": "Q-kOOW_name",
			"note": "Q-kOOW_note",
			"notExposed": "Q-kOOW_notExposed",
			"pageHeading": "Q-kOOW_pageHeading",
			"pageIntro": "Q-kOOW_pageIntro",
			"panel": "Q-kOOW_panel",
			"pre": "Q-kOOW_pre",
			"readOnly": "Q-kOOW_readOnly",
			"row": "Q-kOOW_row",
			"rowList": "Q-kOOW_rowList",
			"scanList": "Q-kOOW_scanList",
			"section": "Q-kOOW_section",
			"sectionPage": "Q-kOOW_sectionPage",
			"status": "Q-kOOW_status",
			"switch": "Q-kOOW_switch",
			"switchOn": "Q-kOOW_switchOn",
			"tab": "Q-kOOW_tab",
			"tabActive": "Q-kOOW_tabActive",
			"tabs": "Q-kOOW_tabs",
			"toggle": "Q-kOOW_toggle",
			"toggleLabel": "Q-kOOW_toggleLabel"
		};
		//#endregion
		//#region src/client/manager.tsx
		/**
		* The skills + MCP management UI rendered inside the settings card. Pure
		* React (no framework services): every data access goes through SkillsMcpApi,
		* which fetches the /api/dsh-skills-mcp routes. Inline Chinese copy mirrors
		* the original dynamic plugin; the card chrome above stays bilingual.
		*/
		/** Stateless fetch client (created once per module). */
		const api = new SkillsMcpApi();
		function sourceLabel(source) {
			if (source === "project-dsh") return ".dsh/skills";
			if (source === "project-agents") return ".agents/skills";
			if (source === "user-dsh") return "~/.dsh/skills";
			if (source === "user-agents") return "~/.agents/skills";
			if (source === "custom") return "customSkillDirs";
			if (source === "bundled") return "内置根";
			if (source === "runtime") return "插件内嵌";
			return source;
		}
		/**
		* Two-letter slot text for a row's icon badge. Dotted / dashed names give the
		* initials of their first two segments (`AGENTS.local.md` → `AL`), a plain name
		* gives its first two characters (`k8s-fta-skill` → `K8`), and a CJK name gives
		* its first glyph.
		*/
		function slotText(name) {
			const base = name.replace(/\.md$/i, "").trim();
			if (base === "") return "·";
			if (!/^[\x20-\x7e]/.test(base)) return base.slice(0, 1);
			const parts = base.split(/[.\-_\s]+/).filter(Boolean);
			if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
			return base.slice(0, 2).toUpperCase();
		}
		/** Shared switch control (replaces the checkbox + text label). */
		function Switch(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				role: "switch",
				"aria-checked": props.on,
				"aria-label": props.title,
				title: props.title,
				disabled: props.busy,
				className: `${settings_card_module_default.switch} ${props.on ? settings_card_module_default.switchOn : ""}`,
				onClick: props.onToggle
			});
		}
		function parseKv(text) {
			const obj = {};
			if (!text) return obj;
			text.split(/\n/).forEach((line) => {
				const t = line.trim();
				if (!t) return;
				const i = t.indexOf("=");
				if (i < 0) return;
				obj[t.slice(0, i).trim()] = t.slice(i + 1).trim();
			});
			return obj;
		}
		function kvText(obj) {
			return Object.keys(obj || {}).map((k) => k + "=" + (obj || {})[k]).join("\n");
		}
		const EMPTY_FORM = {
			name: "",
			transport: "stdio",
			command: "",
			args: "",
			env: "",
			cwd: "",
			url: "",
			headers: "",
			mode: "form",
			json: ""
		};
		/** localStorage key holding the user-picked project directory override. */
		const PROJECT_DIR_KEY = "skills-mcp-manager.projectDir";
		function readStoredProjectDir() {
			try {
				return globalThis.localStorage?.getItem(PROJECT_DIR_KEY) ?? "";
			} catch {
				return "";
			}
		}
		function storeProjectDir(value) {
			try {
				if (value === "") globalThis.localStorage?.removeItem(PROJECT_DIR_KEY);
				else globalThis.localStorage?.setItem(PROJECT_DIR_KEY, value);
			} catch {}
		}
		/** Top-level manager with the Skills / MCP / instructions tabs. */
		function SkillsMcpManager(props) {
			const [tab, setTab] = (0, react.useState)("skills");
			const [refreshKey, setRefreshKey] = (0, react.useState)(0);
			const [manualDir, setManualDir] = (0, react.useState)(() => readStoredProjectDir());
			const bump = () => {
				setRefreshKey((k) => k + 1);
			};
			const cwd = manualDir !== "" ? manualDir : props.autoCwd;
			const source = manualDir !== "" ? "手动指定" : props.autoSource;
			const chooseDir = () => {
				props.pickDirectory().then((picked) => {
					if (picked === null || picked === void 0 || picked === "") return;
					storeProjectDir(picked);
					setManualDir(picked);
				}).catch(() => {});
			};
			const useAuto = () => {
				storeProjectDir("");
				setManualDir("");
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: settings_card_module_default.manager,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: settings_card_module_default.tabs,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: tab === "skills" ? settings_card_module_default.tabActive : settings_card_module_default.tab,
								onClick: () => {
									setTab("skills");
								},
								children: "Skills 技能"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: tab === "mcp" ? settings_card_module_default.tabActive : settings_card_module_default.tab,
								onClick: () => {
									setTab("mcp");
								},
								children: "MCP 服务"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: tab === "instructions" ? settings_card_module_default.tabActive : settings_card_module_default.tab,
								onClick: () => {
									setTab("instructions");
								},
								children: "指令文件"
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: settings_card_module_default.inline,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: settings_card_module_default.hGrow,
								children: "项目目录：" + (cwd === "" ? "未识别（只列用户级）" : cwd) + "　来源：" + source
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: settings_card_module_default.btn,
								onClick: chooseDir,
								children: "选择目录…"
							}),
							manualDir !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: settings_card_module_default.btn,
								onClick: useAuto,
								children: "恢复自动"
							}) : null
						]
					}),
					props.enabled ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: settings_card_module_default.disabledBanner,
						role: "status",
						children: "插件已禁用：路由与 MCP 连接均已停止，重新启用后刷新即可恢复。"
					}),
					tab === "skills" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SkillsPanel, {
						cwd,
						refreshKey,
						onChanged: bump,
						pickDirectory: props.pickDirectory
					}) : tab === "mcp" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(McpPanel, {
						refreshKey,
						onChanged: bump
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InstructionsPanel, {
						cwd,
						refreshKey,
						onChanged: bump
					})
				]
			});
		}
		function SkillsPanel(props) {
			const [list, setList] = (0, react.useState)({
				loading: true,
				sections: [],
				error: "",
				projectRoot: "",
				markerFound: false
			});
			const [detailName, setDetailName] = (0, react.useState)(null);
			const [detail, setDetail] = (0, react.useState)(null);
			const [scan, setScan] = (0, react.useState)({
				dir: "",
				busy: false,
				items: [],
				selected: {},
				error: "",
				note: ""
			});
			const [busy, setBusy] = (0, react.useState)("");
			const [msg, setMsg] = (0, react.useState)("");
			const [confirmDel, setConfirmDel] = (0, react.useState)(null);
			const [query, setQuery] = (0, react.useState)("");
			const [enabledFilter, setEnabledFilter] = (0, react.useState)("all");
			const load = () => {
				setList({
					loading: true,
					sections: [],
					error: "",
					projectRoot: "",
					markerFound: false
				});
				api.listSkills(props.cwd).then((r) => {
					setList({
						loading: false,
						sections: r.sections,
						error: "",
						projectRoot: r.projectRoot,
						markerFound: r.markerFound
					});
				}).catch((e) => {
					setList({
						loading: false,
						sections: [],
						error: String(e?.message || e),
						projectRoot: "",
						markerFound: false
					});
				});
			};
			(0, react.useEffect)(() => {
				load();
			}, [props.cwd, props.refreshKey]);
			const toggle = (skill) => {
				if (skill.path === "") {
					setMsg("该技能由插件在内存中注册，无法通过改写前言启停");
					return;
				}
				const rowKey = skill.path;
				setBusy(rowKey);
				setMsg("");
				api.toggleSkill(skill.path, !skill.enabled).then(() => {
					setBusy("");
					load();
				}).catch((e) => {
					setBusy("");
					setMsg(String(e?.message || e));
				});
			};
			const remove = (skill) => {
				if (skill.kind === "registered") {
					setMsg("该技能由插件在内存中注册，没有可删除的文件");
					return;
				}
				if (confirmDel !== skill.path) {
					setConfirmDel(skill.path);
					return;
				}
				setConfirmDel(null);
				setBusy(skill.path);
				setMsg("");
				api.deleteSkill(skill.path, skill.kind).then(() => {
					setBusy("");
					load();
				}).catch((e) => {
					setBusy("");
					setMsg(String(e?.message || e));
				});
			};
			const view = (skill) => {
				const rowKey = skill.path !== "" ? skill.path : "registered:" + skill.name;
				if (detailName === rowKey) {
					setDetailName(null);
					setDetail(null);
					return;
				}
				setDetailName(rowKey);
				setDetail(null);
				if (skill.path === "") {
					setDetail({
						path: rowKey,
						data: { error: "该技能由插件在内存中注册，无文件可读取正文" }
					});
					return;
				}
				api.readSkill(skill.path).then((data) => {
					setDetail({
						path: rowKey,
						data
					});
				}).catch((e) => {
					setDetail({
						path: rowKey,
						data: { error: String(e?.message || e) }
					});
				});
			};
			const chooseDir = () => {
				props.pickDirectory().then((path) => {
					if (path) setScan((prev) => ({
						...prev,
						dir: path,
						error: ""
					}));
				}).catch((e) => {
					setScan((prev) => ({
						...prev,
						error: String(e?.message || e)
					}));
				});
			};
			const doScan = () => {
				const dir = scan.dir.trim();
				if (!dir) {
					setScan((prev) => ({
						...prev,
						error: "请输入目录路径"
					}));
					return;
				}
				setScan((prev) => ({
					...prev,
					busy: true,
					items: [],
					error: "",
					note: ""
				}));
				api.scanSkills(dir).then((items) => {
					setScan((prev) => ({
						...prev,
						busy: false,
						items,
						selected: {},
						note: items.length === 0 ? "未发现可导入的技能" : ""
					}));
				}).catch((e) => {
					setScan((prev) => ({
						...prev,
						busy: false,
						items: [],
						error: String(e?.message || e)
					}));
				});
			};
			const toggleSelect = (sourcePath) => {
				setScan((prev) => {
					const selected = { ...prev.selected };
					if (selected[sourcePath]) delete selected[sourcePath];
					else selected[sourcePath] = true;
					return {
						...prev,
						selected
					};
				});
			};
			const doImport = () => {
				const chosen = scan.items.filter((it) => scan.selected[it.sourcePath]);
				if (chosen.length === 0) {
					setScan((prev) => ({
						...prev,
						error: "请先勾选要导入的技能"
					}));
					return;
				}
				setScan((prev) => ({
					...prev,
					busy: true,
					error: ""
				}));
				api.importSkills(chosen.map((it) => ({
					sourcePath: it.sourcePath,
					kind: it.kind
				}))).then((results) => {
					const imported = results.filter((x) => x.ok).length;
					setScan((prev) => ({
						...prev,
						busy: false,
						selected: {},
						note: "已导入 " + imported + " 个技能"
					}));
					load();
				}).catch((e) => {
					setScan((prev) => ({
						...prev,
						busy: false,
						error: String(e?.message || e)
					}));
				});
			};
			const q = query.trim().toLowerCase();
			const matchFilter = (it) => {
				if (q !== "" && !it.name.toLowerCase().includes(q)) return false;
				if (enabledFilter === "enabled" && !it.enabled) return false;
				if (enabledFilter === "disabled" && it.enabled) return false;
				return true;
			};
			const rows = [];
			for (const section of list.sections) {
				const filtered = section.items.filter(matchFilter);
				const isDeployment = section.plane === "deployment";
				rows.push(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: settings_card_module_default.group,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: settings_card_module_default.groupName,
							children: isDeployment ? "部署级（注册中心）" : "本机技能根（扫盘）"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: settings_card_module_default.count,
							children: filtered.length
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: settings_card_module_default.groupLine })
					]
				}, "sec-" + section.plane));
				rows.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: settings_card_module_default.desc,
					style: { marginBottom: 6 },
					children: isDeployment ? section.catalog.authoritative ? "注册中心按 agent scope 返回的合并视图" : "注册中心 global 层：部署级提供方（bundled 插件、内存注册）。宿主面板无 agent 身份，看不到各 preset 的本地发现" : "直接扫描四个本机技能根；这些由各 agent 的 preset 层加载，宿主侧无法按 scope 查询" + (section.catalog.roots ? "（" + section.catalog.roots.filter((r) => r.exists).map((r) => sourceLabel(r.source)).join("、") + "）" : "")
				}, "sec-note-" + section.plane));
				if (filtered.length === 0) rows.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: settings_card_module_default.desc,
					style: { marginBottom: 8 },
					children: "（无匹配）"
				}, "sec-empty-" + section.plane));
				const byLevel = {};
				filtered.forEach((it) => {
					(byLevel[it.level] = byLevel[it.level] || []).push(it);
				});
				[["user", "用户级"], ["project", "项目级"]].forEach(([level, label]) => {
					const gs = byLevel[level] || [];
					if (gs.length === 0) return;
					rows.push(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: settings_card_module_default.group,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: settings_card_module_default.groupName,
								children: label
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: settings_card_module_default.count,
								children: gs.length
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: settings_card_module_default.groupLine })
						]
					}, "g-" + section.plane + "-" + level));
					gs.forEach((skill) => {
						const rowKey = skill.path !== "" ? skill.path : "registered:" + section.plane + ":" + skill.name;
						const isBusy = busy === rowKey;
						rows.push(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_card_module_default.row,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: `${settings_card_module_default.iconSlot} ${settings_card_module_default.icoSkill}`,
									children: slotText(skill.name)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: settings_card_module_default.main,
									style: { cursor: "pointer" },
									onClick: () => {
										view(skill);
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: settings_card_module_default.name,
										children: [skill.name, skill.enabled ? "" : " （已禁用）"]
									}), skill.description ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: settings_card_module_default.desc,
										children: skill.description
									}) : null]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: settings_card_module_default.badge,
									children: sourceLabel(skill.source)
								}),
								skill.kind === "registered" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: settings_card_module_default.badge,
									children: "无指令文件"
								}) : null,
								skill.kind === "registered" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
									on: skill.enabled,
									busy: isBusy,
									title: skill.enabled ? "点击禁用" : "点击启用",
									onToggle: () => {
										toggle(skill);
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: settings_card_module_default.btn,
									onClick: () => {
										view(skill);
									},
									children: detailName === rowKey ? "收起" : "详情"
								}),
								skill.kind === "registered" ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: `${settings_card_module_default.btn} ${settings_card_module_default.btnDanger}`,
									disabled: isBusy,
									onClick: () => {
										remove(skill);
									},
									children: confirmDel === rowKey ? "确认删除?" : "删除"
								})
							]
						}, rowKey));
						if (detailName === rowKey) {
							const entry = detail;
							const d = entry && entry.path === rowKey ? entry.data : null;
							rows.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: settings_card_module_default.detail,
								children: d === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: "加载中…" }) : d && d.error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: d.error }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: settings_card_module_default.name,
										children: d.description || skill.description
									}),
									d.whenToUse ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: settings_card_module_default.desc,
										children: ["When to use: ", d.whenToUse]
									}) : null,
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
										className: settings_card_module_default.pre,
										children: d.content || ""
									})
								] })
							}, rowKey + "-detail"));
						}
					});
				});
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: settings_card_module_default.panel,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: settings_card_module_default.section,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.h,
							children: "导入技能"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_card_module_default.inline,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									className: settings_card_module_default.inputGrow,
									placeholder: "目录路径（含 SKILL.md 的技能目录或平铺 .md）",
									value: scan.dir,
									onChange: (e) => {
										setScan((prev) => ({
											...prev,
											dir: e.target.value
										}));
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: settings_card_module_default.btn,
									onClick: chooseDir,
									children: "选择文件夹"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: settings_card_module_default.btn,
									disabled: scan.busy,
									onClick: doScan,
									children: scan.busy ? "扫描中…" : "扫描目录"
								})
							]
						}),
						scan.error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.error,
							children: scan.error
						}) : null,
						scan.items.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_card_module_default.scanList,
							children: [scan.items.map((it) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: settings_card_module_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: !!scan.selected[it.sourcePath],
									onChange: () => {
										toggleSelect(it.sourcePath);
									}
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: settings_card_module_default.main,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: settings_card_module_default.name,
										children: [it.name, it.kind === "bundle" ? " (目录)" : " (文件)"]
									}), it.description ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: settings_card_module_default.desc,
										children: it.description
									}) : null]
								})]
							}, it.sourcePath)), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: settings_card_module_default.btn,
								disabled: scan.busy,
								onClick: doImport,
								children: [
									"导入选中 (",
									Object.keys(scan.selected).length,
									")"
								]
							})]
						}) : null,
						scan.note ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.note,
							children: scan.note
						}) : null
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: settings_card_module_default.section,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_card_module_default.inline,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: settings_card_module_default.hGrow,
								children: "技能列表"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: settings_card_module_default.btn,
								onClick: load,
								children: "刷新"
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.desc,
							children: props.cwd === "" ? "未识别项目工作区，只列出用户级技能" : list.projectRoot === "" ? "项目工作区：" + props.cwd : "项目根：" + list.projectRoot + (list.markerFound ? "（含 .git 标记）" : "（无 .git 标记，按会话目录）") + "　项目级技能读 <项目根>/.dsh/skills 与 <项目根>/.agents/skills"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_card_module_default.inline,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: settings_card_module_default.inputGrow,
								placeholder: "搜索技能名称…",
								value: query,
								onChange: (e) => {
									setQuery(e.target.value);
								}
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
								className: settings_card_module_default.filterSelect,
								value: enabledFilter,
								onChange: (e) => {
									setEnabledFilter(e.target.value);
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "all",
										children: "全部"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "enabled",
										children: "已启用"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "disabled",
										children: "未启用"
									})
								]
							})]
						}),
						msg ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.error,
							children: msg
						}) : null,
						list.error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.error,
							children: list.error
						}) : null,
						list.loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: "加载中…" }) : rows.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: "没有发现技能" }) : rows
					]
				})]
			});
		}
		function McpPanel(props) {
			const [list, setList] = (0, react.useState)({
				loading: true,
				servers: [],
				error: ""
			});
			const [form, setForm] = (0, react.useState)(EMPTY_FORM);
			const [busy, setBusy] = (0, react.useState)("");
			const [msg, setMsg] = (0, react.useState)("");
			const [confirmDel, setConfirmDel] = (0, react.useState)(null);
			const [query, setQuery] = (0, react.useState)("");
			const load = () => {
				setList({
					loading: true,
					servers: [],
					error: ""
				});
				api.listMcp().then((servers) => {
					setList({
						loading: false,
						servers,
						error: ""
					});
				}).catch((e) => {
					setList({
						loading: false,
						servers: [],
						error: String(e?.message || e)
					});
				});
			};
			(0, react.useEffect)(() => {
				load();
			}, [props.refreshKey]);
			const patch = (p) => {
				setForm((prev) => ({
					...prev,
					...p
				}));
			};
			const buildServer = () => {
				if (form.mode === "json") try {
					return JSON.parse(form.json);
				} catch (e) {
					setMsg("JSON 解析失败：" + String(e?.message || e));
					return null;
				}
				const server = {
					name: form.name.trim(),
					transport: form.transport,
					enabled: true
				};
				if (form.transport === "stdio") {
					server.command = form.command.trim();
					server.args = form.args.split(/\n/).map((l) => l.trim()).filter((l) => l !== "");
					server.cwd = form.cwd.trim();
					server.env = parseKv(form.env);
				} else {
					server.url = form.url.trim();
					server.headers = parseKv(form.headers);
				}
				return server;
			};
			const save = (server) => {
				if (!server) return;
				setBusy("save");
				setMsg("");
				api.saveMcp(server).then(() => {
					setBusy("");
					setMsg("已保存 " + server.name);
					setForm(EMPTY_FORM);
					load();
				}).catch((e) => {
					setBusy("");
					setMsg(String(e?.message || e));
				});
			};
			const toggle = (s) => {
				setMsg("");
				api.setMcpEnabled(s.name, !s.enabled).then(() => {
					load();
				}).catch((e) => {
					setMsg(String(e?.message || e));
				});
			};
			const remove = (s) => {
				if (confirmDel !== s.name) {
					setConfirmDel(s.name);
					return;
				}
				setConfirmDel(null);
				setMsg("");
				api.deleteMcp(s.name).then(() => {
					load();
				}).catch((e) => {
					setMsg(String(e?.message || e));
				});
			};
			const edit = (s) => {
				setForm({
					name: s.name,
					transport: s.transport || "stdio",
					command: s.command || "",
					args: (s.args || []).join("\n"),
					env: kvText(s.env),
					cwd: s.cwd || "",
					url: s.url || "",
					headers: kvText(s.headers),
					mode: "form",
					json: JSON.stringify(s, null, 2)
				});
				setConfirmDel(null);
			};
			const test = (server) => {
				if (!server) return;
				setBusy("test");
				setMsg("");
				api.testMcp(server).then((r) => {
					setBusy("");
					setMsg(r.ok ? "连接成功" : "连接失败：" + (r.error || "unknown error"));
				}).catch((e) => {
					setBusy("");
					setMsg(String(e?.message || e));
				});
			};
			const statusLabel = {
				connecting: "连接中",
				running: "运行中",
				failed: "失败",
				stopped: "已停止"
			};
			const mq = query.trim().toLowerCase();
			const filteredServers = list.servers.filter((s) => mq === "" || s.name.toLowerCase().includes(mq));
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: settings_card_module_default.panel,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: settings_card_module_default.section,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_card_module_default.inline,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: settings_card_module_default.hGrow,
								children: "MCP 服务器"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: settings_card_module_default.inputGrow,
								placeholder: "搜索服务器名称…",
								value: query,
								onChange: (e) => {
									setQuery(e.target.value);
								}
							})]
						}),
						msg ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.error,
							children: msg
						}) : null,
						list.error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.error,
							children: list.error
						}) : null,
						list.loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: "加载中…" }) : filteredServers.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: list.servers.length === 0 ? "尚未配置任何 MCP 服务器" : "没有匹配的服务器" }) : filteredServers.map((s) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_card_module_default.row,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: `${settings_card_module_default.iconSlot} ${settings_card_module_default.icoMcp}`,
									children: slotText(s.name)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: settings_card_module_default.main,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: settings_card_module_default.name,
											children: [
												s.name,
												s.enabled ? "" : " （已禁用）",
												" ",
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: settings_card_module_default.status,
													children: statusLabel[s.status] || s.status
												})
											]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: settings_card_module_default.desc,
											children: [s.transport, s.transport === "stdio" ? " · " + (s.command || "") : " · " + (s.url || "")]
										}),
										s.error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: settings_card_module_default.error,
											children: s.error
										}) : null
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
									on: s.enabled === true,
									title: s.enabled ? "点击禁用" : "点击启用",
									onToggle: () => {
										toggle(s);
									}
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: settings_card_module_default.btn,
									onClick: () => {
										edit(s);
									},
									children: "编辑"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: `${settings_card_module_default.btn} ${settings_card_module_default.btnDanger}`,
									onClick: () => {
										remove(s);
									},
									children: confirmDel === s.name ? "确认删除?" : "删除"
								})
							]
						}, s.name))
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: settings_card_module_default.section,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.h,
							children: "新建 / 编辑服务器"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_card_module_default.inline,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: form.mode === "form" ? `${settings_card_module_default.btn} ${settings_card_module_default.btnActive}` : settings_card_module_default.btn,
								onClick: () => {
									patch({ mode: "form" });
								},
								children: "表单"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: form.mode === "json" ? `${settings_card_module_default.btn} ${settings_card_module_default.btnActive}` : settings_card_module_default.btn,
								onClick: () => {
									patch({ mode: "json" });
								},
								children: "JSON"
							})]
						}),
						form.mode === "form" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_card_module_default.form,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
									label: "名称 name",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: settings_card_module_default.input,
										value: form.name,
										placeholder: "例如 github",
										onChange: (e) => {
											patch({ name: e.target.value });
										}
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
									label: "传输 transport",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
										className: settings_card_module_default.input,
										value: form.transport,
										onChange: (e) => {
											patch({ transport: e.target.value });
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "stdio",
											children: "stdio"
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: "streamable-http",
											children: "streamable-http"
										})]
									})
								}),
								form.transport === "stdio" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
										label: "命令 command",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											className: settings_card_module_default.input,
											value: form.command,
											placeholder: "npx",
											onChange: (e) => {
												patch({ command: e.target.value });
											}
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
										label: "参数 args（每行一个）",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
											className: settings_card_module_default.input,
											rows: 2,
											value: form.args,
											placeholder: "-y\n@modelcontextprotocol/server-github",
											onChange: (e) => {
												patch({ args: e.target.value });
											}
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
										label: "环境变量 env（KEY=VALUE 每行一个）",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
											className: settings_card_module_default.input,
											rows: 2,
											value: form.env,
											onChange: (e) => {
												patch({ env: e.target.value });
											}
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
										label: "工作目录 cwd",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											className: settings_card_module_default.input,
											value: form.cwd,
											onChange: (e) => {
												patch({ cwd: e.target.value });
											}
										})
									})
								] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
									label: "URL",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: settings_card_module_default.input,
										value: form.url,
										placeholder: "http://localhost:3000/mcp",
										onChange: (e) => {
											patch({ url: e.target.value });
										}
									})
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
									label: "请求头 headers（KEY=VALUE 每行一个）",
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
										className: settings_card_module_default.input,
										rows: 2,
										value: form.headers,
										onChange: (e) => {
											patch({ headers: e.target.value });
										}
									})
								})] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: settings_card_module_default.inline,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: `${settings_card_module_default.btn} ${settings_card_module_default.btnPrimary}`,
										disabled: busy === "save",
										onClick: () => {
											save(buildServer());
										},
										children: busy === "save" ? "保存中…" : "保存"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: settings_card_module_default.btn,
										disabled: busy === "test",
										onClick: () => {
											test(buildServer());
										},
										children: busy === "test" ? "测试中…" : "测试连接"
									})]
								})
							]
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_card_module_default.form,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
								className: settings_card_module_default.inputMono,
								rows: 12,
								value: form.json,
								placeholder: "{\n  \"name\": \"github\",\n  \"transport\": \"stdio\",\n  \"command\": \"npx\",\n  \"args\": [\"-y\", \"@modelcontextprotocol/server-github\"],\n  \"enabled\": true\n}",
								onChange: (e) => {
									patch({ json: e.target.value });
								}
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: `${settings_card_module_default.btn} ${settings_card_module_default.btnPrimary}`,
								disabled: busy === "save",
								onClick: () => {
									save(buildServer());
								},
								children: busy === "save" ? "保存中…" : "保存"
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.desc,
							children: "配置持久化到 ~/.dsh/mcp.json；启用的服务器经 @deepseek-ai/dsh-mcp-client 真实连接并把工具注册为 mcp__<server>__<tool>。"
						})
					]
				})]
			});
		}
		function Field(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
				className: settings_card_module_default.fieldLabel,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: settings_card_module_default.fieldName,
					children: props.label
				}), props.children]
			});
		}
		/** Starter body for a brand-new instruction file. */
		function instructionStarter(slot) {
			return `# ${slot.name}\n\n`;
		}
		/** Human label for one instruction group. */
		function instructionGroupLabel(scope, dir, absoluteDir) {
			if (scope === "user-global") return "用户级";
			return dir === "" ? `项目级 · 项目根（${absoluteDir}）` : `项目级 · ${dir}/（${absoluteDir}）`;
		}
		/**
		* Instruction files (the AGENTS.md / CLAUDE.md family) — the third managed
		* dimension. Read-only listing of exactly the seats the harness will load, plus
		* detail / create / delete. No enable toggle: the harness selects by filename, so
		* a rename is a semantic change, not a switch. No inline editing either — these
		* files are read into every turn, so the panel shows what is on disk (the same
		* shape the skills tab uses) and leaves rewriting to the editor of your choice.
		*/
		function InstructionsPanel(props) {
			const [list, setList] = (0, react.useState)({
				loading: true,
				slots: [],
				error: "",
				projectRoot: "",
				markerFound: false
			});
			const [viewing, setViewing] = (0, react.useState)(null);
			const [creating, setCreating] = (0, react.useState)(null);
			const [draft, setDraft] = (0, react.useState)("");
			const [busy, setBusy] = (0, react.useState)("");
			const [msg, setMsg] = (0, react.useState)("");
			const [confirmDel, setConfirmDel] = (0, react.useState)(null);
			const load = () => {
				setList({
					loading: true,
					slots: [],
					error: "",
					projectRoot: "",
					markerFound: false
				});
				api.listInstructions(props.cwd).then((r) => {
					setList({
						loading: false,
						slots: r.slots,
						error: "",
						projectRoot: r.projectRoot,
						markerFound: r.markerFound
					});
				}).catch((e) => {
					setList({
						loading: false,
						slots: [],
						error: String(e?.message || e),
						projectRoot: "",
						markerFound: false
					});
				});
			};
			(0, react.useEffect)(() => {
				load();
			}, [props.cwd, props.refreshKey]);
			const openDetail = (slot) => {
				setMsg("");
				setConfirmDel(null);
				if (viewing !== null && viewing.path === slot.path) {
					setViewing(null);
					return;
				}
				setViewing(null);
				setBusy(slot.path);
				api.readInstruction(slot.path, props.cwd).then((file) => {
					setBusy("");
					setViewing({
						path: file.path,
						displayPath: file.displayPath,
						bytes: file.bytes,
						truncated: file.truncated,
						content: file.content
					});
				}).catch((e) => {
					setBusy("");
					setMsg(String(e?.message || e));
				});
			};
			const openCreate = (slot) => {
				setMsg("");
				setConfirmDel(null);
				setCreating({
					path: slot.path,
					displayPath: slot.displayPath
				});
				setDraft(instructionStarter(slot));
			};
			const create = () => {
				if (creating === null) return;
				setBusy("save");
				setMsg("");
				api.saveInstruction(creating.path, draft, props.cwd).then(() => {
					setBusy("");
					setMsg("已创建 " + creating.displayPath + "（下一个会话生效）");
					setCreating(null);
					load();
					props.onChanged();
				}).catch((e) => {
					setBusy("");
					setMsg(String(e?.message || e));
				});
			};
			const remove = (slot) => {
				if (confirmDel !== slot.path) {
					setConfirmDel(slot.path);
					return;
				}
				setConfirmDel(null);
				setBusy(slot.path);
				setMsg("");
				api.deleteInstruction(slot.path, props.cwd).then(() => {
					setBusy("");
					setMsg("已删除 " + slot.displayPath);
					if (viewing !== null && viewing.path === slot.path) setViewing(null);
					if (creating !== null && creating.path === slot.path) setCreating(null);
					load();
					props.onChanged();
				}).catch((e) => {
					setBusy("");
					setMsg(String(e?.message || e));
				});
			};
			const groups = [];
			list.slots.forEach((slot) => {
				const key = slot.scope === "user-global" ? "user-global" : "project:" + slot.dir;
				const absoluteDir = slot.path.slice(0, slot.path.length - slot.name.length - 1);
				let group = groups.find((g) => g.key === key);
				if (group === void 0) {
					group = {
						key,
						label: instructionGroupLabel(slot.scope, slot.dir, absoluteDir),
						slots: []
					};
					groups.push(group);
				}
				group.slots.push(slot);
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: settings_card_module_default.panel,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: settings_card_module_default.section,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_card_module_default.inline,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: settings_card_module_default.hGrow,
								children: "指令文件"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: settings_card_module_default.btn,
								onClick: load,
								children: "刷新"
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.desc,
							children: "每轮会被读进上下文的规则文件；顺序 = 用户级 → 项目根 → 逐级深入（越具体越优先）。 文件名是白名单（AGENTS.md / CLAUDE.md / *.local.md），改名等于不再被读取，所以这里只做查看 / 新建 / 删除。"
						}),
						props.cwd !== "" && list.projectRoot !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.desc,
							children: "项目根：" + list.projectRoot + (list.markerFound ? "（含 .git 标记）" : "（无 .git 标记，按会话目录）")
						}) : null,
						msg ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.note,
							children: msg
						}) : null,
						list.error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.error,
							children: list.error
						}) : null,
						list.loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: "加载中…" }) : list.slots.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: props.cwd ? "没有可管理的指令文件" : "未识别项目工作区，仅列出用户级" }) : groups.map((group) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_card_module_default.section,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: settings_card_module_default.group,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: settings_card_module_default.groupName,
										children: group.label
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: settings_card_module_default.count,
										children: group.slots.length
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: settings_card_module_default.groupLine })
								]
							}), group.slots.map((slot) => {
								const isBusy = busy === slot.path;
								const opened = viewing !== null && viewing.path === slot.path;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: settings_card_module_default.row,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: `${settings_card_module_default.iconSlot} ${settings_card_module_default.icoIns}`,
											children: slotText(slot.name)
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: settings_card_module_default.main,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: settings_card_module_default.name,
												children: [
													slot.name,
													slot.exists ? "" : " （未创建）",
													slot.local ? " · 个人覆盖" : ""
												]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: settings_card_module_default.desc,
												children: [
													slot.displayPath,
													slot.exists ? ` · ${slot.bytes} B` : "",
													slot.oversize ? " · ⚠ 超过 1 MB，DSH 会忽略该文件" : ""
												]
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: settings_card_module_default.badge,
											children: slot.exists ? "会被读取" : "缺失"
										}),
										slot.exists ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: settings_card_module_default.btn,
											disabled: isBusy,
											onClick: () => {
												openDetail(slot);
											},
											children: isBusy ? "读取中…" : opened ? "收起" : "详情"
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: `${settings_card_module_default.btn} ${settings_card_module_default.btnPrimary}`,
											onClick: () => {
												openCreate(slot);
											},
											children: "新建"
										}),
										slot.exists ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: `${settings_card_module_default.btn} ${settings_card_module_default.btnDanger}`,
											disabled: isBusy,
											onClick: () => {
												remove(slot);
											},
											children: confirmDel === slot.path ? "确认删除?" : "删除"
										}) : null
									]
								}), opened ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: settings_card_module_default.detail,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: settings_card_module_default.desc,
										children: [
											viewing.displayPath,
											" · ",
											viewing.bytes,
											" B",
											viewing.truncated ? " · 文件超过 512 KiB，只显示前一段" : ""
										]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
										className: settings_card_module_default.pre,
										children: viewing.content
									})]
								}) : null] }, slot.path);
							})]
						}, group.key))
					]
				}), creating ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: settings_card_module_default.section,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: settings_card_module_default.inline,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: settings_card_module_default.hGrow,
								children: ["新建 ", creating.displayPath]
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
							className: settings_card_module_default.inputMono,
							rows: 10,
							value: draft,
							spellCheck: false,
							onChange: (e) => {
								setDraft(e.target.value);
							}
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: settings_card_module_default.inline,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: `${settings_card_module_default.btn} ${settings_card_module_default.btnPrimary}`,
									disabled: busy === "save",
									onClick: create,
									children: busy === "save" ? "创建中…" : "创建"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: settings_card_module_default.btn,
									onClick: () => {
										setCreating(null);
										setMsg("");
									},
									children: "取消"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: settings_card_module_default.desc,
									children: "创建后写入磁盘，下一个会话生效（当前会话已加载的指令不变）。"
								})
							]
						})
					]
				}) : null]
			});
		}
		//#endregion
		//#region src/client/SettingsCard.tsx
		/**
		* The Session id the kernel persists as "current" (`dsh.sessions.current`, a
		* `createSnapshotStore` persisted under that name). Second opinion only — the
		* main-view Session below is the authoritative one.
		* @returns the persisted id, or '' when absent/unreadable.
		*/
		function persistedSessionId() {
			try {
				const storage = globalThis.localStorage;
				if (storage === void 0) return "";
				const raw = storage.getItem("dsh.sessions.current");
				if (raw === null || raw === "") return "";
				const parsed = JSON.parse(raw);
				if (typeof parsed !== "object" || parsed === null) return "";
				const id = parsed.sessionId;
				return typeof id === "string" ? id : "";
			} catch {
				return "";
			}
		}
		/**
		* Render the settings section content.
		* @param props - locale copy, the shell's close action, and the picker helper.
		* @returns the section page.
		*/
		function SkillsMcpSection(props) {
			const { t } = props;
			const hooks = props;
			const mainCwd = hooks.useSessions !== void 0 ? hooks.useSessions((s) => {
				const byId = s?.byId ?? {};
				for (const summary of Object.values(byId)) if (summary !== void 0 && (summary.retainedBy?.mainView ?? 0) > 0) return summary.cwd ?? "";
				return "";
			}) : "";
			const selectedId = persistedSessionId();
			const selectedCwd = hooks.useSessions !== void 0 ? hooks.useSessions((s) => selectedId === "" ? "" : s?.byId?.[selectedId]?.cwd ?? "") : "";
			const workspaceCwd = hooks.useWorkspaces !== void 0 ? hooks.useWorkspaces((s) => {
				return (s?.items ?? [])[0]?.path ?? "";
			}) : "";
			const autoCwd = mainCwd || selectedCwd || workspaceCwd;
			const autoSource = mainCwd !== "" ? "当前会话" : selectedCwd !== "" ? "已选会话" : workspaceCwd !== "" ? "首个工作区（未取到会话）" : "未识别";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: settings_card_module_default.sectionPage,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
						className: settings_card_module_default.pageHeading,
						children: t("title")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: settings_card_module_default.pageIntro,
						children: t("description")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SkillsMcpManager, {
						autoCwd,
						autoSource,
						enabled: true,
						pickDirectory: props.pickDirectory
					})
				]
			});
		}
		//#endregion
		//#region src/client/index.ts
		/** Locale namespace this plugin owns. */
		const NS = "skills-mcp-manager";
		/** Required services (fiber inject waiting — the runtime must be up first). */
		const inject = [
			"slots",
			"workspaces",
			"locale"
		];
		/**
		* Mount the settings page.
		* @param ctx - client root context (slots, workspaces, locale).
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "skills-mcp-manager: dictionaries");
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "skills-mcp",
				order: 20,
				label: () => ctx.locale.bind(NS)("title"),
				locale: NS,
				inject: () => ({ pickDirectory: () => ctx.workspaces.pickDirectory() })
			}, SkillsMcpSection));
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		
		return module.exports;
	}
});
