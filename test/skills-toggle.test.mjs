import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { SkillsManager } from '../lib/index.js'

/** Write a skill bundle and return its SKILL.md path. */
function makeSkill(root, name, frontmatter, eol = '\n') {
  const dir = join(root, name)
  mkdirSync(dir, { recursive: true })
  const file = join(dir, 'SKILL.md')
  const body = ['---', `name: ${name}`, 'description: d', ...frontmatter.split('\n').filter(Boolean), '---', 'body', ''].join(eol)
  writeFileSync(file, body, 'utf8')
  return file
}

function workspace() {
  return mkdtempSync(join(tmpdir(), 'skm-'))
}

const enabledOf = (root, name) => new SkillsManager().scanRoot(root, 'user-dsh').find((i) => i.name === name)?.enabled

// ── 启停判定（AND 语义） ──────────────────────────────────────────────────────

test('只写 disable-model-invocation 必须判为已禁用', () => {
  const root = workspace()
  makeSkill(root, 'only-disable', 'disable-model-invocation: true')
  assert.equal(enabledOf(root, 'only-disable'), false, '仅关掉模型面也是禁用；OR 会误判成启用')
})

test('只写 user-invocable: false 必须判为已禁用', () => {
  const root = workspace()
  makeSkill(root, 'only-user', 'user-invocable: false')
  assert.equal(enabledOf(root, 'only-user'), false)
})

test('两个标记都不写时启用', () => {
  const root = workspace()
  makeSkill(root, 'plain', '')
  assert.equal(enabledOf(root, 'plain'), true)
})

test('显式写 false 不构成禁用', () => {
  const root = workspace()
  makeSkill(root, 'explicit-false', 'disable-model-invocation: false')
  assert.equal(enabledOf(root, 'explicit-false'), true)
})

// ── 改写行为 ─────────────────────────────────────────────────────────────────

test('禁用再启用往返：不残留 invocation 键', () => {
  const root = workspace()
  const manager = new SkillsManager()
  const file = makeSkill(root, 'roundtrip', '')
  manager.setSkillEnabled(file, false)
  assert.equal(enabledOf(root, 'roundtrip'), false)
  manager.setSkillEnabled(file, true)
  assert.equal(enabledOf(root, 'roundtrip'), true)
  const text = readFileSync(file, 'utf8')
  assert.ok(!/disable-model-invocation/.test(text), '启用后不应残留 disable-model-invocation')
  assert.ok(!/user-invocable/.test(text), '启用后不应残留 user-invocable')
})

test('已是启用态时启用是逐字节空操作', () => {
  const root = workspace()
  const manager = new SkillsManager()
  const file = makeSkill(root, 'noop', 'modelInvocable: false\nuserInvocable: true')
  const before = readFileSync(file, 'utf8')
  manager.setSkillEnabled(file, true)
  assert.equal(readFileSync(file, 'utf8'), before, '非契约键与整体字节都不该变')
  const text = readFileSync(file, 'utf8')
  assert.ok(/modelInvocable: false/.test(text), '非契约键不在本文件格式内')
})

test('禁用时保留用户自己的拼写，不覆盖成 true/false', () => {
  const root = workspace()
  const manager = new SkillsManager()
  const file = makeSkill(root, 'keep-spelling', 'disable-model-invocation: yes')
  manager.setSkillEnabled(file, false)
  const text = readFileSync(file, 'utf8')
  assert.ok(/disable-model-invocation: yes/.test(text), '已有的禁用写法应原样保留')
  assert.ok(!/disable-model-invocation: true/.test(text), '不应改写成 true')
})

test('禁用时保留用户已有的 user-invocable: no', () => {
  const root = workspace()
  const manager = new SkillsManager()
  const file = makeSkill(root, 'keep-no', 'user-invocable: no')
  manager.setSkillEnabled(file, false)
  const text = readFileSync(file, 'utf8')
  assert.ok(/user-invocable: no/.test(text))
  assert.ok(!/user-invocable: false/.test(text))
})

test('嵌套同名键不被动：metadata 下的 disable-model-invocation 必须保留', () => {
  const root = workspace()
  const manager = new SkillsManager()
  const file = makeSkill(root, 'nested', 'metadata:\n  disable-model-invocation: true')
  manager.setSkillEnabled(file, true)
  const text = readFileSync(file, 'utf8')
  assert.ok(/metadata:/.test(text), 'metadata 键必须还在')
  assert.ok(/^ {2}disable-model-invocation: true/m.test(text), '缩进键属于 metadata，不是技能开关')
})

test('启用时移除禁用键但保留行内注释所在的其它行', () => {
  const root = workspace()
  const manager = new SkillsManager()
  const file = makeSkill(root, 'with-comment', 'disable-model-invocation: true  # 临时关掉\ntags: x')
  manager.setSkillEnabled(file, false)
  let text = readFileSync(file, 'utf8')
  assert.ok(/# 临时关掉/.test(text), '已是禁用态时该行原样保留，注释不能丢')
  manager.setSkillEnabled(file, true)
  text = readFileSync(file, 'utf8')
  assert.ok(!/disable-model-invocation/.test(text), '启用后禁用键应移除')
  assert.ok(/tags: x/.test(text), '其它键不受影响')
})

test('CRLF 文件：启用已是启用态的技能逐字节不变', () => {
  const root = workspace()
  const manager = new SkillsManager()
  const file = makeSkill(root, 'crlf', '', '\r\n')
  const before = readFileSync(file, 'utf8')
  manager.setSkillEnabled(file, true)
  assert.equal(readFileSync(file, 'utf8'), before, '不得改动换行符')
})

test('CRLF 文件：禁用后仍保持 CRLF', () => {
  const root = workspace()
  const manager = new SkillsManager()
  const file = makeSkill(root, 'crlf2', '', '\r\n')
  manager.setSkillEnabled(file, false)
  const text = readFileSync(file, 'utf8')
  assert.ok(text.includes('\r\n'), '禁用写入不得把 CRLF 换成 LF')
})

test('启用会移除 user-invocable: false（它就是排除项本身）', () => {
  const root = workspace()
  const manager = new SkillsManager()
  const file = makeSkill(root, 'human-only', 'user-invocable: false')
  // 面板的「启用」语义是「两个面都开」。`user-invocable: false` 是一条排除，
  // 属于要移除的对象；这里验证的是移除后不留残渣，而不是保留它。
  manager.setSkillEnabled(file, true)
  const text = readFileSync(file, 'utf8')
  assert.ok(!/user-invocable/.test(text), '启用后排除项应移除')
  assert.equal(enabledOf(root, 'human-only'), true)
})

test('禁用会给只对模型可见的技能补上人类面的排除', () => {
  const root = workspace()
  const manager = new SkillsManager()
  const file = makeSkill(root, 'model-only', 'user-invocable: false')
  manager.setSkillEnabled(file, false)
  const text = readFileSync(file, 'utf8')
  assert.ok(/user-invocable: false/.test(text), '原本的排除保留，不重写')
  assert.ok(/disable-model-invocation: true/.test(text), '缺的那条才补上')
  assert.equal(enabledOf(root, 'model-only'), false)
})

test('重复键折叠为一条', () => {
  const root = workspace()
  const manager = new SkillsManager()
  const file = makeSkill(root, 'dupe', 'disable-model-invocation: true\ndisable-model-invocation: true')
  manager.setSkillEnabled(file, false)
  const hits = readFileSync(file, 'utf8').match(/^disable-model-invocation:/gm) ?? []
  assert.equal(hits.length, 1, '重复的禁用键应折叠')
})

test('无 frontmatter 的文件原样返回', () => {
  const root = workspace()
  const manager = new SkillsManager()
  const dir = join(root, 'broken')
  mkdirSync(dir, { recursive: true })
  const file = join(dir, 'SKILL.md')
  writeFileSync(file, 'no frontmatter here\n', 'utf8')
  manager.setSkillEnabled(file, false)
  assert.equal(readFileSync(file, 'utf8'), 'no frontmatter here\n')
})
