/**
 * The skills + MCP management UI rendered inside the settings card. Pure
 * React (no framework services): every data access goes through SkillsMcpApi,
 * which fetches the /api/dsh-skills-mcp routes. Inline Chinese copy mirrors
 * the original dynamic plugin; the card chrome above stays bilingual.
 */

import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { SkillsMcpApi } from './api.ts'
import type { InstructionDetail, InstructionSlot, McpServerConfig, McpServerSummary, ScannedSkill, SkillSection, SkillSummary } from '../protocol.ts'
import css from './settings-card.module.css'

/** Stateless fetch client (created once per module). */
const api = new SkillsMcpApi()

function sourceLabel(source: string): string {
  if (source === 'project-dsh') return '.dsh/skills'
  if (source === 'project-agents') return '.agents/skills'
  if (source === 'user-dsh') return '~/.dsh/skills'
  if (source === 'user-agents') return '~/.agents/skills'
  if (source === 'custom') return 'customSkillDirs'
  if (source === 'bundled') return '内置根'
  if (source === 'runtime') return '插件内嵌'
  return source
}

/**
 * Two-letter slot text for a row's icon badge. Dotted / dashed names give the
 * initials of their first two segments (`AGENTS.local.md` → `AL`), a plain name
 * gives its first two characters (`k8s-fta-skill` → `K8`), and a CJK name gives
 * its first glyph.
 */
function slotText(name: string): string {
  const base = name.replace(/\.md$/i, '').trim()
  if (base === '') return '·'
  if (!/^[\x20-\x7e]/.test(base)) return base.slice(0, 1)
  const parts = base.split(/[.\-_\s]+/).filter(Boolean)
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase()
  return base.slice(0, 2).toUpperCase()
}

/** Shared switch control (replaces the checkbox + text label). */
function Switch(props: { on: boolean; busy?: boolean; title: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={props.on}
      aria-label={props.title}
      title={props.title}
      disabled={props.busy}
      className={`${css.switch} ${props.on ? css.switchOn : ''}`}
      onClick={props.onToggle}
    />
  )
}

function parseKv(text: string): Record<string, string> {
  const obj: Record<string, string> = {}
  if (!text) return obj
  text.split(/\n/).forEach((line) => {
    const t = line.trim()
    if (!t) return
    const i = t.indexOf('=')
    if (i < 0) return
    obj[t.slice(0, i).trim()] = t.slice(i + 1).trim()
  })
  return obj
}

function kvText(obj: Record<string, string> | undefined): string {
  return Object.keys(obj || {}).map((k) => k + '=' + (obj || {})[k]).join('\n')
}

interface McpForm {
  name: string
  transport: 'stdio' | 'streamable-http'
  command: string
  args: string
  env: string
  cwd: string
  url: string
  headers: string
  mode: 'form' | 'json'
  json: string
}

const EMPTY_FORM: McpForm = {
  name: '', transport: 'stdio', command: '', args: '', env: '', cwd: '', url: '', headers: '', mode: 'form', json: '',
}

/** Where the effective project directory came from, plus the manual override. */
export interface ManagerProps {
  /** Auto-detected project directory (main-view session cwd → selected session → first workspace). */
  autoCwd: string
  /** Human label for how {@link autoCwd} was obtained. */
  autoSource: string
  enabled: boolean
  pickDirectory: () => Promise<string | null>
}

/** localStorage key holding the user-picked project directory override. */
const PROJECT_DIR_KEY = 'skills-mcp-manager.projectDir'

function readStoredProjectDir(): string {
  try { return globalThis.localStorage?.getItem(PROJECT_DIR_KEY) ?? '' } catch { return '' }
}
function storeProjectDir(value: string): void {
  try {
    if (value === '') globalThis.localStorage?.removeItem(PROJECT_DIR_KEY)
    else globalThis.localStorage?.setItem(PROJECT_DIR_KEY, value)
  } catch {
    // A blocked storage only costs persistence, never the current render.
  }
}

/** Top-level manager with the Skills / MCP / instructions tabs. */
export function SkillsMcpManager(props: ManagerProps) {
  const [tab, setTab] = useState<'skills' | 'mcp' | 'instructions'>('skills')
  const [refreshKey, setRefreshKey] = useState(0)
  const [manualDir, setManualDir] = useState<string>(() => readStoredProjectDir())
  const bump = () => { setRefreshKey((k) => k + 1) }

  // 手动指定优先：会话识别不到时（或识别错了）这是唯一的确定性出口。
  const cwd = manualDir !== '' ? manualDir : props.autoCwd
  const source = manualDir !== '' ? '手动指定' : props.autoSource

  const chooseDir = () => {
    props.pickDirectory().then((picked) => {
      if (picked === null || picked === undefined || picked === '') return
      storeProjectDir(picked)
      setManualDir(picked)
    }).catch(() => { /* the picker's own UI reports failures */ })
  }
  const useAuto = () => { storeProjectDir(''); setManualDir('') }

  return (
    <div className={css.manager}>
      <div className={css.tabs}>
        <button type="button" className={tab === 'skills' ? css.tabActive : css.tab} onClick={() => { setTab('skills') }}>Skills 技能</button>
        <button type="button" className={tab === 'mcp' ? css.tabActive : css.tab} onClick={() => { setTab('mcp') }}>MCP 服务</button>
        <button type="button" className={tab === 'instructions' ? css.tabActive : css.tab} onClick={() => { setTab('instructions') }}>指令文件</button>
      </div>
      <div className={css.inline}>
        <div className={css.hGrow}>
          {'项目目录：' + (cwd === '' ? '未识别（只列用户级）' : cwd) + '　来源：' + source}
        </div>
        <button type="button" className={css.btn} onClick={chooseDir}>选择目录…</button>
        {manualDir !== ''
          ? <button type="button" className={css.btn} onClick={useAuto}>恢复自动</button>
          : null}
      </div>
      {props.enabled
        ? null
        : <p className={css.disabledBanner} role="status">插件已禁用：路由与 MCP 连接均已停止，重新启用后刷新即可恢复。</p>}
      {tab === 'skills'
        ? <SkillsPanel cwd={cwd} refreshKey={refreshKey} onChanged={bump} pickDirectory={props.pickDirectory} />
        : tab === 'mcp'
          ? <McpPanel refreshKey={refreshKey} onChanged={bump} />
          : <InstructionsPanel cwd={cwd} refreshKey={refreshKey} onChanged={bump} />}
    </div>
  )
}

function SkillsPanel(props: { cwd: string; refreshKey: number; onChanged: () => void; pickDirectory: () => Promise<string | null> }) {
  const [list, setList] = useState<{ loading: boolean; sections: SkillSection[]; error: string; projectRoot: string; markerFound: boolean }>({ loading: true, sections: [], error: '', projectRoot: '', markerFound: false })
  const [detailName, setDetailName] = useState<string | null>(null)
  const [detail, setDetail] = useState<{ path: string; data: any } | null>(null)
  const [scan, setScan] = useState<{ dir: string; busy: boolean; items: ScannedSkill[]; selected: Record<string, boolean>; error: string; note: string }>({ dir: '', busy: false, items: [], selected: {}, error: '', note: '' })
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')
  const [confirmDel, setConfirmDel] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [enabledFilter, setEnabledFilter] = useState<'all' | 'enabled' | 'disabled'>('all')

  const load = () => {
    setList({ loading: true, sections: [], error: '', projectRoot: '', markerFound: false })
    api.listSkills(props.cwd).then((r) => {
      setList({ loading: false, sections: r.sections, error: '', projectRoot: r.projectRoot, markerFound: r.markerFound })
    }).catch((e) => {
      setList({ loading: false, sections: [], error: String((e as Error)?.message || e), projectRoot: '', markerFound: false })
    })
  }

  useEffect(() => { load() }, [props.cwd, props.refreshKey])

  const toggle = (skill: SkillSummary) => {
    if (skill.path === '') {
      setMsg('该技能由插件在内存中注册，无法通过改写前言启停')
      return
    }
    const rowKey = skill.path
    setBusy(rowKey)
    setMsg('')
    api.toggleSkill(skill.path, !skill.enabled).then(() => {
      setBusy('')
      load()
    }).catch((e) => { setBusy(''); setMsg(String((e as Error)?.message || e)) })
  }

  const remove = (skill: SkillSummary) => {
    // A registered skill has no instruction file (in-memory registration, or a
    // delete, and the host route only accepts bundle/file.
    if (skill.kind === 'registered') {
      setMsg('该技能由插件在内存中注册，没有可删除的文件')
      return
    }
    if (confirmDel !== skill.path) { setConfirmDel(skill.path); return }
    setConfirmDel(null)
    setBusy(skill.path)
    setMsg('')
    api.deleteSkill(skill.path, skill.kind).then(() => {
      setBusy('')
      load()
    }).catch((e) => { setBusy(''); setMsg(String((e as Error)?.message || e)) })
  }

  const view = (skill: SkillSummary) => {
    const rowKey = skill.path !== '' ? skill.path : 'registered:' + skill.name
    if (detailName === rowKey) { setDetailName(null); setDetail(null); return }
    setDetailName(rowKey)
    setDetail(null)
    if (skill.path === '') {
      // Registered skill: the registry owns the body and no file exists to read.
      setDetail({ path: rowKey, data: { error: '该技能由插件在内存中注册，无文件可读取正文' } })
      return
    }
    api.readSkill(skill.path).then((data) => {
      setDetail({ path: rowKey, data })
    }).catch((e) => {
      setDetail({ path: rowKey, data: { error: String((e as Error)?.message || e) } })
    })
  }

  const chooseDir = () => {
    props.pickDirectory().then((path) => {
      if (path) setScan((prev) => ({ ...prev, dir: path, error: '' }))
    }).catch((e) => {
      setScan((prev) => ({ ...prev, error: String((e as Error)?.message || e) }))
    })
  }

  const doScan = () => {
    const dir = scan.dir.trim()
    if (!dir) { setScan((prev) => ({ ...prev, error: '请输入目录路径' })); return }
    setScan((prev) => ({ ...prev, busy: true, items: [], error: '', note: '' }))
    api.scanSkills(dir).then((items) => {
      setScan((prev) => ({ ...prev, busy: false, items, selected: {}, note: items.length === 0 ? '未发现可导入的技能' : '' }))
    }).catch((e) => {
      setScan((prev) => ({ ...prev, busy: false, items: [], error: String((e as Error)?.message || e) }))
    })
  }

  const toggleSelect = (sourcePath: string) => {
    setScan((prev) => {
      const selected = { ...prev.selected }
      if (selected[sourcePath]) delete selected[sourcePath]
      else selected[sourcePath] = true
      return { ...prev, selected }
    })
  }

  const doImport = () => {
    const chosen = scan.items.filter((it) => scan.selected[it.sourcePath])
    if (chosen.length === 0) { setScan((prev) => ({ ...prev, error: '请先勾选要导入的技能' })); return }
    setScan((prev) => ({ ...prev, busy: true, error: '' }))
    api.importSkills(chosen.map((it) => ({ sourcePath: it.sourcePath, kind: it.kind }))).then((results) => {
      const imported = results.filter((x) => x.ok).length
      setScan((prev) => ({ ...prev, busy: false, selected: {}, note: '已导入 ' + imported + ' 个技能' }))
      load()
    }).catch((e) => {
      setScan((prev) => ({ ...prev, busy: false, error: String((e as Error)?.message || e) }))
    })
  }

  const q = query.trim().toLowerCase()
  const matchFilter = (it: SkillSummary): boolean => {
    if (q !== '' && !it.name.toLowerCase().includes(q)) return false
    if (enabledFilter === 'enabled' && !it.enabled) return false
    if (enabledFilter === 'disabled' && it.enabled) return false
    return true
  }

  const rows: ReactNode[] = []
  for (const section of list.sections) {
    const filtered = section.items.filter(matchFilter)
    const isDeployment = section.plane === 'deployment'
    // 每块先给一句来源说明：这两块的可信度不同，混在一起看会误判。
    rows.push(
      <div key={'sec-' + section.plane} className={css.group}>
        <span className={css.groupName}>{isDeployment ? '部署级（注册中心）' : '本机技能根（扫盘）'}</span>
        <span className={css.count}>{filtered.length}</span>
        <span className={css.groupLine} />
      </div>,
    )
    rows.push(
      <div key={'sec-note-' + section.plane} className={css.desc} style={{ marginBottom: 6 }}>
        {isDeployment
          ? (section.catalog.authoritative
              ? '注册中心按 agent scope 返回的合并视图'
              : '注册中心 global 层：部署级提供方（bundled 插件、内存注册）。宿主面板无 agent 身份，看不到各 preset 的本地发现')
          : '直接扫描四个本机技能根；这些由各 agent 的 preset 层加载，宿主侧无法按 scope 查询'
            + (section.catalog.roots
              ? '（' + section.catalog.roots.filter((r) => r.exists).map((r) => sourceLabel(r.source)).join('、') + '）'
              : '')}
      </div>,
    )
    if (filtered.length === 0) {
      rows.push(<div key={'sec-empty-' + section.plane} className={css.desc} style={{ marginBottom: 8 }}>（无匹配）</div>)
    }
    const byLevel: Record<string, SkillSummary[]> = {}
    filtered.forEach((it) => { (byLevel[it.level] = byLevel[it.level] || []).push(it) })
    // 用户级是全局兜底，固定排在项目级之前。
    ;[['user', '用户级'], ['project', '项目级']].forEach(([level, label]) => {
      const gs = byLevel[level as string] || []
      if (gs.length === 0) return
      rows.push(
        <div key={'g-' + section.plane + '-' + level} className={css.group}>
          <span className={css.groupName}>{label}</span>
          <span className={css.count}>{gs.length}</span>
          <span className={css.groupLine} />
        </div>,
      )
      gs.forEach((skill) => {
        // Registered skills have no path; key by name so the row is still stable.
        const rowKey = skill.path !== '' ? skill.path : 'registered:' + section.plane + ':' + skill.name
        const isBusy = busy === rowKey
        rows.push(
          <div key={rowKey} className={css.row}>
            <span className={`${css.iconSlot} ${css.icoSkill}`}>{slotText(skill.name)}</span>
            <div className={css.main} style={{ cursor: 'pointer' }} onClick={() => { view(skill) }}>
              <div className={css.name}>{skill.name}{skill.enabled ? '' : ' （已禁用）'}</div>
              {skill.description ? <div className={css.desc}>{skill.description}</div> : null}
            </div>
            <span className={css.badge}>{sourceLabel(skill.source)}</span>
            {skill.kind === 'registered'
              ? <span className={css.badge}>无指令文件</span>
              : null}
            {skill.kind === 'registered'
              ? null
              : <Switch on={skill.enabled} busy={isBusy} title={skill.enabled ? '点击禁用' : '点击启用'} onToggle={() => { toggle(skill) }} />}
            <button type="button" className={css.btn} onClick={() => { view(skill) }}>{detailName === rowKey ? '收起' : '详情'}</button>
            {skill.kind === 'registered'
              ? null
              : <button type="button" className={`${css.btn} ${css.btnDanger}`} disabled={isBusy} onClick={() => { remove(skill) }}>{confirmDel === rowKey ? '确认删除?' : '删除'}</button>}
          </div>,
        )
        if (detailName === rowKey) {
          const entry = detail
          const d = (entry && entry.path === rowKey) ? entry.data : null
          rows.push(
            <div key={rowKey + '-detail'} className={css.detail}>
              {d === null
                ? <div>加载中…</div>
                : d && d.error
                  ? <div>{d.error}</div>
                  : <div>
                      <div className={css.name}>{d.description || skill.description}</div>
                      {d.whenToUse ? <div className={css.desc}>When to use: {d.whenToUse}</div> : null}
                      <pre className={css.pre}>{d.content || ''}</pre>
                    </div>}
            </div>,
          )
        }
      })
    })
  }

  return (
    <div className={css.panel}>
      <div className={css.section}>
        <div className={css.h}>导入技能</div>
        <div className={css.inline}>
          <input className={css.inputGrow} placeholder="目录路径（含 SKILL.md 的技能目录或平铺 .md）" value={scan.dir} onChange={(e) => { setScan((prev) => ({ ...prev, dir: e.target.value })) }} />
          <button type="button" className={css.btn} onClick={chooseDir}>选择文件夹</button>
          <button type="button" className={css.btn} disabled={scan.busy} onClick={doScan}>{scan.busy ? '扫描中…' : '扫描目录'}</button>
        </div>
        {scan.error ? <div className={css.error}>{scan.error}</div> : null}
        {scan.items.length > 0
          ? <div className={css.scanList}>
              {scan.items.map((it) => (
                <label key={it.sourcePath} className={css.row}>
                  <input type="checkbox" checked={!!scan.selected[it.sourcePath]} onChange={() => { toggleSelect(it.sourcePath) }} />
                  <div className={css.main}>
                    <div className={css.name}>{it.name}{it.kind === 'bundle' ? ' (目录)' : ' (文件)'}</div>
                    {it.description ? <div className={css.desc}>{it.description}</div> : null}
                  </div>
                </label>
              ))}
              <button type="button" className={css.btn} disabled={scan.busy} onClick={doImport}>导入选中 ({Object.keys(scan.selected).length})</button>
            </div>
          : null}
        {scan.note ? <div className={css.note}>{scan.note}</div> : null}
      </div>
      <div className={css.section}>
        <div className={css.inline}>
          <div className={css.hGrow}>技能列表</div>
          <button type="button" className={css.btn} onClick={load}>刷新</button>
        </div>
        {/* 显示内核实际解析出的项目根，避免「项目级扫错目录」无法自查 */}
        <div className={css.desc}>
          {props.cwd === ''
            ? '未识别项目工作区，只列出用户级技能'
            : list.projectRoot === ''
              ? '项目工作区：' + props.cwd
              : '项目根：' + list.projectRoot + (list.markerFound ? '（含 .git 标记）' : '（无 .git 标记，按会话目录）')
                + '　项目级技能读 <项目根>/.dsh/skills 与 <项目根>/.agents/skills'}
        </div>
        <div className={css.inline}>
          <input className={css.inputGrow} placeholder="搜索技能名称…" value={query} onChange={(e) => { setQuery(e.target.value) }} />
          <select className={css.filterSelect} value={enabledFilter} onChange={(e) => { setEnabledFilter(e.target.value as 'all' | 'enabled' | 'disabled') }}>
            <option value="all">全部</option>
            <option value="enabled">已启用</option>
            <option value="disabled">未启用</option>
          </select>
        </div>
        {msg ? <div className={css.error}>{msg}</div> : null}
        {list.error ? <div className={css.error}>{list.error}</div> : null}
        {list.loading
          ? <div>加载中…</div>
          : (rows.length === 0 ? <div>没有发现技能</div> : rows)}
      </div>
    </div>
  )
}

function McpPanel(props: { refreshKey: number; onChanged: () => void }) {
  const [list, setList] = useState<{ loading: boolean; servers: McpServerSummary[]; error: string }>({ loading: true, servers: [], error: '' })
  const [form, setForm] = useState<McpForm>(EMPTY_FORM)
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')
  const [confirmDel, setConfirmDel] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const load = () => {
    setList({ loading: true, servers: [], error: '' })
    api.listMcp().then((servers) => {
      setList({ loading: false, servers, error: '' })
    }).catch((e) => {
      setList({ loading: false, servers: [], error: String((e as Error)?.message || e) })
    })
  }

  useEffect(() => { load() }, [props.refreshKey])

  const patch = (p: Partial<McpForm>) => { setForm((prev) => ({ ...prev, ...p })) }

  const buildServer = (): McpServerConfig | null => {
    if (form.mode === 'json') {
      try { return JSON.parse(form.json) as McpServerConfig }
      catch (e) { setMsg('JSON 解析失败：' + String((e as Error)?.message || e)); return null }
    }
    const server: McpServerConfig = { name: form.name.trim(), transport: form.transport, enabled: true }
    if (form.transport === 'stdio') {
      server.command = form.command.trim()
      server.args = form.args.split(/\n/).map((l) => l.trim()).filter((l) => l !== '')
      server.cwd = form.cwd.trim()
      server.env = parseKv(form.env)
    } else {
      server.url = form.url.trim()
      server.headers = parseKv(form.headers)
    }
    return server
  }

  const save = (server: McpServerConfig | null) => {
    if (!server) return
    setBusy('save')
    setMsg('')
    api.saveMcp(server).then(() => {
      setBusy('')
      setMsg('已保存 ' + server.name)
      setForm(EMPTY_FORM)
      load()
    }).catch((e) => { setBusy(''); setMsg(String((e as Error)?.message || e)) })
  }

  const toggle = (s: McpServerSummary) => {
    setMsg('')
    api.setMcpEnabled(s.name, !s.enabled).then(() => { load() }).catch((e) => { setMsg(String((e as Error)?.message || e)) })
  }

  const remove = (s: McpServerSummary) => {
    if (confirmDel !== s.name) { setConfirmDel(s.name); return }
    setConfirmDel(null)
    setMsg('')
    api.deleteMcp(s.name).then(() => { load() }).catch((e) => { setMsg(String((e as Error)?.message || e)) })
  }

  const edit = (s: McpServerSummary) => {
    setForm({
      name: s.name, transport: s.transport || 'stdio', command: s.command || '',
      args: (s.args || []).join('\n'), env: kvText(s.env), cwd: s.cwd || '',
      url: s.url || '', headers: kvText(s.headers), mode: 'form', json: JSON.stringify(s, null, 2),
    })
    setConfirmDel(null)
  }

  const test = (server: McpServerConfig | null) => {
    if (!server) return
    setBusy('test')
    setMsg('')
    api.testMcp(server).then((r) => {
      setBusy('')
      setMsg(r.ok ? '连接成功' : '连接失败：' + (r.error || 'unknown error'))
    }).catch((e) => { setBusy(''); setMsg(String((e as Error)?.message || e)) })
  }

  const statusLabel: Record<string, string> = {
    connecting: '连接中', running: '运行中', failed: '失败', stopped: '已停止',
  }

  const mq = query.trim().toLowerCase()
  const filteredServers = list.servers.filter((s) => mq === '' || s.name.toLowerCase().includes(mq))

  return (
    <div className={css.panel}>
      <div className={css.section}>
        <div className={css.inline}>
          <div className={css.hGrow}>MCP 服务器</div>
          <input className={css.inputGrow} placeholder="搜索服务器名称…" value={query} onChange={(e) => { setQuery(e.target.value) }} />
        </div>
        {msg ? <div className={css.error}>{msg}</div> : null}
        {list.error ? <div className={css.error}>{list.error}</div> : null}
        {list.loading
          ? <div>加载中…</div>
          : (filteredServers.length === 0
            ? <div>{list.servers.length === 0 ? '尚未配置任何 MCP 服务器' : '没有匹配的服务器'}</div>
            : filteredServers.map((s) => (
                <div key={s.name} className={css.row}>
                  <span className={`${css.iconSlot} ${css.icoMcp}`}>{slotText(s.name)}</span>
                  <div className={css.main}>
                    <div className={css.name}>{s.name}{s.enabled ? '' : ' （已禁用）'} <span className={css.status}>{statusLabel[s.status] || s.status}</span></div>
                    <div className={css.desc}>{s.transport}{s.transport === 'stdio' ? ' · ' + (s.command || '') : ' · ' + (s.url || '')}</div>
                    {s.error ? <div className={css.error}>{s.error}</div> : null}
                  </div>
                  <Switch on={s.enabled === true} title={s.enabled ? '点击禁用' : '点击启用'} onToggle={() => { toggle(s) }} />
                  <button type="button" className={css.btn} onClick={() => { edit(s) }}>编辑</button>
                  <button type="button" className={`${css.btn} ${css.btnDanger}`} onClick={() => { remove(s) }}>{confirmDel === s.name ? '确认删除?' : '删除'}</button>
                </div>
              )))}
      </div>
      <div className={css.section}>
        <div className={css.h}>新建 / 编辑服务器</div>
        <div className={css.inline}>
          <button type="button" className={form.mode === 'form' ? `${css.btn} ${css.btnActive}` : css.btn} onClick={() => { patch({ mode: 'form' }) }}>表单</button>
          <button type="button" className={form.mode === 'json' ? `${css.btn} ${css.btnActive}` : css.btn} onClick={() => { patch({ mode: 'json' }) }}>JSON</button>
        </div>
        {form.mode === 'form'
          ? <div className={css.form}>
              <Field label="名称 name"><input className={css.input} value={form.name} placeholder="例如 github" onChange={(e) => { patch({ name: e.target.value }) }} /></Field>
              <Field label="传输 transport">
                <select className={css.input} value={form.transport} onChange={(e) => { patch({ transport: e.target.value as 'stdio' | 'streamable-http' }) }}>
                  <option value="stdio">stdio</option>
                  <option value="streamable-http">streamable-http</option>
                </select>
              </Field>
              {form.transport === 'stdio'
                ? <div>
                    <Field label="命令 command"><input className={css.input} value={form.command} placeholder="npx" onChange={(e) => { patch({ command: e.target.value }) }} /></Field>
                    <Field label="参数 args（每行一个）"><textarea className={css.input} rows={2} value={form.args} placeholder={'-y\n@modelcontextprotocol/server-github'} onChange={(e) => { patch({ args: e.target.value }) }} /></Field>
                    <Field label="环境变量 env（KEY=VALUE 每行一个）"><textarea className={css.input} rows={2} value={form.env} onChange={(e) => { patch({ env: e.target.value }) }} /></Field>
                    <Field label="工作目录 cwd"><input className={css.input} value={form.cwd} onChange={(e) => { patch({ cwd: e.target.value }) }} /></Field>
                  </div>
                : <div>
                    <Field label="URL"><input className={css.input} value={form.url} placeholder="http://localhost:3000/mcp" onChange={(e) => { patch({ url: e.target.value }) }} /></Field>
                    <Field label="请求头 headers（KEY=VALUE 每行一个）"><textarea className={css.input} rows={2} value={form.headers} onChange={(e) => { patch({ headers: e.target.value }) }} /></Field>
                  </div>}
              <div className={css.inline}>
                <button type="button" className={`${css.btn} ${css.btnPrimary}`} disabled={busy === 'save'} onClick={() => { save(buildServer()) }}>{busy === 'save' ? '保存中…' : '保存'}</button>
                <button type="button" className={css.btn} disabled={busy === 'test'} onClick={() => { test(buildServer()) }}>{busy === 'test' ? '测试中…' : '测试连接'}</button>
              </div>
            </div>
          : <div className={css.form}>
              <textarea className={css.inputMono} rows={12} value={form.json} placeholder={'{\n  "name": "github",\n  "transport": "stdio",\n  "command": "npx",\n  "args": ["-y", "@modelcontextprotocol/server-github"],\n  "enabled": true\n}'} onChange={(e) => { patch({ json: e.target.value }) }} />
              <button type="button" className={`${css.btn} ${css.btnPrimary}`} disabled={busy === 'save'} onClick={() => { save(buildServer()) }}>{busy === 'save' ? '保存中…' : '保存'}</button>
            </div>}
        <div className={css.desc}>配置持久化到 ~/.dsh/mcp.json；启用的服务器经 @deepseek-ai/dsh-mcp-client 真实连接并把工具注册为 mcp__&lt;server&gt;__&lt;tool&gt;。</div>
      </div>
    </div>
  )
}

function Field(props: { label: string; children: ReactNode }) {
  return (
    <label className={css.fieldLabel}>
      <span className={css.fieldName}>{props.label}</span>
      {props.children}
    </label>
  )
}
/** Starter body for a brand-new instruction file. */
function instructionStarter(slot: InstructionSlot): string {
  return `# ${slot.name}\n\n`
}

/** Human label for one instruction group. */
function instructionGroupLabel(scope: string, dir: string, absoluteDir: string): string {
  if (scope === 'user-global') return '用户级'
  return dir === '' ? `项目级 · 项目根（${absoluteDir}）` : `项目级 · ${dir}/（${absoluteDir}）`
}

/**
 * Instruction files (the AGENTS.md / CLAUDE.md family) — the third managed
 * dimension. Read-only listing of exactly the seats the harness will load, plus
 * detail / create / delete. No enable toggle: the harness selects by filename, so
 * a rename is a semantic change, not a switch. No inline editing either — these
 * files are read into every turn, so the panel shows what is on disk (the same
 * shape the skills tab uses) and leaves rewriting to the editor of your choice.
 */
function InstructionsPanel(props: { cwd: string; refreshKey: number; onChanged: () => void }) {
  const [list, setList] = useState<{ loading: boolean; slots: InstructionSlot[]; error: string; projectRoot: string; markerFound: boolean }>({ loading: true, slots: [], error: '', projectRoot: '', markerFound: false })
  const [viewing, setViewing] = useState<{ path: string; displayPath: string; bytes: number; truncated: boolean; content: string } | null>(null)
  const [creating, setCreating] = useState<{ path: string; displayPath: string } | null>(null)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')
  const [confirmDel, setConfirmDel] = useState<string | null>(null)

  const load = () => {
    setList({ loading: true, slots: [], error: '', projectRoot: '', markerFound: false })
    api.listInstructions(props.cwd).then((r) => {
      setList({ loading: false, slots: r.slots, error: '', projectRoot: r.projectRoot, markerFound: r.markerFound })
    }).catch((e) => { setList({ loading: false, slots: [], error: String((e as Error)?.message || e), projectRoot: '', markerFound: false }) })
  }
  useEffect(() => { load() }, [props.cwd, props.refreshKey])

  const openDetail = (slot: InstructionSlot) => {
    setMsg('')
    setConfirmDel(null)
    if (viewing !== null && viewing.path === slot.path) { setViewing(null); return }
    setViewing(null)
    setBusy(slot.path)
    api.readInstruction(slot.path, props.cwd).then((file: InstructionDetail) => {
      setBusy('')
      setViewing({ path: file.path, displayPath: file.displayPath, bytes: file.bytes, truncated: file.truncated, content: file.content })
    }).catch((e) => { setBusy(''); setMsg(String((e as Error)?.message || e)) })
  }

  const openCreate = (slot: InstructionSlot) => {
    setMsg('')
    setConfirmDel(null)
    setCreating({ path: slot.path, displayPath: slot.displayPath })
    setDraft(instructionStarter(slot))
  }

  const create = () => {
    if (creating === null) return
    setBusy('save')
    setMsg('')
    api.saveInstruction(creating.path, draft, props.cwd).then(() => {
      setBusy('')
      setMsg('已创建 ' + creating.displayPath + '（下一个会话生效）')
      setCreating(null)
      load()
      props.onChanged()
    }).catch((e) => { setBusy(''); setMsg(String((e as Error)?.message || e)) })
  }

  const remove = (slot: InstructionSlot) => {
    if (confirmDel !== slot.path) { setConfirmDel(slot.path); return }
    setConfirmDel(null)
    setBusy(slot.path)
    setMsg('')
    api.deleteInstruction(slot.path, props.cwd).then(() => {
      setBusy('')
      setMsg('已删除 ' + slot.displayPath)
      if (viewing !== null && viewing.path === slot.path) setViewing(null)
      if (creating !== null && creating.path === slot.path) setCreating(null)
      load()
      props.onChanged()
    }).catch((e) => { setBusy(''); setMsg(String((e as Error)?.message || e)) })
  }

  const groups: { key: string; label: string; slots: InstructionSlot[] }[] = []
  list.slots.forEach((slot) => {
    const key = slot.scope === 'user-global' ? 'user-global' : 'project:' + slot.dir
    const absoluteDir = slot.path.slice(0, slot.path.length - slot.name.length - 1)
    let group = groups.find((g) => g.key === key)
    if (group === undefined) {
      group = { key, label: instructionGroupLabel(slot.scope, slot.dir, absoluteDir), slots: [] }
      groups.push(group)
    }
    group.slots.push(slot)
  })

  return (
    <div className={css.panel}>
      <div className={css.section}>
        <div className={css.inline}>
          <div className={css.hGrow}>指令文件</div>
          <button type="button" className={css.btn} onClick={load}>刷新</button>
        </div>
        <div className={css.desc}>
          每轮会被读进上下文的规则文件；顺序 = 用户级 → 项目根 → 逐级深入（越具体越优先）。
          文件名是白名单（AGENTS.md / CLAUDE.md / *.local.md），改名等于不再被读取，所以这里只做查看 / 新建 / 删除。
        </div>
        {props.cwd !== '' && list.projectRoot !== ''
          ? <div className={css.desc}>
              {'项目根：' + list.projectRoot + (list.markerFound ? '（含 .git 标记）' : '（无 .git 标记，按会话目录）')}
            </div>
          : null}
        {msg ? <div className={css.note}>{msg}</div> : null}
        {list.error ? <div className={css.error}>{list.error}</div> : null}
        {list.loading
          ? <div>加载中…</div>
          : (list.slots.length === 0
            ? <div>{props.cwd ? '没有可管理的指令文件' : '未识别项目工作区，仅列出用户级'}</div>
            : groups.map((group) => (
                <div key={group.key} className={css.section}>
                  <div className={css.group}>
                    <span className={css.groupName}>{group.label}</span>
                    <span className={css.count}>{group.slots.length}</span>
                    <span className={css.groupLine} />
                  </div>
                  {group.slots.map((slot) => {
                    const isBusy = busy === slot.path
                    const opened = viewing !== null && viewing.path === slot.path
                    return (
                      <Fragment key={slot.path}>
                        <div className={css.row}>
                          <span className={`${css.iconSlot} ${css.icoIns}`}>{slotText(slot.name)}</span>
                          <div className={css.main}>
                            <div className={css.name}>
                              {slot.name}
                              {slot.exists ? '' : ' （未创建）'}
                              {slot.local ? ' · 个人覆盖' : ''}
                            </div>
                            <div className={css.desc}>
                              {slot.displayPath}
                              {slot.exists ? ` · ${slot.bytes} B` : ''}
                              {slot.oversize ? ' · ⚠ 超过 1 MB，DSH 会忽略该文件' : ''}
                            </div>
                          </div>
                          <span className={css.badge}>{slot.exists ? '会被读取' : '缺失'}</span>
                          {slot.exists
                            ? <button type="button" className={css.btn} disabled={isBusy} onClick={() => { openDetail(slot) }}>{isBusy ? '读取中…' : (opened ? '收起' : '详情')}</button>
                            : <button type="button" className={`${css.btn} ${css.btnPrimary}`} onClick={() => { openCreate(slot) }}>新建</button>}
                          {slot.exists
                            ? (
                              <button type="button" className={`${css.btn} ${css.btnDanger}`} disabled={isBusy} onClick={() => { remove(slot) }}>
                                {confirmDel === slot.path ? '确认删除?' : '删除'}
                              </button>
                              )
                            : null}
                        </div>
                        {opened
                          ? <div className={css.detail}>
                              <div className={css.desc}>
                                {viewing.displayPath}{' · '}{viewing.bytes} B
                                {viewing.truncated ? ' · 文件超过 512 KiB，只显示前一段' : ''}
                              </div>
                              <pre className={css.pre}>{viewing.content}</pre>
                            </div>
                          : null}
                      </Fragment>
                    )
                  })}
                </div>
              )))}
      </div>
      {creating
        ? (
          <div className={css.section}>
            <div className={css.inline}>
              <div className={css.hGrow}>新建 {creating.displayPath}</div>
            </div>
            <textarea
              className={css.inputMono}
              rows={10}
              value={draft}
              spellCheck={false}
              onChange={(e) => { setDraft(e.target.value) }}
            />
            <div className={css.inline}>
              <button type="button" className={`${css.btn} ${css.btnPrimary}`} disabled={busy === 'save'} onClick={create}>{busy === 'save' ? '创建中…' : '创建'}</button>
              <button type="button" className={css.btn} onClick={() => { setCreating(null); setMsg('') }}>取消</button>
              <div className={css.desc}>创建后写入磁盘，下一个会话生效（当前会话已加载的指令不变）。</div>
            </div>
          </div>
          )
        : null}
    </div>
  )
}
