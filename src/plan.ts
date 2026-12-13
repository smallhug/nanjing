import type { DayKey } from './itinerary'

export interface PlanGroup {
  /** 时段，如：下午 / 晚上 */
  time: string
  stops: string[]
}

export interface DayPlan {
  key: DayKey
  name: string
  subtitle: string
  groups: PlanGroup[]
}

export const DAY_PLANS: DayPlan[] = [
  {
    key: 'd1',
    name: '第一天',
    subtitle: '1月1日 · 元旦',
    groups: [
      { time: '下午', stops: ['鸡鸣寺', '明城墙', '玄武湖'] },
      { time: '晚上', stops: ['老门东', '夫子庙', '秦淮河'] },
    ],
  },
  {
    key: 'd2',
    name: '第二天',
    subtitle: '1月2日',
    groups: [
      { time: '上午', stops: ['南京博物院'] },
      { time: '下午', stops: ['梧桐大道', '中山陵', '明孝陵'] },
    ],
  },
  {
    key: 'd3',
    name: '第三天',
    subtitle: '1月3日',
    groups: [{ time: '上午', stops: ['南京眼', '江心洲'] }],
  },
]
