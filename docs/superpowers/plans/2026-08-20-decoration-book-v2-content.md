# 装修宝典 V2 内容实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 用有适用条件、风险边界和权威来源的 12 章内容替换原有高风险、无来源和已过期的装修知识初稿。

**Architecture:** 每章是独立 Markdown 页面，统一 frontmatter 和内容组件语义；技术数值优先链接官方标准或厂家手册，无法全国统一的内容改为决策流程。附录集中维护标准索引、询价与验收模板，旧章节在迁移完成后删除。

**Tech Stack:** VitePress Markdown、YAML frontmatter、Node 内容审计脚本

**Spec:** `docs/superpowers/specs/2026-08-20-decoration-book-v2-design.md`

## Global Constraints

- 每个 `guide/*.md` 页面必须包含 `title`, `description`, `lastReviewed: 2026-08-20`, `riskLevel`, `scope`, `sources`。
- `sources` 至少一个，优先使用国家标准全文公开、住建部、国家卫健委、消防救援或厂家官方安装手册。
- 不编造标准条款号；无法从可访问来源确认时，只引用标准名称并提示查现行版本。
- 不提供全国固定材料价格、品牌梯队、星级排名或促销折扣。
- 不使用“必须、一定、最佳、最优”描述经验偏好；强制性要求必须有来源与适用范围。
- 涉及结构、燃气、入户容量、门窗结构计算、冷媒系统和空气合规检测时，明确要求专业方确认。
- 删除审计报告列出的全部危险方法和已知错误结论。
- 每章包含：适用范围、决策/施工要点、验收记录建议、风险提示、资料来源/延伸阅读。

---

### Task 1: 使用说明、装修前准备、结构拆改、门窗

**Files:**
- Create: `guide/index.md`
- Replace: `guide/01-planning.md`
- Replace: `guide/02-structure.md`
- Replace: `guide/03-windows.md`

**Interfaces:**
- Produces the content metadata contract consumed by `ChapterMeta.vue` and `auditContent`.
- Links to `/appendices/quote-template`, `/appendices/acceptance-record`, `/appendices/standards`.

- [ ] **Step 1: Run the audit and capture RED for these pages**

Run:

```bash
volta run --node 20.20.2 npm run check:content
```

Expected: FAIL because stub pages lack required metadata, sources or sections.

- [ ] **Step 2: Write the guide index and planning chapter**

`guide/index.md` defines five labels with exact visible names: `强制要求`, `专业复核`, `条件建议`, `生活偏好`, `风险提示`.

`01-planning.md` covers household requirements, measurement, circulation, storage capacity, lighting brief, budget boundary, team roles, schedule dependencies, property rules and document archive. Replace fixed national price bands with a comparable-quote workflow.

- [ ] **Step 3: Write the structure and approvals chapter**

`02-structure.md` covers property approval, original drawings, load-bearing walls/columns/beams/slabs, new openings, façade/window restrictions, gas/heating rules, construction waste and stop-work triggers. It must state that visual inspection and floor plans alone cannot prove a wall is non-load-bearing.

Use official sources including the Ministry of Housing and Urban-Rural Development page for `住宅室内装饰装修管理办法` and an official national standard index where relevant.

- [ ] **Step 4: Rewrite the windows chapter**

`03-windows.md` must organize choices by whole-window air/water/wind performance, thermal transmittance, solar heat gain, acoustic target, opening safety and maintenance. It must:

- avoid defining system windows as branded finished machines;
- avoid material grade rankings such as 6061/7075 upgrades;
- explain that glass thickness and anchors require project-specific calculation/selection;
- explain Low-E by climate, orientation, U-value and solar heat gain rather than saying north-facing windows do not need it;
- reject magnet, burning and generic expansion-bolt tests;
- cite [GB/T 8478-2020](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=D4CF94C76957350B9EDFFA0D8767504E).

- [ ] **Step 5: Verify and commit**

Run:

```bash
volta run --node 20.20.2 npm run check:content
volta run --node 20.20.2 npm test
git diff --check
```

Expected: these pages produce no audit issues; existing failures from unfinished pages are listed separately.

Commit:

```bash
git add guide/index.md guide/01-planning.md guide/02-structure.md guide/03-windows.md
git commit -m "docs: rewrite planning structure and windows guidance"
```

### Task 2: 给排水、电气、泥瓦、防水、木作与地面

**Files:**
- Replace: `guide/04-utilities.md`
- Replace: `guide/05-tiling-waterproofing.md`
- Replace: `guide/06-carpentry-flooring.md`

**Interfaces:**
- Uses the same frontmatter contract and appendix links as Task 1.
- Produces safe inspection steps consumed by the final acceptance chapter.

- [ ] **Step 1: Run targeted RED audit**

Run `volta run --node 20.20.2 npm run check:content` and confirm the three stubs are reported.

- [ ] **Step 2: Rewrite utilities**

`04-utilities.md` separates plumbing and electrical sections. Required decisions:

- express PPR by nominal outside diameter, S series and manufacturer pressure/temperature rating;
- explain water pressure testing as a contract/manufacturer/local-code procedure, not a universal `0.8MPa/30min` answer;
- prevent duplicate traps and require effective water seals and ventilation;
- size conductors and protective devices from load, installation method, service capacity and equipment data;
- delete area-based C63/C80 templates, cable weight rules, `one conduit <= 3 wires`, universal 30cm claims and foil-wrapping folklore;
- include grounding, RCD/RCBO testing, equipotential bonding and as-built circuit records;
- state that live electrical tests are for qualified personnel.

Use official standard index links for current building electrical and water/drainage standards without inventing clause numbers.

- [ ] **Step 3: Rewrite tiling and waterproofing**

`05-tiling-waterproofing.md` covers substrate acceptance, tile absorption and adhesive compatibility, layout mock-up, movement joints, wet-area waterproofing, flood testing agreed with property/contractor, drainage slope verification and hollow-area assessment by the applicable acceptance standard. Do not publish one nationwide hollow-tile percentage as universal.

- [ ] **Step 4: Rewrite carpentry and flooring**

`06-carpentry-flooring.md` covers ceiling coordination, access panels, fire/moisture conditions, board emissions, cabinet detailing, interior doors and flooring expansion/moisture checks. Explain that solid wood is not automatically the lowest-emission finished product. Cite [GB/T 39600-2021](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=F5BCAEB886FB1417F12395B61AFDB178).

- [ ] **Step 5: Verify and commit**

Run content audit, full tests and `git diff --check`; then commit only the three files with message `docs: rewrite utilities waterproofing and carpentry guidance`.

### Task 3: 涂装、暖通、新风与采暖

**Files:**
- Replace: `guide/07-painting.md`
- Replace: `guide/08-hvac.md`

**Interfaces:**
- Uses the same content contract.
- Adds official sources used by `appendices/standards.md`.

- [ ] **Step 1: Run targeted RED audit**

Confirm both stub pages fail content audit before replacement.

- [ ] **Step 2: Rewrite painting**

`07-painting.md` covers substrate moisture/flatness, compatible primer/topcoat system, product technical data, application conditions, sample boards, coverage calculation and finish acceptance. Use this exact formula:

```text
购买量 = 涂刷面积 × 涂刷遍数 ÷ 产品标称涂布率 × (1 + 损耗率)
```

Explain that French A+ is an indoor emission class and is not equivalent to wet-paint VOC ≤10g/L. Cite the [French ecology ministry label explanation](https://www.ecologie.gouv.fr/politiques-publiques/etiquetage-produits-construction).

- [ ] **Step 3: Rewrite HVAC**

`08-hvac.md` separates room air conditioners, ducted one-to-one units, multi-split systems, fresh air, heating and dehumidification. It must:

- distinguish cooling capacity, rated input power and seasonal efficiency;
- remove horsepower-to-watt fixed input-power values;
- direct readers to the current energy label instead of one APF threshold table;
- require model-specific pipe sizes, maximum lengths, refrigerant charge and installation instructions;
- describe evacuation by manufacturer target/method and appropriate vacuum measurement, not a universal 15 minutes and -0.1MPa gauge reading;
- size air outlets from airflow, velocity and noise;
- cite [GB 21455-2019](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=BC04CDC71AD8C36B62C0FF4AE58F633C).

- [ ] **Step 4: Verify and commit**

Run content audit, full tests and `git diff --check`; then commit with `docs: rewrite painting and HVAC guidance`.

### Task 4: 厨卫家具、智能网络、合同预算、验收入住

**Files:**
- Replace: `guide/09-kitchen-bath-furniture.md`
- Replace: `guide/10-smart-home-network.md`
- Replace: `guide/11-budget-contract.md`
- Replace: `guide/12-acceptance-move-in.md`

**Interfaces:**
- Uses the same content contract.
- Links to all appendix templates and closes the end-to-end reader journey.

- [ ] **Step 1: Run targeted RED audit**

Confirm all four stub pages fail content audit before replacement.

- [ ] **Step 2: Write kitchen, bathroom, furniture and appliance guidance**

Cover workflow, clearances, appliance cut-outs, ventilation, shutoff access, wet-area electrical risk, cabinet material documentation, delivery inspection and maintainability. Avoid national price bands and brand lists.

- [ ] **Step 3: Rewrite smart home and network guidance**

Cover requirements before ecosystems, neutral wires, local control, Wi-Fi/Ethernet planning, Matter/Thread/Bluetooth Mesh/Zigbee as conditional protocol choices, privacy, outage behavior, device limits from current product documentation and a commissioning inventory. Do not claim one Xiaomi gateway supports all devices or hard-code promotional discounts.

- [ ] **Step 4: Rewrite contract and budget guidance**

Replace the incorrect 110–120% model with this exact budgeting rule:

```text
可分配预算 = 总资金 - 应急备用金
各专业预算之和 = 可分配预算
```

Include comparable quotation units, excluded work, change orders, payment tied to accepted milestones, schedule dependencies, warranty evidence and dispute records. Loan examples must discuss annualized cost and fees without publishing fixed rates.

- [ ] **Step 5: Rewrite acceptance and move-in guidance**

Organize checks by handover, demolition, concealed works, waterproofing, finish work, equipment commissioning and move-in. Remove universal `≤45dB`, fixed three-month ventilation, consumer-device-as-compliance, lighter tests and magnet tests. Explain that `0.08mg/m³` belongs to a named standard and sampling protocol, not a standalone home-meter rule. Cite [GB/T 18883-2022](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=6188E23AE55E8F557043401FC2EDC436).

- [ ] **Step 6: Verify and commit**

Run content audit, full tests and `git diff --check`; then commit with `docs: complete living systems budget and acceptance guide`.

### Task 5: 附录、来源索引与旧内容清理

**Files:**
- Replace: `appendices/standards.md`
- Replace: `appendices/quote-template.md`
- Replace: `appendices/acceptance-record.md`
- Create: `appendices/change-order.md`
- Delete: `chapters/00-intro.md`
- Delete: `chapters/01-windows.md`
- Delete: `chapters/02-hydro-electric.md`
- Delete: `chapters/03-carpentry.md`
- Delete: `chapters/04-tiling.md`
- Delete: `chapters/05-painting.md`
- Delete: `chapters/06-hvac.md`
- Delete: `chapters/07-smart-home.md`
- Delete: `chapters/08-furniture.md`
- Delete: `chapters/09-budget.md`
- Delete: `chapters/10-acceptance.md`
- Delete: `index.html`
- Delete: `css/style.css`
- Delete: `js/main.js`

**Interfaces:**
- `appendices/standards.md` is the canonical human-readable source index.
- Templates are printable and linked from relevant chapters.

- [ ] **Step 1: Write complete appendices**

`standards.md` groups sources by structure, doors/windows, water/drainage, electrical, HVAC, materials and indoor air. Every entry contains standard number/title, official URL, status note `使用前核对现行状态`, and chapters that cite it.

`quote-template.md` contains scope, unit, quantity, product/specification, labor, accessories, waste, transport, tax, exclusions and warranty columns.

`acceptance-record.md` contains project, area, method/tool, sample position, result, photo reference, issue owner, deadline and recheck fields.

`change-order.md` contains reason, drawing/reference, cost delta, time delta, affected downstream work and signatures.

- [ ] **Step 2: Run complete audit before deletion**

Run `volta run --node 20.20.2 npm run check:content` and `volta run --node 20.20.2 npm test`.

Expected: both pass for new content.

- [ ] **Step 3: Remove legacy renderer and unreviewed chapters**

Delete the listed files only after the new navigation, chapters and appendices pass. Do not delete README, docs, workflows, tests or package files.

- [ ] **Step 4: Verify no legacy dangerous statements remain**

Run:

```bash
rg -n '磁铁测试|打火机.*通风|烧一烧|压力≤-0.1MPa|一根管内电线≤3 根|VOC≤10g/L|总开关：C(63|80)' . --glob '!docs/superpowers/**' --glob '!node_modules/**'
```

Expected: no matches.

- [ ] **Step 5: Full verification and commit**

Run:

```bash
volta run --node 20.20.2 npm test
volta run --node 20.20.2 npm run check:content
volta run --node 20.20.2 npm run build
git diff --check
```

Expected: all commands exit 0.

Commit all appendix additions and legacy deletions with `docs: replace legacy guide with verified V2 content`.

