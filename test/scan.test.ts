/**
 * 扫描纯函数单测（node:test，Node ≥ 22.6 原生跑 .TS）：候选生成
 * （footerSlotCandidates）与覆盖排除（coveredTriggerLabels /
 * uncoveredList）。只测注册表 → 候选的映射纪律：剔除 palette 自身、
 * 无标签 / 超长标签注册不可收编、thunk label 按调用时刻解析、按 id
 * 与标签去重；DOM / slots 服务不在测试面内。
 */
import { strict as assert } from 'node:assert'
import { describe, it } from 'node:test'
import { coveredTriggerLabels, footerSlotCandidates, uncoveredList } from '../src/client/scan.ts'

describe('footerSlotCandidates', () => {
  it('解析 string 与 thunk 两种 label', () => {
    const candidates = footerSlotCandidates([
      { options: { id: 'a', label: 'Diary' } },
      { options: { id: 'b', label: () => 'Usage' } },
    ])
    assert.deepEqual(candidates, [
      { label: 'Diary', id: 'a' },
      { label: 'Usage', id: 'b' },
    ])
  })

  it('剔除 palette 自身的注册', () => {
    const candidates = footerSlotCandidates([
      { options: { id: 'palette-board', label: 'Palette' } },
      { options: { id: 'other', label: 'Other' } },
    ])
    assert.equal(candidates.length, 1)
    assert.equal(candidates[0]?.id, 'other')
  })

  it('无标签或超长标签的注册不可收编', () => {
    const long = 'x'.repeat(41)
    const candidates = footerSlotCandidates([
      { options: { id: 'no-label' } },
      { options: { id: 'thunk-empty', label: () => '  ' } },
      { options: { id: 'too-long', label: long } },
      { options: { id: 'ok', label: 'Fine' } },
    ])
    assert.deepEqual(candidates, [{ label: 'Fine', id: 'ok' }])
  })

  it('按 id 与标签（忽略大小写）去重', () => {
    const candidates = footerSlotCandidates([
      { options: { id: 'dup', label: 'One' } },
      { options: { id: 'dup', label: 'One again' } },
      { options: { id: 'x', label: 'Notes' } },
      { options: { id: 'y', label: 'notes' } },
    ])
    assert.deepEqual(candidates, [
      { label: 'One', id: 'dup' },
      { label: 'Notes', id: 'x' },
    ])
  })
})

describe('coveredTriggerLabels / uncoveredList', () => {
  it('footerTrigger 数组构成覆盖集（小写）', () => {
    const covered = coveredTriggerLabels([
      { metadata: { footerTrigger: ['Notes'] } },
      { metadata: { footerTrigger: ['nope', 42] } },
      { metadata: { link: '/x' } },
      {},
    ])
    assert.deepEqual([...covered].sort(), ['nope', 'notes'])
  })

  it('覆盖集排除同名候选', () => {
    const rest = uncoveredList(
      [
        { label: 'Notes', id: 'a' },
        { label: 'Diary', id: 'b' },
      ],
      new Set(['notes']),
    )
    assert.deepEqual(rest, [{ label: 'Diary', id: 'b' }])
  })
})
