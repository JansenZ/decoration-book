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

export const TOP_NAV_ITEMS = [
  { text: '使用说明', link: '/guide/' },
  { text: '装修指南', link: '/guide/01-planning' },
  { text: '附录', link: '/appendices/' }
]
