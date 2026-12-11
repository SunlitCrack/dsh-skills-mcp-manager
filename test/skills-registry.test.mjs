import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SkillsManager } from '../lib/index.js'

/**
 * The registry-shaped fixture: only the members `listEffectiveSkills` reads.
 * Real entries also carry whenToUse/resourceBase, exercised separately below.
 */
function fakeRegistry(skills, { complete = true, fail = false } = {}) {
  return {
    async snapshot() {
      if (fail) throw new Error('provider exploded')
      return { skills, complete }
    },
  }
}

test('注册中心：列表沿用注册中心的解析结果（生效集）', async () => {
  const manager = new SkillsManager()
  const listing = await manager.listEffectiveSkills(fakeRegistry([
    {
      name: 'alpha',
      description: 'a',
      invocation: { modelInvocable: true, userInvocable: true },
      source: 'user-dsh',
      provider: 'filesystem',
      path: 'D:/x/alpha/SKILL.md',
    },
  ]), undefined, 'scope-1')
  assert.equal(listing.catalog.authoritative, true, '带 scope 时才是权威视图')
  assert.equal(listing.items.length, 1)
  assert.equal(listing.items[0].name, 'alpha')
  assert.equal(listing.items[0].enabled, true)
  assert.equal(listing.items[0].kind, 'bundle')
  assert.deepEqual(listing.catalog.providers, ['filesystem'])
})

test('注册中心：custom 来源可见（这是直接扫盘拿不到的）', async () => {
  const manager = new SkillsManager()
  const listing = await manager.listEffectiveSkills(fakeRegistry([
    {
      name: 'from-custom',
      description: 'c',
      invocation: { modelInvocable: true, userInvocable: true },
      source: 'custom',
      provider: 'filesystem',
      path: 'D:/repo/skills/from-custom/SKILL.md',
    },
  ]), undefined, 'scope-1')
  const hit = listing.items.find((it) => it.name === 'from-custom')
  assert.ok(hit !== undefined, 'customSkillDirs 里的技能必须出现')
  assert.equal(hit.source, 'custom')
  assert.equal(hit.level, 'user')
})

test('注册中心：invocation 任一为 false 即视为未启用', async () => {
  const manager = new SkillsManager()
  const listing = await manager.listEffectiveSkills(fakeRegistry([
    { name: 'model-off', description: 'x', invocation: { modelInvocable: false, userInvocable: true }, source: 'user-dsh', provider: 'filesystem', path: 'D:/x/SKILL.md' },
    { name: 'user-off', description: 'y', invocation: { modelInvocable: true, userInvocable: false }, source: 'user-dsh', provider: 'filesystem', path: 'D:/y/SKILL.md' },
  ]), undefined, 'scope-1')
  assert.equal(listing.items.find((i) => i.name === 'model-off').enabled, false)
  assert.equal(listing.items.find((i) => i.name === 'user-off').enabled, false)
  // 两个维度仍各自可见，面板可以区分「对谁不可见」。
  assert.equal(listing.items.find((i) => i.name === 'user-off').modelInvocable, true)
})

test('注册中心：无 path 的条目一律 registered，path 为空', async () => {
  const manager = new SkillsManager()
  const listing = await manager.listEffectiveSkills(fakeRegistry([
    { name: 'registered-one', description: 'v', invocation: { modelInvocable: true, userInvocable: true }, source: 'runtime', provider: 'runtime' },
    { name: 'resource-only', description: 'r', invocation: { modelInvocable: true, userInvocable: true }, source: 'bundled', provider: 'dsh-office', resourceBase: { kind: 'directory', path: 'D:/assets/office' } },
  ]), undefined, 'scope-1')
  for (const name of ['registered-one', 'resource-only']) {
    const hit = listing.items.find((i) => i.name === name)
    assert.ok(hit !== undefined)
    assert.equal(hit.kind, 'registered', `${name}: 没有指令文件就不能给出可删除路径`)
    assert.equal(hit.path, '', `${name}: path 必须为空`)
  }
})

test('注册中心：complete=false 如实上报，不假装完整', async () => {
  const manager = new SkillsManager()
  const listing = await manager.listEffectiveSkills(fakeRegistry([], { complete: false }), undefined, 'scope-1')
  assert.equal(listing.catalog.complete, false)
  assert.equal(listing.catalog.authoritative, true)
})

test('注册中心不可用：退回扫盘并明示非权威', async () => {
  const manager = new SkillsManager()
  const listing = await manager.listEffectiveSkills(undefined, undefined)
  assert.equal(listing.catalog.authoritative, false)
  assert.ok(typeof listing.catalog.fallbackReason === 'string' && listing.catalog.fallbackReason.length > 0)
})

test('注册中心抛错：退回扫盘而非整体失败', async () => {
  const manager = new SkillsManager()
  const listing = await manager.listEffectiveSkills(fakeRegistry([], { fail: true }), undefined, 'scope-1')
  assert.equal(listing.catalog.authoritative, false)
  assert.ok(listing.catalog.fallbackReason.includes('provider exploded'))
  assert.ok(Array.isArray(listing.items), '退回路径仍须给出数组')
})
