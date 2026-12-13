export interface Spot {
  name: string
  lng: number
  lat: number
  address: string
  /** 名称标签相对点位的位置，默认 right */
  dir?: 'top' | 'right' | 'bottom' | 'left'
}

// 坐标取自高德 POI 检索结果，GCJ-02 坐标系，与高德瓦片一致，无需纠偏
export const SPOTS: Spot[] = [
  { name: '老门东', lng: 118.787645, lat: 32.011604, address: '秦淮区 剪子巷54号' },
  { name: '夫子庙', lng: 118.788972, lat: 32.020699, address: '秦淮区 平江府路80-1号', dir: 'left' },
  { name: '明孝陵', lng: 118.840463, lat: 32.051926, address: '玄武区 石象路7号', dir: 'left' },
  { name: '美龄宫', lng: 118.846557, lat: 32.045458, address: '玄武区 中山陵9号钟山风景区内', dir: 'bottom' },
  { name: '音乐台', lng: 118.855382, lat: 32.055096, address: '玄武区 中山陵景区内', dir: 'top' },
  { name: '南京博物院', lng: 118.825064, lat: 32.040802, address: '玄武区 中山东路321号', dir: 'left' },
  { name: '情侣园', lng: 118.809617, lat: 32.07004, address: '玄武区 龙蟠路100号' },
  { name: '江心洲', lng: 118.696946, lat: 32.020213, address: '建邺区 江心洲生态科技岛' },
  { name: '南京眼', lng: 118.703146, lat: 31.995131, address: '建邺区 河西南京眼旅游区' },
  { name: '中山陵', lng: 118.854097, lat: 32.054508, address: '玄武区 石象路7号', dir: 'left' },
  { name: '鸡鸣寺', lng: 118.795246, lat: 32.061061, address: '玄武区 鸡鸣寺路1号', dir: 'left' },
  { name: '梧桐大道', lng: 118.841586, lat: 32.04605, address: '玄武区 陵园路（四方城西路交叉口西60米）', dir: 'bottom' },
]
