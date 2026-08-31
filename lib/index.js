import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
//#region src/guide.ts
/**
* 接入指南静态页：由 host 半经 webServer 注册在 /palette-board/guide
* （exact GET）。面向其他 dsh 插件的开发者，讲解如何把入口挂上调色盘。
* 页面自包含（零外链、零脚本依赖），内置中文 / English 切换与双主题
* （fresh 清新纸感 = 默认 / glass 暗色玻璃）——主题与调色盘面板共享
* 同一个 localStorage 键（paletteTheme），打开即同步、跨标签页实时跟随。
*
* 注意：本文件是 TS 模板字符串，内容里禁止出现反引号与 ${ 序列。
*/
const GUIDE_HTML = `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Palette Board · 接入指南 / Integration Guide</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 40px 20px 64px;
    font-family: var(--g-font);
    background: var(--g-page-bg); color: var(--g-ink); line-height: 1.7; font-size: 15px;
  }
  :root { color-scheme: light; }

  /* ── fresh（默认）：清新纸感，与调色盘 fresh 主题同源 ── */
  body {
    --g-font: "Iowan Old Style", "Palatino Linotype", "Songti SC", "STSong", Georgia, serif;
    --g-page-bg: #f4f2ea;
    --g-ink: #1a1a1a;
    --g-muted: #6b6a63;
    --g-card-bg: #fffdf4;
    --g-card-border: #d8d4c8;
    --g-card-shadow: 0 1px 3px rgba(26, 26, 26, 0.06);
    --g-header-rule: 2px solid #1a1a1a;
    --g-accent: #b0413e;
    --g-accent-soft: #fdf0ef;
    --g-accent-line: rgba(176, 65, 62, 0.45);
    --g-code-ink: #b0413e;
    --g-code-bg: #f7f5ec;
    --g-code-border: #e0dccd;
    --g-pre-bg: #f0eee6;
    --g-pre-border: #d8d4c8;
    --g-pre-ink: #3a3a35;
    --g-cm: #8a8878;
    --g-kw: #20536f;
    --g-st: #2e7d43;
    --g-kbd-bg: #f4f2ea;
    --g-kbd-border: #d8d4c8;
    --g-kbd-ink: #3a3a35;
    --g-tip-bg: #eef7f0;
    --g-tip-border: #b7dcc2;
    --g-tip-ink: #2e7d43;
    --g-th: #6b6a63;
    --g-rule: #e0dccd;
    --g-btn-bg: transparent;
    --g-btn-border: #1a1a1a;
    --g-btn-ink: #1a1a1a;
    --g-btn-hover-bg: #f0eee6;
    --g-logo-bg: #b0413e;
    --g-logo-shadow: 0 4px 14px rgba(176, 65, 62, 0.3);
    --g-h1: #1a1a1a;
    --g-ok: #2e7d43;
  }
  /* ── glass：暗色玻璃拟态，与调色盘 glass 主题同源 ── */
  body[data-theme="glass"] {
    color-scheme: dark;
    --g-font: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
    --g-page-bg: #0b0f16;
    --g-ink: #dbe3ef;
    --g-muted: #7d8aa5;
    --g-card-bg: rgba(19, 23, 32, 0.85);
    --g-card-border: rgba(51, 65, 85, 0.55);
    --g-card-shadow: none;
    --g-header-rule: none;
    --g-accent: #7cb0ff;
    --g-accent-soft: rgba(37, 99, 235, 0.12);
    --g-accent-line: rgba(59, 130, 246, 0.28);
    --g-code-ink: #93c5fd;
    --g-code-bg: rgba(37, 99, 235, 0.12);
    --g-code-border: rgba(59, 130, 246, 0.28);
    --g-pre-bg: #0d1119;
    --g-pre-border: rgba(51, 65, 85, 0.7);
    --g-pre-ink: #c9d6ea;
    --g-cm: #5b6f8f;
    --g-kw: #7cb0ff;
    --g-st: #6ee7b7;
    --g-kbd-bg: rgba(30, 41, 59, 0.9);
    --g-kbd-border: rgba(51, 65, 85, 0.95);
    --g-kbd-ink: #cbd5e1;
    --g-tip-bg: rgba(16, 185, 129, 0.08);
    --g-tip-border: rgba(16, 185, 129, 0.3);
    --g-tip-ink: #a7d8c5;
    --g-th: #93c5fd;
    --g-rule: rgba(51, 65, 85, 0.5);
    --g-btn-bg: rgba(37, 99, 235, 0.18);
    --g-btn-border: rgba(59, 130, 246, 0.4);
    --g-btn-ink: #93c5fd;
    --g-btn-hover-bg: rgba(37, 99, 235, 0.3);
    --g-logo-bg: linear-gradient(to top right, #2563eb, #4f46e5, #9333ea);
    --g-logo-shadow: 0 8px 24px rgba(79, 70, 229, 0.3);
    --g-h1: #f4f7fb;
    --g-ok: #34d399;
  }

  .wrap { max-width: 880px; margin: 0 auto; }
  header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 8px; }
  .logoRow { display: flex; align-items: center; gap: 14px; }
  .logo {
    width: 46px; height: 46px; flex: none; border-radius: 14px; display: flex; align-items: center; justify-content: center;
    background: var(--g-logo-bg); color: #fff; font-size: 22px;
    box-shadow: var(--g-logo-shadow);
  }
  .headBtns { display: flex; gap: 8px; flex: none; }
  .headBtns button {
    padding: 7px 16px; border-radius: 8px; cursor: pointer;
    font-size: 13px; font-weight: 600; font-family: inherit;
    color: var(--g-btn-ink); background: var(--g-btn-bg); border: 1px solid var(--g-btn-border);
  }
  .headBtns button:hover { background: var(--g-btn-hover-bg); }
  h1 { margin: 0; font-size: 24px; letter-spacing: -0.01em; color: var(--g-h1); }
  .tagline { margin: 2px 0 0; font-size: 13px; color: var(--g-muted); }
  body[data-lang="zh"] .en { display: none; }
  body[data-lang="en"] .zh { display: none; }
  section {
    margin-top: 24px; padding: 24px 28px; border-radius: 10px;
    background: var(--g-card-bg); border: 1px solid var(--g-card-border);
    box-shadow: var(--g-card-shadow);
  }
  h2 { margin: 0 0 12px; font-size: 17px; color: var(--g-accent); display: flex; align-items: center; gap: 10px; }
  .stepNum {
    width: 24px; height: 24px; flex: none; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center;
    background: var(--g-accent-soft); border: 1px solid var(--g-accent-line); color: var(--g-accent); font-size: 12px; font-weight: 700;
  }
  p { margin: 8px 0; }
  ul, ol { margin: 8px 0; padding-left: 22px; }
  li { margin: 5px 0; }
  code.inline {
    padding: 1px 7px; border-radius: 6px; font-size: 13px;
    background: var(--g-code-bg); border: 1px solid var(--g-code-border); color: var(--g-code-ink);
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }
  pre {
    margin: 14px 0 4px; padding: 18px 20px; border-radius: 8px; overflow-x: auto;
    background: var(--g-pre-bg); border: 1px solid var(--g-pre-border);
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 13px; line-height: 1.65; color: var(--g-pre-ink);
  }
  pre .cm { color: var(--g-cm); }
  pre .kw { color: var(--g-kw); }
  pre .st { color: var(--g-st); }
  table { width: 100%; border-collapse: collapse; margin: 12px 0 4px; font-size: 13.5px; }
  th, td { text-align: left; padding: 8px 12px; border-bottom: 1px solid var(--g-rule); vertical-align: top; }
  th { color: var(--g-th); font-weight: 600; white-space: nowrap; }
  td code.inline { white-space: nowrap; }
  .req { color: var(--g-accent); font-weight: 600; }
  .opt { color: var(--g-muted); }
  .kbd {
    display: inline-block; padding: 1px 8px; border-radius: 6px; font-size: 12px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    color: var(--g-kbd-ink); background: var(--g-kbd-bg); border: 1px solid var(--g-kbd-border);
  }
  .tip {
    margin-top: 12px; padding: 12px 16px; border-radius: 8px; font-size: 13.5px;
    background: var(--g-tip-bg); border: 1px solid var(--g-tip-border); color: var(--g-tip-ink);
  }
  footer { margin-top: 28px; text-align: center; font-size: 12px; color: var(--g-muted); }
</style>
</head>
<body data-lang="zh">
<div class="wrap">

  <header>
    <div class="logoRow">
      <div class="logo">✦</div>
      <div>
        <h1>2D Palette Board</h1>
        <p class="tagline zh">接入指南——如何把你的 dsh 插件入口挂上调色盘</p>
        <p class="tagline en">Integration guide — how to mount your dsh plugin entry onto the palette</p>
      </div>
    </div>
    <div class="headBtns">
      <button id="themeToggle" type="button">Glass</button>
      <button id="langToggle" type="button">English</button>
    </div>
  </header>

  <section>
    <h2><span class="zh">这是什么</span><span class="en">What is this</span></h2>
    <p class="zh">2D Palette Board 是一个 Raycast / Launchpad 风格的悬浮应用网格，按 <span class="kbd">⌘K</span> / <span class="kbd">Alt+Space</span> 或右下角浮动球唤出。任何 dsh <b>client 半</b>插件都可以把一个快捷入口注册进来——用户搜索、分类过滤、点击或回车执行。</p>
    <p class="en">2D Palette Board is a Raycast / Launchpad style floating application grid, summoned with <span class="kbd">⌘K</span> / <span class="kbd">Alt+Space</span> or the floating orb at the bottom-right. Any dsh <b>client-half</b> plugin can register a quick entry into it — users search, filter by category, and launch with a click or Enter.</p>
    <p class="zh">注册面是一个浏览器侧的 cordis 服务：<code class="inline">ctx.paletteHub</code>。与 <code class="inline">dsh-better-sidebar</code> 的 <code class="inline">ctx.betterSidebar</code> 同一纪律——<b>host 半没有这个服务</b>，注册代码必须写在你插件的 client 半。</p>
    <p class="en">The registry is a browser-side cordis service: <code class="inline">ctx.paletteHub</code>. Same discipline as <code class="inline">dsh-better-sidebar</code>'s <code class="inline">ctx.betterSidebar</code> — the <b>host half has no such service</b>; write your registration in your plugin's client half.</p>
    <p class="zh">调色盘的<b>目录不播种</b>——文件里的一切都出自用户之手（弹窗注册 / 扫描收编 / 手工编辑），palette 不预知任何插件。侧栏 footer 动作区（其他插件的 footer 入口注册的地方）可以用面板上的「扫描」按钮发现并一键收编（生成点击即触发它的卡片）；你对自己插件的置顶 / 调序也会以布局记录固化进文件。本页讲的是更丰富的接入方式（自定义图标 / 分类 / 动作）。</p>
    <p class="en">The palette catalog is <b>never seeded</b> — everything in the file comes from the user (modal registration / scan adoption / manual editing); the palette knows no plugin in advance. Entries in the sidebar footer action area (where other plugins register their footer entries) can be discovered with the "scan" button and adopted in one click (creating a card that triggers them); your pins and reordering of plugin cards are also persisted as layout records. This page covers the richer integration (custom icons / categories / actions).</p>
  </section>

  <section>
    <h2><span class="zh">三步接入</span><span class="en">Three-step integration</span></h2>
    <ol>
      <li><span class="zh">加一行<b>纯类型导入</b>获得 <code class="inline">ctx.paletteHub</code> 的类型（编译期擦除，不产生运行时依赖）。</span><span class="en">Add one <b>type-only import</b> to get the <code class="inline">ctx.paletteHub</code> types (erased at compile time, zero runtime dependency).</span></li>
      <li><span class="zh">用 <code class="inline">ctx.inject(['paletteHub'], …)</code> 声明<b>软依赖</b>：本插件照常激活，内部子作用域等服务出现。</span><span class="en">Declare a <b>soft dependency</b> with <code class="inline">ctx.inject(['paletteHub'], …)</code>: your plugin activates normally while an inner scope waits for the service.</span></li>
      <li><span class="zh">在回调里调用 <code class="inline">sctx.paletteHub.register(…)</code>，把返回的 disposer 包进 <code class="inline">sctx.effect</code>。</span><span class="en">Inside the callback call <code class="inline">sctx.paletteHub.register(…)</code> and wrap the returned disposer in <code class="inline">sctx.effect</code>.</span></li>
    </ol>
<pre><code><span class="cm">// my-plugin/src/client/index.tsx</span>
<span class="kw">import type</span> {} <span class="kw">from</span> <span class="st">'dsh-plugin-palette-board/client'</span>  <span class="cm">// ctx.paletteHub 类型合并</span>
<span class="kw">import type</span> { Context } <span class="kw">from</span> <span class="st">'@deepseek-ai/cordis'</span>

<span class="kw">export function</span> apply(ctx: Context) {
  <span class="cm">// 软依赖：palette-board 未启用时本插件照常激活，回调零开销跳过</span>
  ctx.inject([<span class="st">'paletteHub'</span>], (sctx) =&gt; {
    <span class="kw">const</span> unregister = sctx.paletteHub.register({
      id: <span class="st">'my-plugin:telemetry'</span>,            <span class="cm">// 唯一 id，建议带包前缀</span>
      title: <span class="st">'Container Live Telemetry'</span>,
      description: <span class="st">'Real-time Docker &amp; GPU metrics inspector.'</span>,
      category: <span class="st">'Developer Tools'</span>,           <span class="cm">// 分类过滤的分组名</span>
      color: <span class="st">'emerald'</span>,                       <span class="cm">// 卡片主题色（见下方字段表）</span>
      badge: <span class="st">'v1.4'</span>,                          <span class="cm">// 角标（可选）</span>
      shortcut: <span class="st">'Alt+M'</span>,                      <span class="cm">// 快捷键提示文案（仅展示）</span>
      actionLabel: <span class="st">'Inspect'</span>,                 <span class="cm">// 悬停动作文案（默认 Launch）</span>
      onClick: () =&gt; { <span class="cm">/* 打开你的 UI / 调用你的服务 */</span> },
    })

    <span class="cm">// disposer 挂在子作用域：palette-board 停用 / HMR 时自动注销</span>
    sctx.effect(() =&gt; unregister, <span class="st">'my-plugin: palette entry'</span>)
  })
}</code></pre>
    <div class="tip">
      <span class="zh">icon 字段收任意 24×24 线性风格的 React SVG 组件（props 形如 <code class="inline">{ className?: string }</code>），不传则使用调色盘自带的 Sparkles 图标。</span>
      <span class="en">The icon field accepts any 24×24 line-style React SVG component (props shaped <code class="inline">{ className?: string }</code>); omit it to use the built-in Sparkles icon.</span>
    </div>
  </section>

  <section>
    <h2><span class="zh">PaletteItem 字段参考</span><span class="en">PaletteItem field reference</span></h2>
    <table>
      <tr><th><span class="zh">字段</span><span class="en">Field</span></th><th><span class="zh">必填</span><span class="en">Required</span></th><th><span class="zh">说明</span><span class="en">Description</span></th></tr>
      <tr><td><code class="inline">id</code></td><td class="req"><span class="zh">是</span><span class="en">yes</span></td><td><span class="zh">唯一标识；重复注册按 id 覆盖。建议 <code class="inline">包名:动作</code> 形式。</span><span class="en">Unique id; re-registering overwrites by id. Prefer <code class="inline">package:action</code> form.</span></td></tr>
      <tr><td><code class="inline">title</code></td><td class="req"><span class="zh">是</span><span class="en">yes</span></td><td><span class="zh">展示标题（参与搜索）。</span><span class="en">Display title (searchable).</span></td></tr>
      <tr><td><code class="inline">description</code></td><td class="req"><span class="zh">是</span><span class="en">yes</span></td><td><span class="zh">一句话描述（卡片正文，参与搜索）。</span><span class="en">One-line description (card body, searchable).</span></td></tr>
      <tr><td><code class="inline">onClick</code></td><td class="req"><span class="zh">是</span><span class="en">yes</span></td><td><span class="zh">点击 / 回车执行；收到的参数是 <code class="inline">metadata</code>。</span><span class="en">Click / Enter handler; receives <code class="inline">metadata</code> as argument.</span></td></tr>
      <tr><td><code class="inline">icon</code></td><td class="opt"><span class="zh">否</span><span class="en">no</span></td><td><span class="zh">图标组件（24×24 线性风格）；缺省 Sparkles。</span><span class="en">Icon component (24×24 line style); defaults to Sparkles.</span></td></tr>
      <tr><td><code class="inline">category</code></td><td class="opt"><span class="zh">否</span><span class="en">no</span></td><td><span class="zh">分组名（动态生成分类 pill）。</span><span class="en">Group name (category pills are generated dynamically).</span></td></tr>
      <tr><td><code class="inline">color</code></td><td class="opt"><span class="zh">否</span><span class="en">no</span></td><td><span class="zh">blue / purple / emerald / amber / rose / cyan / indigo / violet / teal / orange。</span><span class="en">blue / purple / emerald / amber / rose / cyan / indigo / violet / teal / orange.</span></td></tr>
      <tr><td><code class="inline">badge</code> / <code class="inline">shortcut</code> / <code class="inline">actionLabel</code></td><td class="opt"><span class="zh">否</span><span class="en">no</span></td><td><span class="zh">角标文本 / 快捷键提示 / 动作文案（仅展示）。</span><span class="en">Badge text / shortcut hint / action label (display only).</span></td></tr>
      <tr><td><code class="inline">order</code> / <code class="inline">pinned</code></td><td class="opt"><span class="zh">否</span><span class="en">no</span></td><td><span class="zh">排序权重（小者在前，默认 50）/ 置顶网格最前。自定义卡片可直接用卡片悬停工具组置顶 / 调序（回写文件）。</span><span class="en">Sort weight (lower first, default 50) / pin to the top. For custom cards the hover toolbar can pin / reorder directly (persisted to the file).</span></td></tr>
      <tr><td><code class="inline">metadata</code></td><td class="opt"><span class="zh">否</span><span class="en">no</span></td><td><span class="zh">任意 JSON 数据，原样作为 <code class="inline">onClick</code> 的实参。</span><span class="en">Arbitrary JSON data, passed as-is as the <code class="inline">onClick</code> argument.</span></td></tr>
    </table>
  </section>

  <section>
    <h2><span class="zh">生命周期与平台规则</span><span class="en">Lifecycle &amp; platform rules</span></h2>
    <ul>
      <li><span class="zh"><b>软依赖，不要硬依赖</b>：不要把 <code class="inline">'paletteHub'</code> 写进模块级 <code class="inline">inject</code>——那是硬契约，palette-board 停用 / 未安装时你的插件会永远 pending，并让整个 web GUI 启动失败。用 <code class="inline">ctx.inject(['paletteHub'], …)</code>（如上例），两种状态都安全。</span><span class="en"><b>Soft, never hard dependency</b>: do NOT put <code class="inline">'paletteHub'</code> in your module-level <code class="inline">inject</code> — that is a hard contract: with palette-board disabled / absent your plugin stays pending forever and the whole web GUI fails to boot. Use <code class="inline">ctx.inject(['paletteHub'], …)</code> (as above); both states stay safe.</span></li>
      <li><span class="zh"><b>disposer 必须包 <code class="inline">sctx.effect</code></b>：fiber 卸载（HMR / 插件禁用 / 调色盘停用）时自动注销；不包的话重激活会残留注册。</span><span class="en"><b>Always wrap the disposer in <code class="inline">sctx.effect</code></b>: the fiber calls it on unmount (HMR / plugin disable / palette-board unload); skipping it leaves stale registrations on re-activation.</span></li>
      <li><span class="zh"><b>只做类型导入</b>：<code class="inline">import type {}</code> 编译期擦除，不触碰 client bundle 纯度门；跨插件协作只走 cordis 服务，禁止值导入。</span><span class="en"><b>Type-only imports only</b>: <code class="inline">import type {}</code> is erased at compile time and never trips the client-bundle purity gate; cross-plugin collaboration goes through cordis services, never value imports.</span></li>
      <li><span class="zh"><b>重复注册是覆盖不是报错</b>：同 id 再次 <code class="inline">register</code> 会替换旧条目（升级场景友好）。</span><span class="en"><b>Re-registering overwrites, never throws</b>: calling <code class="inline">register</code> with an existing id replaces the old entry (upgrade-friendly).</span></li>
      <li><span class="zh"><b>文案跟随 dsh 语言</b>：面板 UI 本身是双语的（跟随 <code class="inline">ctx.locale</code>）；你注册的 title / description 是你插件自己的数据，请按你的插件自己的 i18n 策略提供。</span><span class="en"><b>Palette UI follows the dsh language</b> (via <code class="inline">ctx.locale</code>); the title / description you register are your plugin's own data — localize them per your plugin's own i18n strategy.</span></li>
    </ul>
  </section>

  <section>
    <h2><span class="zh">验证</span><span class="en">Verify</span></h2>
    <p class="zh">保存后浏览器硬刷新（client 半改动走 dsh HMR，通常无需重启 <code class="inline">dsh web</code>），按 <span class="kbd">⌘K</span> 或点右下角浮动球唤出调色盘，你的入口应已出现在网格中；也可以在分类 pill 里按你的 category 过滤确认。</p>
    <p class="en">Hard-refresh the browser (client-half changes ride dsh HMR — usually no <code class="inline">dsh web</code> restart needed), press <span class="kbd">⌘K</span> or click the bottom-right floating orb, and your entry should appear in the grid; filter by your category pill to confirm.</p>
  </section>

  <footer>dsh-plugin-palette-board · built for dsh 0.1.2-alpha.1 · <span class="zh">指南页由 host 半静态路由提供</span><span class="en">served by the host half as a static route</span></footer>
</div>

<script>
(function () {
  // ── 语言 ──
  var LANG_KEY = 'paletteGuideLang';
  var savedLang = null;
  try { savedLang = localStorage.getItem(LANG_KEY); } catch (e) {}
  var lang = (savedLang === 'zh' || savedLang === 'en')
    ? savedLang
    : ((navigator.language || '').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en');
  function applyLang(next) {
    document.body.dataset.lang = next;
    try { localStorage.setItem(LANG_KEY, next); } catch (e) {}
    document.getElementById('langToggle').textContent = next === 'zh' ? 'English' : '中文';
  }
  // ── 主题：与调色盘面板共享 localStorage 键 paletteTheme，打开即同步，
  //    面板里切换主题时本页经 storage 事件实时跟随。 ──
  var THEME_KEY = 'paletteTheme';
  function applyTheme(next) {
    document.body.dataset.theme = next;
    document.getElementById('themeToggle').textContent = next === 'fresh' ? 'Glass' : 'Fresh';
  }
  var savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) {}
  applyTheme(savedTheme === 'glass' ? 'glass' : 'fresh');
  document.getElementById('themeToggle').addEventListener('click', function () {
    var next = document.body.dataset.theme === 'fresh' ? 'glass' : 'fresh';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  });
  window.addEventListener('storage', function (e) {
    if (e.key === THEME_KEY && (e.newValue === 'fresh' || e.newValue === 'glass')) {
      applyTheme(e.newValue);
    }
  });
  applyLang(lang);
  document.getElementById('langToggle').addEventListener('click', function () {
    applyLang(document.body.dataset.lang === 'zh' ? 'en' : 'zh');
  });
})();
<\/script>
</body>
</html>
`;
//#endregion
//#region src/entries-store.ts
/**
* 卡片目录的宿主侧固化存储：~/.dsh/storages/palette-board.json。
*
* 文件是 { entries, layout } 双段结构：entries 是用户手写的卡片记录；
* layout 是插件卡片的布局记录（键 = 卡片 id，值 = 用户对该卡的
* order / pinned 决定——插件卡片本体不落盘，其功能载荷只来自插件
* 每次会话的注册）。目录不播种：文件不存在视为
* 空目录（懒落盘，首次 PUT 才创建文件）；文件损坏时先把原文件备份为
* .bak 再重置为空目录，绝不静默覆盖。写入走临时文件 + rename 原子替换。
*
* 兼容：v1.6–v1.7 的纯数组文件读取时自动迁移为双段结构（读取时仅
* 转换，不改写磁盘；下一次 PUT 落盘为新格式）。
*
* 各函数接受可选的显式路径参数（默认 ~/.dsh/storages/palette-board.json），
* 供单测注入临时目录。
*/
const MAX_FILE_BYTES = 262144;
const MAX_ENTRIES = 200;
const MAX_LAYOUT_KEYS = 200;
/**
* 目录上限错误（200 卡 / 200 布局键 / 256KB 文件）。上限的唯一权威在
* 存储层；host 路由把它映射为 413，客户端据此弹「上限」警告。
*/
var CatalogLimitError = class extends Error {
	constructor(message) {
		super(message);
		this.name = "CatalogLimitError";
	}
};
function defaultFilePath() {
	return join(homedir(), ".dsh", "storages", "palette-board.json");
}
/** 原子写：临时文件 + rename。 */
async function writeAtomically(path, data) {
	await mkdir(dirname(path), { recursive: true });
	const tmp = `${path}.tmp-${process.pid}`;
	await writeFile(tmp, data, "utf8");
	await rename(tmp, path);
}
function serialize(entries, layout) {
	return `${JSON.stringify({
		entries,
		layout
	}, null, 2)}\n`;
}
function isValidRecord(candidate) {
	if (candidate === null || typeof candidate !== "object") return false;
	const record = candidate;
	return typeof record.id === "string" && record.id !== "" && typeof record.title === "string" && typeof record.description === "string";
}
function isValidLayoutRecord(candidate) {
	if (candidate === null || typeof candidate !== "object" || Array.isArray(candidate)) return false;
	const record = candidate;
	if ("order" in record && typeof record.order !== "number") return false;
	if ("pinned" in record && typeof record.pinned !== "boolean") return false;
	return true;
}
/** 校验 client PUT 来的记录数组（宽松：未知字段原样保留，后续可扩展）。 */
function sanitizeEntries(candidate) {
	if (!Array.isArray(candidate)) throw new Error("entries must be an array");
	if (candidate.length > MAX_ENTRIES) throw new CatalogLimitError("too many entries");
	const records = candidate.filter(isValidRecord);
	if (records.length !== candidate.length) throw new Error("invalid entry (id/title/description strings required)");
	return records;
}
/** 校验 client PUT 来的布局段（严格：形状不对即拒收整段）。 */
function sanitizeLayout(candidate) {
	if (candidate === null || typeof candidate !== "object" || Array.isArray(candidate)) throw new Error("layout must be an object");
	const keys = Object.keys(candidate);
	if (keys.length > MAX_LAYOUT_KEYS) throw new CatalogLimitError("too many layout records");
	const result = {};
	for (const key of keys) {
		const value = candidate[key];
		if (!isValidLayoutRecord(value)) throw new Error(`invalid layout record for "${key}"`);
		result[key] = value;
	}
	return result;
}
/** 读取时的宽松解析：非法的布局记录逐键丢弃（文件里的手写错误不致命）。 */
function parseLayoutLeniently(candidate) {
	if (candidate === null || typeof candidate !== "object" || Array.isArray(candidate)) return {};
	const result = {};
	for (const [key, value] of Object.entries(candidate)) if (isValidLayoutRecord(value)) result[key] = value;
	return result;
}
const EMPTY_CATALOG = serialize([], {});
/**
* 读取目录文件。文件不存在 → 空目录（不落盘，首次 PUT 才创建）；
* JSON 损坏或既非数组又非 {entries, layout} 对象 → 备份原文件为
* `<path>.bak` 再重置为空目录文件。v1.6–v1.7 的纯数组文件在读取时
* 迁移为双段结构（不改写磁盘）。其余读错误（如权限）直接上抛——
* 那种情况下覆盖重写只会雪上加霜。
*/
async function loadEntries(path = defaultFilePath()) {
	let raw;
	try {
		raw = await readFile(path, "utf8");
	} catch (error) {
		if (error.code === "ENOENT") return {
			entries: [],
			layout: {},
			backedUp: false
		};
		throw error;
	}
	let parsed;
	try {
		parsed = JSON.parse(raw);
	} catch {
		parsed = void 0;
	}
	if (Array.isArray(parsed)) return {
		entries: parsed.filter(isValidRecord),
		layout: {},
		backedUp: false
	};
	if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
		const candidate = parsed;
		if (Array.isArray(candidate.entries)) return {
			entries: candidate.entries.filter(isValidRecord),
			layout: parseLayoutLeniently(candidate.layout),
			backedUp: false
		};
	}
	await writeAtomically(`${path}.bak`, raw);
	await writeAtomically(path, EMPTY_CATALOG);
	return {
		entries: [],
		layout: {},
		backedUp: true
	};
}
/** 覆盖保存目录文件（size 上限防误写）。 */
async function saveEntries(entries, layout = {}, path = defaultFilePath()) {
	const data = serialize(entries, layout);
	if (Buffer.byteLength(data, "utf8") > MAX_FILE_BYTES) throw new CatalogLimitError("entries file too large");
	await writeAtomically(path, data);
}
//#endregion
//#region src/index.ts
/** cordis 行的插件名（bundle 通道组合键 = package.json name）。 */
const name = "dsh-plugin-palette-board";
/** 依赖的宿主服务：webserver（路由）+ web runtime（信任名单）。 */
const inject = ["webServer", "webRuntime"];
/** 信任围栏：Host 头为回环地址，或在 web runtime 的信任名单内。 */
function isTrustedRequest(req, trustedHosts) {
	const hostname = ((req.headers?.host ?? "").split(",")[0]?.trim() ?? "").split(":")[0]?.toLowerCase() ?? "";
	if (hostname === "127.0.0.1" || hostname === "localhost" || hostname === "::1" || hostname === "[::1]") return true;
	return trustedHosts.includes(hostname);
}
async function readBody(req) {
	let body = "";
	for await (const chunk of req) body += typeof chunk === "string" ? chunk : new TextDecoder().decode(chunk);
	return body;
}
/** 插件挂载：注册指南页与卡片目录 API 路由。 */
function apply(ctx) {
	ctx.logger.info("[dsh-plugin-palette-board] host half mounted (guide: /palette-board/guide; entries api: /palette-board/api/entries); UI runs in the client half (⌘K / floating orb)");
	ctx.effect(() => ctx.webServer.register({
		kind: "exact",
		path: "/palette-board/guide",
		handler: (req, res) => {
			if (req.method !== "GET" && req.method !== "HEAD") {
				res.writeHead(405, { allow: "GET, HEAD" });
				res.end();
				return;
			}
			res.writeHead(200, {
				"content-type": "text/html; charset=utf-8",
				"cache-control": "no-cache"
			});
			res.end(req.method === "HEAD" ? void 0 : GUIDE_HTML);
		}
	}), "dsh-plugin-palette-board: guide route");
	ctx.effect(() => ctx.webServer.register({
		kind: "exact",
		path: "/palette-board/api/entries",
		handler: async (req, res) => {
			if (!isTrustedRequest(req, ctx.webRuntime.trustedHosts)) {
				res.writeHead(403, { "content-type": "application/json; charset=utf-8" });
				res.end(JSON.stringify({
					ok: false,
					error: {
						code: "forbidden",
						message: "forbidden"
					}
				}));
				return;
			}
			if (req.method === "GET") {
				try {
					const { entries, layout } = await loadEntries();
					res.writeHead(200, {
						"content-type": "application/json; charset=utf-8",
						"cache-control": "no-store"
					});
					res.end(JSON.stringify({
						ok: true,
						value: {
							entries,
							layout
						}
					}));
				} catch (error) {
					res.writeHead(500, { "content-type": "application/json; charset=utf-8" });
					res.end(JSON.stringify({
						ok: false,
						error: {
							code: "fs-error",
							message: String(error)
						}
					}));
				}
				return;
			}
			if (req.method === "PUT") {
				try {
					const body = await readBody(req);
					const payload = JSON.parse(body);
					const entries = sanitizeEntries(payload?.entries);
					await saveEntries(entries, sanitizeLayout(payload?.layout));
					res.writeHead(200, {
						"content-type": "application/json; charset=utf-8",
						"cache-control": "no-store"
					});
					res.end(JSON.stringify({
						ok: true,
						value: { count: entries.length }
					}));
				} catch (error) {
					const limit = error instanceof CatalogLimitError;
					res.writeHead(limit ? 413 : 400, { "content-type": "application/json; charset=utf-8" });
					res.end(JSON.stringify({
						ok: false,
						error: {
							code: limit ? "limit-exceeded" : "bad-request",
							message: String(error)
						}
					}));
				}
				return;
			}
			res.writeHead(405, { allow: "GET, PUT" });
			res.end();
		}
	}), "dsh-plugin-palette-board: entries api routes");
}
//#endregion
export { apply, inject, name };
