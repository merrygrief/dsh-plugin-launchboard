/**
 * dsh-plugin-palette-board host 半：profile 的 cordis 挂载行（cordis.patch.yml
 * 的 insert 行 / dsh.profile.bundles 条目）加载的就是本入口。
 *
 * 职责：
 * - 插件身份（cordis 行主体）；
 * - /palette-board/guide：接入指南静态页（双语 HTML，见 guide.ts）；
 * - /palette-board/api/entries：卡片目录固化 JSON（~/.dsh/storages/
 *   palette-board.json，{ entries, layout } 双段）的 GET / PUT 路由——
 *   entries 是用户手写的卡片，layout 是插件卡片的布局记录；client 半
 *   的编辑 / 删除 / 新增 / 置顶 / 调序实时同步回文件。目录不播种。
 *
 * 调色盘的全部 UI 与 paletteHub 服务都活在 client 半（见 src/client/）——
 * 与 dsh-better-sidebar 的服务一致，`ctx.paletteHub` 只存在于浏览器侧。
 */
import type { Context as CordisContext } from '@deepseek-ai/cordis'
import { GUIDE_HTML } from './guide.ts'
import { CatalogLimitError, loadEntries, sanitizeEntries, sanitizeLayout, saveEntries } from './entries-store.ts'

export type { PaletteAccentColor, PaletteHubService, PaletteHubState, PaletteItem } from './types.ts'

/** cordis 行的插件名（bundle 通道组合键 = package.json name）。 */
export const name = 'dsh-plugin-palette-board'

/** DSH 0.2 不再提供 webRuntime，不能将其列为启动依赖。 */
export const inject = ['webServer']

/** 结构性最小镜像（node 的 IncomingMessage/ServerResponse 子集，无 Node 类型依赖）。 */
export interface HostHttpRequest {
  method?: string
  headers?: { host?: string }
  [Symbol.asyncIterator](): AsyncIterator<string | Uint8Array>
}

export interface HostHttpResponse {
  writeHead(status: number, headers?: Record<string, string>): void
  end(body?: string | Uint8Array): void
}

export interface HostWebServer {
  register(route: {
    kind: 'exact' | 'prefix'
    path: string
    handler: (req: HostHttpRequest, res: HostHttpResponse) => void | Promise<void>
  }): () => void
}

export interface HostWebRuntime {
  /** web 运行时的信任主机名（bind 采样 + --trusted-host）。 */
  trustedHosts: readonly string[]
}

export interface HostContext extends CordisContext {
  webServer: HostWebServer
  webRuntime?: HostWebRuntime
}

/** 信任围栏：Host 头为回环地址，或在 web runtime 的信任名单内。 */
function isTrustedRequest(req: HostHttpRequest, trustedHosts: readonly string[]): boolean {
  const hostname = /^(\[::1\]|[a-z0-9.-]+)(?::\d+)?$/i.exec(req.headers?.host ?? '')?.[1]?.toLowerCase()
  if (!hostname) return false
  if (hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '[::1]') {
    return true
  }
  return trustedHosts.includes(hostname)
}

async function readBody(req: HostHttpRequest): Promise<string> {
  let body = ''
  for await (const chunk of req) {
    body += typeof chunk === 'string' ? chunk : new TextDecoder().decode(chunk)
  }
  return body
}

/** 插件挂载：注册指南页与卡片目录 API 路由。 */
export function apply(ctx: HostContext): void {
  ctx.logger.info('[dsh-plugin-palette-board] host half mounted (guide: /palette-board/guide; entries api: /palette-board/api/entries); UI runs in the client half (⌘K / Ctrl+K / Alt+Space)')

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/palette-board/guide',
        handler: (req, res) => {
          if (req.method !== 'GET' && req.method !== 'HEAD') {
            res.writeHead(405, { allow: 'GET, HEAD' })
            res.end()
            return
          }
          res.writeHead(200, {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'no-cache',
          })
          res.end(req.method === 'HEAD' ? undefined : GUIDE_HTML)
        },
      }),
    'dsh-plugin-palette-board: guide route',
  )

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/palette-board/api/entries',
        handler: async (req, res) => {
          // 写路由带与 /api 网关同源的信任围栏：回环 Host 或运行时信任名单。
          const runtime = ctx.get('webRuntime') as HostWebRuntime | undefined
          if (!isTrustedRequest(req, runtime?.trustedHosts ?? [])) {
            res.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
            res.end(JSON.stringify({ ok: false, error: { code: 'forbidden', message: 'forbidden' } }))
            return
          }
          if (req.method === 'GET') {
            try {
              const { entries, layout } = await loadEntries()
              res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
              res.end(JSON.stringify({ ok: true, value: { entries, layout } }))
            } catch (error) {
              res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
              res.end(JSON.stringify({ ok: false, error: { code: 'fs-error', message: String(error) } }))
            }
            return
          }
          if (req.method === 'PUT') {
            try {
              const body = await readBody(req)
              const parsed: unknown = JSON.parse(body)
              const payload = parsed as { entries?: unknown; layout?: unknown } | null
              const entries = sanitizeEntries(payload?.entries)
              const layout = sanitizeLayout(payload?.layout)
              await saveEntries(entries, layout)
              res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
              res.end(JSON.stringify({ ok: true, value: { count: entries.length } }))
            } catch (error) {
              // 上限类失败单独给 413：客户端据此在状态条弹「上限」警告
              // （200 卡 / 256KB 的唯一权威在存储层，客户端不复写常量）。
              const limit = error instanceof CatalogLimitError
              res.writeHead(limit ? 413 : 400, { 'content-type': 'application/json; charset=utf-8' })
              res.end(
                JSON.stringify({
                  ok: false,
                  error: { code: limit ? 'limit-exceeded' : 'bad-request', message: String(error) },
                }),
              )
            }
            return
          }
          res.writeHead(405, { allow: 'GET, PUT' })
          res.end()
        },
      }),
    'dsh-plugin-palette-board: entries api routes',
  )
}

// 注意：不要提供 default 导出——loader 的 unwrapExports 优先取
// exports.default，default 对象会丢掉模块级的 name / inject 声明
// （dsh-better-sidebar 同样只有命名导出）。
