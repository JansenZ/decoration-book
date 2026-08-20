# 装修宝典 V2 平台实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 用 VitePress 建立可搜索、可深链接、移动端可用、可自动校验和部署的装修知识站平台。

**Architecture:** Markdown 是唯一内容源，VitePress 负责路由、侧栏、章内目录、搜索和静态构建；独立的 Node 内容审计模块负责元数据、内部链接与危险表述校验。自定义主题只增加章节元数据和响应式视觉，不重写 VitePress 的导航与搜索。

**Tech Stack:** Node.js 20.20.2、VitePress 1.6.4、Vitest 4.1.11、gray-matter 4.0.3、fast-glob 3.3.3、GitHub Actions

**Spec:** `docs/superpowers/specs/2026-08-20-decoration-book-v2-design.md`

## Global Constraints

- Node.js 最低版本为 20，仓库通过 Volta 固定为 20.20.2。
- 不保留或扩展现有正则 Markdown 解析器。
- 搜索必须使用 VitePress 本地搜索，不上传阅读数据。
- 390px 视口下导航可折叠，页面不得整体水平溢出，宽表格自身可横向滚动。
- 正文最大阅读宽度约 760px，颜色不是风险等级的唯一信号。
- GitHub Pages 只在 `main` 推送后部署；pull request 与开发分支只测试和构建。
- 所有新 JavaScript 行为先写失败测试，再写生产代码。

---

### Task 1: Node 工程、导航契约与 VitePress 骨架

**Files:**
- Create: `package.json`
- Create: `tests/navigation.test.mjs`
- Create: `.vitepress/navigation.mjs`
- Create: `.vitepress/config.mts`
- Create: `index.md`
- Create: `public/favicon.svg`
- Create: `.gitignore`
- Generate: `package-lock.json`

**Interfaces:**
- Produces: `NAV_ITEMS: Array<{ text: string, link: string }>` and `SIDEBAR_ITEMS` from `.vitepress/navigation.mjs`.
- Produces: npm scripts `dev`, `test`, `build`, `check:content`.
- Content plan consumes the exact links in `NAV_ITEMS`.

- [ ] **Step 1: Create the package manifest and failing navigation test**

Use this exact `package.json` contract:

```json
{
  "name": "decoration-book",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vitepress dev",
    "test": "vitest run",
    "build": "vitepress build",
    "check:content": "node scripts/content-audit.mjs"
  },
  "devDependencies": {
    "fast-glob": "3.3.3",
    "gray-matter": "4.0.3",
    "vitepress": "1.6.4",
    "vitest": "4.1.11"
  },
  "engines": { "node": ">=20" },
  "volta": { "node": "20.20.2" }
}
```

The test must assert that `NAV_ITEMS` contains exactly `/guide/01-planning` through `/guide/12-acceptance-move-in`, every link is unique, and every linked Markdown file exists.

- [ ] **Step 2: Install dependencies and verify RED**

Run:

```bash
volta run --node 20.20.2 npm install
volta run --node 20.20.2 npm test -- tests/navigation.test.mjs
```

Expected: FAIL because `.vitepress/navigation.mjs` does not exist.

- [ ] **Step 3: Implement navigation and VitePress config**

Create 12 navigation entries with these exact links:

```js
export const NAV_ITEMS = [
  { text: '01 装修前准备', link: '/guide/01-planning' },
  { text: '02 结构拆改与审批', link: '/guide/02-structure' },
  { text: '03 门窗与外围护', link: '/guide/03-windows' },
  { text: '04 给排水与电气', link: '/guide/04-utilities' },
  { text: '05 泥瓦与防水', link: '/guide/05-tiling-waterproofing' },
  { text: '06 木作、吊顶与地面', link: '/guide/06-carpentry-flooring' },
  { text: '07 墙面与涂装', link: '/guide/07-painting' },
  { text: '08 暖通、新风与采暖', link: '/guide/08-hvac' },
  { text: '09 厨房、卫浴、家具与家电', link: '/guide/09-kitchen-bath-furniture' },
  { text: '10 智能家居与网络', link: '/guide/10-smart-home-network' },
  { text: '11 合同、预算与工期', link: '/guide/11-budget-contract' },
  { text: '12 分阶段验收与入住', link: '/guide/12-acceptance-move-in' }
]
export const SIDEBAR_ITEMS = NAV_ITEMS.map(item => ({ ...item }))
```

Configure `lang: 'zh-CN'`, `title: '装修宝典'`, local search, outline levels 2–3, edit link disabled, last updated enabled, `/decoration-book/` base only when `GITHUB_ACTIONS` is set, and sidebar groups for guide and appendices.

- [ ] **Step 4: Verify GREEN and build**

Run:

```bash
volta run --node 20.20.2 npm test -- tests/navigation.test.mjs
volta run --node 20.20.2 npm run build
```

Expected: navigation test passes; build succeeds with temporary stub pages if content pages do not yet exist. Create minimal valid stub pages only for this task and let content tasks replace them.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json tests/navigation.test.mjs .vitepress index.md public .gitignore guide appendices
git commit -m "feat: scaffold VitePress documentation site"
```

### Task 2: 内容审计模块与回归测试

**Files:**
- Create: `scripts/content-audit-lib.mjs`
- Create: `scripts/content-audit.mjs`
- Create: `tests/content-audit.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Produces: `auditContent({ rootDir }): Promise<Array<AuditIssue>>`.
- `AuditIssue` is `{ file: string, rule: string, message: string }`.
- CLI prints one issue per line as `file [rule] message` and exits 1 when issues exist.

- [ ] **Step 1: Write failing tests for content rules**

Use temporary directories and real Markdown files. Cover these independent behaviors:

```js
it('reports missing required frontmatter')
it('reports duplicate navigation slugs')
it('reports missing relative markdown links')
it('reports banned unsafe phrases')
it('accepts a complete chapter with an official source')
```

Required chapter frontmatter keys: `title`, `description`, `lastReviewed`, `riskLevel`, `scope`, `sources`. `riskLevel` must be one of `low`, `medium`, `high`. `sources` must be a non-empty array whose items contain `title` and an `https://` URL.

Banned phrases are exact substrings:

```js
[
  '磁铁测试（不吸）',
  '打火机 | 检查通风',
  '烧一烧：',
  '压力≤-0.1MPa',
  '一根管内电线≤3 根',
  '法国 A+ | 法国最高环保标准 | VOC≤10g/L'
]
```

- [ ] **Step 2: Verify RED**

Run:

```bash
volta run --node 20.20.2 npm test -- tests/content-audit.test.mjs
```

Expected: FAIL because `auditContent` is not implemented.

- [ ] **Step 3: Implement the smallest audit module**

Use `fast-glob` to scan `guide/**/*.md` and `appendices/**/*.md`, `gray-matter` for frontmatter, a Markdown link regex only for local `.md` links, and an exported constant for banned phrases. The CLI calls the library with `process.cwd()`.

- [ ] **Step 4: Verify GREEN, then audit the real tree**

Run:

```bash
volta run --node 20.20.2 npm test -- tests/content-audit.test.mjs
volta run --node 20.20.2 npm run check:content
```

Expected: tests pass. The real-tree audit may fail while content stubs remain; record the issue list in the report for the content plan.

- [ ] **Step 5: Commit**

```bash
git add scripts tests package.json package-lock.json
git commit -m "test: add content integrity checks"
```

### Task 3: 章节元数据主题、响应式样式与打印

**Files:**
- Create: `.vitepress/theme/index.ts`
- Create: `.vitepress/theme/ThemeLayout.vue`
- Create: `.vitepress/theme/ChapterMeta.vue`
- Create: `.vitepress/theme/style.css`
- Create: `tests/theme-contract.test.mjs`

**Interfaces:**
- `ThemeLayout.vue` wraps `DefaultTheme.Layout` and inserts `ChapterMeta` in the `doc-before` slot.
- `ChapterMeta.vue` consumes VitePress `frontmatter` and hides itself on non-guide pages.
- CSS exposes classes `.chapter-meta`, `.risk-level`, `.risk-high`, `.risk-medium`, `.risk-low`.

- [ ] **Step 1: Write the failing theme contract test**

The test reads the theme files and asserts:

```js
expect(layout).toContain('#doc-before')
expect(meta).toContain('lastReviewed')
expect(meta).toContain('riskLevel')
expect(css).toContain('overflow-x: auto')
expect(css).toContain('@media print')
expect(css).toContain('prefers-reduced-motion')
```

- [ ] **Step 2: Verify RED**

Run `volta run --node 20.20.2 npm test -- tests/theme-contract.test.mjs`.

Expected: FAIL because theme files do not exist.

- [ ] **Step 3: Implement components and styles**

`ChapterMeta` must render visible Chinese text for last review date and one of `高风险专业复核`, `中风险条件建议`, `低风险通用信息`; do not rely on color alone. Limit `.VPDoc .content-container` to 760px. Wrap rendered tables in their existing VitePress container behavior and ensure `.vp-doc div[class*='table']` and `.vp-doc table` can scroll without setting page-level `overflow-x: hidden`.

At 768px and below, reduce hero height/padding and keep the built-in mobile menu. Print CSS hides `.VPNav`, `.VPSidebar`, `.VPDocAside`, `.chapter-meta .risk-level` decorative background, and preserves source URLs.

- [ ] **Step 4: Verify GREEN and production build**

Run:

```bash
volta run --node 20.20.2 npm test -- tests/theme-contract.test.mjs
volta run --node 20.20.2 npm run build
```

Expected: test passes and build exits 0.

- [ ] **Step 5: Commit**

```bash
git add .vitepress/theme tests/theme-contract.test.mjs
git commit -m "feat: add responsive documentation theme"
```

### Task 4: CI、Pages 发布与工程文档

**Files:**
- Create: `.github/workflows/ci.yml`
- Create: `.github/workflows/deploy.yml`
- Create: `CONTRIBUTING.md`
- Create: `LICENSE`
- Create: `MIGRATION.md`
- Modify: `README.md`
- Create: `tests/workflow-contract.test.mjs`

**Interfaces:**
- CI runs `npm ci`, `npm test`, `npm run check:content`, `npm run build` with Node 20.
- Deploy runs only on pushes to `main` and uses official Pages actions.

- [ ] **Step 1: Write failing workflow contract tests**

Assert that CI contains all four commands, both workflows use Node 20, deploy has `branches: [main]`, and README contains `npm run dev`, `npm test`, `npm run build`, content status, scope disclaimer, and the 12-chapter count.

- [ ] **Step 2: Verify RED**

Run `volta run --node 20.20.2 npm test -- tests/workflow-contract.test.mjs`.

Expected: FAIL because workflow files do not exist and README is stale.

- [ ] **Step 3: Implement workflows and documentation**

Use `actions/checkout@v4`, `actions/setup-node@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, and `actions/deploy-pages@v4`. Set deploy permissions `pages: write` and `id-token: write`, concurrency group `pages`.

Use the MIT license with copyright `2026 JansenZ`. CONTRIBUTING must require official sources for technical numbers, a review date, conditions, and no brand rankings. MIGRATION must map every old `chapters/*.md` file to its new guide page and list the P0 corrections from the design spec.

- [ ] **Step 4: Verify GREEN and full platform suite**

Run:

```bash
volta run --node 20.20.2 npm test
volta run --node 20.20.2 npm run check:content
volta run --node 20.20.2 npm run build
git diff --check
```

Expected: all commands exit 0 after content plan is complete.

- [ ] **Step 5: Commit**

```bash
git add .github README.md CONTRIBUTING.md LICENSE MIGRATION.md tests/workflow-contract.test.mjs
git commit -m "ci: validate and deploy documentation site"
```

