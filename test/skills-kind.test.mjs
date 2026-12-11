import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/**
 * `kindOf` decides whether the panel offers delete, and which shape the delete
 * route removes. Its job is to guarantee that a folder delete can only ever
 * remove one skill. These tests pin the two shapes that used to be dangerous:
 * a resource *directory* masquerading as a path, and a flat `<root>/SKILL.md`.
 */

// Imported through the built entry so the test exercises shipped code.
const { SkillsManager } = await import('../lib/index.js')

function workspace() {
  return mkdtempSync(join(tmpdir(), 'skm-kind-'))
}

test('注册中心条目无 path、只有目录型 resourceBase 时不产出可删除路径', async () => {
  const manager = new SkillsManager()
  const resourceDir = workspace()
  const listing = await manager.listEffectiveSkills({
    async snapshot() {
      return {
        complete: true,
        skills: [{
          name: 'office',
          description: 'd',
          invocation: { modelInvocable: true, userInvocable: true },
          source: 'bundled',
          provider: 'dsh-office',
          // No `path`; the provider only exposes a resource directory.
          resourceBase: { kind: 'directory', path: resourceDir },
        }],
      }
    },
  })
  const hit = listing.items.find((i) => i.name === 'office')
  assert.ok(hit !== undefined)
  assert.equal(hit.kind, 'registered', '目录型 resourceBase 不得被当成文件或 bundle')
  assert.equal(hit.path, '', 'path 必须为空，否则删除会递归删掉插件资源目录')
})

test('根级平铺 SKILL.md 不被判成 bundle（否则删除会清空整个技能根）', async () => {
  const root = workspace()
  // DSH 把 <root>/SKILL.md 当作平铺文件技能；目录名就是根名。
  writeFileSync(join(root, 'SKILL.md'), '---\nname: flat\ndescription: d\n---\nbody\n', 'utf8')
  const items = new SkillsManager().scanRoot(root, 'user-dsh')
  const hit = items.find((i) => i.name === 'flat')
  assert.ok(hit !== undefined, '平铺 SKILL.md 应被识别为技能')
  assert.equal(hit.kind, 'file', '平铺 SKILL.md 必须是 file，bundle 会删到根目录')
})

test('目录包内的 SKILL.md 判为 bundle', async () => {
  const root = workspace()
  const dir = join(root, 'bundled-skill')
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'SKILL.md'), '---\nname: bundled-skill\ndescription: d\n---\nbody\n', 'utf8')
  const hit = new SkillsManager().scanRoot(root, 'user-dsh').find((i) => i.name === 'bundled-skill')
  assert.ok(hit !== undefined)
  assert.equal(hit.kind, 'bundle')
})

test('回退列表必须自称不完整', async () => {
  const manager = new SkillsManager()
  const listing = await manager.listEffectiveSkills(undefined, undefined)
  assert.equal(listing.catalog.authoritative, false)
  assert.equal(listing.catalog.complete, false, '四根扫盘不可能完整，不能说 complete=true')
  assert.ok(existsSync(join(process.cwd(), 'package.json')), 'sanity: cwd 是仓库根')
})

test('未提供 scope 时不得标为权威', async () => {
  const manager = new SkillsManager()
  const seen = []
  const registry = {
    async snapshot(options) {
      seen.push(options)
      return { complete: true, skills: [] }
    },
  }
  const unscoped = await manager.listEffectiveSkills(registry, 'D:/x')
  assert.equal(unscoped.catalog.authoritative, false, 'global 层不等于 agent 实际加载集')
  assert.deepEqual(seen[0], { cwd: 'D:/x' }, '未给 scope 时不应凭空构造')

  const scoped = await manager.listEffectiveSkills(registry, 'D:/x', 'agent-scope-key')
  assert.equal(scoped.catalog.authoritative, true)
  assert.equal(seen[1].scope, 'agent-scope-key', 'scope 必须透传给注册中心')
})
