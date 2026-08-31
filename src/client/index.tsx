/**
 * dsh-plugin-palette-board client half：浏览器半边入口，由宿主 web 壳经
 * 模块系统加载（window.__ModuleLoader__.load，见 tsdown.config.ts 的
 * banner/footer 包装）。
 *
 * 职责：
 * 1. 创建 PaletteHubStore（每激活一个实例）并以 `paletteHub` 服务发布
 *    ——任何 client 插件 `inject = ['paletteHub']` 后即可
 *    `ctx.paletteHub.register(…)` 把入口挂上调色盘；
 * 2. 注册全局快捷键（⌘K / Ctrl+K / Alt+Space 唤出，Esc 关闭）；
 * 3. 向 document.body 挂载调色盘 portal（全屏悬浮层，不进 shell 布局）；
 * 4. 向侧栏 `sidebar.footer.action` slot 注册可见入口（设置按钮上方，
 *    rail 收起态为圆形图标）。
 *
 * 所有注册都包在 ctx.effect 里：fiber 卸载（HMR / 插件禁用）时
 * disposer 自动撤销，重激活干净重建。
 */
import type { Context } from './context.ts'
import { createCatalogSync, loadCatalog } from './catalog.ts'
import { FooterEntry } from './FooterEntry.tsx'
import { LOCALE_NS, attachLocale, detachLocale, enDict, zhDict } from './i18n.ts'
import { createLayoutOverrides } from './layout.ts'
import { mountPalettePortal } from './portal.tsx'
import { registerShortcuts } from './shortcuts.ts'
import { createFooterEntryDiscoverer, FOOTER_ENTRY_ID, FOOTER_SLOT_KEY } from './scan.ts'
import { createPaletteHubStore } from './store.ts'
// 纸感信纸风 design tokens vendor 副本（生成头记录权威 sha256，由
// dsh 宿主仓库的 sync-tokens.mjs 生成与校验，勿手改）。必须在此
// 注入：tsdown 的 CSS 管线不解析 @import，别名层（palette.module.css）依赖
// 这批 :root 变量先于组件样式就位。
import './tokens-paper.css'
import './palette.module.css'

/** 依赖的 client 服务：slots（侧栏 footer 入口）+ locale（i18n 跟随 dsh 语言）。 */
export const inject = ['slots', 'locale']

export function apply(ctx: Context): void {
  // 布局记录容器（文件 layout 段的活引用）：store 注册插件卡片时套用
  // 覆盖、面板置顶/调序时写入、catalog PUT 时序列化——三方共享一表。
  const layout = createLayoutOverrides()
  const store = createPaletteHubStore({ getLayoutOverride: layout.get })
  // 目录同步状态（PUT 失败上报告警）：loadCatalog 写、面板状态条读。
  const catalogSync = createCatalogSync()
  // 先发布服务再挂 UI：消费插件 inject 'paletteHub' 时服务必然就绪。
  ctx.provide('paletteHub', store)
  // i18n：attach 宿主 locale 服务并把词典注册进共享注册表（'paletteBoard'
  // 命名空间）；disposer 随 fiber 卸载，HMR / 禁用时干净摘除。
  attachLocale(ctx.locale)
  ctx.effect(() => {
    const offZh = ctx.locale.register(LOCALE_NS, 'zh', zhDict)
    const offEn = ctx.locale.register(LOCALE_NS, 'en', enDict)
    return () => {
      offZh()
      offEn()
    }
  }, 'dsh-plugin-palette-board: dictionaries')

  ctx.effect(
    () => registerShortcuts(store),
    'dsh-plugin-palette-board: global shortcuts',
  )

  ctx.effect(
    () => mountPalettePortal(store, catalogSync, layout, createFooterEntryDiscoverer(ctx.slots)),
    'dsh-plugin-palette-board: portal mount',
  )

  ctx.effect(
    () =>
      ctx.slots.inject(FOOTER_SLOT_KEY, () =>
        ctx.slots.register(
          {
            name: FOOTER_SLOT_KEY,
            id: FOOTER_ENTRY_ID,
            inject: () => ({ open: () => store.open() }),
          },
          FooterEntry,
        ),
      ),
    'dsh-plugin-palette-board: sidebar footer entry',
  )

  ctx.effect(
    () => loadCatalog(store, catalogSync, layout),
    'dsh-plugin-palette-board: file-backed catalog',
  )

  ctx.effect(
    () => () => {
      store.dispose()
      detachLocale()
    },
    'dsh-plugin-palette-board: store dispose',
  )
}

export { createPaletteHubStore } from './store.ts'
export type { Context } from './context.ts'
// 消费插件（软依赖模式）从这里取服务与条目的类型。
export type { PaletteAccentColor, PaletteHubService, PaletteHubState, PaletteItem } from '../types.ts'
