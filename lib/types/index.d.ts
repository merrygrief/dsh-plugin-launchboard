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
import type { Context as CordisContext } from '@deepseek-ai/cordis';
export type { PaletteAccentColor, PaletteHubService, PaletteHubState, PaletteItem } from './types.ts';
/** cordis 行的插件名（bundle 通道组合键 = package.json name）。 */
export declare const name = "dsh-plugin-palette-board";
/** 依赖的宿主服务：webserver（路由）+ web runtime（信任名单）。 */
export declare const inject: string[];
/** 结构性最小镜像（node 的 IncomingMessage/ServerResponse 子集，无 Node 类型依赖）。 */
export interface HostHttpRequest {
    method?: string;
    headers?: {
        host?: string;
    };
    [Symbol.asyncIterator](): AsyncIterator<string | Uint8Array>;
}
export interface HostHttpResponse {
    writeHead(status: number, headers?: Record<string, string>): void;
    end(body?: string | Uint8Array): void;
}
export interface HostWebServer {
    register(route: {
        kind: 'exact' | 'prefix';
        path: string;
        handler: (req: HostHttpRequest, res: HostHttpResponse) => void | Promise<void>;
    }): () => void;
}
export interface HostWebRuntime {
    /** web 运行时的信任主机名（bind 采样 + --trusted-host）。 */
    trustedHosts: readonly string[];
}
export interface HostContext extends CordisContext {
    webServer: HostWebServer;
    webRuntime: HostWebRuntime;
}
/** 插件挂载：注册指南页与卡片目录 API 路由。 */
export declare function apply(ctx: HostContext): void;
