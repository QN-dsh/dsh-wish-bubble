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

// 城市库：CITIES 由 build.mjs 内联，行格式 [id, 中文名, En, lat, lng, tz]
// 435 个城市：中国地级市（按人口排序）+ 世界主要城市。够精确到城市，不需要联网。
var CITY_DB = []
if (typeof CITIES !== 'undefined' && CITIES) {
  for (var ci = 0; ci < CITIES.length; ci++) {
    var cr = CITIES[ci]
    CITY_DB.push({ id: cr[0], name: cr[1], en: cr[2], lat: cr[3], lng: cr[4], tz: cr[5] })
  }
}
var REGION_CITIES = CITY_DB // 兼容旧调用
var LS_GEO = 'dsh.wish-bubble.geo' // 定位结果：'lat,lng'

function regionPref() {
  var v = lsGet(LS_REGION) || 'auto'
  if (v.indexOf('city:') === 0) return cityById(v.slice(5)) ? v : 'auto'
  if (v === 'auto' || v === 'geo') return v
  // 兼容旧写法（直接存城市 id）
  return cityById(v) ? 'city:' + v : 'auto'
}

function cityById(id) {
  if (!id) return null
  for (var i = 0; i < CITY_DB.length; i++) if (CITY_DB[i].id === id) return CITY_DB[i]
  return null
}

// 中英文模糊搜索：前缀优先、其次包含；最多 8 条
function searchCities(q) {
  var text = String(q || '').trim().toLowerCase()
  if (!text) return []
  var hits = []
  for (var i = 0; i < CITY_DB.length; i++) {
    var c = CITY_DB[i]
    var zh = c.name.toLowerCase()
    var en = String(c.en || '').toLowerCase()
    var rank = -1
    if (zh === text || en === text) rank = 0
    else if (zh.indexOf(text) === 0 || en.indexOf(text) === 0) rank = 1
    else if (zh.indexOf(text) > 0 || en.indexOf(text) > 0) rank = 2
    if (rank >= 0) hits.push([rank, i, c])
  }
  hits.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] })
  var out = []
  for (var j = 0; j < hits.length && out.length < 8; j++) out.push(hits[j][2])
  return out
}

function haversine(lat1, lng1, lat2, lng2) {
  var rad = Math.PI / 180
  var dLat = (lat2 - lat1) * rad
  var dLng = (lng2 - lng1) * rad
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
    + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function nearestCity(lat, lng) {
  var best = null
  var bestD = Infinity
  for (var i = 0; i < CITY_DB.length; i++) {
    var d = haversine(lat, lng, CITY_DB[i].lat, CITY_DB[i].lng)
    if (d < bestD) { bestD = d; best = CITY_DB[i] }
  }
  return best ? { city: best, km: bestD } : null
}

function geoLoc() {
  var raw = lsGet(LS_GEO)
  if (!raw) return null
  var parts = String(raw).split(',')
  var lat = Number(parts[0])
  var lng = Number(parts[1])
  if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null
  return { lat: lat, lng: lng }
}

function setGeoLoc(lat, lng) {
  if (!isFinite(lat) || !isFinite(lng)) return false
  return lsSet(LS_GEO, String(Math.round(lat * 1e4) / 1e4) + ',' + String(Math.round(lng * 1e4) / 1e4))
}

function browserTz() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || '' } catch (e) { return '' }
}

// 地区解析：geo（定位）> city:<id> > auto（时区）
function regionGeo() {
  var pref = regionPref()

  if (pref === 'geo') {
    var g = geoLoc()
    if (g) {
      var near = nearestCity(g.lat, g.lng)
      var nc = near ? near.city : null
      return {
        id: 'loc',
        mode: 'geo',
        name: nc ? nc.name : '我的位置',
        en: nc ? nc.en : 'My location',
        near: nc ? nc.name : '',
        nearEn: nc ? nc.en : '',
        km: near ? Math.round(near.km) : 0,
        tz: nc ? nc.tz : browserTz(),
        lat: g.lat,
        lng: g.lng,
        manual: true,
      }
    }
    pref = 'auto'
  }

  if (pref.indexOf('city:') === 0) {
    var c = cityById(pref.slice(5))
    if (c) {
      return { id: c.id, mode: 'city', name: c.name, en: c.en, tz: c.tz, lat: c.lat, lng: c.lng, manual: true }
    }
  } else if (pref !== 'auto') {
    // 兼容旧写法：直接存城市 id（0.3.0 之前）
    var legacy = cityById(pref)
    if (legacy) {
      return { id: legacy.id, mode: 'city', name: legacy.name, en: legacy.en, tz: legacy.tz, lat: legacy.lat, lng: legacy.lng, manual: true }
    }
  }

  var tz = browserTz()
  var tg = TZ_GEO[tz]
  if (!tg) {
    // 退路：按时区偏移估经度、纬度按北纬 35（大部分人口带），保证不至于失效
    var off = -new Date().getTimezoneOffset() / 60
    tg = [35, Math.max(-180, Math.min(180, off * 15))]
  }
  var label = tz ? tz.split('/').pop().replace(/_/g, ' ') : 'Local'
  return { id: 'auto', mode: 'auto', name: label, en: label, tz: tz, lat: tg[0], lng: tg[1], manual: false }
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
