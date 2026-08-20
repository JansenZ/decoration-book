# V1 → V2 迁移说明

V2 将旧的 11 个 `chapters/*.md` 内容重组为 12 章指南和附录。公开页面使用 `/guide/` 下稳定的英文 slug；旧路径不再作为站点路由。下面的映射用于迁移书签、引用和后续兼容页。

## 旧章节映射

| V1 文件 | V2 页面 | 处理说明 |
| --- | --- | --- |
| `chapters/00-intro.md` | [`/guide/`](./guide/index.md) | 改为使用说明；适用范围、风险等级和资料核验方法独立呈现。 |
| `chapters/01-windows.md` | [`/guide/03-windows`](./guide/03-windows.md) | 保留为门窗专题，并补入外围护、玻璃、安全和锚固的条件化说明。 |
| `chapters/02-hydro-electric.md` | [`/guide/04-utilities`](./guide/04-utilities.md) | 合并给排水与低压电气，按负荷、敷设和产品资料组织。 |
| `chapters/03-carpentry.md` | [`/guide/06-carpentry-flooring`](./guide/06-carpentry-flooring.md) | 扩展为木作、吊顶与地面，并增加检修和材料证据链。 |
| `chapters/04-tiling.md` | [`/guide/05-tiling-waterproofing`](./guide/05-tiling-waterproofing.md) | 扩展湿区防水、基层、排水和试验记录。 |
| `chapters/05-painting.md` | [`/guide/07-painting`](./guide/07-painting.md) | 重写为基层、配套体系、用量公式和交付验收。 |
| `chapters/06-hvac.md` | [`/guide/08-hvac`](./guide/08-hvac.md) | 扩展为空调、新风、采暖、除湿及具体机型调试。 |
| `chapters/07-smart-home.md` | [`/guide/10-smart-home-network`](./guide/10-smart-home-network.md) | 改为协议、网络、断网能力、隐私和设备台账。 |
| `chapters/08-furniture.md` | [`/guide/09-kitchen-bath-furniture`](./guide/09-kitchen-bath-furniture.md) | 合并厨房、卫浴、家具与家电的接口协调和安全边界。 |
| `chapters/09-budget.md` | [`/guide/11-budget-contract`](./guide/11-budget-contract.md) | 扩展合同、报价口径、变更、付款、工期和备用金管理。 |
| `chapters/10-acceptance.md` | [`/guide/12-acceptance-move-in`](./guide/12-acceptance-move-in.md) | 改为七个验收门、交付资料、空气质量和入住维护。 |

V2 新增的 [`/guide/01-planning`](./guide/01-planning.md) 与 [`/guide/02-structure`](./guide/02-structure.md) 把原书中缺失的前期规划、结构拆改和审批单独处理；可打印的报价、变更和验收记录迁入 [`appendices/`](./appendices/index.md)。

## 已关闭的 P0 事实更正

以下项目对应 V2 设计说明要求在公开发布前关闭的审计 P0 问题；具体条件、来源与风险提示以目标章节为准。

| P0 更正 | V2 处理 |
| --- | --- |
| 预算比例和金额曾把备用金叠加到总额，导致 110%–120% 和错误合计。 | 在第 11 章改为先从总预算隔离备用金，再按统一报价口径分配与核对。 |
| 轻质/空心基层被统一建议用加长普通膨胀螺丝；玻璃厚度只按面积决定。 | 第 03 章改为按基层、荷载、边距、风荷载、支承和安全部位，由门窗深化/厂家节点确认并留存资料。 |
| 磁铁“不吸”被当作 304 不锈钢验收结论。 | 删除该方法，改查材质证明、紧固件标识、供应链和适用锚固体系。 |
| 断路器和回路按户型面积套固定模板。 | 第 04 章改为按入户容量、负荷、导线、敷设、环境和选择性配合确认。 |
| 空调把机械马力换算当固定输入功率，并用统一 APF 阈值分级。 | 第 08 章区分制冷量、额定输入功率与工况，要求按产品类别、具体型号和现行能效标识核对。 |
| 空调抽真空以“≥15 分钟、≤-0.1MPa”判定合格。 | 改为按厂家安装手册、绝对压力目标、真空计和保压/衰减方法确认。 |
| 法国 A+ 被等同于涂料 VOC≤10g/L。 | 第 07 章区分产品 VOC 含量与施工后室内空气排放标签。 |
| 100㎡涂料量按固定 3 桶估算，严重少算风险未说明。 | 改用涂刷面积 × 遍数 ÷ 理论涂布率 × 损耗系数的可复核公式。 |
| 固定通风 3 个月、低价仪器与单一甲醛读数被作为入住依据。 | 第 12 章改为注明采用标准、采样条件、检测能力，并同时考虑其他污染物和持续污染源控制。 |
| 用打火机检查通风。 | 删除明火方法，改为适当仪器或由专业人员按项目条件检测。 |

同时，V2 删除烧塑料辨材、无证据寿命结论、无评价方法的品牌梯队和星级排名；价格从“全国固定市场价”改为预算公式、统一询价口径和可比报价模板。每章均补充适用范围、风险提示、资料来源和最后复核日期。
