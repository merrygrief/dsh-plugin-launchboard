window.__ModuleLoader__.load({
	id: "dsh-plugin-palette-board",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		let react_dom_client = require("react-dom/client");
		//#region src/client/i18n.ts
		/**
		* i18n：跟随 dsh 语言偏好（Host-backed `locale.preference`，实时切换）。
		*
		* 机制与 dsh-better-sidebar 同款：attach 宿主 client runtime 的 locale
		* 服务 → 把本插件词典注册进共享 locale 注册表（'paletteBoard' 命名空间）
		* → t() 按当前 active locale 取词（zh / en，缺失回退 en）。组件经
		* useLocale()（useSyncExternalStore）订阅语言变化触发重渲染。
		*/
		const LOCALE_NS = "paletteBoard";
		const enDict = {
			subtitle: "Unified application drawer & plugin registry for DeepSeek Harness",
			registerPlugin: "Register Plugin",
			close: "Close",
			searchPlaceholder: "Search plugins, agent tools, runtimes, notes, actions…",
			allApplications: "All Applications",
			noPluginsYet: "No plugins registered yet",
			noMatch: "No plugins matched \"{query}\"",
			emptyHint: "Client plugins register entries here via ctx.paletteHub.register(…) — or create a custom card with the button below, zero code. The \"?\" button next to the title opens the integration guide.",
			registerCustomPlugin: "Register Custom Plugin",
			entriesRegistered: "{count} entries registered",
			statusMeta: "paletteHub · client-side cordis service",
			keyClose: "Close",
			keyToggle: "Toggle",
			keyExecute: "Execute",
			keyNavigate: "Navigate",
			pinned: "Pinned",
			pinEntry: "Pin to front",
			unpinEntry: "Unpin",
			moveUp: "Move up",
			moveDown: "Move down",
			persistWarning: "Catalog sync failed — recent changes were NOT saved to file",
			loadWarning: "Catalog failed to load — file untouched; changes this session will NOT be saved",
			limitWarning: "Catalog limit reached (200 cards / 256 KB) — recent changes NOT saved; delete some cards to resume",
			launch: "Launch",
			guideButtonTitle: "Integration guide — how other plugins register",
			themeToggleTitle: "Switch appearance (fresh paper / dark glass)",
			paletteBoard: "Palette Board",
			openPalette: "Open Palette Board (⌘K)",
			modalTitle: "Register Palette Entry",
			modalSubtitle: "Expose a quick action onto the 2D Palette Board",
			editEntryTitle: "Edit Palette Entry",
			saveChanges: "Save Changes",
			editEntry: "Edit entry",
			deleteEntry: "Delete entry",
			deleteConfirm: "Delete this palette entry?",
			fieldEntryId: "Entry Unique ID",
			idPlaceholder: "auto-generated if left blank",
			idHint: "Not any existing field — just a name you make up, unique among entries. Leave blank to auto-generate from the title.",
			fieldTitle: "Display Title",
			fieldCategory: "Category",
			fieldDescription: "Description",
			fieldTheme: "Theme Glow",
			fieldBadge: "Badge Tag",
			fieldShortcut: "Shortcut Hint",
			fieldActionLabel: "Action Label",
			cancel: "Cancel",
			registerSubmit: "Register onto Palette Board",
			categoryPlaceholder: "e.g. Third-Party Plugins",
			badgePlaceholder: "e.g. Live",
			shortcutPlaceholder: "e.g. Alt+X",
			colorEmerald: "Emerald Green",
			colorBlue: "Electric Blue",
			colorPurple: "Cosmic Purple",
			colorAmber: "Warm Amber",
			colorRose: "Neon Rose",
			colorCyan: "Cyan Cyber",
			colorIndigo: "Deep Indigo",
			colorViolet: "Soft Violet",
			colorTeal: "Lagoon Teal",
			colorOrange: "Sunset Orange",
			fieldLink: "Page URL (optional)",
			linkPlaceholder: "e.g. /dsa or https://…",
			open: "Open",
			demoAlert: "executed. Fill \"Page URL\" to open a real page, or mount any real UI or service in code.",
			sieveToggleTitle: "Sieve mode: hide dead cards (toggle)",
			sieveHidden: "Sieve: hiding {count} dead card(s)",
			scanButtonTitle: "Scan sidebar footer entries worth adopting",
			emptyScan: "Scan sidebar entries",
			scanTitle: "Scan Sidebar Entries",
			scanSubtitle: "Entries registered in the sidebar footer action area — adopt one to create a card that triggers it on click",
			scanEmpty: "No new adoptable sidebar footer entries",
			scanAdopt: "Adopt",
			scanRescan: "Rescan",
			scanDescription: "Sidebar entry adopted via scan",
			scanCategory: "Sidebar Entries",
			scanTriggerHint: "Adopted card clicks trigger the sidebar \"{label}\" button",
			cardMenuTitle: "More actions",
			sizeToggleTitle: "Panel size: {size} (click to cycle compact / regular / large)",
			sizeCompact: "Compact",
			sizeRegular: "Regular",
			sizeLarge: "Large"
		};
		const zhDict = {
			subtitle: "DeepSeek Harness 统一应用抽屉与插件注册中心",
			registerPlugin: "注册插件",
			close: "关闭",
			searchPlaceholder: "搜索插件、工具、运行时、笔记、动作…",
			allApplications: "全部应用",
			noPluginsYet: "还没有插件入驻",
			noMatch: "没有匹配“{query}”的插件",
			emptyHint: "其他插件通过 ctx.paletteHub.register(…) 在此入驻——也可以用下方按钮零代码创建自定义卡片。点击标题旁的“?”可查看接入指南。",
			registerCustomPlugin: "注册自定义插件",
			entriesRegistered: "已注册 {count} 个入口",
			statusMeta: "paletteHub · 浏览器侧 cordis 服务",
			keyClose: "关闭",
			keyToggle: "切换",
			keyExecute: "执行",
			keyNavigate: "导航",
			pinned: "已置顶",
			pinEntry: "置顶到最前",
			unpinEntry: "取消置顶",
			moveUp: "上移",
			moveDown: "下移",
			persistWarning: "目录同步失败——本次改动未写回文件",
			loadWarning: "目录读取失败——文件未动，本次改动不会保存",
			limitWarning: "目录已达上限（200 卡 / 256 KB）——最近改动未保存，删减卡片后自动恢复",
			launch: "启动",
			guideButtonTitle: "接入指南——其他插件如何注册",
			themeToggleTitle: "切换界面风格（清新纸感 / 暗色玻璃）",
			paletteBoard: "调色盘",
			openPalette: "打开调色盘（⌘K）",
			modalTitle: "注册调色盘入口",
			modalSubtitle: "把一个快捷动作挂上 2D 调色盘",
			editEntryTitle: "编辑调色盘入口",
			saveChanges: "保存修改",
			editEntry: "编辑此入口",
			deleteEntry: "删除此入口",
			deleteConfirm: "确定删除这个调色盘入口？",
			fieldEntryId: "入口唯一 ID",
			idPlaceholder: "留空自动生成",
			idHint: "这不是插件的什么既有字段——就是你自己随口起的名字，只要与其他入口不重名即可。留空将根据标题自动生成。",
			fieldTitle: "显示标题",
			fieldCategory: "分类",
			fieldDescription: "描述",
			fieldTheme: "主题光晕",
			fieldBadge: "角标",
			fieldShortcut: "快捷键提示",
			fieldActionLabel: "动作文案",
			cancel: "取消",
			registerSubmit: "注册到调色盘",
			categoryPlaceholder: "例如：第三方插件",
			badgePlaceholder: "例如：Live",
			shortcutPlaceholder: "例如：Alt+X",
			colorEmerald: "祖母绿",
			colorBlue: "电光蓝",
			colorPurple: "宇宙紫",
			colorAmber: "暖琥珀",
			colorRose: "霓虹玫红",
			colorCyan: "赛博青",
			colorIndigo: "深靛蓝",
			colorViolet: "暮紫",
			colorTeal: "湖水青",
			colorOrange: "落日橙",
			fieldLink: "页面链接（可选）",
			linkPlaceholder: "例如：/dsa 或 https://…",
			open: "打开",
			demoAlert: "已执行。填写\"页面链接\"可打开真实页面，或在代码中挂载真实 UI / 服务。",
			sieveToggleTitle: "筛模式：隐藏失效卡（点击切换）",
			sieveHidden: "筛模式：已隐藏 {count} 张失效卡",
			scanButtonTitle: "扫描可收编的侧栏 footer 入口",
			emptyScan: "扫描侧栏入口",
			scanTitle: "扫描侧栏入口",
			scanSubtitle: "侧栏 footer 动作区注册的入口——点「收编」生成一张点击即触发它的卡片",
			scanEmpty: "侧栏 footer 动作区没有新的可收编入口",
			scanAdopt: "收编",
			scanRescan: "重新扫描",
			scanDescription: "经扫描收编的侧栏入口",
			scanCategory: "侧栏入口",
			scanTriggerHint: "收编卡点击时转触发侧栏「{label}」按钮",
			cardMenuTitle: "更多操作",
			sizeToggleTitle: "面板尺寸：{size}（点击切换 紧凑 / 标准 / 宽大）",
			sizeCompact: "紧凑",
			sizeRegular: "标准",
			sizeLarge: "宽大"
		};
		let localeService;
		/** attach 宿主 locale 服务（client apply 内调用；dispose 时传 undefined 摘除）。 */
		function attachLocale(service) {
			localeService = service;
		}
		/** detach（fiber 卸载时调用，避免悬挂引用）。 */
		function detachLocale() {
			localeService = void 0;
		}
		/** 当前 active locale（宿主未就绪时回退 'en'）。 */
		function getActiveLocale() {
			return localeService?.getSnapshot().active ?? "en";
		}
		/** 订阅 locale 变化（透传宿主服务；未 attach 时为 no-op）。 */
		function subscribeLocale(listener) {
			if (localeService === void 0) return () => {};
			return localeService.subscribe(listener);
		}
		/** 组件用：订阅当前语言，变化触发重渲染。 */
		function useLocale() {
			return (0, react.useSyncExternalStore)(subscribeLocale, getActiveLocale);
		}
		/** 取词：zh / en 按 active locale；带 {name} 占位符替换。 */
		function t(key, params) {
			let text = (getActiveLocale() === "zh" ? zhDict : enDict)[key] ?? enDict[key];
			if (params !== void 0) for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value));
			return text;
		}
		//#endregion
		//#region src/client/icons.tsx
		function makeIcon(children) {
			return function PaletteIcon({ className, size = 24 }) {
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
					className,
					width: size,
					height: size,
					viewBox: "0 0 24 24",
					fill: "none",
					stroke: "currentColor",
					strokeWidth: 2,
					strokeLinecap: "round",
					strokeLinejoin: "round",
					"aria-hidden": "true",
					children
				});
			};
		}
		const SearchIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
			cx: "11",
			cy: "11",
			r: "8"
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m21 21-4.35-4.35" })] }));
		const XIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M18 6 6 18M6 6l12 12" }));
		const PlusIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 5v14M5 12h14" }));
		const SparklesIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M11 4.5 12.6 9a2 2 0 0 0 1.2 1.2l4.5 1.6-4.5 1.6a2 2 0 0 0-1.2 1.2L11 19.1l-1.6-4.5a2 2 0 0 0-1.2-1.2L3.7 11.8l4.5-1.6A2 2 0 0 0 9.4 9Z" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M18.5 3.5v4M20.5 5.5h-4" })] }));
		const CheckCircleIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
			cx: "12",
			cy: "12",
			r: "9"
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m8.5 12.5 2.5 2.5 5-5.5" })] }));
		const ArrowUpRightIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M7 17 17 7M8 7h9v9" }));
		const PinIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 17v5" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" })] }));
		const LayoutGridIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
				x: "3",
				y: "3",
				width: "7",
				height: "7",
				rx: "1.5"
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
				x: "14",
				y: "3",
				width: "7",
				height: "7",
				rx: "1.5"
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
				x: "3",
				y: "14",
				width: "7",
				height: "7",
				rx: "1.5"
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
				x: "14",
				y: "14",
				width: "7",
				height: "7",
				rx: "1.5"
			})
		] }));
		const ContrastIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
			cx: "12",
			cy: "12",
			r: "9"
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
			d: "M12 3a9 9 0 0 1 0 18Z",
			fill: "currentColor",
			stroke: "none"
		})] }));
		const ChevronUpIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m18 15-6-6-6 6" }));
		const ChevronDownIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m6 9 6 6 6-6" }));
		const FunnelIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z" }));
		/** 扫描：放大镜 + 加号——发现页面上可收编的入口。 */
		const ScanSearchIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
				cx: "11",
				cy: "11",
				r: "8"
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m21 21-4.35-4.35" }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M11 8v6M8 11h6" })
		] }));
		const WarningIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 9v4" }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 17h.01" })
		] }));
		const PencilIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 20h9" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" })] }));
		const TrashIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M3 6h18" }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10 11v6M14 11v6" })
		] }));
		/** 卡片「更多操作」触发器：三个圆点（溢出菜单）。 */
		const MoreIcon = makeIcon(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 12h.01" }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 12h.01" }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M19 12h.01" })
		] }));
		//#endregion
		//#region src/client/catalog.ts
		const API_PATH = "/palette-board/api/entries";
		/**
		* 目录同步状态的最小可订阅容器：loadCatalog 写，PaletteBoard 经
		* useSyncExternalStore 读。与 PaletteHubStore 同一工厂纪律，禁止模块级单例。
		*/
		function createCatalogSync() {
			let state = { failed: false };
			const listeners = /* @__PURE__ */ new Set();
			return {
				get state() {
					return state;
				},
				setFailed(failed) {
					if (state.failed === failed) return;
					state = { failed };
					for (const listener of listeners) listener();
				},
				subscribe(listener) {
					listeners.add(listener);
					return () => {
						listeners.delete(listener);
					};
				}
			};
		}
		function isStored(item) {
			return item.metadata?.stored === true;
		}
		/**
		* 侧栏 footer 动作区根：palette 自己的 footer 入口所在容器（FooterEntry
		* 带 data-dsh-palette-footer 锚）。shell 的 CSS Modules 类名是哈希值，
		* 不能当选择器；渲染器可能给每项再包一层元素，故从锚点向上找到真正
		* 容纳多个同级动作的容器（palette 是唯一动作时退回其直接父级——本来
		* 也没有别的动作可找）。
		*/
		function footerActionsRoot() {
			const anchor = document.querySelector("[data-dsh-palette-footer]");
			if (!(anchor instanceof HTMLElement)) return null;
			let node = anchor.parentElement;
			for (let hops = 0; hops < 4 && node !== null && node !== document.body; hops += 1) {
				if (node.childElementCount > 1) return node;
				node = node.parentElement;
			}
			return anchor.parentElement;
		}
		/**
		* 按文本 / aria-label 精确匹配（不区分大小写）找一个可点击元素。先在
		* 侧栏 footer 动作区内找（footerTrigger 卡的目标宇宙，与扫描口径同
		* 源）；锚不在 DOM 的瞬间（布局重组）才回退全页——避免同名按钮
		* （会话、正文控件）被误触发。
		*/
		function findFooterButton(labels) {
			if (labels === void 0 || labels.length === 0) return null;
			const wanted = labels.map((label) => label.toLowerCase());
			const roots = [];
			const footer = footerActionsRoot();
			if (footer !== null) roots.push(footer);
			roots.push(document);
			for (const root of roots) for (const el of root.querySelectorAll("button, a")) {
				const text = (el.textContent ?? "").trim().toLowerCase();
				const aria = (el.getAttribute("aria-label") ?? "").trim().toLowerCase();
				if (text !== "" && wanted.includes(text) || aria !== "" && wanted.includes(aria)) return el;
			}
			return null;
		}
		function triggerFooterButton(labels) {
			const target = findFooterButton(labels);
			if (target !== null) {
				target.click();
				return;
			}
			console.warn("[dsh-plugin-palette-board] sidebar footer button not found for", labels);
		}
		/**
		* 筛模式的失效探测：footerTrigger 卡查触发按钮是否还在 DOM；同源
		* link 卡发 HEAD 探测（仅 404/410 判死，探测异常一律视为存活——
		* 筛模式宁可漏藏不可误藏）。外链（CORS 不可判）与演示卡视为存活。
		*/
		async function findDeadCardIds(items, signal) {
			const dead = /* @__PURE__ */ new Set();
			await Promise.all(items.map(async (item) => {
				const triggers = item.metadata?.footerTrigger;
				if (Array.isArray(triggers) && triggers.length > 0) {
					if (findFooterButton(triggers) === null) dead.add(item.id);
					return;
				}
				const link = item.metadata?.link;
				if (typeof link === "string" && link.startsWith("/") && !link.startsWith("//")) try {
					const response = await fetch(link, {
						method: "HEAD",
						cache: "no-store",
						signal
					});
					if (response.status === 404 || response.status === 410) dead.add(item.id);
				} catch {}
			}));
			return dead;
		}
		function itemOfRecord(record) {
			return {
				id: record.id,
				title: record.title,
				description: record.description,
				category: record.category,
				color: record.color,
				badge: record.badge,
				shortcut: record.shortcut,
				actionLabel: record.actionLabel,
				...typeof record.order === "number" ? { order: record.order } : {},
				...record.pinned === true ? { pinned: true } : {},
				icon: SparklesIcon,
				metadata: {
					stored: true,
					...record.link !== void 0 ? { link: record.link } : {},
					...record.footerTrigger !== void 0 ? { footerTrigger: record.footerTrigger } : {}
				},
				onClick: record.link !== void 0 ? () => {
					window.open(record.link, "_blank", "noopener");
				} : record.footerTrigger !== void 0 ? () => {
					triggerFooterButton(record.footerTrigger);
				} : () => {
					window.alert(`🎉 ${record.title} — ${t("demoAlert")}`);
				}
			};
		}
		function recordOfItem(item) {
			const link = item.metadata?.link;
			const footerTrigger = item.metadata?.footerTrigger;
			return {
				id: item.id,
				title: item.title,
				description: item.description,
				...item.category !== void 0 ? { category: item.category } : {},
				...item.color !== void 0 ? { color: item.color } : {},
				...item.badge !== void 0 ? { badge: item.badge } : {},
				...item.shortcut !== void 0 ? { shortcut: item.shortcut } : {},
				...item.actionLabel !== void 0 ? { actionLabel: item.actionLabel } : {},
				...typeof link === "string" ? { link } : {},
				...Array.isArray(footerTrigger) ? { footerTrigger } : {},
				...typeof item.order === "number" ? { order: item.order } : {},
				...item.pinned === true ? { pinned: true } : {}
			};
		}
		/**
		* 拉取目录文件并注册全部卡片；layout 灌入布局容器后把覆盖套用到已
		* 注册的卡片（目录加载完成前抢先注册的插件卡片）。此后跟踪 store
		* 变更把两段实时 PUT 回文件（失败经 sync reporter 上报状态条）。返回
		* disposer（fiber 卸载：退订 + 撤销本批注册）。
		*/
		function loadCatalog(store, sync, layout) {
			let disposed = false;
			let cache = [];
			let lastSerialized = JSON.stringify({
				entries: [],
				layout: {}
			});
			let unsubscribe;
			const syncNow = async () => {
				const list = store.getSnapshot().items.filter(isStored).map(recordOfItem);
				const layoutMap = layout?.toMap() ?? {};
				const serialized = JSON.stringify({
					entries: list,
					layout: layoutMap
				});
				if (serialized === lastSerialized) return;
				lastSerialized = serialized;
				cache = list;
				try {
					const response = await fetch(API_PATH, {
						method: "PUT",
						headers: { "content-type": "application/json" },
						body: serialized
					});
					if (response.status === 413) {
						sync?.setFailed("limit");
						return;
					}
					if (!response.ok) throw new Error(`HTTP ${String(response.status)}`);
					sync?.setFailed(false);
				} catch (error) {
					console.error("[dsh-plugin-palette-board] failed to persist entries:", error);
					sync?.setFailed("put");
				}
			};
			(async () => {
				let entries = [];
				let layoutRecords = {};
				try {
					const response = await fetch(API_PATH, { cache: "no-store" });
					if (!response.ok) throw new Error(`HTTP ${String(response.status)}`);
					const payload = await response.json();
					entries = Array.isArray(payload.value?.entries) ? payload.value.entries : [];
					layoutRecords = payload.value?.layout ?? {};
				} catch (error) {
					console.error("[dsh-plugin-palette-board] failed to load catalog entries:", error);
					sync?.setFailed("load");
					return;
				}
				if (disposed) return;
				cache = entries;
				layout?.replaceAll(layoutRecords);
				for (const item of store.getSnapshot().items) store.register(item);
				for (const record of cache) store.register(itemOfRecord(record));
				lastSerialized = JSON.stringify({
					entries: cache,
					layout: layout?.toMap() ?? {}
				});
				unsubscribe = store.subscribe(() => {
					syncNow();
				});
			})();
			return () => {
				disposed = true;
				unsubscribe?.();
				for (const record of cache) store.unregister(record.id);
			};
		}
		//#endregion
		//#region virtual:pb-css:/Users/zhm20001/dsh/dsh-plugin-palette-board/src/client/palette.module.css.mjs
		const css$1 = ".VgqTJG_themed{--pb-font:var(--font-serif);--pb-overlay-bg:#f6f4ebe6;--pb-overlay-blur:blur(8px);--pb-board-bg:var(--paper);--pb-board-border:2px solid var(--ink);--pb-board-radius:var(--radius);--pb-board-shadow:var(--shadow-float);--pb-text-strong:var(--ink);--pb-text-body:var(--ink-body);--pb-text-muted:var(--ink-muted);--pb-header-border:1px solid var(--rule);--pb-header-rule:2px solid var(--ink);--pb-input-bg:var(--card-bg);--pb-input-border:var(--rule);--pb-input-focus-border:var(--accent);--pb-primary:var(--accent);--pb-primary-hover:var(--accent-hover);--pb-primary-ink:var(--accent-ink);--pb-primary-soft:var(--accent-soft);--pb-primary-line:color-mix(in srgb, var(--accent) 45%, transparent);--pb-chip-bg:var(--chip-bg);--pb-chip-text:var(--ink-body);--pb-chip-border:var(--rule);--pb-chip-hover-bg:var(--chip-hover-bg);--pb-chip-active-bg:var(--ink);--pb-chip-active-text:var(--paper);--pb-chip-count-bg:color-mix(in srgb, var(--ink) 8%, transparent);--pb-chip-count-text:var(--ink-muted);--pb-chip-active-count-bg:color-mix(in srgb, var(--paper) 25%, transparent);--pb-chip-active-count-text:var(--paper);--pb-card-bg:var(--card-bg);--pb-card-border:1px solid var(--rule);--pb-card-hover-border:1px solid var(--ink);--pb-card-hover-bg:var(--card-hover-bg);--pb-card-hover-shadow:var(--shadow-card);--pb-card-footer-border:1px solid var(--rule-soft);--pb-kbd-bg:var(--chip-bg);--pb-kbd-border:var(--rule);--pb-kbd-text:var(--ink-body);--pb-status-bg:transparent;--pb-status-border:1px solid var(--rule);--pb-modal-bg:var(--paper);--pb-modal-border:2px solid var(--ink);--pb-badge-bg:transparent;--pb-badge-text:var(--ink-muted);--pb-badge-border:1px solid var(--ink);--pb-icon-btn-bg:var(--chip-bg);--pb-icon-btn-border:var(--rule);--pb-icon-btn-text:var(--ink-body);--pb-icon-btn-hover-bg:var(--chip-hover-bg);--pb-icon-btn-hover-text:var(--ink);--pb-radius-input:var(--radius-btn);--pb-radius-chip:var(--radius-sm);--pb-radius-btn:var(--radius-sm);--pb-radius-card:var(--radius-sm);--pb-radius-modal:var(--radius);--pb-ok-icon:var(--ok);--pb-warn:#a16207}.VgqTJG_themed[data-theme=glass]{--pb-font:inherit;--pb-overlay-bg:#02060ec7;--pb-overlay-blur:blur(20px) saturate(1.2);--pb-board-bg:#0c1017f5;--pb-board-border:1px solid #63749859;--pb-board-radius:24px;--pb-board-shadow:0 24px 80px #02061799, 0 0 40px #3b82f614;--pb-text-strong:#fff;--pb-text-body:#e2e8f0;--pb-text-muted:#7d8aa5;--pb-header-border:1px solid #1e293bcc;--pb-header-rule:none;--pb-input-bg:#141924;--pb-input-border:#334155e6;--pb-input-focus-border:#3b82f6;--pb-primary:#2563eb;--pb-primary-hover:#3b82f6;--pb-primary-ink:#fff;--pb-primary-soft:#2563eb33;--pb-primary-line:#3b82f666;--pb-chip-bg:#1e293b99;--pb-chip-text:#94a3b8;--pb-chip-border:#33415580;--pb-chip-hover-bg:#334155b3;--pb-chip-active-bg:#2563eb;--pb-chip-active-text:#fff;--pb-chip-count-bg:#64748b66;--pb-chip-count-text:#cbd5e1;--pb-chip-active-count-bg:#fff3;--pb-chip-active-count-text:#fff;--pb-card-bg:#131720d9;--pb-card-border:1px solid #1e293bcc;--pb-card-hover-border:var(--pb-accent-line,#3b82f673);--pb-card-hover-bg:#181d28f2;--pb-card-hover-shadow:0 16px 40px #02061780;--pb-card-footer-border:1px solid #1e293b99;--pb-kbd-bg:#1e293be6;--pb-kbd-border:#334155e6;--pb-kbd-text:#cbd5e1;--pb-status-bg:#090d14f2;--pb-status-border:1px solid #1e293bcc;--pb-modal-bg:#131722;--pb-modal-border:1px solid #334155cc;--pb-badge-bg:#3b82f626;--pb-badge-text:#7cb0ff;--pb-badge-border:1px solid #3b82f64d;--pb-icon-btn-bg:#1e293bcc;--pb-icon-btn-border:#334155e6;--pb-icon-btn-text:#8b98b3;--pb-icon-btn-hover-bg:#334155e6;--pb-icon-btn-hover-text:#e2e8f0;--pb-radius-input:16px;--pb-radius-chip:12px;--pb-radius-btn:12px;--pb-radius-card:16px;--pb-radius-modal:18px;--pb-ok-icon:#34d399;--pb-warn:#fbbf24}.VgqTJG_boundaryError{z-index:2147483000;color:#f2a1a1;white-space:pre-wrap;background:#1b1b22;border:1px solid #f2a1a1;border-radius:8px;max-width:70vw;padding:8px 12px;font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;position:fixed;bottom:8px;left:8px}.VgqTJG_themed{--pb-card-min:250px;--pb-board-max:960px;--pb-body-max:60vh}.VgqTJG_themed[data-size=compact]{--pb-card-min:196px;--pb-board-max:760px;--pb-body-max:54vh}.VgqTJG_themed[data-size=large]{--pb-card-min:310px;--pb-board-max:1180px;--pb-body-max:68vh}.VgqTJG_overlay{z-index:80;background:var(--pb-overlay-bg);backdrop-filter:var(--pb-overlay-blur);font-family:var(--pb-font);color:var(--pb-text-body);flex-direction:column;align-items:center;padding:48px 16px 32px;animation:.18s ease-out VgqTJG_pbFadeIn;display:flex;position:fixed;inset:0;overflow-y:auto}@keyframes VgqTJG_pbFadeIn{0%{opacity:0}to{opacity:1}}.VgqTJG_board{width:100%;max-width:var(--pb-board-max);border-radius:var(--pb-board-radius);border:var(--pb-board-border);background:var(--pb-board-bg);color:var(--pb-text-body);box-shadow:var(--pb-board-shadow);flex-direction:column;margin-bottom:32px;display:flex;position:relative;overflow:hidden}.VgqTJG_glow{pointer-events:none;background:linear-gradient(#2563eb1f,#6366f10d,#0000);height:160px;position:absolute;top:0;left:0;right:0}.VgqTJG_themed[data-theme=fresh] .VgqTJG_glow{display:none}.VgqTJG_header{border-bottom:var(--pb-header-border);padding:28px 32px 20px;position:relative}.VgqTJG_titleRow{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;display:flex}.VgqTJG_brand{align-items:center;gap:12px;display:flex}.VgqTJG_brandIcon{border-radius:var(--pb-radius-btn);width:40px;height:40px;color:var(--pb-primary-ink);background:var(--pb-primary);flex:none;justify-content:center;align-items:center;transition:box-shadow .25s;display:flex}.VgqTJG_overlay[data-theme=glass] .VgqTJG_brandIcon{background:linear-gradient(to top right,#2563eb,#4f46e5,#9333ea);border-radius:14px;box-shadow:0 8px 24px #4f46e540}.VgqTJG_titleLine{align-items:center;gap:8px;display:flex}.VgqTJG_title{letter-spacing:-.01em;color:var(--pb-text-strong);margin:0;font-size:19px;font-weight:700}.VgqTJG_versionBadge{letter-spacing:.12em;text-transform:uppercase;color:var(--pb-badge-text);background:var(--pb-badge-bg);border:var(--pb-badge-border);border-radius:999px;padding:2px 8px;font-size:10px;font-weight:600}.VgqTJG_helpBtn{cursor:pointer;width:20px;height:20px;color:var(--pb-icon-btn-text);background:var(--pb-icon-btn-bg);border:1px solid var(--pb-icon-btn-border);border-radius:999px;justify-content:center;align-items:center;padding:0;font-family:inherit;font-size:11px;font-weight:700;line-height:1;transition:color .15s,border-color .15s,background .15s;display:inline-flex}.VgqTJG_helpBtn:hover,.VgqTJG_helpBtn:focus-visible{color:var(--pb-primary);border-color:var(--pb-primary);background:var(--pb-primary-soft);outline:none}.VgqTJG_subtitle{color:var(--pb-text-muted);margin:2px 0 0;font-size:12px}.VgqTJG_actions{align-items:center;gap:8px;display:flex}.VgqTJG_themeBtn{border-radius:var(--pb-radius-btn);cursor:pointer;width:30px;height:30px;color:var(--pb-icon-btn-text);background:var(--pb-icon-btn-bg);border:1px solid var(--pb-icon-btn-border);justify-content:center;align-items:center;padding:0;transition:color .15s,border-color .15s,background .15s;display:inline-flex}.VgqTJG_themeBtn:hover,.VgqTJG_themeBtn:focus-visible{color:var(--pb-primary);border-color:var(--pb-primary);background:var(--pb-primary-soft);outline:none}.VgqTJG_registerBtn{border-radius:var(--pb-radius-btn);cursor:pointer;color:var(--pb-primary);background:var(--pb-primary-soft);border:1px solid var(--pb-primary-line);align-items:center;gap:6px;padding:6px 12px;font-family:inherit;font-size:12px;font-weight:600;transition:background .15s,color .15s;display:inline-flex}.VgqTJG_registerBtn:hover{background:var(--pb-primary);color:var(--pb-primary-ink)}.VgqTJG_closeBtn{border-radius:var(--pb-radius-btn);cursor:pointer;width:32px;height:32px;color:var(--pb-icon-btn-text);background:var(--pb-icon-btn-bg);border:1px solid var(--pb-icon-btn-border);justify-content:center;align-items:center;transition:color .15s,background .15s;display:inline-flex}.VgqTJG_closeBtn:hover{color:var(--pb-icon-btn-hover-text);background:var(--pb-icon-btn-hover-bg)}.VgqTJG_searchRow{margin-top:20px;position:relative}.VgqTJG_searchIcon{color:var(--pb-text-muted);pointer-events:none;position:absolute;top:50%;left:16px;transform:translateY(-50%)}.VgqTJG_searchInput{box-sizing:border-box;border-radius:var(--pb-radius-input);width:100%;color:var(--pb-text-strong);background:var(--pb-input-bg);border:1px solid var(--pb-input-border);outline:none;padding:13px 84px 13px 46px;font-family:inherit;font-size:14px;transition:border-color .15s,background .15s}.VgqTJG_searchInput::placeholder{color:var(--pb-text-muted);opacity:.85}.VgqTJG_searchInput:focus{border-color:var(--pb-input-focus-border)}.VgqTJG_searchTools{align-items:center;gap:2px;display:inline-flex;position:absolute;top:50%;right:14px;transform:translateY(-50%)}.VgqTJG_searchClear{cursor:pointer;color:var(--pb-text-muted);background:0 0;border:none;border-radius:999px;padding:4px;display:inline-flex}.VgqTJG_searchClear:hover{color:var(--pb-text-strong)}.VgqTJG_sieveBtn{cursor:pointer;color:var(--pb-text-muted);background:0 0;border:none;border-radius:999px;justify-content:center;align-items:center;padding:5px;transition:color .15s,background .15s;display:inline-flex}.VgqTJG_sieveBtn:hover{color:var(--pb-text-strong)}.VgqTJG_sieveBtnOn,.VgqTJG_sieveBtnOn:hover{color:var(--pb-primary-ink);background:var(--pb-primary-soft)}.VgqTJG_categoryBar{scrollbar-width:none;gap:6px;margin-top:16px;padding-bottom:4px;display:flex;overflow-x:auto}.VgqTJG_categoryBar::-webkit-scrollbar{display:none}.VgqTJG_categoryPill{border-radius:var(--pb-radius-chip);cursor:pointer;white-space:nowrap;color:var(--pb-chip-text);background:var(--pb-chip-bg);border:1px solid var(--pb-chip-border);align-items:center;gap:6px;padding:5px 13px;font-family:inherit;font-size:12px;font-weight:500;transition:background .15s,color .15s;display:inline-flex}.VgqTJG_categoryPill:hover{background:var(--pb-chip-hover-bg)}.VgqTJG_categoryPillActive,.VgqTJG_categoryPillActive:hover{color:var(--pb-chip-active-text);background:var(--pb-chip-active-bg);border-color:var(--pb-chip-active-bg);font-weight:600}.VgqTJG_categoryCount{font-variant-numeric:tabular-nums;background:var(--pb-chip-count-bg);color:var(--pb-chip-count-text);border-radius:999px;padding:1px 6px;font-size:10px}.VgqTJG_categoryPillActive .VgqTJG_categoryCount{background:var(--pb-chip-active-count-bg);color:var(--pb-chip-active-count-text)}.VgqTJG_body{max-height:var(--pb-body-max);padding:24px 32px;position:relative;overflow-y:auto}.VgqTJG_grid{grid-template-columns:repeat(auto-fill, minmax(var(--pb-card-min), 1fr));gap:16px;display:grid}.VgqTJG_empty{text-align:center;flex-direction:column;align-items:center;padding:56px 0;display:flex}.VgqTJG_emptyIcon{border-radius:var(--pb-radius-card);width:56px;height:56px;color:var(--pb-text-muted);background:var(--pb-chip-bg);border:1px solid var(--pb-chip-border);justify-content:center;align-items:center;display:flex}.VgqTJG_emptyTitle{color:var(--pb-text-body);margin:16px 0 0;font-size:15px;font-weight:600}.VgqTJG_emptyText{max-width:420px;color:var(--pb-text-muted);margin:4px 0 0;font-size:12px;line-height:1.6}.VgqTJG_emptyBtn{border-radius:var(--pb-radius-btn);cursor:pointer;color:var(--pb-primary-ink);background:var(--pb-primary);border:1px solid #0000;margin-top:16px;padding:8px 16px;font-family:inherit;font-size:12px;font-weight:600;transition:background .15s}.VgqTJG_emptyBtn:hover{background:var(--pb-primary-hover)}.VgqTJG_emptyBtns{align-items:center;gap:10px;margin-top:16px;display:flex}.VgqTJG_emptyBtns .VgqTJG_emptyBtn{margin-top:0}.VgqTJG_emptyGhostBtn{border-radius:var(--pb-radius-btn);cursor:pointer;color:var(--pb-icon-btn-text);background:var(--pb-icon-btn-bg);border:1px solid var(--pb-icon-btn-border);align-items:center;gap:6px;padding:8px 14px;font-family:inherit;font-size:12px;font-weight:600;transition:color .15s,background .15s;display:inline-flex}.VgqTJG_emptyGhostBtn:hover{color:var(--pb-icon-btn-hover-text);background:var(--pb-icon-btn-hover-bg)}.VgqTJG_statusBar{background:var(--pb-status-bg);border-top:var(--pb-status-border);color:var(--pb-text-muted);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:14px 32px;font-size:12px;display:flex;position:relative}.VgqTJG_statusLeft{align-items:center;gap:12px;display:flex}.VgqTJG_statusOk{color:var(--pb-text-body);align-items:center;gap:6px;font-weight:500;display:inline-flex}.VgqTJG_statusOkIcon{color:var(--pb-ok-icon)}.VgqTJG_statusMeta{color:var(--pb-text-muted);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px}.VgqTJG_statusWarn{color:var(--pb-warn);align-items:center;gap:6px;font-weight:500;display:inline-flex}.VgqTJG_statusWarnIcon{color:var(--pb-warn);flex:none}.VgqTJG_statusFlash{color:var(--pb-chip-text);background:var(--pb-chip-bg);border:1px solid var(--pb-chip-border);border-radius:999px;padding:2px 8px;font-size:11px}.VgqTJG_statusRight{align-items:center;gap:12px;display:flex}.VgqTJG_sieveBtn:focus-visible,.VgqTJG_scanAddBtn:focus-visible,.VgqTJG_emptyGhostBtn:focus-visible{outline:2px solid var(--pb-input-focus-border);outline-offset:1px}.VgqTJG_keys{color:var(--pb-text-muted);align-items:center;gap:12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;display:flex}.VgqTJG_keyGroup{align-items:center;gap:4px;display:inline-flex}.VgqTJG_kbd{color:var(--pb-kbd-text);background:var(--pb-kbd-bg);border:1px solid var(--pb-kbd-border);border-radius:4px;padding:2px 6px;font-family:inherit;font-size:11px}.VgqTJG_card{--pb-accent:#3b82f6;--pb-accent-soft:#3b82f624;--pb-accent-line:#3b82f673;border-radius:var(--pb-radius-card);cursor:pointer;user-select:none;background:var(--pb-card-bg);border:var(--pb-card-border);color:inherit;text-align:left;flex-direction:column;justify-content:space-between;padding:20px;font-family:inherit;transition:transform .25s,border-color .25s,box-shadow .25s,background .25s;display:flex;position:relative;overflow:hidden}.VgqTJG_card:hover,.VgqTJG_card:focus-visible{border-color:var(--pb-card-hover-border);background:var(--pb-card-hover-bg);box-shadow:var(--pb-card-hover-shadow);outline:none;transform:translateY(-3px)}.VgqTJG_card[data-accent=purple]{--pb-accent:#a855f7;--pb-accent-soft:#a855f724;--pb-accent-line:#a855f773}.VgqTJG_card[data-accent=emerald]{--pb-accent:#10b981;--pb-accent-soft:#10b98124;--pb-accent-line:#10b98173}.VgqTJG_card[data-accent=amber]{--pb-accent:#f59e0b;--pb-accent-soft:#f59e0b24;--pb-accent-line:#f59e0b73}.VgqTJG_card[data-accent=rose]{--pb-accent:#f43f5e;--pb-accent-soft:#f43f5e24;--pb-accent-line:#f43f5e73}.VgqTJG_card[data-accent=cyan]{--pb-accent:#06b6d4;--pb-accent-soft:#06b6d424;--pb-accent-line:#06b6d473}.VgqTJG_card[data-accent=indigo]{--pb-accent:#6366f1;--pb-accent-soft:#6366f124;--pb-accent-line:#6366f173}.VgqTJG_card[data-accent=violet]{--pb-accent:#8b5cf6;--pb-accent-soft:#8b5cf624;--pb-accent-line:#8b5cf673}.VgqTJG_card[data-accent=teal]{--pb-accent:#14b8a6;--pb-accent-soft:#14b8a624;--pb-accent-line:#14b8a673}.VgqTJG_card[data-accent=orange]{--pb-accent:#f97316;--pb-accent-soft:#f9731624;--pb-accent-line:#f9731673}.VgqTJG_cardGlow{opacity:0;pointer-events:none;background:linear-gradient(135deg, var(--pb-accent-soft), transparent 60%);transition:opacity .4s;position:absolute;inset:0}.VgqTJG_card:hover .VgqTJG_cardGlow{opacity:1}.VgqTJG_cardHeader{justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px;display:flex;position:relative}.VgqTJG_cardIcon{border-radius:var(--pb-radius-card);width:46px;height:46px;color:var(--pb-accent);background:var(--pb-accent-soft);border:1px solid var(--pb-accent-line);flex:none;justify-content:center;align-items:center;transition:transform .25s;display:flex}.VgqTJG_card:hover .VgqTJG_cardIcon{transform:scale(1.08)}.VgqTJG_cardIcon svg{width:22px;height:22px}.VgqTJG_cardBadges{flex-direction:column;align-items:flex-end;gap:6px;display:flex}.VgqTJG_badgeRow{align-items:center;gap:6px;display:flex}.VgqTJG_pinBadge{color:#fbbf24;background:#f59e0b26;border:1px solid #f59e0b4d;border-radius:6px;padding:4px;display:inline-flex}.VgqTJG_badge{letter-spacing:.04em;text-transform:uppercase;color:var(--pb-accent);background:var(--pb-accent-soft);border:1px solid var(--pb-accent-line);border-radius:999px;padding:2px 8px;font-size:10px;font-weight:600}.VgqTJG_cardTitleRow{align-items:center;gap:8px;min-width:0;display:flex}.VgqTJG_cardTitle{color:var(--pb-text-strong);white-space:nowrap;text-overflow:ellipsis;margin:0;font-size:14px;font-weight:600;overflow:hidden}.VgqTJG_arrowIcon{color:var(--pb-text-muted);opacity:0;flex:none;transition:opacity .2s,transform .2s,color .2s;transform:translate(-4px)}.VgqTJG_card:hover .VgqTJG_arrowIcon{opacity:1;color:var(--pb-text-body);transform:translate(0)}.VgqTJG_cardDesc{color:var(--pb-text-muted);-webkit-line-clamp:2;-webkit-box-orient:vertical;margin:6px 0 0;font-size:12px;line-height:1.6;transition:color .2s;display:-webkit-box;overflow:hidden}.VgqTJG_card:hover .VgqTJG_cardDesc{color:var(--pb-text-body)}.VgqTJG_cardFooter{border-top:var(--pb-card-footer-border);color:var(--pb-text-muted);justify-content:space-between;align-items:center;margin-top:16px;padding-top:12px;font-size:11px;display:flex}.VgqTJG_cardFooterRight{align-items:center;gap:8px;display:inline-flex}.VgqTJG_cardTools{opacity:0;align-items:center;gap:4px;transition:opacity .2s;display:inline-flex}.VgqTJG_card:hover .VgqTJG_cardTools,.VgqTJG_card:focus-within .VgqTJG_cardTools{opacity:1}.VgqTJG_toolBtn{cursor:pointer;width:22px;height:22px;color:var(--pb-text-muted);background:var(--pb-chip-bg);border:1px solid var(--pb-chip-border);border-radius:6px;justify-content:center;align-items:center;padding:0;transition:color .15s,background .15s;display:inline-flex}.VgqTJG_toolBtn:hover{color:var(--pb-primary);background:var(--pb-primary-soft);border-color:var(--pb-primary-line)}.VgqTJG_cardMenu{z-index:3;border-radius:var(--pb-radius-btn);background:var(--pb-modal-bg);border:var(--pb-modal-border);min-width:150px;box-shadow:var(--pb-board-shadow);flex-direction:column;padding:4px;display:flex;position:absolute;bottom:42px;right:12px}.VgqTJG_cardMenuItem{border-radius:calc(var(--pb-radius-btn) - 2px);cursor:pointer;text-align:left;color:var(--pb-text-body);background:0 0;border:none;align-items:center;gap:8px;padding:7px 10px;font-family:inherit;font-size:12px;transition:background .12s,color .12s;display:flex}.VgqTJG_cardMenuItem svg{color:var(--pb-text-muted);flex:none}.VgqTJG_cardMenuItem:hover,.VgqTJG_cardMenuItem:focus-visible{background:var(--pb-chip-hover-bg);color:var(--pb-text-strong);outline:none}.VgqTJG_cardMenuItem:hover svg,.VgqTJG_cardMenuItem:focus-visible svg{color:var(--pb-primary)}.VgqTJG_themed[data-theme=fresh] .VgqTJG_cardMenuItemDanger,.VgqTJG_themed[data-theme=fresh] .VgqTJG_cardMenuItemDanger svg{color:#b91c1c}.VgqTJG_themed[data-theme=glass] .VgqTJG_cardMenuItemDanger,.VgqTJG_themed[data-theme=glass] .VgqTJG_cardMenuItemDanger svg{color:#f87171}.VgqTJG_cardMenuItemDanger:hover,.VgqTJG_cardMenuItemDanger:hover svg,.VgqTJG_cardMenuItemDanger:focus-visible,.VgqTJG_cardMenuItemDanger:focus-visible svg{color:#ef4444;background:#ef44441f}.VgqTJG_cardCategory{font-weight:500;transition:color .2s}.VgqTJG_card:hover .VgqTJG_cardCategory{color:var(--pb-text-body)}.VgqTJG_cardAction{color:var(--pb-accent);opacity:.8;align-items:center;gap:2px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;font-weight:600;transition:opacity .2s;display:inline-flex}.VgqTJG_card:hover .VgqTJG_cardAction{opacity:1}.VgqTJG_modalOverlay{z-index:90;background:var(--pb-overlay-bg);backdrop-filter:var(--pb-overlay-blur);justify-content:center;align-items:center;padding:16px;animation:.18s ease-out VgqTJG_pbFadeIn;display:flex;position:fixed;inset:0}.VgqTJG_modal{border-radius:var(--pb-radius-modal);background:var(--pb-modal-bg);border:var(--pb-modal-border);width:100%;max-width:520px;box-shadow:var(--pb-board-shadow);color:var(--pb-text-body);padding:24px;position:relative}.VgqTJG_modalHeader{border-bottom:var(--pb-header-border);justify-content:space-between;align-items:center;padding-bottom:16px;display:flex}.VgqTJG_modalBrand{align-items:center;gap:10px;display:flex}.VgqTJG_modalIcon{border-radius:var(--pb-radius-btn);width:34px;height:34px;color:var(--pb-primary-ink);background:var(--pb-primary);justify-content:center;align-items:center;display:flex}.VgqTJG_modalTitle{color:var(--pb-text-strong);margin:0;font-size:15px;font-weight:600}.VgqTJG_modalSubtitle{color:var(--pb-text-muted);margin:2px 0 0;font-size:12px}.VgqTJG_modalClose{border-radius:var(--pb-radius-btn);cursor:pointer;width:28px;height:28px;color:var(--pb-icon-btn-text);background:0 0;border:none;justify-content:center;align-items:center;transition:color .15s,background .15s;display:inline-flex}.VgqTJG_modalClose:hover{color:var(--pb-icon-btn-hover-text);background:var(--pb-icon-btn-hover-bg)}.VgqTJG_form{flex-direction:column;gap:14px;margin-top:16px;font-size:12px;display:flex}.VgqTJG_label{color:var(--pb-text-body);margin-bottom:4px;font-weight:500;display:block}.VgqTJG_fieldHint{color:var(--pb-text-muted);margin:4px 0 0;font-size:11px;line-height:1.5}.VgqTJG_input,.VgqTJG_select,.VgqTJG_textArea{box-sizing:border-box;border-radius:var(--pb-radius-input);width:100%;color:var(--pb-text-strong);background:var(--pb-input-bg);border:1px solid var(--pb-input-border);outline:none;padding:8px 12px;font-family:inherit;font-size:12px}.VgqTJG_input:focus,.VgqTJG_select:focus,.VgqTJG_textArea:focus{border-color:var(--pb-input-focus-border)}.VgqTJG_mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}.VgqTJG_textArea{resize:vertical;min-height:56px}.VgqTJG_fieldRow2{grid-template-columns:1fr 1fr;gap:12px;display:grid}.VgqTJG_fieldRow3{grid-template-columns:repeat(3,1fr);gap:12px;display:grid}.VgqTJG_formFooter{border-top:var(--pb-header-border);justify-content:flex-end;gap:8px;padding-top:14px;display:flex}.VgqTJG_btnGhost{border-radius:var(--pb-radius-btn);cursor:pointer;color:var(--pb-text-body);background:var(--pb-chip-bg);border:1px solid var(--pb-chip-border);padding:8px 16px;font-family:inherit;font-size:12px;font-weight:500}.VgqTJG_btnGhost:hover{background:var(--pb-chip-hover-bg)}.VgqTJG_btnPrimary{border-radius:var(--pb-radius-btn);cursor:pointer;color:var(--pb-primary-ink);background:var(--pb-primary);border:1px solid #0000;padding:8px 16px;font-family:inherit;font-size:12px;font-weight:600;transition:background .15s}.VgqTJG_btnPrimary:hover{background:var(--pb-primary-hover)}.VgqTJG_scanBody{max-height:46vh;padding-top:14px;overflow-y:auto}.VgqTJG_scanList{flex-direction:column;gap:6px;margin:0;padding:0;list-style:none;display:flex}.VgqTJG_scanRow{border-radius:var(--pb-radius-btn);background:var(--pb-chip-bg);border:1px solid var(--pb-chip-border);align-items:center;gap:10px;padding:9px 12px;display:flex}.VgqTJG_scanLabel{text-overflow:ellipsis;white-space:nowrap;min-width:0;color:var(--pb-text-strong);flex:1;font-size:13px;overflow:hidden}.VgqTJG_scanKind{color:var(--pb-chip-count-text);background:var(--pb-chip-count-bg);border-radius:999px;flex:none;padding:1px 8px;font-size:10px}.VgqTJG_scanAddBtn{border-radius:var(--pb-radius-btn);cursor:pointer;color:var(--pb-primary-ink);background:var(--pb-primary-soft);border:1px solid var(--pb-primary-line);flex:none;align-items:center;gap:5px;padding:5px 11px;font-family:inherit;font-size:12px;font-weight:500;transition:background .15s;display:inline-flex}.VgqTJG_scanAddBtn:hover{background:var(--pb-primary)}.VgqTJG_scanEmpty{color:var(--pb-text-muted);text-align:center;margin:0;padding:18px 4px;font-size:13px}.VgqTJG_scanFooter{border-top:var(--pb-header-border);justify-content:flex-end;gap:8px;margin-top:14px;padding-top:14px;display:flex}.VgqTJG_footerEntry{box-sizing:border-box;width:calc(100% + 8px);height:34px;color:var(--dsw-alias-label-primary,inherit);text-align:left;cursor:pointer;background:0 0;border:none;border-radius:12px;align-items:center;gap:8px;margin:4px -4px;padding:6px 2px 6px 10px;font-family:inherit;font-size:14px;line-height:22px;display:flex;overflow:hidden}.VgqTJG_footerEntry:hover{background:var(--dsw-alias-interactive-bg-hover,#8080801f)}.VgqTJG_footerIcon{color:var(--dsw-alias-label-secondary,currentColor);transition:color .15s;display:inline-flex}.VgqTJG_footerEntry:hover .VgqTJG_footerIcon{color:#60a5fa}.VgqTJG_footerLabel{white-space:nowrap;overflow:hidden}.VgqTJG_footerRail{border-radius:50%;justify-content:center;gap:0;width:36px;height:36px;margin:8px 0 10px;padding:0}@media (width<=640px){.VgqTJG_overlay{padding-top:24px}.VgqTJG_header,.VgqTJG_body{padding-left:20px;padding-right:20px}.VgqTJG_statusBar{padding:12px 20px}}.VgqTJG_orb{z-index:40;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;border-radius:50%;justify-content:center;align-items:center;width:46px;height:46px;padding:0;transition:transform .15s,box-shadow .15s;display:flex;position:fixed}.VgqTJG_orb:hover{transform:scale(1.08)}.VgqTJG_orbDragging{cursor:grabbing;transition:none;transform:scale(1.05)}.VgqTJG_orbFresh{color:var(--pb-primary-ink);background:var(--pb-primary);border:2px solid #1a1a1a;box-shadow:0 6px 20px #1a1a1a47}.VgqTJG_orbFresh:hover{box-shadow:0 10px 28px #1a1a1a5c}.VgqTJG_orbGlass{color:#fff;background:linear-gradient(135deg,#2563eb,#4f46e5,#9333ea);border:1px solid #63749880;box-shadow:0 8px 24px #4f46e566,0 0 18px #3b82f640}.VgqTJG_orbGlass:hover{box-shadow:0 10px 30px #4f46e580,0 0 26px #3b82f659}";
		const tagId$1 = "dsh-plugin-palette-board/palette.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId$1) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-plugin-palette-board";
			tag.dataset.pluginCss = tagId$1;
			tag.textContent = css$1;
			document.head.appendChild(tag);
		}
		var palette_module_css_default = {
			"scanBody": "VgqTJG_scanBody",
			"toolBtn": "VgqTJG_toolBtn",
			"badgeRow": "VgqTJG_badgeRow",
			"scanList": "VgqTJG_scanList",
			"cardIcon": "VgqTJG_cardIcon",
			"titleRow": "VgqTJG_titleRow",
			"versionBadge": "VgqTJG_versionBadge",
			"searchClear": "VgqTJG_searchClear",
			"cardMenuItem": "VgqTJG_cardMenuItem",
			"cardMenuItemDanger": "VgqTJG_cardMenuItemDanger",
			"statusFlash": "VgqTJG_statusFlash",
			"themed": "VgqTJG_themed",
			"empty": "VgqTJG_empty",
			"statusWarnIcon": "VgqTJG_statusWarnIcon",
			"emptyGhostBtn": "VgqTJG_emptyGhostBtn",
			"grid": "VgqTJG_grid",
			"cardAction": "VgqTJG_cardAction",
			"modalHeader": "VgqTJG_modalHeader",
			"modalTitle": "VgqTJG_modalTitle",
			"searchTools": "VgqTJG_searchTools",
			"body": "VgqTJG_body",
			"cardFooterRight": "VgqTJG_cardFooterRight",
			"modalClose": "VgqTJG_modalClose",
			"input": "VgqTJG_input",
			"header": "VgqTJG_header",
			"arrowIcon": "VgqTJG_arrowIcon",
			"categoryPill": "VgqTJG_categoryPill",
			"statusOk": "VgqTJG_statusOk",
			"emptyBtn": "VgqTJG_emptyBtn",
			"cardDesc": "VgqTJG_cardDesc",
			"cardMenu": "VgqTJG_cardMenu",
			"cardCategory": "VgqTJG_cardCategory",
			"modalOverlay": "VgqTJG_modalOverlay",
			"btnGhost": "VgqTJG_btnGhost",
			"footerEntry": "VgqTJG_footerEntry",
			"registerBtn": "VgqTJG_registerBtn",
			"categoryBar": "VgqTJG_categoryBar",
			"sieveBtnOn": "VgqTJG_sieveBtnOn",
			"keyGroup": "VgqTJG_keyGroup",
			"label": "VgqTJG_label",
			"scanEmpty": "VgqTJG_scanEmpty",
			"cardHeader": "VgqTJG_cardHeader",
			"footerRail": "VgqTJG_footerRail",
			"orb": "VgqTJG_orb",
			"title": "VgqTJG_title",
			"categoryCount": "VgqTJG_categoryCount",
			"footerLabel": "VgqTJG_footerLabel",
			"brand": "VgqTJG_brand",
			"searchInput": "VgqTJG_searchInput",
			"cardTools": "VgqTJG_cardTools",
			"select": "VgqTJG_select",
			"themeBtn": "VgqTJG_themeBtn",
			"pbFadeIn": "VgqTJG_pbFadeIn",
			"formFooter": "VgqTJG_formFooter",
			"closeBtn": "VgqTJG_closeBtn",
			"searchIcon": "VgqTJG_searchIcon",
			"scanFooter": "VgqTJG_scanFooter",
			"statusBar": "VgqTJG_statusBar",
			"scanAddBtn": "VgqTJG_scanAddBtn",
			"statusOkIcon": "VgqTJG_statusOkIcon",
			"cardBadges": "VgqTJG_cardBadges",
			"modal": "VgqTJG_modal",
			"fieldHint": "VgqTJG_fieldHint",
			"scanRow": "VgqTJG_scanRow",
			"board": "VgqTJG_board",
			"glow": "VgqTJG_glow",
			"mono": "VgqTJG_mono",
			"form": "VgqTJG_form",
			"fieldRow2": "VgqTJG_fieldRow2",
			"keys": "VgqTJG_keys",
			"actions": "VgqTJG_actions",
			"cardFooter": "VgqTJG_cardFooter",
			"orbFresh": "VgqTJG_orbFresh",
			"subtitle": "VgqTJG_subtitle",
			"statusRight": "VgqTJG_statusRight",
			"cardTitleRow": "VgqTJG_cardTitleRow",
			"overlay": "VgqTJG_overlay",
			"kbd": "VgqTJG_kbd",
			"statusMeta": "VgqTJG_statusMeta",
			"orbDragging": "VgqTJG_orbDragging",
			"sieveBtn": "VgqTJG_sieveBtn",
			"scanLabel": "VgqTJG_scanLabel",
			"textArea": "VgqTJG_textArea",
			"titleLine": "VgqTJG_titleLine",
			"emptyText": "VgqTJG_emptyText",
			"footerIcon": "VgqTJG_footerIcon",
			"categoryPillActive": "VgqTJG_categoryPillActive",
			"modalIcon": "VgqTJG_modalIcon",
			"badge": "VgqTJG_badge",
			"modalSubtitle": "VgqTJG_modalSubtitle",
			"modalBrand": "VgqTJG_modalBrand",
			"emptyIcon": "VgqTJG_emptyIcon",
			"emptyTitle": "VgqTJG_emptyTitle",
			"btnPrimary": "VgqTJG_btnPrimary",
			"pinBadge": "VgqTJG_pinBadge",
			"card": "VgqTJG_card",
			"scanKind": "VgqTJG_scanKind",
			"searchRow": "VgqTJG_searchRow",
			"boundaryError": "VgqTJG_boundaryError",
			"statusWarn": "VgqTJG_statusWarn",
			"brandIcon": "VgqTJG_brandIcon",
			"helpBtn": "VgqTJG_helpBtn",
			"orbGlass": "VgqTJG_orbGlass",
			"fieldRow3": "VgqTJG_fieldRow3",
			"cardGlow": "VgqTJG_cardGlow",
			"emptyBtns": "VgqTJG_emptyBtns",
			"statusLeft": "VgqTJG_statusLeft",
			"cardTitle": "VgqTJG_cardTitle"
		};
		//#endregion
		//#region src/client/FooterEntry.tsx
		/**
		* 侧栏 footer 入口：注册到 shell 的 `sidebar.footer.action` slot
		* （侧栏底部、设置按钮上方；rail 收起态渲染为圆形图标）。经由 slot
		* inject 面拿到 apply 闭包里的 open 回调——组件本身不接触 store。
		* 样式对齐 dsh-dsa-lite 的入口约定并消费 dsh 别名令牌以跟随皮肤；
		* 文案经 useLocale 跟随 dsh 语言实时切换。
		*/
		function FooterEntry({ wide, open }) {
			useLocale();
			const className = wide === true ? palette_module_css_default.footerEntry : `${palette_module_css_default.footerEntry} ${palette_module_css_default.footerRail}`;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className,
				"data-dsh-palette-footer": "",
				onClick: () => open?.(),
				title: t("openPalette"),
				"aria-label": t("openPalette"),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: palette_module_css_default.footerIcon,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LayoutGridIcon, { size: wide === true ? 15 : 18 })
				}), wide === true && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: palette_module_css_default.footerLabel,
					children: t("paletteBoard")
				})]
			});
		}
		//#endregion
		//#region src/client/layout.ts
		function createLayoutOverrides() {
			let records = {};
			return {
				get(id) {
					return records[id];
				},
				set(id, record) {
					records = {
						...records,
						[id]: record
					};
				},
				replaceAll(next) {
					records = { ...next };
				},
				toMap() {
					return { ...records };
				}
			};
		}
		//#endregion
		//#region src/client/theme.ts
		/**
		* 主题 store：调色盘界面外观（'fresh' 清新纸感风 = 默认 / 'glass' 暗色
		* 玻璃拟态风）。持久化在 localStorage；useTheme() 驱动 React 侧切换，
		* 主题值经 data-theme 属性下发到调色盘根节点，palette.module.css 用
		* CSS 变量消费——切主题零 JS 重渲染成本（只有根属性一个属性变化）。
		*/
		const STORAGE_KEY$1 = "paletteTheme";
		const THEMES = ["fresh", "glass"];
		function readStoredTheme() {
			try {
				const saved = localStorage.getItem(STORAGE_KEY$1);
				if (saved !== null && THEMES.includes(saved)) return saved;
			} catch {}
			return "fresh";
		}
		let current$1 = readStoredTheme();
		const listeners$1 = /* @__PURE__ */ new Set();
		function getTheme() {
			return current$1;
		}
		function setTheme(theme) {
			if (theme === current$1) return;
			current$1 = theme;
			try {
				localStorage.setItem(STORAGE_KEY$1, theme);
			} catch {}
			for (const listener of listeners$1) try {
				listener();
			} catch (error) {
				console.error("[dsh-plugin-palette-board] theme listener error:", error);
			}
		}
		/** 在两个主题之间循环切换。 */
		function cycleTheme() {
			const index = THEMES.indexOf(current$1);
			setTheme(THEMES[(index + 1) % THEMES.length]);
		}
		function subscribeTheme(listener) {
			listeners$1.add(listener);
			return () => {
				listeners$1.delete(listener);
			};
		}
		/** 组件用：订阅当前主题，变化触发重渲染。 */
		function useTheme() {
			return (0, react.useSyncExternalStore)(subscribeTheme, getTheme);
		}
		//#endregion
		//#region src/client/FloatingOrb.tsx
		/**
		* 浮动球（meta-entry）：右下角常驻的调色盘唤出球，弥补侧栏 footer 入口
		* 被侧栏状态绑架的问题（rail 收起 / 设置页 / 移动端抽屉时不可见）。
		*
		* 行为：
		* - 点击打开调色盘；拖拽换位，位置记忆在 localStorage（视口 resize 时
		*   重新钳制在可视区内）；
		* - 调色盘打开时隐藏（避免与面板叠影）；
		* - 跟随双主题（fresh 纸感球 / glass 玻璃球）；
		* - z-index 40：低于调色盘面板（80）与 shell 浮层栈（100/1000+），
		*   永远不挡对话框。
		* 拖拽与点击的判定：按下后位移 < 5px 视为点击，否则为拖拽。
		*/
		const POS_KEY = "paletteOrbPos";
		const DEFAULT_POS = {
			right: 22,
			bottom: 26
		};
		const EDGE = 8;
		const DRAG_THRESHOLD = 5;
		function clampPos(pos) {
			const maxRight = Math.max(EDGE, window.innerWidth - 60);
			const maxBottom = Math.max(EDGE, window.innerHeight - 60);
			return {
				right: Math.min(maxRight, Math.max(EDGE, pos.right)),
				bottom: Math.min(maxBottom, Math.max(EDGE, pos.bottom))
			};
		}
		function readPos() {
			try {
				const raw = localStorage.getItem(POS_KEY);
				if (raw !== null) {
					const parsed = JSON.parse(raw);
					if (typeof parsed.right === "number" && typeof parsed.bottom === "number") return clampPos({
						right: parsed.right,
						bottom: parsed.bottom
					});
				}
			} catch {}
			return DEFAULT_POS;
		}
		function savePos(pos) {
			try {
				localStorage.setItem(POS_KEY, JSON.stringify(pos));
			} catch {}
		}
		function FloatingOrb({ store }) {
			const isOpen = (0, react.useSyncExternalStore)((onStoreChange) => store.subscribe(onStoreChange), () => store.getSnapshot().isOpen);
			const theme = useTheme();
			const [pos, setPos] = (0, react.useState)(readPos);
			const [dragging, setDragging] = (0, react.useState)(false);
			const drag = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				const onResize = () => {
					setPos((prev) => clampPos(prev));
				};
				window.addEventListener("resize", onResize);
				return () => {
					window.removeEventListener("resize", onResize);
				};
			}, []);
			if (isOpen) return null;
			const handlePointerDown = (event) => {
				if (event.button !== 0) return;
				event.currentTarget.setPointerCapture(event.pointerId);
				drag.current = {
					pointerId: event.pointerId,
					startX: event.clientX,
					startY: event.clientY,
					startRight: pos.right,
					startBottom: pos.bottom,
					moved: false
				};
			};
			const handlePointerMove = (event) => {
				const state = drag.current;
				if (state === null || state.pointerId !== event.pointerId) return;
				const dx = event.clientX - state.startX;
				const dy = event.clientY - state.startY;
				if (!state.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
				if (!state.moved) {
					state.moved = true;
					setDragging(true);
				}
				setPos(clampPos({
					right: state.startRight - dx,
					bottom: state.startBottom - dy
				}));
			};
			const handlePointerUp = (event) => {
				const state = drag.current;
				if (state === null || state.pointerId !== event.pointerId) return;
				drag.current = null;
				if (state.moved) {
					setDragging(false);
					setPos((latest) => {
						savePos(latest);
						return latest;
					});
				}
			};
			const handleClick = () => {
				const state = drag.current;
				if (state !== null && state.moved) return;
				store.open();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				"data-theme": theme,
				className: `${palette_module_css_default.themed} ${palette_module_css_default.orb} ${palette_module_css_default[theme === "glass" ? "orbGlass" : "orbFresh"]} ${dragging ? palette_module_css_default.orbDragging : ""}`,
				style: {
					right: pos.right,
					bottom: pos.bottom
				},
				onPointerDown: handlePointerDown,
				onPointerMove: handlePointerMove,
				onPointerUp: handlePointerUp,
				onClick: handleClick,
				title: t("openPalette"),
				"aria-label": t("openPalette"),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LayoutGridIcon, { size: 20 })
			});
		}
		//#endregion
		//#region src/client/PaletteCard.tsx
		/**
		* 单个应用卡片：强调色主题经 data-accent → CSS 变量下发（样式见
		* palette.module.css），悬停光晕 / 微动效 / 徽章与快捷键提示。
		* 悬停工具收敛为单个「⋯」溢出菜单（v1.8 的五个并排小键太拥挤）：
		* 置顶 / 上移 / 下移对所有卡片可用（插件卡片的决定写入布局记录），
		* 编辑 / 删除仅文件目录条目（metadata.stored，含自定义新卡）可用
		* ——编辑与删除实时固化回 JSON 文件。菜单经 document 级
		* pointerdown 捕获关闭（点卡片外任意处）；Esc 走全局捷径直接收起
		* 整个面板，菜单随之消亡。
		* 键盘网格导航：data-card-id + focused 态实现 roving tabindex
		* （同一时刻网格里只有一张卡 tabIndex=0，方向键在卡片间移动焦点）。
		*/
		function PaletteCard({ item, focused = false, onExecute, onPin, onMove, onEdit, onDelete }) {
			const Icon = typeof item.icon === "function" ? item.icon : SparklesIcon;
			const editable = item.metadata?.stored === true && onEdit !== void 0 && onDelete !== void 0;
			const sortable = onPin !== void 0 && onMove !== void 0;
			const hasMenu = sortable || editable;
			const [menuOpen, setMenuOpen] = (0, react.useState)(false);
			const triggerRef = (0, react.useRef)(null);
			const menuRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				if (!menuOpen) return;
				const handlePointerDown = (event) => {
					const target = event.target;
					if (!(target instanceof Node)) return;
					if (menuRef.current?.contains(target) === true) return;
					if (triggerRef.current?.contains(target) === true) return;
					setMenuOpen(false);
				};
				document.addEventListener("pointerdown", handlePointerDown, true);
				return () => {
					document.removeEventListener("pointerdown", handlePointerDown, true);
				};
			}, [menuOpen]);
			const handleKeyDown = (event) => {
				if (event.key === "Enter" || event.key === " ") {
					event.preventDefault();
					onExecute(item.id);
				}
			};
			const swallow = (event) => {
				event.stopPropagation();
			};
			/** 菜单项点击的公共尾巴：执行动作 + 收菜单。 */
			const runMenuItem = (action) => {
				setMenuOpen(false);
				action();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: palette_module_css_default.card,
				"data-card-id": item.id,
				"data-accent": item.color ?? "blue",
				role: "button",
				"aria-label": item.title,
				tabIndex: focused ? 0 : -1,
				onClick: () => onExecute(item.id),
				onKeyDown: handleKeyDown,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { className: palette_module_css_default.cardGlow }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: palette_module_css_default.cardHeader,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: palette_module_css_default.cardIcon,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: palette_module_css_default.cardBadges,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: palette_module_css_default.badgeRow,
								children: [item.pinned === true && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: palette_module_css_default.pinBadge,
									title: t("pinned"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PinIcon, { size: 11 })
								}), item.renderCustomBadge !== void 0 ? item.renderCustomBadge() : item.badge !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: palette_module_css_default.badge,
									children: item.badge
								})]
							}), item.shortcut !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("kbd", {
								className: palette_module_css_default.kbd,
								children: item.shortcut
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: palette_module_css_default.cardTitleRow,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							className: palette_module_css_default.cardTitle,
							children: item.title
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ArrowUpRightIcon, {
							className: palette_module_css_default.arrowIcon,
							size: 14
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: palette_module_css_default.cardDesc,
						children: item.description
					})] }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: palette_module_css_default.cardFooter,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: palette_module_css_default.cardCategory,
							children: item.category ?? "Plugin"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: palette_module_css_default.cardFooterRight,
							children: [hasMenu && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: palette_module_css_default.cardTools,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									ref: triggerRef,
									type: "button",
									className: palette_module_css_default.toolBtn,
									title: t("cardMenuTitle"),
									"aria-label": t("cardMenuTitle"),
									"aria-haspopup": "menu",
									"aria-expanded": menuOpen,
									onClick: (event) => {
										swallow(event);
										setMenuOpen((open) => !open);
									},
									onKeyDown: swallow,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MoreIcon, { size: 14 })
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: palette_module_css_default.cardAction,
								children: [item.actionLabel ?? t("launch"), " →"]
							})]
						})]
					}),
					menuOpen && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						ref: menuRef,
						className: palette_module_css_default.cardMenu,
						role: "menu",
						"aria-label": t("cardMenuTitle"),
						onClick: swallow,
						onKeyDown: swallow,
						children: [sortable && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: palette_module_css_default.cardMenuItem,
								role: "menuitem",
								onClick: () => runMenuItem(() => onPin?.(item)),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PinIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: item.pinned === true ? t("unpinEntry") : t("pinEntry") })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: palette_module_css_default.cardMenuItem,
								role: "menuitem",
								onClick: () => runMenuItem(() => onMove?.(item, -1)),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChevronUpIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("moveUp") })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: palette_module_css_default.cardMenuItem,
								role: "menuitem",
								onClick: () => runMenuItem(() => onMove?.(item, 1)),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChevronDownIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("moveDown") })]
							})
						] }), editable && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: palette_module_css_default.cardMenuItem,
							role: "menuitem",
							onClick: () => runMenuItem(() => onEdit?.(item)),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PencilIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("editEntry") })]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `${palette_module_css_default.cardMenuItem} ${palette_module_css_default.cardMenuItemDanger}`,
							role: "menuitem",
							onClick: () => runMenuItem(() => onDelete?.(item)),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TrashIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("deleteEntry") })]
						})] })]
					})
				]
			});
		}
		//#endregion
		//#region src/client/RegisterModal.tsx
		/**
		* 运行时注册 / 编辑自定义卡片：不写一行插件代码就能把一个快捷动作挂上
		* 调色盘（演示 paletteHub.register 的最小入参）；编辑模式下回填既有
		* 自定义卡片（metadata.stored），保存即按 id 覆盖注册（id 变动则先注销
		* 旧 id）；扫描收编经 preset 预填（footerTrigger 非表单字段，随 preset
		* 注入 metadata 并成为点击行为）。置顶 / 排序权重（pinned / order）不
		* 属于表单字段，编辑时原样透传保留。文案经 i18n 跟随 dsh 语言。
		*
		* 模态语义：role="dialog" + aria-modal + Tab 焦点陷阱；打开时记住唤出
		* 前的焦点元素、关闭时归还。Esc 由本组件自挂监听（capture 阶段截停，
		* 不触碰全局层对可编辑元素的 Esc 豁免规则）。
		*/
		const ACCENT_OPTIONS = [
			{
				value: "emerald",
				labelKey: "colorEmerald"
			},
			{
				value: "blue",
				labelKey: "colorBlue"
			},
			{
				value: "purple",
				labelKey: "colorPurple"
			},
			{
				value: "amber",
				labelKey: "colorAmber"
			},
			{
				value: "rose",
				labelKey: "colorRose"
			},
			{
				value: "cyan",
				labelKey: "colorCyan"
			},
			{
				value: "indigo",
				labelKey: "colorIndigo"
			},
			{
				value: "violet",
				labelKey: "colorViolet"
			},
			{
				value: "teal",
				labelKey: "colorTeal"
			},
			{
				value: "orange",
				labelKey: "colorOrange"
			}
		];
		function RegisterModal({ store, isOpen, onClose, editing = null, preset = null }) {
			useLocale();
			const [id, setId] = (0, react.useState)(editing?.id ?? "");
			const [title, setTitle] = (0, react.useState)(editing?.title ?? preset?.title ?? "My Custom Tool");
			const [description, setDescription] = (0, react.useState)(editing?.description ?? preset?.description ?? "Inspect active container telemetry and stream custom logs.");
			const [category, setCategory] = (0, react.useState)(editing?.category ?? preset?.category ?? "Third-Party Plugins");
			const [color, setColor] = (0, react.useState)(editing?.color ?? "emerald");
			const [badge, setBadge] = (0, react.useState)(editing?.badge ?? "Custom");
			const [shortcut, setShortcut] = (0, react.useState)(editing?.shortcut ?? "Alt+X");
			const [actionLabel, setActionLabel] = (0, react.useState)(editing?.actionLabel ?? "Execute");
			const [link, setLink] = (0, react.useState)(() => typeof editing?.metadata?.link === "string" ? editing.metadata.link : "");
			const dialogRef = (0, react.useRef)(null);
			const restoreFocusRef = (0, react.useRef)(null);
			const onCloseRef = (0, react.useRef)(onClose);
			onCloseRef.current = onClose;
			(0, react.useEffect)(() => {
				if (!isOpen) return;
				restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
				(dialogRef.current?.querySelector("input, select, textarea"))?.focus();
				const handleKeyDown = (event) => {
					if (event.key === "Escape" && !event.isComposing) {
						event.preventDefault();
						event.stopPropagation();
						onCloseRef.current();
					}
				};
				window.addEventListener("keydown", handleKeyDown, true);
				return () => {
					window.removeEventListener("keydown", handleKeyDown, true);
					restoreFocusRef.current?.focus();
				};
			}, [isOpen]);
			if (!isOpen) return null;
			const handleSubmit = (event) => {
				event.preventDefault();
				if (title.trim() === "") return;
				const finalTitle = title.trim();
				const finalLink = link.trim();
				const slug = finalTitle.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-").replace(/^-+|-+$/g, "") || "entry";
				const finalId = id.trim() !== "" ? id.trim() : `custom-${slug}-${Date.now().toString(36)}`;
				const metadata = {
					...editing?.metadata ?? {},
					stored: true
				};
				if (editing === null && preset !== null) metadata.footerTrigger = preset.footerTrigger;
				if (finalLink !== "") metadata.link = finalLink;
				else delete metadata.link;
				const next = {
					id: finalId,
					title: finalTitle,
					description: description.trim(),
					category: category.trim() === "" ? "Custom Plugins" : category.trim(),
					color,
					badge: badge.trim() === "" ? void 0 : badge.trim(),
					shortcut: shortcut.trim() === "" ? void 0 : shortcut.trim(),
					actionLabel: actionLabel.trim() === "" ? t("open") : actionLabel.trim(),
					...editing?.pinned === true ? { pinned: true } : {},
					...typeof editing?.order === "number" ? { order: editing.order } : {},
					icon: SparklesIcon,
					metadata,
					onClick: () => {
						if (finalLink !== "") {
							window.open(finalLink, "_blank", "noopener");
							return;
						}
						const triggers = metadata.footerTrigger;
						if (Array.isArray(triggers) && triggers.length > 0) {
							triggerFooterButton(triggers);
							return;
						}
						window.alert(`🎉 ${finalTitle} — ${t("demoAlert")}`);
					}
				};
				if (editing !== null && editing.id !== finalId) store.unregister(editing.id);
				store.register(next);
				onClose();
			};
			/** Tab 焦点陷阱圈在弹窗内（stopPropagation：面板层陷阱不再接手）。 */
			const handleTrapKeyDown = (event) => {
				if (event.key !== "Tab") return;
				const dialog = dialogRef.current;
				if (dialog === null) return;
				const focusables = dialog.querySelectorAll("button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])");
				if (focusables.length === 0) return;
				const first = focusables[0];
				const last = focusables[focusables.length - 1];
				if (first === void 0 || last === void 0) return;
				const active = document.activeElement;
				const inside = active instanceof HTMLElement && dialog.contains(active);
				if (event.shiftKey) {
					if (!inside || active === first) {
						event.preventDefault();
						event.stopPropagation();
						last.focus();
					}
				} else if (!inside || active === last) {
					event.preventDefault();
					event.stopPropagation();
					first.focus();
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: palette_module_css_default.modalOverlay,
				onClick: onClose,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					ref: dialogRef,
					className: palette_module_css_default.modal,
					role: "dialog",
					"aria-modal": "true",
					"aria-label": editing !== null ? t("editEntryTitle") : t("modalTitle"),
					onKeyDown: handleTrapKeyDown,
					onClick: (event) => event.stopPropagation(),
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: palette_module_css_default.modalHeader,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: palette_module_css_default.modalBrand,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: palette_module_css_default.modalIcon,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlusIcon, { size: 16 })
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
								className: palette_module_css_default.modalTitle,
								children: editing !== null ? t("editEntryTitle") : t("modalTitle")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: palette_module_css_default.modalSubtitle,
								children: t("modalSubtitle")
							})] })]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: palette_module_css_default.modalClose,
							onClick: onClose,
							title: t("close"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(XIcon, { size: 16 })
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
						className: palette_module_css_default.form,
						onSubmit: handleSubmit,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									className: palette_module_css_default.label,
									htmlFor: "pb-register-id",
									children: t("fieldEntryId")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "pb-register-id",
									type: "text",
									className: `${palette_module_css_default.input} ${palette_module_css_default.mono}`,
									value: id,
									onChange: (event) => setId(event.target.value),
									placeholder: t("idPlaceholder")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: palette_module_css_default.fieldHint,
									children: t("idHint")
								})
							] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: palette_module_css_default.fieldRow2,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									className: palette_module_css_default.label,
									htmlFor: "pb-register-title",
									children: t("fieldTitle")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "pb-register-title",
									type: "text",
									className: palette_module_css_default.input,
									value: title,
									onChange: (event) => setTitle(event.target.value),
									required: true
								})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									className: palette_module_css_default.label,
									htmlFor: "pb-register-category",
									children: t("fieldCategory")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "pb-register-category",
									type: "text",
									className: palette_module_css_default.input,
									value: category,
									onChange: (event) => setCategory(event.target.value),
									placeholder: t("categoryPlaceholder")
								})] })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: palette_module_css_default.label,
								htmlFor: "pb-register-desc",
								children: t("fieldDescription")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
								id: "pb-register-desc",
								className: palette_module_css_default.textArea,
								rows: 2,
								value: description,
								onChange: (event) => setDescription(event.target.value)
							})] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: palette_module_css_default.fieldRow3,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										className: palette_module_css_default.label,
										htmlFor: "pb-register-color",
										children: t("fieldTheme")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
										id: "pb-register-color",
										className: palette_module_css_default.select,
										value: color,
										onChange: (event) => setColor(event.target.value),
										children: ACCENT_OPTIONS.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: option.value,
											children: t(option.labelKey)
										}, option.value))
									})] }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										className: palette_module_css_default.label,
										htmlFor: "pb-register-badge",
										children: t("fieldBadge")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										id: "pb-register-badge",
										type: "text",
										className: palette_module_css_default.input,
										value: badge,
										onChange: (event) => setBadge(event.target.value),
										placeholder: t("badgePlaceholder")
									})] }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										className: palette_module_css_default.label,
										htmlFor: "pb-register-shortcut",
										children: t("fieldShortcut")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										id: "pb-register-shortcut",
										type: "text",
										className: `${palette_module_css_default.input} ${palette_module_css_default.mono}`,
										value: shortcut,
										onChange: (event) => setShortcut(event.target.value),
										placeholder: t("shortcutPlaceholder")
									})] })
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: palette_module_css_default.label,
								htmlFor: "pb-register-action",
								children: t("fieldActionLabel")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								id: "pb-register-action",
								type: "text",
								className: palette_module_css_default.input,
								value: actionLabel,
								onChange: (event) => setActionLabel(event.target.value),
								placeholder: t("launch")
							})] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									className: palette_module_css_default.label,
									htmlFor: "pb-register-link",
									children: t("fieldLink")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "pb-register-link",
									type: "text",
									className: `${palette_module_css_default.input} ${palette_module_css_default.mono}`,
									value: link,
									onChange: (event) => setLink(event.target.value),
									placeholder: t("linkPlaceholder")
								}),
								preset !== null && editing === null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: palette_module_css_default.fieldHint,
									children: t("scanTriggerHint", { label: preset.footerTrigger[0] ?? "" })
								})
							] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: palette_module_css_default.formFooter,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: palette_module_css_default.btnGhost,
									onClick: onClose,
									children: t("cancel")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "submit",
									className: palette_module_css_default.btnPrimary,
									children: editing !== null ? t("saveChanges") : t("registerSubmit")
								})]
							})
						]
					})]
				})
			});
		}
		//#endregion
		//#region src/client/ScanModal.tsx
		/**
		* 扫描子窗口：以列表形式展示侧栏 footer 动作区「可收编」的入口
		* （sidebar.footer.action 现役注册，未被任何 footerTrigger 卡覆盖；
		* 发现逻辑见 scan.ts）。每行一个「收编」按钮——经预设内容打开注册
		* 弹窗，用户确认后落盘。模态纪律与 RegisterModal 同款：
		* role="dialog" + aria-modal + Tab 焦点陷阱、Esc capture 截停、
		* 打开时记住并最终归还焦点。
		*/
		function ScanModal({ isOpen, candidates, onClose, onAdopt, onRescan }) {
			const dialogRef = (0, react.useRef)(null);
			const restoreFocusRef = (0, react.useRef)(null);
			const onCloseRef = (0, react.useRef)(onClose);
			onCloseRef.current = onClose;
			(0, react.useEffect)(() => {
				if (!isOpen) return;
				restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
				const timer = window.setTimeout(() => {
					dialogRef.current?.querySelector("button:not([disabled])")?.focus();
				}, 50);
				const handleKeyDown = (event) => {
					if (event.key === "Escape" && !event.isComposing) {
						event.preventDefault();
						event.stopPropagation();
						onCloseRef.current();
					}
				};
				window.addEventListener("keydown", handleKeyDown, true);
				return () => {
					window.clearTimeout(timer);
					window.removeEventListener("keydown", handleKeyDown, true);
					restoreFocusRef.current?.focus();
				};
			}, [isOpen]);
			if (!isOpen) return null;
			/** Tab 焦点陷阱圈在子窗口内（stopPropagation：面板层陷阱不再接手）。 */
			const handleTrapKeyDown = (event) => {
				if (event.key !== "Tab") return;
				const dialog = dialogRef.current;
				if (dialog === null) return;
				const focusables = dialog.querySelectorAll("button:not([disabled]), [tabindex]:not([tabindex=\"-1\"])");
				if (focusables.length === 0) return;
				const first = focusables[0];
				const last = focusables[focusables.length - 1];
				if (first === void 0 || last === void 0) return;
				const active = document.activeElement;
				const inside = active instanceof HTMLElement && dialog.contains(active);
				if (event.shiftKey) {
					if (!inside || active === first) {
						event.preventDefault();
						event.stopPropagation();
						last.focus();
					}
				} else if (!inside || active === last) {
					event.preventDefault();
					event.stopPropagation();
					first.focus();
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: palette_module_css_default.modalOverlay,
				onClick: onClose,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					ref: dialogRef,
					className: palette_module_css_default.modal,
					role: "dialog",
					"aria-modal": "true",
					"aria-label": t("scanTitle"),
					onKeyDown: handleTrapKeyDown,
					onClick: (event) => event.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
							className: palette_module_css_default.modalHeader,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: palette_module_css_default.modalBrand,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: palette_module_css_default.modalIcon,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ScanSearchIcon, { size: 16 })
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									className: palette_module_css_default.modalTitle,
									children: t("scanTitle")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: palette_module_css_default.modalSubtitle,
									children: t("scanSubtitle")
								})] })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: palette_module_css_default.modalClose,
								onClick: onClose,
								title: t("close"),
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(XIcon, { size: 16 })
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: palette_module_css_default.scanBody,
							children: candidates.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: palette_module_css_default.scanEmpty,
								children: t("scanEmpty")
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
								className: palette_module_css_default.scanList,
								children: candidates.map((candidate) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
									className: palette_module_css_default.scanRow,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: palette_module_css_default.scanLabel,
											title: candidate.label,
											children: candidate.label
										}),
										candidate.id !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: palette_module_css_default.scanKind,
											title: candidate.id,
											children: candidate.id
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: palette_module_css_default.scanAddBtn,
											onClick: () => onAdopt(candidate),
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlusIcon, { size: 12 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("scanAdopt") })]
										})
									]
								}, candidate.id ?? candidate.label))
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("footer", {
							className: palette_module_css_default.scanFooter,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: palette_module_css_default.btnGhost,
								onClick: onRescan,
								children: t("scanRescan")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: palette_module_css_default.btnPrimary,
								onClick: onClose,
								children: t("close")
							})]
						})
					]
				})
			});
		}
		//#endregion
		//#region src/client/scan.ts
		/** shell 声明、本插件与被扫描目标共同栖身的 list slot。 */
		const FOOTER_SLOT_KEY = "sidebar.footer.action";
		/** palette 自己在 footer slot 的注册 id（扫描时剔除自身）。 */
		const FOOTER_ENTRY_ID = "palette-board";
		const MAX_CANDIDATES = 30;
		const MAX_LABEL_LENGTH = 40;
		function normalize(label) {
			return label.trim().toLowerCase();
		}
		/** label 是 string 或 locale thunk（resolveSlotLabel 语义的结构性等价）。 */
		function resolveLabel(label) {
			const value = typeof label === "function" ? label() : label;
			return typeof value === "string" ? value.trim() : "";
		}
		/**
		* footer slot 现役注册 → 扫描候选：剔除 palette 自身、无标签或超长标签
		* 的注册（footerTrigger 靠标签匹配，无名者无法收编），先按 id 后按
		* 标签去重，限量。
		*/
		function footerSlotCandidates(entries) {
			const seenIds = /* @__PURE__ */ new Set();
			const seenLabels = /* @__PURE__ */ new Set();
			const out = [];
			for (const entry of entries) {
				const id = entry.options?.id;
				if (id !== void 0) {
					if (id === "palette-board") continue;
					if (seenIds.has(id)) continue;
				}
				const label = resolveLabel(entry.options?.label);
				if (label === "" || label.length > MAX_LABEL_LENGTH) continue;
				const key = normalize(label);
				if (seenLabels.has(key)) continue;
				if (id !== void 0) seenIds.add(id);
				seenLabels.add(key);
				out.push({
					label,
					...id !== void 0 ? { id } : {}
				});
				if (out.length >= MAX_CANDIDATES) break;
			}
			return out;
		}
		/**
		* 造一个「扫描时刻快照」发现器（index.tsx 里闭包住 ctx.slots 下发给
		* 面板）。宿主 slots 服务没有枚举面（老版本 dsh）或枚举抛错时返回空
		* 列表——扫描子窗口如实显示「没有新的可收编入口」。
		*/
		function createFooterEntryDiscoverer(slots) {
			return () => {
				if (typeof slots.entriesOfSlot !== "function") return [];
				try {
					return footerSlotCandidates(slots.entriesOfSlot(FOOTER_SLOT_KEY));
				} catch {
					return [];
				}
			};
		}
		/** 现有卡片的 footerTrigger 已覆盖的标签集（小写；候选据此排除）。 */
		function coveredTriggerLabels(items) {
			const covered = /* @__PURE__ */ new Set();
			for (const item of items) {
				const triggers = item.metadata?.footerTrigger;
				if (!Array.isArray(triggers)) continue;
				for (const label of triggers) if (typeof label === "string" && label.trim() !== "") covered.add(normalize(label));
			}
			return covered;
		}
		/** 未被覆盖的候选（扫描子窗口展示的列表）。 */
		function uncoveredList(candidates, covered) {
			return candidates.filter((candidate) => !covered.has(normalize(candidate.label)));
		}
		//#endregion
		//#region src/client/size.ts
		/**
		* 尺寸 store：调色盘面板 / 卡片网格的三档密度（'compact' 紧凑 /
		* 'regular' 标准 = 默认 / 'large' 宽大）。持久化在 localStorage；
		* useSize() 驱动 React 侧切换，尺寸值经 data-size 属性下发到调色盘根
		* 节点，palette.module.css 用 CSS 变量消费（卡片最小宽、面板最大宽、
		* 网格区最大高）——切档零 JS 重渲染成本，与 theme.ts 同一纪律。
		*/
		const STORAGE_KEY = "paletteSize";
		const SIZES = [
			"compact",
			"regular",
			"large"
		];
		function readStoredSize() {
			try {
				const saved = localStorage.getItem(STORAGE_KEY);
				if (saved !== null && SIZES.includes(saved)) return saved;
			} catch {}
			return "regular";
		}
		let current = readStoredSize();
		const listeners = /* @__PURE__ */ new Set();
		function getSize() {
			return current;
		}
		function setSize(size) {
			if (size === current) return;
			current = size;
			try {
				localStorage.setItem(STORAGE_KEY, size);
			} catch {}
			for (const listener of listeners) try {
				listener();
			} catch (error) {
				console.error("[dsh-plugin-palette-board] size listener error:", error);
			}
		}
		/** 在三档之间循环切换。 */
		function cycleSize() {
			const index = SIZES.indexOf(current);
			setSize(SIZES[(index + 1) % SIZES.length]);
		}
		function subscribeSize(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
		/** 组件用：订阅当前尺寸档，变化触发重渲染。 */
		function useSize() {
			return (0, react.useSyncExternalStore)(subscribeSize, getSize);
		}
		//#endregion
		//#region src/client/PaletteBoard.tsx
		/**
		* 2D 调色盘主面板：全屏玻璃覆盖层 + 品牌/搜索/分类头部 + 应用卡片网格
		* + 底部状态条 + 运行时注册弹窗 + 扫描子窗口。状态经
		* useSyncExternalStore 从 PaletteHubStore 订阅（portal 自挂载树，不属于
		* shell slot 组合体系，与 dsh-better-sidebar 的面板同一模式）。文案经
		* i18n 跟随 dsh 语言。标题右方的「?」按钮在新标签页打开接入指南
		* （host 半的 /palette-board/guide 路由）。
		*
		* 布局固化：插件卡片的置顶 / 调序经 layout 容器写入目录文件的 layout
		* 段（自定义卡片直接随 entries 段回写），刷新 / 重启不回。
		*
		* 筛模式：搜索框右侧的漏斗开关——开启时隐藏失效卡（footerTrigger 的
		* 目标按钮不在侧栏 footer 动作区、同源 link 探测 404/410），关闭时
		* 全部照常渲染、点击失败就地暴露；开关偏好持久在 localStorage。
		*
		* 扫描：候选来自 slots 注册表（sidebar.footer.action 现役注册，经
		* index.tsx 闭包下发的发现器），不是页面 DOM——会话列表、正文控件
		* 从一开始就不在口径里（见 scan.ts）。
		*
		* 尺寸档位：头部「田字格」按钮在三档（紧凑 / 标准 / 宽大）间循环，
		* data-size 属性下发 CSS 变量（卡片最小宽 / 面板最大宽 / 网格区
		* 最大高），偏好持久在 localStorage——与主题同一纪律。
		*
		* 键盘与焦点：面板是 role="dialog" + aria-modal 的模态层——Tab 焦点
		* 陷阱圈在面板内，关闭后焦点归还唤出前的元素；搜索框 ↓ 进入网格，
		* 方向键 / Home / End 在卡片间移动（roving tabindex，Enter 执行）。
		* 状态条：目录 PUT 同步失败时显示可视化警告。
		*/
		function categoriesOf(snapshot) {
			const counts = /* @__PURE__ */ new Map();
			for (const item of snapshot.items) {
				const category = item.category ?? "General";
				counts.set(category, (counts.get(category) ?? 0) + 1);
			}
			const list = Array.from(counts.entries(), ([id, count]) => ({
				id,
				label: id,
				count
			}));
			return [{
				id: "all",
				label: t("allApplications"),
				count: snapshot.items.length
			}, ...list];
		}
		function matches(snapshot) {
			const query = snapshot.searchQuery.trim().toLowerCase();
			const category = snapshot.selectedCategory;
			return (item) => {
				if (category !== "all" && (item.category ?? "General") !== category) return false;
				if (query === "") return true;
				return item.title.toLowerCase().includes(query) || item.description.toLowerCase().includes(query) || (item.category ?? "").toLowerCase().includes(query) || (item.badge ?? "").toLowerCase().includes(query);
			};
		}
		/** 新标签页打开接入指南（host 半静态路由；同源带 cookie，无需鉴权处理）。 */
		function openGuide() {
			window.open("/palette-board/guide", "_blank", "noopener");
		}
		/** 状态条同步警告文案：load / limit / put 三类分列（false = 无警告）。 */
		function syncWarningText(failed) {
			if (failed === "load") return t("loadWarning");
			if (failed === "limit") return t("limitWarning");
			if (failed === "put") return t("persistWarning");
			return null;
		}
		/** sync 缺席时的稳定快照（getSnapshot 必须返回缓存引用，禁止每次新建）。 */
		const SYNC_OK = { failed: false };
		/** 筛模式关闭时的稳定空集（同一纪律）。 */
		const NO_HIDDEN = /* @__PURE__ */ new Set();
		const SIEVE_STORAGE_KEY = "paletteSieve";
		function readSievePreference() {
			try {
				return localStorage.getItem(SIEVE_STORAGE_KEY) === "1";
			} catch {
				return false;
			}
		}
		function persistSievePreference(enabled) {
			try {
				localStorage.setItem(SIEVE_STORAGE_KEY, enabled ? "1" : "0");
			} catch {}
		}
		function PaletteBoard({ store, sync, layout, discoverFooterEntries }) {
			const snapshot = (0, react.useSyncExternalStore)((onStoreChange) => store.subscribe(onStoreChange), () => store.getSnapshot());
			const syncWarning = syncWarningText((0, react.useSyncExternalStore)((listener) => sync?.subscribe(listener) ?? (() => {}), () => sync?.state ?? SYNC_OK).failed);
			const locale = useLocale();
			const theme = useTheme();
			const size = useSize();
			const [isRegisterOpen, setIsRegisterOpen] = (0, react.useState)(false);
			const [editingItem, setEditingItem] = (0, react.useState)(null);
			const [preset, setPreset] = (0, react.useState)(null);
			const [modalSeq, setModalSeq] = (0, react.useState)(0);
			const [focusedId, setFocusedId] = (0, react.useState)(null);
			const [flash, setFlash] = (0, react.useState)(null);
			const [sieveOn, setSieveOn] = (0, react.useState)(readSievePreference);
			const [hiddenIds, setHiddenIds] = (0, react.useState)(NO_HIDDEN);
			const [isScanOpen, setIsScanOpen] = (0, react.useState)(false);
			const [scanCandidates, setScanCandidates] = (0, react.useState)([]);
			const searchInputRef = (0, react.useRef)(null);
			const gridRef = (0, react.useRef)(null);
			const boardRef = (0, react.useRef)(null);
			const overlayRef = (0, react.useRef)(null);
			const restoreFocusRef = (0, react.useRef)(null);
			const flashTimer = (0, react.useRef)(void 0);
			const openRegister = () => {
				setEditingItem(null);
				setPreset(null);
				setModalSeq((seq) => seq + 1);
				setIsRegisterOpen(true);
			};
			const openEdit = (item) => {
				setEditingItem(item);
				setPreset(null);
				setModalSeq((seq) => seq + 1);
				setIsRegisterOpen(true);
			};
			const handleDelete = (item) => {
				if (window.confirm(t("deleteConfirm"))) {
					store.unregister(item.id);
					if (focusedId === item.id) setFocusedId(null);
				}
			};
			const handlePin = (item) => {
				const nextPinned = item.pinned !== true;
				if (item.metadata?.stored !== true && layout !== void 0) layout.set(item.id, {
					...typeof item.order === "number" ? { order: item.order } : {},
					pinned: nextPinned
				});
				store.register({
					...item,
					pinned: nextPinned ? true : void 0
				});
			};
			const handleMove = (item, delta) => {
				const items = [...snapshot.items];
				const index = items.findIndex((candidate) => candidate.id === item.id);
				const target = index + delta;
				if (index < 0 || target < 0 || target >= items.length) return;
				const applyOrder = (candidate, order) => {
					if (candidate.metadata?.stored !== true && layout !== void 0) layout.set(candidate.id, {
						order,
						pinned: candidate.pinned === true
					});
					store.register({
						...candidate,
						order
					});
				};
				items.forEach((candidate, position) => {
					if (candidate.order !== position) applyOrder(candidate, position);
				});
				const a = items[index];
				const b = items[target];
				if (a === void 0 || b === void 0) return;
				applyOrder(a, target);
				applyOrder(b, index);
			};
			const toggleSieve = () => {
				const next = !sieveOn;
				setSieveOn(next);
				persistSievePreference(next);
			};
			(0, react.useEffect)(() => {
				if (!sieveOn || !snapshot.isOpen) {
					setHiddenIds(NO_HIDDEN);
					return;
				}
				const controller = new AbortController();
				findDeadCardIds(store.getSnapshot().items, controller.signal).then((ids) => {
					if (!controller.signal.aborted) setHiddenIds(ids);
				});
				return () => {
					controller.abort();
				};
			}, [
				sieveOn,
				snapshot.isOpen,
				store
			]);
			(0, react.useEffect)(() => {
				if (!snapshot.isOpen) return;
				restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
				const timer = window.setTimeout(() => {
					searchInputRef.current?.focus();
				}, 50);
				return () => {
					window.clearTimeout(timer);
					restoreFocusRef.current?.focus();
				};
			}, [snapshot.isOpen]);
			(0, react.useEffect)(() => {
				setFocusedId(null);
			}, [snapshot.searchQuery, snapshot.selectedCategory]);
			(0, react.useEffect)(() => () => window.clearTimeout(flashTimer.current), []);
			const categories = (0, react.useMemo)(() => categoriesOf(snapshot), [snapshot, locale]);
			const filteredItems = (0, react.useMemo)(() => {
				const base = snapshot.items.filter(matches(snapshot));
				if (!sieveOn) return base;
				return base.filter((item) => !hiddenIds.has(item.id));
			}, [
				snapshot,
				sieveOn,
				hiddenIds
			]);
			const runScan = () => {
				const candidates = discoverFooterEntries !== void 0 ? discoverFooterEntries() : [];
				const covered = coveredTriggerLabels(store.getSnapshot().items);
				setScanCandidates(uncoveredList(candidates, covered));
			};
			const openScan = () => {
				runScan();
				setIsScanOpen(true);
			};
			const adoptCandidate = (candidate) => {
				setIsScanOpen(false);
				setEditingItem(null);
				setPreset({
					title: candidate.label,
					description: t("scanDescription"),
					category: t("scanCategory"),
					footerTrigger: [candidate.label]
				});
				setModalSeq((seq) => seq + 1);
				setIsRegisterOpen(true);
			};
			const focusCard = (id) => {
				const grid = gridRef.current;
				if (grid === null) return;
				for (const child of Array.from(grid.children)) {
					const element = child;
					if (element.dataset.cardId === id) {
						element.focus();
						return;
					}
				}
			};
			/** 当前列数：与首行卡片 top 对齐（±4px）的元素个数。 */
			const gridColumns = () => {
				const grid = gridRef.current;
				if (grid === null || grid.children.length === 0) return 1;
				const firstTop = grid.children[0].getBoundingClientRect().top;
				let count = 0;
				for (const child of Array.from(grid.children)) if (Math.abs(child.getBoundingClientRect().top - firstTop) < 4) count += 1;
				else break;
				return Math.max(1, count);
			};
			const handleGridKeyDown = (event) => {
				if (![
					"ArrowUp",
					"ArrowDown",
					"ArrowLeft",
					"ArrowRight",
					"Home",
					"End"
				].includes(event.key)) return;
				const ids = filteredItems.map((item) => item.id);
				if (ids.length === 0) return;
				const currentIndex = focusedId !== null ? ids.indexOf(focusedId) : -1;
				if (event.key === "Home" || event.key === "End") {
					event.preventDefault();
					const nextId = event.key === "Home" ? ids[0] : ids[ids.length - 1];
					if (nextId !== void 0) {
						setFocusedId(nextId);
						focusCard(nextId);
					}
					return;
				}
				const columns = gridColumns();
				if (event.key === "ArrowUp" && currentIndex >= 0 && currentIndex < columns) {
					event.preventDefault();
					setFocusedId(null);
					searchInputRef.current?.focus();
					return;
				}
				const delta = event.key === "ArrowUp" ? -columns : event.key === "ArrowDown" ? columns : event.key === "ArrowLeft" ? -1 : 1;
				const base = currentIndex < 0 ? 0 : currentIndex + delta;
				const nextIndex = Math.min(ids.length - 1, Math.max(0, base));
				event.preventDefault();
				const nextId = ids[nextIndex];
				if (nextId !== void 0) {
					setFocusedId(nextId);
					focusCard(nextId);
				}
			};
			const handleSearchKeyDown = (event) => {
				if (event.key !== "ArrowDown") return;
				const firstId = filteredItems[0]?.id;
				if (firstId === void 0) return;
				event.preventDefault();
				setFocusedId(firstId);
				focusCard(firstId);
			};
			/** Tab 焦点陷阱：弹窗打开时由弹窗自己的陷阱接管（其 stopPropagation）。 */
			const handleOverlayKeyDown = (event) => {
				if (event.key !== "Tab" || isRegisterOpen || isScanOpen) return;
				const overlay = overlayRef.current;
				if (overlay === null) return;
				const focusables = overlay.querySelectorAll("button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])");
				if (focusables.length === 0) return;
				const first = focusables[0];
				const last = focusables[focusables.length - 1];
				if (first === void 0 || last === void 0) return;
				const active = document.activeElement;
				const inside = active instanceof HTMLElement && overlay.contains(active);
				if (event.shiftKey) {
					if (!inside || active === first) {
						event.preventDefault();
						last.focus();
					}
				} else if (!inside || active === last) {
					event.preventDefault();
					first.focus();
				}
			};
			if (!snapshot.isOpen) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: overlayRef,
				className: `${palette_module_css_default.themed} ${palette_module_css_default.overlay}`,
				"data-theme": theme,
				"data-size": size,
				onKeyDown: handleOverlayKeyDown,
				onClick: (event) => {
					if (event.target === event.currentTarget) store.close();
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						ref: boardRef,
						className: palette_module_css_default.board,
						role: "dialog",
						"aria-modal": "true",
						"aria-label": t("paletteBoard"),
						onClick: (event) => event.stopPropagation(),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { className: palette_module_css_default.glow }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
								className: palette_module_css_default.header,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: palette_module_css_default.titleRow,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: palette_module_css_default.brand,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												className: palette_module_css_default.brandIcon,
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SparklesIcon, { size: 20 })
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: palette_module_css_default.titleLine,
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
														className: palette_module_css_default.title,
														children: "2D Palette Board"
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: palette_module_css_default.versionBadge,
														children: "dsh plugin"
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														className: palette_module_css_default.helpBtn,
														onClick: openGuide,
														title: t("guideButtonTitle"),
														"aria-label": t("guideButtonTitle"),
														children: "?"
													})
												]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
												className: palette_module_css_default.subtitle,
												children: t("subtitle")
											})] })]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: palette_module_css_default.actions,
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: palette_module_css_default.themeBtn,
													onClick: openScan,
													title: t("scanButtonTitle"),
													"aria-label": t("scanButtonTitle"),
													children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ScanSearchIcon, { size: 15 })
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: palette_module_css_default.themeBtn,
													onClick: cycleSize,
													title: t("sizeToggleTitle", { size: t(size === "compact" ? "sizeCompact" : size === "large" ? "sizeLarge" : "sizeRegular") }),
													"aria-label": t("sizeToggleTitle", { size: t(size === "compact" ? "sizeCompact" : size === "large" ? "sizeLarge" : "sizeRegular") }),
													children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LayoutGridIcon, { size: 15 })
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: palette_module_css_default.themeBtn,
													onClick: cycleTheme,
													title: t("themeToggleTitle"),
													"aria-label": t("themeToggleTitle"),
													children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ContrastIcon, { size: 15 })
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
													type: "button",
													className: palette_module_css_default.registerBtn,
													onClick: openRegister,
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PlusIcon, { size: 12 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("registerPlugin") })]
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: palette_module_css_default.closeBtn,
													onClick: () => store.close(),
													title: `${t("close")} (Esc)`,
													children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(XIcon, { size: 16 })
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: palette_module_css_default.searchRow,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SearchIcon, {
												className: palette_module_css_default.searchIcon,
												size: 18
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												ref: searchInputRef,
												type: "text",
												className: palette_module_css_default.searchInput,
												value: snapshot.searchQuery,
												onChange: (event) => store.setSearchQuery(event.target.value),
												onKeyDown: handleSearchKeyDown,
												placeholder: t("searchPlaceholder"),
												spellCheck: false,
												"aria-label": t("searchPlaceholder")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: palette_module_css_default.searchTools,
												children: [snapshot.searchQuery !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: palette_module_css_default.searchClear,
													onClick: () => store.setSearchQuery(""),
													children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(XIcon, { size: 14 })
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: sieveOn ? `${palette_module_css_default.sieveBtn} ${palette_module_css_default.sieveBtnOn}` : palette_module_css_default.sieveBtn,
													onClick: toggleSieve,
													"aria-pressed": sieveOn,
													title: t("sieveToggleTitle"),
													"aria-label": t("sieveToggleTitle"),
													children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FunnelIcon, { size: 15 })
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: palette_module_css_default.categoryBar,
										children: categories.map((category) => {
											const active = snapshot.selectedCategory === category.id;
											return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: active ? `${palette_module_css_default.categoryPill} ${palette_module_css_default.categoryPillActive}` : palette_module_css_default.categoryPill,
												onClick: () => store.setSelectedCategory(category.id),
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: category.label }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: palette_module_css_default.categoryCount,
													children: category.count
												})]
											}, category.id);
										})
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: palette_module_css_default.body,
								children: filteredItems.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: palette_module_css_default.empty,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: palette_module_css_default.emptyIcon,
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SearchIcon, { size: 24 })
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
											className: palette_module_css_default.emptyTitle,
											children: snapshot.searchQuery === "" ? t("noPluginsYet") : t("noMatch", { query: snapshot.searchQuery })
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											className: palette_module_css_default.emptyText,
											children: t("emptyHint")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: palette_module_css_default.emptyBtns,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: palette_module_css_default.emptyBtn,
												onClick: openRegister,
												children: t("registerCustomPlugin")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: palette_module_css_default.emptyGhostBtn,
												onClick: openScan,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ScanSearchIcon, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("emptyScan") })]
											})]
										})
									]
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: palette_module_css_default.grid,
									ref: gridRef,
									onKeyDown: handleGridKeyDown,
									children: filteredItems.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PaletteCard, {
										item,
										focused: focusedId === item.id,
										onExecute: (id) => store.execute(id),
										onPin: handlePin,
										onMove: handleMove,
										onEdit: openEdit,
										onDelete: handleDelete
									}, item.id))
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("footer", {
								className: palette_module_css_default.statusBar,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: palette_module_css_default.statusLeft,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: palette_module_css_default.statusOk,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CheckCircleIcon, {
												className: palette_module_css_default.statusOkIcon,
												size: 14
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("entriesRegistered", { count: snapshot.items.length }) })]
										}),
										syncWarning !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: palette_module_css_default.statusWarn,
											role: "alert",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(WarningIcon, {
												className: palette_module_css_default.statusWarnIcon,
												size: 13
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: syncWarning })]
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: palette_module_css_default.statusMeta,
											children: t("statusMeta")
										}),
										sieveOn && hiddenIds.size > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: palette_module_css_default.statusFlash,
											role: "status",
											children: t("sieveHidden", { count: hiddenIds.size })
										}),
										flash !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: palette_module_css_default.statusFlash,
											role: "status",
											children: flash
										})
									]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: palette_module_css_default.statusRight,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: palette_module_css_default.keys,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: palette_module_css_default.keyGroup,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("kbd", {
													className: palette_module_css_default.kbd,
													children: "↑↓"
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("keyNavigate") })]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: palette_module_css_default.keyGroup,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("kbd", {
													className: palette_module_css_default.kbd,
													children: "Esc"
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("keyClose") })]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: palette_module_css_default.keyGroup,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("kbd", {
													className: palette_module_css_default.kbd,
													children: "⌘K"
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("keyToggle") })]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: palette_module_css_default.keyGroup,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("kbd", {
													className: palette_module_css_default.kbd,
													children: "↵"
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("keyExecute") })]
											})
										]
									})
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(RegisterModal, {
						store,
						isOpen: isRegisterOpen,
						editing: editingItem,
						preset,
						onClose: () => setIsRegisterOpen(false)
					}, modalSeq),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ScanModal, {
						isOpen: isScanOpen,
						candidates: scanCandidates,
						onClose: () => setIsScanOpen(false),
						onAdopt: adoptCandidate,
						onRescan: runScan
					})
				]
			});
		}
		//#endregion
		//#region src/client/portal.tsx
		/**
		* portal 挂载：调色盘是全屏悬浮层，与 dsh-better-sidebar 的面板同一
		* 策略——不进 shell 的 slot 布局，直接向 document.body 追加宿主 div
		* 并挂自己的 React root（slot 体系管不到覆盖层）。附带的
		* MutationObserver 守卫在页面壳重组 body 时把宿主重新接回。
		*/
		const HOST_ATTRIBUTE = "data-dsh-palette-board";
		/** 根级错误边界：调色盘自身的渲染故障显示为一条可见的错误条，绝不静默白屏。 */
		var PortalBoundary = class extends react.Component {
			state = { error: null };
			static getDerivedStateFromError(error) {
				return { error };
			}
			componentDidCatch(error) {
				console.error("[dsh-plugin-palette-board] render error:", error);
			}
			render() {
				if (this.state.error !== null) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: palette_module_css_default.boundaryError,
					children: ["[dsh-plugin-palette-board] render error: ", this.state.error.message]
				});
				return this.props.children;
			}
		};
		function mountPalettePortal(store, sync, layout, discoverFooterEntries) {
			let host;
			let root;
			let observer;
			let disposed = false;
			const unmount = () => {
				observer?.disconnect();
				observer = void 0;
				root?.unmount();
				root = void 0;
				host?.remove();
				host = void 0;
			};
			const mount = () => {
				if (disposed || host !== void 0) return;
				host = document.createElement("div");
				host.setAttribute(HOST_ATTRIBUTE, "");
				document.body.appendChild(host);
				root = (0, react_dom_client.createRoot)(host);
				root.render((0, react.createElement)(PortalBoundary, null, (0, react.createElement)(react.Fragment, null, (0, react.createElement)(FloatingOrb, { store }), (0, react.createElement)(PaletteBoard, {
					store,
					...sync !== void 0 ? { sync } : {},
					...layout !== void 0 ? { layout } : {},
					...discoverFooterEntries !== void 0 ? { discoverFooterEntries } : {}
				}))));
				observer = new MutationObserver(() => {
					if (host !== void 0 && !document.body.contains(host)) document.body.appendChild(host);
				});
				observer.observe(document.body, { childList: true });
			};
			mount();
			return () => {
				disposed = true;
				unmount();
			};
		}
		//#endregion
		//#region src/client/shortcuts.ts
		function isEditableTarget(target) {
			if (!(target instanceof HTMLElement)) return false;
			const tag = target.tagName;
			return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
		}
		function registerShortcuts(store) {
			const handleKeyDown = (event) => {
				if (event.isComposing) return;
				if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" || event.altKey && event.code === "Space") {
					if (event.repeat && store.isOpen()) return;
					event.preventDefault();
					store.toggle();
					return;
				}
				if (event.key === "Escape" && store.isOpen()) {
					if (event.repeat || isEditableTarget(event.target)) return;
					event.preventDefault();
					store.close();
				}
			};
			window.addEventListener("keydown", handleKeyDown);
			return () => {
				window.removeEventListener("keydown", handleKeyDown);
			};
		}
		//#endregion
		//#region src/client/store.ts
		const DEFAULT_ORDER = 50;
		function createPaletteHubStore(options = {}) {
			let state = {
				isOpen: false,
				searchQuery: "",
				selectedCategory: "all",
				items: []
			};
			const listeners = /* @__PURE__ */ new Set();
			const emit = () => {
				for (const listener of listeners) try {
					listener();
				} catch (error) {
					console.error("[dsh-plugin-palette-board] listener error:", error);
				}
			};
			/** pinned 优先，其次 order 升序，最后按标题字典序。 */
			const sortItems = (items) => [...items].sort((a, b) => {
				if (a.pinned && !b.pinned) return -1;
				if (!a.pinned && b.pinned) return 1;
				const orderA = a.order ?? DEFAULT_ORDER;
				const orderB = b.order ?? DEFAULT_ORDER;
				if (orderA !== orderB) return orderA - orderB;
				return a.title.localeCompare(b.title);
			});
			const patch = (partial) => {
				state = {
					...state,
					...partial
				};
				emit();
			};
			const store = {
				register(item) {
					const override = options.getLayoutOverride?.(item.id);
					const effective = override === void 0 ? item : {
						...item,
						...override
					};
					const next = state.items.filter((existing) => existing.id !== effective.id);
					patch({ items: sortItems([...next, effective]) });
					return () => {
						store.unregister(effective.id);
					};
				},
				unregister(id) {
					const next = state.items.filter((item) => item.id !== id);
					if (next.length !== state.items.length) patch({ items: next });
				},
				getItem(id) {
					return state.items.find((item) => item.id === id);
				},
				getAllItems() {
					return state.items;
				},
				open() {
					if (!state.isOpen) patch({
						isOpen: true,
						searchQuery: ""
					});
				},
				close() {
					if (state.isOpen) patch({
						isOpen: false,
						searchQuery: ""
					});
				},
				toggle() {
					if (state.isOpen) store.close();
					else store.open();
				},
				isOpen() {
					return state.isOpen;
				},
				subscribe(listener) {
					listeners.add(listener);
					return () => {
						listeners.delete(listener);
					};
				},
				getSnapshot: () => state,
				setSearchQuery(query) {
					patch({ searchQuery: query });
				},
				setSelectedCategory(category) {
					patch({ selectedCategory: category });
				},
				execute(id) {
					const item = state.items.find((candidate) => candidate.id === id);
					if (item === void 0) return;
					patch({
						isOpen: false,
						searchQuery: ""
					});
					try {
						Promise.resolve(item.onClick(item.metadata)).catch((error) => {
							console.error(`[dsh-plugin-palette-board] async error executing "${id}":`, error);
						});
					} catch (error) {
						console.error(`[dsh-plugin-palette-board] error executing "${id}":`, error);
					}
				},
				dispose() {
					listeners.clear();
				}
			};
			return store;
		}
		//#endregion
		//#region virtual:pb-css:/Users/zhm20001/dsh/dsh-plugin-palette-board/src/client/tokens-paper.css.mjs
		const css = ":root{--paper:#fffff8;--desk:#f6f4eb;--card-bg:#fffdf4;--card-hover-bg:#fffef9;--ink:#1a1a1a;--ink-body:#3a3a35;--ink-muted:#6b6a63;--accent:#b0413e;--accent-hover:#963633;--accent-ink:#fff;--accent-soft:#fdf0ef;--ok:#2e6e3e;--ok-soft:#eaf3ec;--bad:#a03030;--bad-soft:#f7ecec;--rule:#d8d4c8;--rule-soft:#e7e3d7;--chip-bg:#f4f2ea;--chip-hover-bg:#ece9dd;--code-bg:#f4f2ec;--font-serif:\"Iowan Old Style\", \"Palatino Linotype\", \"Songti SC\", \"STSong\", Georgia, serif;--font-sans:\"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", -apple-system, \"Segoe UI\", Helvetica, Arial, sans-serif;--font-mono:\"SF Mono\", ui-monospace, Menlo, Consolas, monospace;--radius-sm:6px;--radius-btn:8px;--radius:10px;--shadow-float:0 24px 60px #1a1a1a38, 0 2px 8px #1a1a1a14;--shadow-card:0 10px 28px #1a1a1a1f}";
		const tagId = "dsh-plugin-palette-board/tokens-paper.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-plugin-palette-board";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		//#endregion
		//#region src/client/index.tsx
		/** 依赖的 client 服务：slots（侧栏 footer 入口）+ locale（i18n 跟随 dsh 语言）。 */
		const inject = ["slots", "locale"];
		function apply(ctx) {
			const layout = createLayoutOverrides();
			const store = createPaletteHubStore({ getLayoutOverride: layout.get });
			const catalogSync = createCatalogSync();
			ctx.provide("paletteHub", store);
			attachLocale(ctx.locale);
			ctx.effect(() => {
				const offZh = ctx.locale.register(LOCALE_NS, "zh", zhDict);
				const offEn = ctx.locale.register(LOCALE_NS, "en", enDict);
				return () => {
					offZh();
					offEn();
				};
			}, "dsh-plugin-palette-board: dictionaries");
			ctx.effect(() => registerShortcuts(store), "dsh-plugin-palette-board: global shortcuts");
			ctx.effect(() => mountPalettePortal(store, catalogSync, layout, createFooterEntryDiscoverer(ctx.slots)), "dsh-plugin-palette-board: portal mount");
			ctx.effect(() => ctx.slots.inject(FOOTER_SLOT_KEY, () => ctx.slots.register({
				name: FOOTER_SLOT_KEY,
				id: FOOTER_ENTRY_ID,
				inject: () => ({ open: () => store.open() })
			}, FooterEntry)), "dsh-plugin-palette-board: sidebar footer entry");
			ctx.effect(() => loadCatalog(store, catalogSync, layout), "dsh-plugin-palette-board: file-backed catalog");
			ctx.effect(() => () => {
				store.dispose();
				detachLocale();
			}, "dsh-plugin-palette-board: store dispose");
		}
		//#endregion
		exports.apply = apply;
		exports.createPaletteHubStore = createPaletteHubStore;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map