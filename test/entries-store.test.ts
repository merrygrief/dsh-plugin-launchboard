/**
 * 宿主存储层单测（node:test，Node ≥ 22.6 原生跑 .ts）。
 *
 * 覆盖：sanitizeEntries / sanitizeLayout 校验、ENOENT 空目录（懒落盘）、
 * v1.6–v1.7 纯数组文件迁移、损坏备份（.bak）+ 重置为空、非法布局记录
 * 读取时逐键丢弃、保存往返与 size 上限。全部注入临时目录路径，绝不
 * 触碰真实 ~/.dsh/storages/palette-board.json。
 */
import { strict as assert } from 'node:assert'
import { access, chmod, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, beforeEach, describe, it } from 'node:test'
import { CatalogLimitError, loadEntries, sanitizeEntries, sanitizeLayout, saveEntries } from '../src/entries-store.ts'

let dir: string
let path: string

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'palette-board-test-'))
  path = join(dir, 'palette-board.json')
})

after(async () => {
  await rm(dir, { recursive: true, force: true })
})

describe('sanitizeEntries', () => {
  it('接受合法记录并原样保留未知字段', () => {
    const entries = sanitizeEntries([
      { id: 'a', title: 'A', description: 'desc', custom: 'kept' },
    ])
    assert.equal(entries.length, 1)
    assert.deepEqual(entries[0], { id: 'a', title: 'A', description: 'desc', custom: 'kept' })
  })

  it('拒绝非数组 / 超上限 / 缺必需字段的记录', () => {
    assert.throws(() => sanitizeEntries(undefined), /must be an array/)
    assert.throws(() => sanitizeEntries({}), /must be an array/)
    assert.throws(() => sanitizeEntries(new Array(201).fill({ id: 'x', title: 't', description: 'd' })), /too many/)
    assert.throws(() => sanitizeEntries([{ id: '', title: 't', description: 'd' }]), /invalid entry/)
    assert.throws(() => sanitizeEntries([{ id: 'x', title: 1, description: 'd' }]), /invalid entry/)
    assert.throws(() => sanitizeEntries([null]), /invalid entry/)
  })

  it('上限类失败抛 CatalogLimitError（host 路由映射 413 的依据）', async () => {
    const tooManyLayout: Record<string, { order?: number }> = {}
    for (let index = 0; index < 201; index += 1) tooManyLayout[`plugin:${index}`] = {}
    const path = join(await mkdtemp(join(tmpdir(), 'palette-limit-')), 'palette-board.json')
    try {
      assert.throws(
        () => sanitizeEntries(new Array(201).fill({ id: 'x', title: 't', description: 'd' })),
        CatalogLimitError,
      )
      assert.throws(() => sanitizeLayout(tooManyLayout), CatalogLimitError)
      const big = new Array(200).fill({ id: 'x'.repeat(1300), title: 't', description: 'd' })
      await assert.rejects(() => saveEntries(big, {}, path), CatalogLimitError)
    } finally {
      await rm(path, { recursive: true, force: true })
    }
  })
})

describe('sanitizeLayout', () => {
  it('接受合法布局记录（含显式 pinned: false）', () => {
    const layout = sanitizeLayout({
      'plugin:a': { order: 3, pinned: true },
      'plugin:b': { pinned: false },
      'plugin:c': {},
    })
    assert.deepEqual(layout, {
      'plugin:a': { order: 3, pinned: true },
      'plugin:b': { pinned: false },
      'plugin:c': {},
    })
  })

  it('拒绝非对象 / 数组 / 非法记录值', () => {
    assert.throws(() => sanitizeLayout(undefined), /must be an object/)
    assert.throws(() => sanitizeLayout([]), /must be an object/)
    assert.throws(() => sanitizeLayout([{ order: 1 }]), /must be an object/)
    assert.throws(() => sanitizeLayout({ 'plugin:a': { order: 'first' } }), /invalid layout record/)
    assert.throws(() => sanitizeLayout({ 'plugin:a': { pinned: 'yes' } }), /invalid layout record/)
    assert.throws(() => sanitizeLayout({ 'plugin:a': null }), /invalid layout record/)
    assert.throws(() => sanitizeLayout({ 'plugin:a': 3 }), /invalid layout record/)
  })
})

describe('loadEntries', () => {
  it('文件不存在：空目录，且不落盘（懒创建）', async () => {
    const { entries, layout, backedUp } = await loadEntries(path)
    assert.deepEqual(entries, [])
    assert.deepEqual(layout, {})
    assert.equal(backedUp, false)
    // 未创建文件：下次读取仍是 ENOENT 路径。
    await assert.rejects(() => access(path))
    const second = await loadEntries(path)
    assert.deepEqual(second.entries, [])
  })

  it('v1.6–v1.7 纯数组文件：读取时迁移为双段，不改写磁盘', async () => {
    const legacy = JSON.stringify([
      { id: 'ok', title: 'OK', description: 'd', order: 2, pinned: true },
      { id: 'bad', title: 42 },
    ])
    await writeFile(path, legacy, 'utf8')
    const { entries, layout, backedUp } = await loadEntries(path)
    assert.equal(backedUp, false)
    assert.equal(entries.length, 1)
    assert.equal(entries[0]?.id, 'ok')
    assert.deepEqual(layout, {})
    // 磁盘仍是旧数组（迁移在下一次 PUT 才落盘）。
    assert.equal(await readFile(path, 'utf8'), legacy)
  })

  it('双段文件：两段原样读出，非法布局记录逐键丢弃', async () => {
    await writeFile(path, JSON.stringify({
      entries: [{ id: 'a', title: 'A', description: 'd' }],
      layout: {
        'plugin:a': { order: 1, pinned: false },
        'plugin:bad': { order: 'nope' },
        'plugin:null': null,
      },
    }), 'utf8')
    const { entries, layout } = await loadEntries(path)
    assert.equal(entries.length, 1)
    assert.deepEqual(layout, { 'plugin:a': { order: 1, pinned: false } })
  })

  it('损坏 JSON：先备份 .bak 再重置为空目录', async () => {
    await writeFile(path, '{corrupt!!!', 'utf8')
    const { entries, layout, backedUp } = await loadEntries(path)
    assert.equal(backedUp, true)
    assert.deepEqual(entries, [])
    assert.deepEqual(layout, {})
    assert.equal(await readFile(`${path}.bak`, 'utf8'), '{corrupt!!!')
    // 主文件已重置为空目录对象。
    const onDisk = JSON.parse(await readFile(path, 'utf8')) as { entries: unknown[]; layout: unknown }
    assert.deepEqual(onDisk.entries, [])
    assert.deepEqual(onDisk.layout, {})
  })

  it('合法 JSON 但既非数组也非目录对象：同样视为损坏（备份 + 重置）', async () => {
    await writeFile(path, '42', 'utf8')
    const { entries, backedUp } = await loadEntries(path)
    assert.equal(backedUp, true)
    assert.deepEqual(entries, [])
    assert.equal(await readFile(`${path}.bak`, 'utf8'), '42')
  })

  it('双段文件里 entries 段的无效记录被过滤，不触发重置', async () => {
    await writeFile(path, JSON.stringify({
      entries: [
        { id: 'ok', title: 'OK', description: 'd' },
        { id: 'bad', title: 42 },
        'nonsense',
      ],
      layout: {},
    }), 'utf8')
    const { entries, backedUp } = await loadEntries(path)
    assert.equal(backedUp, false)
    assert.equal(entries.length, 1)
    assert.equal(entries[0]?.id, 'ok')
  })

  it('非 ENOENT 的读错误（如权限）上抛，绝不覆盖重写', async () => {
    await writeFile(path, '[]', 'utf8')
    await chmod(path, 0o000)
    await assert.rejects(() => loadEntries(path))
    // 文件原样保留（仍是空数组，未被重置覆盖）；恢复权限以便清理。
    await chmod(path, 0o644)
    assert.equal(await readFile(path, 'utf8'), '[]')
  })
})

describe('saveEntries', () => {
  it('两段保存后读取往返一致（entries 含 order/pinned，layout 含显式 pinned: false）', async () => {
    const list = [
      { id: 'x', title: 'X', description: 'd', order: 3, pinned: true },
      { id: 'y', title: 'Y', description: 'd' },
    ]
    const layout = {
      'plugin:telemetry': { order: 0, pinned: true },
      'plugin:usage': { pinned: false },
    }
    await saveEntries(list, layout, path)
    const loaded = await loadEntries(path)
    assert.deepEqual(loaded.entries, list)
    assert.deepEqual(loaded.layout, layout)
  })

  it('layout 缺省保存：空布局段同样往返', async () => {
    await saveEntries([{ id: 'x', title: 'X', description: 'd' }], undefined, path)
    const { layout } = await loadEntries(path)
    assert.deepEqual(layout, {})
  })

  it('超过 size 上限时拒绝写入', async () => {
    // 3 条 100KB 描述 → 序列化后超过 256KB 上限。
    const big = [1, 2, 3].map((index) => ({
      id: `entry-${String(index)}`,
      title: 't',
      description: 'x'.repeat(100_000),
    }))
    await assert.rejects(() => saveEntries(big, {}, path), /too large/)
  })
})
