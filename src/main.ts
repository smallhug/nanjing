import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './style.css'
import { SPOTS, type Spot } from './spots'
import { ITINERARY_STOPS, ROUTE_LEGS, type RouteLeg, type TravelMode } from './itinerary'
import { DAY_PLANS, type DayPlan } from './plan'
import { NOTES } from './notes'

const AMAP_SATELLITE = 'https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}'
const AMAP_LABELS = 'https://webst0{s}.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}'

const LABEL_OFFSET: Record<NonNullable<Spot['dir']>, L.PointTuple> = {
  top: [0, -10],
  right: [10, 0],
  bottom: [0, 10],
  left: [-10, 0],
}

const MODE_STYLE: Record<TravelMode, { name: string; color: string; dashArray?: string }> = {
  walk: { name: '步行', color: '#2f9e44' },
  taxi: { name: '打车', color: '#1971c2', dashArray: '4 8' },
  metro: { name: '地铁', color: '#7048e8', dashArray: '12 8' },
}

const formatDistance = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(1)} 公里` : `${m} 米`)
const formatDuration = (s: number) => `${Math.round(s / 60)} 分钟`

const map = L.map('map', {
  center: [32.0603, 118.7969],
  zoom: 12,
  maxZoom: 18,
  zoomControl: false,
})

L.control.zoom({ position: 'bottomright' }).addTo(map)

// 卫星影像底图
L.tileLayer(AMAP_SATELLITE, {
  subdomains: '1234',
  maxZoom: 18,
  attribution: '&copy; 高德地图 AutoNavi',
}).addTo(map)

// 矢量注记图层：路网与地名，透明瓦片叠在影像之上，默认关闭
const labelsLayer = L.tileLayer(AMAP_LABELS, {
  subdomains: '1234',
  maxZoom: 18,
  zIndex: 2,
  attribution: '&copy; 高德地图 AutoNavi',
})

// 路线压在点位之下；虚线（打车/地铁）单独放更高一层，压在实线之上
const ROUTE_PANE: Record<TravelMode, string> = {
  walk: 'walkPane',
  taxi: 'dashPane',
  metro: 'dashPane',
}
map.createPane('walkPane').style.zIndex = '390'
map.createPane('dashPane').style.zIndex = '391'

function createStopMarker(
  stop: { name: string; lng: number; lat: number; dir?: Spot['dir'] },
  popupHtml: string,
) {
  const dir = stop.dir ?? 'right'
  return L.circleMarker([stop.lat, stop.lng], {
    radius: 6,
    color: '#ffffff',
    weight: 2,
    fillColor: '#e8552d',
    fillOpacity: 0.95,
  })
    .bindTooltip(stop.name, {
      permanent: true,
      direction: dir,
      offset: LABEL_OFFSET[dir],
      className: 'spot-label',
    })
    .bindPopup(popupHtml)
}

// 矢量点图层：景点 + 行程点位
L.layerGroup([
  ...SPOTS.map((spot) =>
    createStopMarker(
      spot,
      `<strong>${spot.name}</strong><br>${spot.address}<br><span class="spot-coord">${spot.lng}, ${spot.lat}</span>`,
    ),
  ),
  ...ITINERARY_STOPS.map((stop) => createStopMarker(stop, `<strong>${stop.name}</strong>`)),
]).addTo(map)

// 路线，按天分组渲染（线型区分交通方式）
for (const plan of DAY_PLANS) {
  L.layerGroup(
    ROUTE_LEGS.filter((leg) => leg.day === plan.key).map((leg) => {
      const style = MODE_STYLE[leg.mode]
      return L.polyline(leg.path, {
        pane: ROUTE_PANE[leg.mode],
        color: style.color,
        weight: 5,
        opacity: 0.9,
        dashArray: style.dashArray,
      })
        .bindTooltip(`${style.name} · ${leg.from} → ${leg.to}`, { sticky: true })
        .bindPopup(
          `<strong>${leg.label} · ${leg.from} → ${leg.to}</strong><br>` +
            `${style.name} ${formatDistance(leg.distance)} · 约 ${formatDuration(leg.duration)}` +
            (leg.detail ? `<br>${leg.detail}` : ''),
        )
    }),
  ).addTo(map)
}

// 行程面板
const panel = document.getElementById('plan-panel') as HTMLElement
const tabsEl = document.getElementById('plan-tabs') as HTMLElement
const bodyEl = document.getElementById('plan-body') as HTMLElement

let activeTab: string | undefined

const stopCoords = new Map<string, [number, number]>()
SPOTS.forEach((spot) => stopCoords.set(spot.name, [spot.lat, spot.lng]))
ITINERARY_STOPS.forEach((stop) => stopCoords.set(stop.name, [stop.lat, stop.lng]))

const legsBetween = (from: string, to: string) =>
  ROUTE_LEGS.filter((leg) => leg.from === from && leg.to === to)

const legItemHtml = (leg: RouteLeg) => {
  const style = MODE_STYLE[leg.mode]
  const detail = leg.detail ? ` · ${leg.detail}` : ''
  return (
    `<li class="plan-leg plan-leg--${leg.mode}">` +
    `${style.name} ${formatDistance(leg.distance)} · ${formatDuration(leg.duration)}${detail}` +
    `</li>`
  )
}

function renderPlan(plan: DayPlan) {
  const parts: string[] = [
    `<div class="plan-head"><div class="plan-head__name">${plan.name}</div>` +
      `<div class="plan-head__sub">${plan.subtitle}</div></div>`,
  ]

  let previous: string | undefined

  for (const group of plan.groups) {
    parts.push(`<h3 class="plan-time">${group.time}</h3><ul class="plan-list">`)
    group.stops.forEach((name, index) => {
      const from = index === 0 ? previous : group.stops[index - 1]
      if (from) legsBetween(from, name).forEach((leg) => parts.push(legItemHtml(leg)))
      parts.push(`<li class="plan-stop">${name}</li>`)
    })
    parts.push('</ul>')
    previous = group.stops[group.stops.length - 1]
  }

  bodyEl.innerHTML = parts.join('')
}

function renderNotes() {
  bodyEl.innerHTML = NOTES.map(
    (section) =>
      `<section class="note"><h3 class="note__title"><span class="note__dot"></span>${section.title}</h3>` +
      `<ul class="note__list">` +
      section.items.map((item) => `<li><strong>${item.label}</strong>${item.text}</li>`).join('') +
      `</ul></section>`,
  ).join('')
}

function flyToDay(plan: DayPlan) {
  const bounds = L.latLngBounds([])
  plan.groups
    .flatMap((group) => group.stops)
    .forEach((name) => {
      const coord = stopCoords.get(name)
      if (coord) bounds.extend(coord)
    })
  ROUTE_LEGS.filter((leg) => leg.day === plan.key).forEach((leg) => bounds.extend(leg.path))
  if (!bounds.isValid()) return

  const mobile = window.matchMedia('(max-width: 640px)').matches
  const rect = panel.getBoundingClientRect()
  map.flyToBounds(bounds, {
    paddingTopLeft: mobile ? [16, 16] : [40, 40],
    paddingBottomRight: mobile ? [16, Math.round(rect.height + 16)] : [Math.round(rect.width + 32), 40],
    maxZoom: 15,
    duration: 0.9,
  })
}

const TABS: { key: string; label: string; plan?: DayPlan }[] = [
  ...DAY_PLANS.map((plan) => ({ key: plan.key as string, label: plan.name, plan })),
  { key: 'note', label: '注意' },
]

TABS.forEach((tab, index) => {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'plan-tab'
  button.textContent = tab.label
  button.addEventListener('click', () => {
    const mobile = window.matchMedia('(max-width: 640px)').matches
    // 移动端：再次点击当前标签则收起面板
    if (mobile && panel.classList.contains('is-open') && activeTab === tab.key) {
      panel.classList.remove('is-open')
      return
    }
    tabsEl.querySelectorAll('.plan-tab').forEach((el) => el.classList.remove('is-active'))
    button.classList.add('is-active')
    activeTab = tab.key
    if (tab.plan) {
      renderPlan(tab.plan)
    } else {
      renderNotes()
    }
    if (mobile) panel.classList.add('is-open')
    if (tab.plan) flyToDay(tab.plan)
  })
  if (index === 0) {
    button.classList.add('is-active')
    activeTab = tab.key
    if (tab.plan) renderPlan(tab.plan)
  }
  tabsEl.append(button)
})

// 矢量注记开关
const labelSwitch = document.getElementById('label-switch') as HTMLButtonElement

labelSwitch.addEventListener('click', () => {
  const enable = !map.hasLayer(labelsLayer)
  if (enable) labelsLayer.addTo(map)
  else map.removeLayer(labelsLayer)
  labelSwitch.setAttribute('aria-pressed', String(enable))
})
