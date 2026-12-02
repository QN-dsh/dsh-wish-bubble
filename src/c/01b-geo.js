/* ═══════════ 地区：时区 / 半球 / 日出日落 ═══════════
   问候要照顾地区：季节不能只看月份（南半球反季）、天光要看当地日出日落。
   数据全部内置，不联网、不读定位权限；默认按浏览器时区推断，用户可在身份卡里手选。 */

var LS_REGION = 'dsh.wish-bubble.region'   // 'auto' 或城市 id

// 时区 → [纬度, 经度]。只用于判断半球与估算日出日落，不求精确到城市。
var TZ_GEO = {
  'Asia/Shanghai': [31.2, 121.5], 'Asia/Chongqing': [29.6, 106.5], 'Asia/Urumqi': [43.8, 87.6],
  'Asia/Harbin': [45.7, 126.6], 'Asia/Hong_Kong': [22.3, 114.2], 'Asia/Macau': [22.2, 113.5],
  'Asia/Taipei': [25.0, 121.5], 'Asia/Tokyo': [35.7, 139.7], 'Asia/Seoul': [37.6, 127.0],
  'Asia/Singapore': [1.35, 103.8], 'Asia/Kuala_Lumpur': [3.1, 101.7], 'Asia/Bangkok': [13.8, 100.5],
  'Asia/Ho_Chi_Minh': [10.8, 106.7], 'Asia/Jakarta': [-6.2, 106.8], 'Asia/Manila': [14.6, 121.0],
  'Asia/Kolkata': [28.6, 77.2], 'Asia/Dubai': [25.2, 55.3], 'Asia/Riyadh': [24.7, 46.7],
  'Asia/Jerusalem': [31.8, 35.2], 'Asia/Tehran': [35.7, 51.4],
  'Europe/London': [51.5, -0.13], 'Europe/Paris': [48.9, 2.35], 'Europe/Berlin': [52.5, 13.4],
  'Europe/Madrid': [40.4, -3.7], 'Europe/Rome': [41.9, 12.5], 'Europe/Amsterdam': [52.4, 4.9],
  'Europe/Zurich': [47.4, 8.5], 'Europe/Stockholm': [59.3, 18.1], 'Europe/Oslo': [59.9, 10.8],
  'Europe/Helsinki': [60.2, 24.9], 'Europe/Moscow': [55.8, 37.6], 'Europe/Kiev': [50.5, 30.5],
  'Europe/Warsaw': [52.2, 21.0], 'Europe/Istanbul': [41.0, 29.0], 'Europe/Lisbon': [38.7, -9.1],
  'America/New_York': [40.7, -74.0], 'America/Chicago': [41.9, -87.6], 'America/Denver': [39.7, -105.0],
  'America/Phoenix': [33.4, -112.1], 'America/Los_Angeles': [34.1, -118.2],
  'America/Vancouver': [49.3, -123.1], 'America/Toronto': [43.7, -79.4], 'America/Mexico_City': [19.4, -99.1],
  'America/Sao_Paulo': [-23.5, -46.6], 'America/Argentina/Buenos_Aires': [-34.6, -58.4],
  'America/Lima': [-12.0, -77.0], 'America/Santiago': [-33.4, -70.7], 'America/Bogota': [4.7, -74.1],
  'Australia/Sydney': [-33.9, 151.2], 'Australia/Melbourne': [-37.8, 145.0],
  'Australia/Brisbane': [-27.5, 153.0], 'Australia/Perth': [-31.9, 115.9], 'Australia/Adelaide': [-34.9, 138.6],
  'Pacific/Auckland': [-36.8, 174.8], 'Pacific/Honolulu': [21.3, -157.9],
  'Africa/Cairo': [30.0, 31.2], 'Africa/Johannesburg': [-26.2, 28.0], 'Africa/Lagos': [6.5, 3.4],
  'Africa/Nairobi': [-1.3, 36.8],
}

// 手选地区（身份卡里的下拉）。auto 之外按城市给经纬度，和时区推断互不干扰。
var REGION_CITIES = [
  { id: 'beijing', name: '北京', en: 'Beijing', tz: 'Asia/Shanghai', lat: 39.9, lng: 116.4 },
  { id: 'shanghai', name: '上海', en: 'Shanghai', tz: 'Asia/Shanghai', lat: 31.2, lng: 121.5 },
  { id: 'guangzhou', name: '广州', en: 'Guangzhou', tz: 'Asia/Shanghai', lat: 23.1, lng: 113.3 },
  { id: 'shenzhen', name: '深圳', en: 'Shenzhen', tz: 'Asia/Shanghai', lat: 22.5, lng: 114.1 },
  { id: 'chengdu', name: '成都', en: 'Chengdu', tz: 'Asia/Shanghai', lat: 30.6, lng: 104.1 },
  { id: 'hongkong', name: '香港', en: 'Hong Kong', tz: 'Asia/Hong_Kong', lat: 22.3, lng: 114.2 },
  { id: 'taipei', name: '台北', en: 'Taipei', tz: 'Asia/Taipei', lat: 25.0, lng: 121.5 },
  { id: 'tokyo', name: '东京', en: 'Tokyo', tz: 'Asia/Tokyo', lat: 35.7, lng: 139.7 },
  { id: 'seoul', name: '首尔', en: 'Seoul', tz: 'Asia/Seoul', lat: 37.6, lng: 127.0 },
  { id: 'singapore', name: '新加坡', en: 'Singapore', tz: 'Asia/Singapore', lat: 1.35, lng: 103.8 },
  { id: 'bangkok', name: '曼谷', en: 'Bangkok', tz: 'Asia/Bangkok', lat: 13.8, lng: 100.5 },
  { id: 'sydney', name: '悉尼', en: 'Sydney', tz: 'Australia/Sydney', lat: -33.9, lng: 151.2 },
  { id: 'melbourne', name: '墨尔本', en: 'Melbourne', tz: 'Australia/Melbourne', lat: -37.8, lng: 145.0 },
  { id: 'auckland', name: '奥克兰', en: 'Auckland', tz: 'Pacific/Auckland', lat: -36.8, lng: 174.8 },
  { id: 'london', name: '伦敦', en: 'London', tz: 'Europe/London', lat: 51.5, lng: -0.13 },
  { id: 'paris', name: '巴黎', en: 'Paris', tz: 'Europe/Paris', lat: 48.9, lng: 2.35 },
  { id: 'berlin', name: '柏林', en: 'Berlin', tz: 'Europe/Berlin', lat: 52.5, lng: 13.4 },
  { id: 'moscow', name: '莫斯科', en: 'Moscow', tz: 'Europe/Moscow', lat: 55.8, lng: 37.6 },
  { id: 'dubai', name: '迪拜', en: 'Dubai', tz: 'Asia/Dubai', lat: 25.2, lng: 55.3 },
  { id: 'newyork', name: '纽约', en: 'New York', tz: 'America/New_York', lat: 40.7, lng: -74.0 },
  { id: 'losangeles', name: '洛杉矶', en: 'Los Angeles', tz: 'America/Los_Angeles', lat: 34.1, lng: -118.2 },
  { id: 'vancouver', name: '温哥华', en: 'Vancouver', tz: 'America/Vancouver', lat: 49.3, lng: -123.1 },
  { id: 'toronto', name: '多伦多', en: 'Toronto', tz: 'America/Toronto', lat: 43.7, lng: -79.4 },
  { id: 'saopaulo', name: '圣保罗', en: 'São Paulo', tz: 'America/Sao_Paulo', lat: -23.5, lng: -46.6 },
]

function regionPref() { return lsGet(LS_REGION) || 'auto' }

function regionCity(id) {
  for (var i = 0; i < REGION_CITIES.length; i++) if (REGION_CITIES[i].id === id) return REGION_CITIES[i]
  return null
}

function browserTz() {
  try {
    return (Intl.DateTimeFormat().resolvedOptions().timeZone || '') || ''
  } catch (e) { return '' }
}

// 解析出当前生效的地区：{ id, name, en, tz, lat, lng, manual }
function regionGeo() {
  var pref = regionPref()
  var c = regionCity(pref)
  if (c) return { id: c.id, name: c.name, en: c.en, tz: c.tz, lat: c.lat, lng: c.lng, manual: true }
  var tz = browserTz()
  var g = TZ_GEO[tz]
  if (!g) {
    // 退路：按时区偏移估经度、纬度按北纬 35（大部分人口带），保证不至于失效
    var off = -new Date().getTimezoneOffset() / 60
    g = [35, Math.max(-180, Math.min(180, off * 15))]
  }
  var label = tz ? tz.split('/').pop().replace(/_/g, ' ') : 'Local'
  return { id: 'auto', name: label, en: label, tz: tz, lat: g[0], lng: g[1], manual: false }
}

function hemisphereOf(lat) {
  if (lat <= -10) return 'south'
  if (lat >= 10) return 'north'
  return 'tropical'
}

// 季节：北半球按公历月；南半球半年对调；热带不出现冬天
function seasonFor(date, lat) {
  var m = date.getMonth() + 1
  var s = m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'
  var h = hemisphereOf(lat == null ? 35 : lat)
  if (h === 'south') {
    s = { spring: 'autumn', summer: 'winter', autumn: 'spring', winter: 'summer' }[s]
  } else if (h === 'tropical' && s === 'winter') {
    s = 'autumn'
  }
  return s
}

/* 日出日落（NOAA 简化算法）：返回绝对时刻，用于判断「天光」；积欠日/极夜返回 polar 标记 */
function sunTimes(date, lat, lng) {
  var rad = Math.PI / 180
  var y = date.getFullYear(), mo = date.getMonth(), d = date.getDate()
  var n = Math.floor((Date.UTC(y, mo, d) - Date.UTC(2000, 0, 1)) / 86400000)
  var jd = n + 0.0009 + lng / 360
  var Mdeg = (357.5291 + 0.98560028 * jd) % 360
  var Mrad = Mdeg * rad
  var C = 1.9148 * Math.sin(Mrad) + 0.02 * Math.sin(2 * Mrad) + 0.0003 * Math.sin(3 * Mrad)
  var L = ((Mdeg + C + 180 + 102.9372) % 360) * rad
  var jTransit = 2451545.0 + jd + 0.0053 * Math.sin(Mrad) - 0.0069 * Math.sin(2 * L)
  var dec = Math.asin(Math.sin(L) * Math.sin(23.44 * rad))
  var phi = lat * rad
  var cosH = (Math.sin(-0.833 * rad) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec))
  if (cosH > 1) return { polar: 'night' }
  if (cosH < -1) return { polar: 'day' }
  var H = Math.acos(cosH)
  var toMs = function (j) { return (j - 2440587.5) * 86400000 }
  return {
    sunrise: new Date(toMs(jTransit - H / (2 * Math.PI))),
    sunset: new Date(toMs(jTransit + H / (2 * Math.PI))),
    polar: null,
  }
}

// 天光：dawn / day / dusk / night（极昼极夜直接给 day / night）
function lightPhase(date, geo) {
  if (!geo) return null
  var st = sunTimes(date, geo.lat, geo.lng)
  if (st.polar) return st.polar
  var t = date.getTime(), rise = st.sunrise.getTime(), set = st.sunset.getTime(), W = 45 * 60000
  if (t < rise - W) return 'night'
  if (t < rise + W) return 'dawn'
  if (t < set - W) return 'day'
  if (t < set + W) return 'dusk'
  return 'night'
}

// 钟点时段 + 天光纠正明显错位（高纬度冬季 7 点还黑着、夏季 23 点还亮着）
function slotFor(date, geo) {
  var slot = slotOf(date.getHours())
  var light = lightPhase(date, geo)
  if (!light) return slot
  if (slot === 'morning' && light === 'night') return 'night'
  if (slot === 'night' && light === 'day') return 'evening'
  return slot
}

var PHASE_EN = { dawn: 'dawn', day: 'day', dusk: 'dusk', night: 'night' }

// 问候词：钟点为主，但用天光纠正「刚亮/天已黑」这类明显错位
function helloFor(date, geo) {
  var light = lightPhase(date, geo)
  var h = date.getHours()
  if (light === 'dawn' && h >= 4 && h < 11) return '天刚亮'
  if (light === 'night' && h >= 5 && h < 8) return '天还黑着'
  if (light === 'day' && h >= 19 && h < 23) return '天还亮着'
  return timeGreeting(h)
}
