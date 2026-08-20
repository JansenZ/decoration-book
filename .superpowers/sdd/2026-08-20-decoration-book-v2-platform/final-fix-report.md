# Final fix report — 装修宝典 V2

日期：2026-08-20

修复提交：`0e187c29c25a7bf4ff50d11587144bcaeb49a665`（`fix: close final V2 review findings`）

## 7 个 Important findings 的处置

1. **内部文档隔离**：`.vitepress/config.mts` 的 `srcExclude` 排除 `docs/**`、`.superpowers/**`、`README.md`、`CONTRIBUTING.md` 和 `MIGRATION.md`。`tests/site-build.test.mjs` 在真实生产构建后同时检查公开页面存在、内部路径不存在、内部标题与 ledger 标记不进入 HTML/JS/JSON 或本地搜索索引。
2. **首页信息架构与首屏**：`index.md` 改为 VitePress home，包含项目定位、一般信息/专业复核边界、四阶段路线和使用说明/12 章指南/附录三个快速入口；`.vitepress/theme/style.css` 提供暖中性色背景、紧凑 hero、阶段卡片、边界提示和响应式入口布局。1280×720 与 390×844 浏览器复核均能在首屏形成明确层级。
3. **紧凑顶栏且保留 12 项契约**：`.vitepress/navigation.mjs` 保持 `NAV_ITEMS` 精确 12 项并继续派生 sidebar，另导出三项 `TOP_NAV_ITEMS`；配置只把后者用于桌面顶栏。1280px 下三项均完整可见。
4. **中文默认主题与搜索界面**：配置了菜单、本页目录、外观、最后更新、上一页/下一页、返回顶部、跳转正文、404，以及本地搜索按钮、详细列表、清除、关闭、无结果和键盘帮助文案。浏览器实测搜索打开/关闭/详情/清除/无结果状态与指南页 outline、页尾日期和翻页文案均为中文。
5. **旧链接兼容**：`.vitepress/legacy-redirects.mjs` 是无浏览器依赖的纯映射模块，覆盖 11 个 `chapters/*` 路径、11 个旧 SPA hash，并对 `/` 与 `/decoration-book/` base 生成站内目标；安全反例不跳转。主题客户端在初始载入、VitePress 路由结束和同页 `hashchange` 时复用该模块，404 页面也加载同一应用运行时。浏览器实测 `/#windows` → `/guide/03-windows` 和 `/chapters/06-hvac.html` → `/guide/08-hvac`。
6. **内容审计强化**：`scripts/content-audit-lib.mjs` 验证必填元数据的非空类型、严格有效 `YYYY-MM-DD`、风险值、精确可信来源 hostname、根相对/相对 VitePress 路由与锚点；预算章必须含两条精确安全等式并拒绝旧 110/120% 公式；六个运行时拼接危险字符串全部导出并逐项匹配。保留 `auditContent({ rootDir })` 返回 issue 数组及 CLI 退出/输出契约，执行期间不发网络请求。
7. **P0/P1 disposition ledger**：新增内部文件 `docs/superpowers/audits/2026-08-20-decoration-book-v2-p0-p1-disposition-ledger.md`，逐项记录原审计的 13 个 P0 与 18 个 P1，包含 `corrected` / `conditionalized` / `deleted` / `professional-review`、V2 目标页和来源或理由；生产构建与搜索隔离测试明确覆盖该 ledger。

## 4 个选定 Minor 的处置

- `appendices/standards.md` 增加法国 2011 年 4 月 19 日法令的正式法文标题，并保留 Legifrance 全文入口。
- 危险字符串使用运行时片段拼接的原因已注释说明，测试独立重建并精确核对全部六个导出值及六次匹配结果。
- `ChapterMeta` 抽出纯 view-model：缺日期显示“待复核”但不生成无效 `datetime`；缺失或非法风险显示显式 unknown，不再静默回退为 medium。
- 构建测试从 `guide/03-windows.md` frontmatter 派生预期日期，不再硬编码 `2026-08-20`。

## TDD：RED → GREEN

- 内容审计：先加入错误元数据类型/日期、伪装 hostname、缺失根路由/锚点、缺失安全预算等式、旧 110% 公式和六条危险字符串反例；旧实现不能满足新增断言。最小实现后 focused suite 为 18/18。
- 站点配置与构建：先固定 12 项 guide 契约、三项顶栏、全中文文案、内部排除与真实产物/搜索行为；旧配置会暴露内部 Markdown、使用 12 项顶栏并保留英文默认文案。实现后配置/导航 focused tests 为 5/5，生产构建 tests 为 5/5。
- ChapterMeta：先写缺日期不得生成无效时间属性、缺失/非法风险必须 unknown 的失败用例；抽出纯逻辑后 view-model tests 为 3/3。
- Legacy redirect：纯映射测试先因模块缺失进入 RED；实现后覆盖 11+11 映射、两种 base 和安全反例。浏览器随后发现“已在首页时改变 hash”只触发 `hashchange`，新增客户端测试明确得到 1 failed / 4 passed（缺少 `legacy-redirect-client.mjs`）；最小控制器接入后 legacy suite 为 5/5，和 ChapterMeta 合跑为 8/8。
- 全量阶段曾暴露主题契约仍只在 Vue 文件内搜索已抽出的 frontmatter 字段（1 failed / 39 passed）；更新契约取证路径、保留组件接线与纯模块字段断言后 focused 为 4/4，全量为 40/40。

## 最终验证证据

- `npm test`：8 个 test files、40 个 tests，全部通过。
- `npm run check:content`：退出 0。
- `npm run build`：VitePress 1.6.4 构建成功。
- `GITHUB_ACTIONS=true npm run build`：`/decoration-book/` base 构建成功。
- 产物/搜索扫描：`.vitepress/dist` 共 81 个文件；抽查的 6 个公开首页/指南/附录页面全部存在；本地搜索索引恰好 1 个；内部路径、`docs_superpowers`、ledger/spec 标记及 README/CONTRIBUTING/MIGRATION 标记均为 0。
- 危险语句扫描：19 个公开 Markdown、6 条危险字符串及旧 110/120% 公式，0 命中；工程规则和内部处置说明不计入公开内容扫描。
- `git diff --check` 与首次提交前的 `git diff --cached --check`：退出 0。
- 浏览器 desktop 1280×720：页面宽度 1280，无横向溢出；三项顶栏完整；hero 后紧接四阶段卡片，首屏可见专业边界标题。
- 浏览器 mobile 390×844：页面宽度 390，无横向溢出；桌面 nav 隐藏、移动菜单可见；首屏可见 hero、入口按钮和阶段卡片层级。
- 浏览器兼容性与运行状况：同页 hash 与旧章节 404 跳转均到正确 V2 页面；最终检查的两个 tab 都没有 warn/error；临时 viewport、tab 和本地 dev server 已清理。

## Changed files

- 站点配置与导航：`.vitepress/config.mts`、`.vitepress/navigation.mjs`
- 旧链接兼容：`.vitepress/legacy-redirects.mjs`、`.vitepress/theme/legacy-redirect-client.mjs`、`.vitepress/theme/index.ts`
- 主题与首页：`.vitepress/theme/ChapterMeta.vue`、`.vitepress/theme/chapter-meta.mjs`、`.vitepress/theme/style.css`、`index.md`
- 内容与内部台账：`appendices/standards.md`、`docs/superpowers/audits/2026-08-20-decoration-book-v2-p0-p1-disposition-ledger.md`
- 审计逻辑：`scripts/content-audit-lib.mjs`
- 测试：`tests/content-audit.test.mjs`、`tests/chapter-meta.test.mjs`、`tests/legacy-redirects.test.mjs`、`tests/site-build.test.mjs`、`tests/site-config.test.mjs`、`tests/theme-contract.test.mjs`

## Concerns / boundary

- 本轮没有 push、合并 `main` 或触发真实 GitHub Pages 部署；`/decoration-book/` 已通过 unit/build 验证，但最终托管环境中的 404 fallback 与子路径跳转仍需部署后 smoke test。
- 既有 print CSS 被保留且构建通过；当前 in-app browser 不提供分页媒体/打印预览，因此 named-page 的实际打印表现仍属于部署后人工验证边界。
- 没有已知的代码或内容 blocker。

## Scoped re-review follow-up — CI build-test portability

### Finding and root cause

- `tests/site-build.test.mjs` 在测试进程中硬编码调用 `volta run --node 20.20.2 npm run build`，而 GitHub Actions workflow 只安装 Node/npm，没有安装 Volta CLI。
- 同一测试把首页入口断言写成根路径 `/guide/`、`/guide/01-planning` 和 `/appendices/`；GitHub Actions 自动选择 `/decoration-book/` base，因此 CI 产物正确、断言却错误。

### RED → GREEN

- RED：`GITHUB_ACTIONS=true npm test` 得到 1 failed / 39 passed；唯一失败为首页期望 `href="/guide/"`，实际是 `href="/decoration-book/guide/"`。
- 修复：构建 helper 优先用当前测试进程的 `process.execPath` 执行 `process.env.npm_execpath`，只在不经 npm 启动时回退当前 PATH 中的 `npm`/`npm.cmd`，不再引用或要求 Volta。首页链接期望从 `.vitepress/config.mts` 的实际 `siteConfig.base` 生成。
- Focused GREEN：`GITHUB_ACTIONS=true npx vitest run tests/site-build.test.mjs` 为 5/5，并确认测试文件无 `volta` 字符串。

### Follow-up verification

- `npm test`：8 files、40 tests，全部通过。
- `GITHUB_ACTIONS=true npm test`：8 files、40 tests，全部通过。
- `npm run build`：退出 0。
- `GITHUB_ACTIONS=true npm run build`：退出 0，使用 `/decoration-book/` base。
- `npm run check:content` 与 `git diff --check`：退出 0。
- 范围仅含 `tests/site-build.test.mjs` 与本报告；没有产品代码、内容或 workflow 变更。

### Follow-up concerns

- 无已知 blocker；GitHub Actions 仍需在下一次真实远端运行中完成最终 smoke confirmation，本轮未 push 或触发 workflow。
