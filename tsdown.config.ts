/**
 * tsdown build for dsh-plugin-palette-board:
 *
 * - `lib/index.js` — host half（Node ESM cordis 插件，profile 挂载行指向它），
 * - `lib/client.js` — 浏览器 client bundle（CJS 闭包工厂），复刻官方
 *   DSH client bundle 约定（packages/client/tsdown.client.ts）：
 *   externals（react / cordis / ui 库）在运行时经模块表 require 解析，
 *   其余依赖全部内联；CSS Modules 编译为哈希类名映射并在工厂执行时
 *   注入 `<style data-plugin>` 标签；产物经
 *   `window.__ModuleLoader__.load({ id, factory })` 注册，id 与
 *   package.json `name` 一致（profile bundle 通道的组合键就是包名）。
 *
 * 本插件 client 面很轻（自带 SVG 图标、无重依赖），不需要懒加载 chunk：
 * `codeSplitting: false` 保证产物恒为单脚本。
 *
 * 类型面由 tsc -p tsconfig.build.json 先行产出 lib/types/**（build 脚本
 * 先 tsc 后 tsdown，因此这里 clean 必须关闭，否则会抹掉声明产物）。
 */
import { readFile } from 'node:fs/promises'
import { basename, dirname, resolve as resolvePath } from 'node:path'
import { builtinModules } from 'node:module'
import type { UserConfig } from 'tsdown'
import { transform } from 'lightningcss'

/** Node 内建模块绝不允许存活在浏览器 module-loader 工厂里。 */
const NODE_BUILTINS = new Set([
  ...builtinModules,
  ...builtinModules.map(id => `node:${id}`),
])

/**
 * 宿主 web shell 播种进冻结模块表的确切词表（0.1.2-alpha.1
 * packages/client/web/src/seed.ts 的 PLATFORM_MODULES）。client 代码
 * 只允许 require 这些 + 本包内联代码。
 */
export const CLIENT_EXTERNALS = [
  'react',
  'react/jsx-runtime',
  'react-dom',
  'react-dom/client',
  '@deepseek-ai/cordis',
  '@deepseek-ai/dsh-client-store',
  '@deepseek-ai/dsh-client-ui-slots',
  '@deepseek-ai/dsh-client-ui-primitives',
]

const PLUGIN_ID = 'dsh-plugin-palette-board'

/** 虚拟 id 前缀：把模块 CSS 从 tsdown 自身 css 管线里摘出来。 */
const CSS_VIRTUAL_PREFIX = 'virtual:pb-css:'
const CSS_VIRTUAL_SUFFIX = '.mjs'

type BuildPlugin = NonNullable<UserConfig['plugins']>

/**
 * client bundle 纯度门：Node 内建与非平台模块的 @deepseek-ai/* 值导入
 * 直接构建失败。跨插件协作只走 cordis 服务（类型导入会被擦除，不会
 * 触达本门）。
 */
function purityGatePlugin(): BuildPlugin {
  return {
    name: 'pb-client-bundle-purity',
    resolveId(source: string) {
      if (NODE_BUILTINS.has(source)) {
        throw new Error(
          `client bundle purity: Node builtin "${source}" cannot run in the browser module table`,
        )
      }
      if (!source.startsWith('@deepseek-ai/')) return null
      if (CLIENT_EXTERNALS.includes(source)) return null // 平台模块：external
      throw new Error(
        `client bundle purity: "${source}" is not a platform module (CLIENT_EXTERNALS) — `
        + 'cross-plugin value imports are forbidden; collaborate through cordis services',
      )
    },
  }
}

/** 共享的 CSS 内联虚拟模块插件（每个文件一条 `<style data-plugin>`）。 */
function makeCssPlugin(pluginId: string): BuildPlugin {
  return {
    name: 'pb-css-inline',
    resolveId(source: string, importer: string | undefined) {
      if (!source.endsWith(".css")) return null
      // 相对路径按 importer 解析；绝对路径原样进虚拟层。裸包名 CSS 本插件不用。
      if (!source.startsWith('.') && !source.startsWith('/') && !/^[A-Za-z]:[\\/]/.test(source)) return null
      const abs = importer === undefined ? source : resolvePath(dirname(importer), source)
      return CSS_VIRTUAL_PREFIX + abs + CSS_VIRTUAL_SUFFIX
    },
    async load(virtualId: string) {
      if (!virtualId.startsWith(CSS_VIRTUAL_PREFIX)) return null
      const fileId = virtualId.slice(CSS_VIRTUAL_PREFIX.length, -CSS_VIRTUAL_SUFFIX.length)
      this.addWatchFile(fileId)
      const source = await readFile(fileId)
      const { code, exports: cssExports } = transform({
        filename: fileId,
        code: source,
        cssModules: { pattern: `[hash]_[local]` },
        minify: true,
      })
      const classMap: Record<string, string> = {}
      for (const [local, exp] of Object.entries(cssExports ?? {})) classMap[local] = exp.name
      const cssText = code.toString()
      return [
        `const css = ${JSON.stringify(cssText)};`,
        `const tagId = ${JSON.stringify(`${pluginId}/${basename(fileId)}`)};`,
        `if (typeof document !== 'undefined' && document.querySelector('style[data-plugin-css=' + JSON.stringify(tagId) + ']') === null) {`,
        `  const tag = document.createElement('style');`,
        `  tag.dataset.plugin = ${JSON.stringify(pluginId)};`,
        `  tag.dataset.pluginCss = tagId;`,
        `  tag.textContent = css;`,
        `  document.head.appendChild(tag);`,
        `}`,
        `export default ${JSON.stringify(classMap)};`,
      ].join('\n')
    },
  }
}

export default [
  // Host half: Node ESM。
  {
    entry: { index: 'src/index.ts' },
    outDir: 'lib',
    format: ['esm'],
    platform: 'node',
    target: 'es2022',
    fixedExtension: false,
    dts: false,
    clean: false,
  },
  // Client half: 浏览器 CJS 闭包工厂，经 __ModuleLoader__ 注册。
  {
    entry: { client: 'src/client/index.tsx' },
    outDir: 'lib',
    format: 'cjs',
    platform: 'browser',
    dts: false,
    sourcemap: true,
    clean: false,
    external: [...CLIENT_EXTERNALS],
    define: {
      'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'production'),
      'import.meta.env.MODE': JSON.stringify(process.env.NODE_ENV ?? 'production'),
      'import.meta.env': JSON.stringify({ MODE: process.env.NODE_ENV ?? 'production' }),
      'import.meta.resolve': 'undefined',
    },
    inputOptions: {
      resolve: {
        conditionNames: ['browser', 'import', 'require', 'default'],
      },
    },
    noExternal: (id: string) => (CLIENT_EXTERNALS.includes(id) ? undefined : true),
    plugins: [purityGatePlugin(), makeCssPlugin(PLUGIN_ID)],
    outputOptions: {
      entryFileNames: 'client.js',
      banner: `window.__ModuleLoader__.load({ id: ${JSON.stringify(PLUGIN_ID)}, factory: (require) => {`,
      footer: `return module.exports; } });`,
      intro: 'var module = { exports: {} }; var exports = module.exports;',
      codeSplitting: false,
    },
  },
] satisfies UserConfig[]
