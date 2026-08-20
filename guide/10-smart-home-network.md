---
title: 智能家居与家庭网络
description: 先定义断网仍需工作的生活场景，再规划有线底座、供电、条件化协议选择、权限隐私和可复验的设备台账。
lastReviewed: 2026-08-20
riskLevel: high
scope: 中国大陆既有住宅家庭网络与消费级智能家居的一般需求、基础设施、采购和调试提示，不替代弱电、电气、网络安全、门锁安防或具体生态和设备的当前产品文件
sources:
  - title: Connectivity Standards Alliance Matter 官方说明
    url: https://csa-iot.org/all-solutions/matter/
  - title: Thread Group Thread Overview
    url: https://www.threadgroup.org/What-is-Thread/Overview
  - title: Connectivity Standards Alliance Zigbee 官方说明
    url: https://csa-iot.org/all-solutions/zigbee/
  - title: Bluetooth SIG Bluetooth Mesh 官方说明
    url: https://www.bluetooth.com/learn-about-bluetooth/feature-enhancements/mesh/
  - title: Apple Platform Security HomeKit 配件安全说明
    url: https://support.apple.com/guide/security/protecting-accessories-sec70e68c949/web
---

# 智能家居与家庭网络

本章适用于装修阶段规划家庭网络、照明/窗帘/环境/门锁等自动化以及交付台账。选“生态”之前，先决定哪些功能是基础生活能力、断网或换平台时必须保留什么，再用可替换的有线和手动控制打底。

> **风险提示**
>
> 智能门锁、燃气/烟雾/漏水报警、暖通保护和照明回路可能关联人身与财产安全。消费级联动不能替代依法或按设计设置的消防、燃气、电气和设备安全保护；云通知也不能作为唯一告警。市电接线、配电回路和固定设备安装由合格人员按具体型号与现场执行，住户不带电改线。任何自动化都应保留安全的人工操作与故障处置路径。

## 1. 先写场景的“失败版本”

按房间和家庭成员记录希望解决的问题，不从品牌目录反推需求。每个场景至少写明触发、动作、涉及设备、执行位置、使用者、权限、正常反馈，以及失败时怎样继续生活。

| 场景问题 | 设计时要问 | 验收情境 |
| --- | --- | --- |
| 基础照明 | 墙键是否始终可用，自动化失败后如何恢复 | 外网断开、网关离线、手机没电时开关灯 |
| 门锁与入户 | 谁能开门，临时权限如何撤销，机械/应急方式是什么 | 换手机、账号失效、电量不足、网络中断 |
| 窗帘与遮阳 | 手动操作、限位、防夹和停电状态 | 控制器/电机异常时能否安全处置 |
| 环境与暖通 | 传感器放置、控制优先级、设备自身保护 | 传感器离线或网关失效时设备怎样运行 |
| 漏水/安防提醒 | 本地声光、关断动作和远程通知分别依赖什么 | 外网或云服务不可用时现场是否仍能发现 |

把“必要、希望、可后装”分级，先完成走线、底盒、供电、管路和安装空间这些装修后难改的部分。语音、界面风格和联动花样可以后选，不要为一个当前促销组合牺牲基础功能或可维护性。

## 2. 用有线网络和可替换管线做底座

弱电深化图应标出运营商入户点、光猫/主路由、交换机、无线接入点（AP）、网络控制器、网关、Thread Border Router（如采用）、NAS/摄像设备（如有）和固定终端。逐点确定：

- 电源、后备供电需求、散热、噪声和可维护空间；
- 线缆类型与路径、端接方式、两端标签、测试方法和备用管线；
- AP 的有线回程、PoE 设备与供电预算（若采用）；
- 强弱电协调、防雷/接地和穿墙防火等项目要求；
- 柜门、金属箱体、吊顶和家具对信号、散热及检修的影响。

固定 AP、电视、桌面设备、网关和存储等需要稳定链路的位置，优先评估以太网和有线回程。无线覆盖不能只由建筑面积或“穿几堵墙”承诺；墙体材料、楼层、设备位置、邻居干扰、频段与终端能力都会改变结果。[Google Nest 的官方摆位说明](https://support.google.com/googlenest/answer/7183150?hl=en)可用于理解摆位影响，但不是住宅 AP 数量公式。

装修封闭前核对管线路径、弯曲与可抽换性并拍照；端接完成后保存端口对应表和测试结果。入住布置家具、柜门和主要终端后，再在代表性位置测覆盖、吞吐、时延和漫游；测量工具、终端、频段、时间与网络负载一起记录，不发布脱离环境的统一合格值。

## 3. 开关先按回路和具体型号配线

市场上同时存在带中性线和无中性线的智能墙壁开关型号，例如 Aqara H1 EU 的[无中性线型号](https://www.aqara.com/en/product/smart-wall-switch-h1-eu-no-neutral/)与[带中性线型号](https://www.aqara.com/en/product/smart-wall-switch-h1-eu-with-neutral/)。因此，“智能开关都不需要中性线”和“每个型号都必须接中性线”都不成立。

设计时先锁定照明/设备回路、负载类型及调光需求，再逐型号核对接线图、底盒深度、导线与端子、适用负载和功率范围、是否需要旁路器、断电后状态、双控/多控方式及手动控制。是否在开关底盒预留中性线，是为未来兼容性做的项目设计选择，不能写成对所有设备的兼容承诺。

施工图标出底盒内实际导线、回路编号和控制关系。型号或负载变化时重新核对，不凭“同系列应该一样”接线。调试前由合格电气人员完成绝缘、保护和接线检查；智能模块不能替代回路的保护导体、过流或剩余电流保护。

## 4. 协议不是同一层级的“五选一”

协议选择要从设备类型、供电、覆盖、控制器、跨生态需求和离线行为出发。下表只给定位和核对入口，不替最终兼容清单：

| 技术 | 可确认的定位 | 采购前必须核对 |
| --- | --- | --- |
| Matter | CSA 定义的、基于 IP 的连接协议；首版运行在 Wi-Fi 与 Thread 网络层之上，并用 Bluetooth Low Energy 配网 | 设备类型、Matter 版本、控制器/平台支持、厂商扩展功能；“支持 Matter”不等于全部功能跨品牌互通或无需中枢 |
| Thread | 面向物联网的低功耗、基于 IPv6 的 mesh 网络层 | 是否需要/已有可供目标生态使用的 Thread Border Router，网络凭据与多个 Thread 网络的协作条件；Thread 不等于 Matter |
| Zigbee | CSA 定义的包含 mesh 网络和应用能力的 IoT 方案 | 认证、设备类型、地区/频段、固件版本、目标网关当前兼容清单；协议名称不保证可加入任意网关 |
| Bluetooth Mesh | Bluetooth SIG 面向控制、监测和自动化的 mesh 能力 | 产品是否需要代理节点、网关、厂商 App/云服务及支持哪些配置角色；手机蓝牙不等于能长期直控所有 mesh 产品 |
| Wi-Fi / Ethernet | 住宅 IP 网络的无线/有线承载；Matter 可运行于 Wi-Fi | 频段、加密与隔离、覆盖、回程、供电、端口和现场容量；协议承载不等于应用兼容 |

[CSA Matter 官方说明](https://csa-iot.org/all-solutions/matter/)、[Thread Group Overview](https://www.threadgroup.org/What-is-Thread/Overview)、[CSA Zigbee 官方说明](https://csa-iot.org/all-solutions/zigbee/)和[Bluetooth SIG Mesh 官方说明](https://www.bluetooth.com/learn-about-bluetooth/feature-enhancements/mesh/)用于确认这些技术的层级与目标。实际项目仍需回到所选控制器、平台、网关和设备的**当前版本**资料。

协议组织描述的网络扩展能力不是某个商品网关的设备上限，也不是性能保证。不要把理论节点数写入家用网关承诺，更不能据此断言“一台某品牌网关覆盖全屋所有设备”。

## 5. 兼容性按完整链路核验

每个设备建立“设备—无线/有线协议—网关或边界路由器—控制器/平台—用户界面—云服务”的链路。采购前用官方兼容清单验证目标设备类型与功能，而不是只看包装上的协议 Logo。

兼容记录至少包含：

- 产品完整型号、硬件版本、地区版、固件/软件版本和查询日期；
- 使用的协议及版本、频段或网络条件；
- 控制器、网关、Thread Border Router、App 和账号区域；
- 官方兼容页面、支持的设备类型与功能、已知限制；
- 配网/恢复码、自动化依赖和升级路径；
- 替换网关、平台或房主时的数据迁移与重新配网成本。

同一设备在一个平台能开关，不代表历史记录、能耗、场景、固件升级或全部高级设置都可跨平台。关键功能在采购样品或首批设备上实测；无法验证时，在报价中标“待确认”并保留替换路径。

## 6. 设备上限只抄最终产品的当前承诺

为每个网关、控制器、AP 或交换机记录完整型号、硬件/地区/固件版本、支持协议、官方兼容清单、厂家公布的设备上限及全部脚注、当前已接入数量和扩容余量。设备上限应附“来源链接 + 查询日期 + 产品/固件版本”，不抄营销文章或协议理论数量。

厂商产品页会更新。例如 [Aqara Hub M3 官方页面](https://www.aqara.com/en/product/hub-m3/)将规格与支持资料作为产品入口；它只能用于核对这个型号当期的能力，不能外推为同品牌或其他网关的上限。若官方没有针对当前组合的明确承诺，就记录“未确认”，再通过分区、增加控制器或减少依赖等方案控制风险，不编一个数值填表。

交付前在实际接入数量、代表性自动化和网络负载下运行测试，记录响应、丢失设备、恢复和资源占用。后续新增设备前同时复查产品上限、无线容量、地址/端口、PoE 与供电余量。

## 7. 把本地控制、断网和断电分开测试

Matter 对本地连接的强调，只能说明相应 Matter 通信层可在本地响应；远程访问、语音、历史、通知、固件更新、厂商自动化和第三方集成是否依赖互联网或云，要逐产品核对和实测。“支持本地”也不代表路由器、控制器或网关断电后仍可用。

按以下故障逐项记录，不把一个“断网测试”概括全部情况：

| 故障情境 | 现场实测 |
| --- | --- |
| 外网断开、局域网正常 | 墙键、局域网 App、传感联动、门锁基本操作分别是否可用 |
| 主路由断电 | 网关、边界路由器、PoE AP 和后备供电范围内哪些功能仍在 |
| 厂商云或账号不可用 | 本地自动化、历史、通知、远程访问分别受什么影响 |
| 网关/控制器失效 | 灯、窗帘、门锁、暖通的手动方式，机械钥匙或应急控制是否可用 |
| 恢复供电/网络 | 设备状态、时钟、联动和安全默认值是否按产品承诺恢复 |
| 换手机/换房主 | 恢复码、所有权转移、解绑、恢复出厂和数据清除能否完成 |

门锁、基本照明、遮阳和暖通等关键动作应有住户能理解的人工路径。后备供电只能覆盖经过计算与维护的设备和时长，不因安装 UPS 就承诺全屋持续运行。

## 8. 隐私与账号权限不是“本地”二字

逐平台记录账号主体、注册地区、家庭/管理员角色、儿童或访客权限、远程访问、第三方授权、摄像头/麦克风、数据保存与导出、日志、云区域（若平台披露）、设备转让和删除步骤。[Apple Platform Security 的 HomeKit 配件安全说明](https://support.apple.com/guide/security/protecting-accessories-sec70e68c949/web)及 [CSA Matter 安全与隐私白皮书](https://csa-iot.org/wp-content/uploads/2022/03/Matter_Security_and_Privacy_WP_March-2022.pdf)可作为平台级核对入口，但最终以实际平台、设备和服务的当前条款为准。

落实最小权限：安装人员和临时账号在交付后撤销；不同家庭成员只获得所需能力；恢复码不放在公开相册或设备旁；路由器、网关和设备使用唯一凭据并保持受支持固件。摄像头和麦克风位置需让家庭成员与访客知情，并遵守适用法律和社区规则。

设备退役、转售或房屋交接前，依产品流程导出所需记录，移除第三方授权、解绑账号、转移房主并恢复出厂；仅从 App 首页删除图标不等于云端和设备数据都已清除。

## 9. 调试清单把“能点一下”变成可复验交付

先核对配电、端接、网络、网关和目标设备均与最终图纸/清单一致，再分设备、场景和故障状态调试。使用[验收记录](/appendices/acceptance-record)至少记录：

- 设备位置、完整型号、序列/识别信息、硬件与固件版本；
- 所属回路、底盒导线、供电、网络端口、协议、网关和控制器；
- 配网和固件更新日期、官方兼容/上限资料及查询日期；
- 正常手动/自动控制、传感器位置与触发、场景反馈；
- 外网、路由器、云、网关和供电故障下的实测结果；
- 管理员/成员权限、第三方授权、恢复码保管和退役步骤；
- 问题、责任人、整改期限与复验结果。

网络端口图、无线测量记录、设备与账号台账、自动化逻辑、手动应急卡、说明书、保修与支持截止信息一并移交。密码和恢复码放在受控的密码管理或密封交接中，不写进公开验收照片。涉及预算、型号或工期改变时使用[变更单](/appendices/change-order)；协议和标准条目可从[标准索引](/appendices/standards)回查，但每次采购仍要重新核对产品当前资料。

## 官方来源

- [Connectivity Standards Alliance：Matter](https://csa-iot.org/all-solutions/matter/)
- [Thread Group：Thread Overview](https://www.threadgroup.org/What-is-Thread/Overview)
- [Thread Group：Multiple Thread Networks and Seamless Interconnectivity of IP](https://threadgroup.org/Newsroom/Blog/multiple-thread-networks-and-the-seamless-interconnectivity-of-ip)
- [Connectivity Standards Alliance：Zigbee](https://csa-iot.org/all-solutions/zigbee/)
- [Bluetooth SIG：Bluetooth Mesh](https://www.bluetooth.com/learn-about-bluetooth/feature-enhancements/mesh/)
- [Apple Platform Security：Protecting access to the user’s home](https://support.apple.com/guide/security/protecting-accessories-sec70e68c949/web)
- [Connectivity Standards Alliance：Matter Security and Privacy Whitepaper](https://csa-iot.org/wp-content/uploads/2022/03/Matter_Security_and_Privacy_WP_March-2022.pdf)
- [Google Nest：Where to place your Wifi devices](https://support.google.com/googlenest/answer/7183150?hl=en)
