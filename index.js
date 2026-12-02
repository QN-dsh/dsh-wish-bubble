/**
 * dsh-wish-bubble — Host 半边
 * 职责：① 把日程存成磁盘文件（AI 与界面共用同一份）；② 注册 AI 工具：
 *   wish_today / wish_events_list / wish_event_add / wish_event_update / wish_event_remove
 * 界面半边（client.js）通过 /wish-bubble/events 读写同一份数据。
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
// 数据文件默认在 ~/.dsh/wish-bubble/events.json；测试或迁移时可用环境变量覆盖
const STORE_FILE = process.env.DSH_WISH_BUBBLE_STORE || path.join(os.homedir(), '.dsh', 'wish-bubble', 'events.json')
const STORE_DIR = path.dirname(STORE_FILE)
const REGION_FILE = path.join(STORE_DIR, 'region.json')
const MAX_EVENTS = 60

const EVENT_KINDS = {
  birthday: { label: '生日', lead: 3 },
  anniversary: { label: '纪念日', lead: 3 },
  meeting: { label: '会议', lead: 1 },
  task: { label: '待办', lead: 1 },
  other: { label: '日程', lead: 0 },
}

/* ── 数据文件 ─────────────────────────────────────────────── */

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return fallback }
}

function readEvents() {
  const arr = readJson(STORE_FILE, [])
  return Array.isArray(arr) ? arr.map(sanitize).filter(Boolean).slice(0, MAX_EVENTS) : []
}

function writeEvents(list) {
  const clean = (list || []).map(sanitize).filter(Boolean).slice(0, MAX_EVENTS)
  fs.mkdirSync(STORE_DIR, { recursive: true })
  const tmp = STORE_FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(clean, null, 2), 'utf8')
  fs.renameSync(tmp, STORE_FILE)
  return clean
}

function newId() {
  return 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function sanitize(e) {
  if (!e || typeof e !== 'object') return null
  const date = String(e.date || '').slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  let time = String(e.time || '').slice(0, 5)
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) time = ''
  const kind = EVENT_KINDS[e.kind] ? e.kind : 'other'
  const title = String(e.title || '').replace(/\s+/g, ' ').trim().slice(0, 24)
  const leadRaw = e.lead === undefined || e.lead === null || e.lead === '' ? EVENT_KINDS[kind].lead : Number(e.lead)
  const lead = Number.isFinite(leadRaw) ? Math.max(0, Math.min(14, Math.round(leadRaw))) : EVENT_KINDS[kind].lead
  return {
    id: String(e.id || newId()),
    title: title || EVENT_KINDS[kind].label,
    date,
    time,
    kind,
    lead,
    yearly: typeof e.yearly === 'boolean' ? e.yearly : (kind === 'birthday' || kind === 'anniversary'),
    note: String(e.note || '').trim().slice(0, 60),
  }
}

/* ── 日期工具 ─────────────────────────────────────────────── */

const pad = (n) => String(n).padStart(2, '0')
const dayKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
const mdCode = (d) => pad(d.getMonth() + 1) + pad(d.getDate())
const WEEK = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
const JIEQI = ['小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至',
  '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至']

// 宿主侧按进程时区估一个纬度，供季节（南北半球）判断
const TZ_LAT = {
  'Asia/Shanghai': 31.2, 'Asia/Hong_Kong': 22.3, 'Asia/Taipei': 25, 'Asia/Tokyo': 35.7,
  'Asia/Seoul': 37.6, 'Asia/Singapore': 1.35, 'Asia/Bangkok': 13.8, 'Asia/Kolkata': 28.6,
  'Asia/Dubai': 25.2, 'Europe/London': 51.5, 'Europe/Paris': 48.9, 'Europe/Berlin': 52.5,
  'Europe/Moscow': 55.8, 'America/New_York': 40.7, 'America/Chicago': 41.9,
  'America/Los_Angeles': 34.1, 'America/Vancouver': 49.3, 'America/Toronto': 43.7,
  'America/Sao_Paulo': -23.5, 'America/Argentina/Buenos_Aires': -34.6,
  'Australia/Sydney': -33.9, 'Australia/Melbourne': -37.8, 'Australia/Brisbane': -27.5,
  'Australia/Perth': -31.9, 'Pacific/Auckland': -36.8, 'Africa/Johannesburg': -26.2,
}
function geoNow(d) {
  let tz = ''
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '' } catch (e) { /* 无 Intl */ }
  const saved = readRegion()
  if (saved && isFinite(saved.lat) && isFinite(saved.lng) && saved.region !== 'auto') {
    const hemi0 = saved.lat <= -10 ? 'south' : saved.lat >= 10 ? 'north' : 'tropical'
    const date0 = d || new Date()
    const m0 = date0.getMonth() + 1
    const b0 = m0 >= 3 && m0 <= 5 ? 'spring' : m0 >= 6 && m0 <= 8 ? 'summer' : m0 >= 9 && m0 <= 11 ? 'autumn' : 'winter'
    const season0 = hemi0 === 'south'
      ? { spring: 'autumn', summer: 'winter', autumn: 'spring', winter: 'summer' }[b0]
      : hemi0 === 'tropical' && b0 === 'winter' ? 'autumn' : b0
    return {
      region: saved.region,
      name: saved.name || saved.region,
      en: saved.en || '',
      tz: saved.tz || tz,
      lat: saved.lat,
      lng: saved.lng,
      hemi: hemi0,
      season: season0,
      saved: true,
    }
  }
  const lat = TZ_LAT[tz] == null ? 35 : TZ_LAT[tz]
  const hemi = lat <= -10 ? 'south' : lat >= 10 ? 'north' : 'tropical'
  const date = d || new Date()
  const m = date.getMonth() + 1
  const base = m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'
  const season = hemi === 'south'
    ? { spring: 'autumn', summer: 'winter', autumn: 'spring', winter: 'summer' }[base]
    : hemi === 'tropical' && base === 'winter' ? 'autumn' : base
  return { region: 'auto', tz, lat, hemi, season }
}
function seasonOf(d) {
  const m = d.getMonth() + 1
  const base = m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'
  const hemi = geoNow(d).hemi
  if (hemi === 'south') return { spring: 'autumn', summer: 'winter', autumn: 'spring', winter: 'summer' }[base]
  if (hemi === 'tropical' && base === 'winter') return 'autumn'
  return base
}
function slotOf(hour) {
  return hour >= 5 && hour < 11 ? 'morning' : hour >= 11 && hour < 17 ? 'afternoon'
    : hour >= 17 && hour < 22 ? 'evening' : 'night'
}
function hashStr(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}
const SLOT_LABEL = { morning: '早上', afternoon: '午后', evening: '傍晚', night: '深夜' }

/* ── 日历数据（与客户端同源） ──────────────────────────────── */

const CAL = readJson(path.join(HERE, 'src', 'calendar.json'), { jieqi: {}, fest: {}, ganzhi: {} })
const BLESS = readJson(path.join(HERE, 'src', 'blessings.json'), { jieqi: {}, festivals: {}, seasons: {} })
const TIMEBLESS = readJson(path.join(HERE, 'src', 'timebless.json'), {})
const EVENTBLESS = readJson(path.join(HERE, 'src', 'eventbless.json'), {})

function jieqiOf(d) {
  const rows = CAL.jieqi[String(d.getFullYear())]
  if (!rows) return null
  const code = mdCode(d)
  const i = rows.findIndex((c) => String(c) === code)
  return i < 0 ? null : JIEQI[i]
}

function nextJieqi(d) {
  for (let add = 0; add <= 40; add++) {
    const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + add)
    const name = jieqiOf(t)
    if (name) return { name, date: dayKey(t), days: add }
  }
  return null
}

function festivalsOf(d) {
  const rows = CAL.fest[String(d.getFullYear())] || []
  const code = mdCode(d)
  return rows.filter((r) => pad(r[0]) + pad(r[1]) === code).map((r) => r[2])
}

function nextFestival(d) {
  for (let add = 0; add <= 60; add++) {
    const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + add)
    const names = festivalsOf(t)
    if (names.length) return { name: names[0], date: dayKey(t), days: add }
  }
  return null
}

function lunarText(d) {
  const y = d.getFullYear()
  const row = CAL.lunar && CAL.lunar[String(y)]
  if (!row) return ''
  const base = new Date(y, row[0][0] - 1, row[0][1])
  let diff = Math.round((new Date(y, d.getMonth(), d.getDate()) - base) / 86400000)
  if (diff < 0) {
    const prev = CAL.lunar[String(y - 1)]
    if (!prev) return ''
    const pbase = new Date(y - 1, prev[0][0] - 1, prev[0][1])
    diff = Math.round((new Date(y, d.getMonth(), d.getDate()) - pbase) / 86400000)
  }
  const months = row[1]
  let idx = 0
  let n = diff
  while (idx < months.length && n >= months[idx][1]) { n -= months[idx][1]; idx++ }
  if (idx >= months.length) return ''
  const CN_M = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月']
  const CN_D = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十']
  const mIdx = ((months[idx][0] - 1) % 12 + 12) % 12
  return (CN_M[mIdx] || '') + (CN_D[n] || '')
}

function ganzhiOf(d) {
  const row = CAL.ganzhi && CAL.ganzhi[String(d.getFullYear())]
  return row ? row[0] + '年 · ' + row[1] : ''
}

/* ── 事件取日 ─────────────────────────────────────────────── */

function eventsOn(list, date) {
  const key = dayKey(date)
  const mmdd = key.slice(5)
  return list
    .filter((e) => (e.yearly ? e.date.slice(5) === mmdd : e.date === key))
    .sort((a, b) => (a.time || '99:99') < (b.time || '99:99') ? -1 : 1)
}

function daysUntil(e, date) {
  const key = dayKey(date)
  if (e.yearly) {
    let next = e.date.slice(5)
    const y = date.getFullYear()
    let t = new Date(y + '-' + next + 'T00:00:00')
    if (t < new Date(key + 'T00:00:00')) t = new Date((y + 1) + '-' + next + 'T00:00:00')
    return Math.round((t - new Date(key + 'T00:00:00')) / 86400000)
  }
  return Math.round((new Date(e.date + 'T00:00:00') - new Date(key + 'T00:00:00')) / 86400000)
}

function upcoming(list, date) {
  return list
    .map((e) => ({ event: e, days: daysUntil(e, date) }))
    .filter((r) => r.days > 0 && r.days <= (r.event.lead || 0))
    .sort((a, b) => a.days - b.days)
}

/* ── 今日节点 ─────────────────────────────────────────────── */

/* ── 天气（给 AI 的 wish_today 用；wttr.in，免 key，20 分钟缓存） ── */

const WEATHER_TTL = 20 * 60 * 1000
const WEATHER = { at: 0, key: '', data: null, busy: false }

function weatherEnabled() {
  return !process.env.DSH_WISH_BUBBLE_NO_WEATHER
}

function weatherQueryName() {
  try {
    const r = readRegion()
    if (r && (r.en || r.name)) return String(r.en || r.name)
  } catch { /* ignore */ }
  return ''
}

function hostWeatherKind(text, precip, cloud) {
  const s = String(text || '')
  const wet = Number(precip)
  if (/nearby|附近/i.test(s) && !(wet >= 0.1)) return 'nearby'
  if (/thunder|storm|squall|tornado|雷/i.test(s)) return 'storm'
  if (/snow|sleet|blizzard|freez|hail|雪/i.test(s)) return 'snow'
  if (/rain|shower|drizzle|precip|monsoon|雨/i.test(s)) {
    if (!Number.isFinite(wet)) return 'rain'
    return wet >= 0.1 ? 'rain' : 'cloud'
  }
  if (/fog|mist|雾/i.test(s)) return 'fog'
  if (/haze|smoke|dust|sand|smog|ash|霾|尘|沙/i.test(s)) return 'haze'
  if (/overcast|阴/i.test(s)) return 'cloud'
  if (/partly|多云|少云/i.test(s)) return 'partly'
  if (/clear|sunny|fair|晴/i.test(s)) return 'clear'
  const c = Number(cloud)
  if (Number.isFinite(c)) {
    if (c >= 88) return 'cloud'
    if (c >= 45) return 'partly'
    return 'clear'
  }
  return 'cloud'
}

async function refreshHostWeather(force) {
  if (!weatherEnabled() || WEATHER.busy) return WEATHER.data
  const q = weatherQueryName()
  if (!q) return WEATHER.data
  if (!force && WEATHER.data && WEATHER.key === q && Date.now() - WEATHER.at < WEATHER_TTL) return WEATHER.data
  WEATHER.busy = true
  try {
    const res = await fetch('https://wttr.in/' + encodeURIComponent(q) + '?format=j1', {
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) throw new Error('http ' + res.status)
    const j = await res.json()
    const c = (j.current_condition || [])[0]
    if (!c) throw new Error('no current')
    const day = (j.weather || [])[0] || {}
    let desc = ''
    try { desc = c.weatherDesc[0].value } catch { /* ignore */ }
    const temp = Number(c.temp_C)
    WEATHER.data = {
      where: q,
      temp,
      feels: Number(c.FeelsLikeC),
      kind: hostWeatherKind(desc, c.precipMM, c.cloudcover),
      desc: String(desc || '').replace(/\s+/g, ' ').trim(),
      precip: Number(c.precipMM) || 0,
      aqi: null,
      source: 'wttr',
      station: null,
      hum: Number(c.humidity) || 0,
      wind: Number(c.windspeedKmph) || 0,
      max: Number(day.maxtempC),
      min: Number(day.mintempC),
      at: Date.now(),
    }
    WEATHER.at = Date.now()
    WEATHER.key = q
  } catch { /* 天气拿不到就算了，不影响任何功能 */ }
  WEATHER.busy = false
  return WEATHER.data
}

function hostWeatherNow() {
  if (!weatherEnabled()) return null
  const q = weatherQueryName()
  if (!WEATHER.data || WEATHER.key !== q) {
    refreshHostWeather(false).catch(() => {})
    return null
  }
  if (Date.now() - WEATHER.at >= WEATHER_TTL) refreshHostWeather(false).catch(() => {})
  return WEATHER.data
}

function regionCoords() {
  try {
    const r = readRegion()
    if (r && Number.isFinite(Number(r.lat)) && Number.isFinite(Number(r.lng))) {
      return { lat: Number(r.lat), lng: Number(r.lng), precise: r.region === 'geo' || !!r.precise }
    }
  } catch { /* ignore */ }
  return null
}

/** 区级站缓存（展示用：2 小时内的都还算数；主动刷新另有 5 分钟门槛）。 */
function cmaCached(maxAge) {
  try {
    const g = regionCoords()
    if (!g) return null
    const near = nearestDistrict(g.lat, g.lng)
    if (!near) return null
    const hit = CMA_CACHE['cma:' + near.code]
    if (!hit || !hit.data) return null
    if (Date.now() - hit.at > (maxAge || 2 * 60 * 60 * 1000)) return null
    return hit.data
  } catch { return null }
}

/** 给提示词/工具用的「最好的那份天气」：区级站优先，否则 wttr。 */
function bestWeather() {
  if (!weatherEnabled()) return null
  const cma = cmaCached()
  if (cma) return cma
  return hostWeatherNow()
}

const CMA_LIVE_TTL = 5 * 60 * 1000

/** 主动刷新（工具调用/后台 ticker 用）：区级站 >5 分钟就重拉，否则回 wttr。 */
async function ensureFreshWeather(force) {
  if (!weatherEnabled()) return null
  try {
    const g = regionCoords()
    if (g) {
      const near = nearestDistrict(g.lat, g.lng)
      if (near) {
        const hit = CMA_CACHE['cma:' + near.code]
        if (!force && hit && hit.data && Date.now() - hit.at < CMA_LIVE_TTL) return hit.data
        const w = await cmaWeather(g.lat, g.lng, g.precise)
        if (w) return w
      }
    }
  } catch { /* ignore */ }
  return refreshHostWeather(force)
}

/** 后台每 15 分钟暖一次天气，保证提示词里不会太久以前的数据。 */
function mountTicker() {
  // 启动后立刻暖一次（首轮提示词就能带上天气），之后每 15 分钟一次
  try { setTimeout(() => { ensureFreshWeather(true).catch(() => {}) }, 1200) } catch { /* ignore */ }
  const t = setInterval(() => { ensureFreshWeather(true).catch(() => {}) }, 15 * 60 * 1000)
  if (t && typeof t.unref === 'function') t.unref()
  return () => { try { clearInterval(t) } catch { /* ignore */ } }
}

function todaySnapshot(now = new Date()) {
  const date = dayKey(now)
  const season = seasonOf(now)
  const slot = slotOf(now.getHours())
  const jq = jieqiOf(now)
  const fest = festivalsOf(now)
  const events = eventsOn(readEvents(), now)
  const ahead = upcoming(readEvents(), now)
  const seasonKey = seasonOf(now)
  const timePool = (TIMEBLESS[slot] || {})[seasonKey] || []
  const timeLine = timePool.length ? timePool[hashStr(date + '#' + slot) % timePool.length] : ''
  const pick = (arr) => (arr && arr.length ? arr[hashStr(date) % arr.length] : null)
  const seasonLines = (BLESS.seasons || {})[seasonKey] || []
  const base = pick(seasonLines) || { line: '', bless: '' }
  const poolE = events.length ? (EVENTBLESS[events[0].kind] || []) : []
  const pickE = poolE.length ? poolE[hashStr(date) % poolE.length] : null
  const eventBlessLine = pickE ? (typeof pickE === 'string' ? pickE : (pickE.bless || pickE.line || '')) : ''

  let greet = ''
  let reminder = ''
  if (events.length) {
    const e = events[0]
    const k = EVENT_KINDS[e.kind] || EVENT_KINDS.other
    greet = e.kind === 'birthday' ? '生日快乐' : ''
    reminder = '今天' + (e.time ? ' ' + e.time : '') + ' · ' + k.label + '「' + e.title + '」'
  } else if (fest.length) {
    reminder = '今天是「' + fest[0] + '」'
  } else if (jq) {
    reminder = '今天是节气「' + jq + '」'
  } else if (ahead.length) {
    const a = ahead[0]
    reminder = '还有 ' + a.days + ' 天就是「' + a.event.title + '」'
  }

  return {
    date,
    weekday: WEEK[now.getDay()],
    solar: now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日',
    lunar: lunarText(now),
    ganzhi: ganzhiOf(now),
    season: seasonKey,
    where: geoNow(now),
    slot,
    slotLabel: SLOT_LABEL[slot],
    jieqiToday: jq || null,
    jieqiNext: nextJieqi(now),
    festivalToday: fest.length ? fest[0] : null,
    festivalNext: nextFestival(now),
    eventsToday: events,
    upcoming: ahead.map((r) => ({ days: r.days, title: r.event.title, kindLabel: (EVENT_KINDS[r.event.kind] || {}).label, date: r.event.date, time: r.event.time })),
    suggestedGreeting: greet,
    suggestedLine: (base && base.line) || '',
    suggestedBless: eventBlessLine || timeLine,
    reminderNote: reminder,
    weather: bestWeather(),
  }
}

/* ── HTTP 桥：界面半边读写同一份文件 ──────────────────────── */

function mountRoute(ctx) {
  const web = svc(ctx, 'webServer')
  if (!web || typeof web.register !== 'function') return () => {}
  const dispose = web.register({
    kind: 'exact',
    path: '/wish-bubble/events',
    handler: async (req, res) => {
      const MAX_BODY = 256 * 1024
      // 只允许同源写入（浏览器页面跨站提交时 Origin 会不一致；curl 等本地工具没有 Origin，放行）
      const sameOrigin = () => {
        const origin = req.headers && req.headers.origin
        if (!origin) return true
        try {
          return new URL(origin).host === (req.headers.host || '')
        } catch {
          return false
        }
      }
      const send = (code, body, extra) => {
        const text = JSON.stringify(body)
        res.writeHead(code, Object.assign({
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
          'x-content-type-options': 'nosniff',
          'content-length': Buffer.byteLength(text),
        }, extra || {}))
        res.end(text)
      }
      try {
        if (req.method === 'GET') return send(200, { ok: true, events: readEvents() })
        if (req.method === 'POST' || req.method === 'PUT') {
          if (!sameOrigin()) return send(403, { ok: false, error: 'cross-origin write blocked' })
          const chunks = []
          let size = 0
          for await (const c of req) {
            size += c.length
            if (size > MAX_BODY) return send(413, { ok: false, error: 'body too large (max 256KB)' })
            chunks.push(c)
          }
          let body
          try {
            body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
          } catch {
            return send(400, { ok: false, error: 'invalid json' })
          }
          const saved = writeEvents(Array.isArray(body.events) ? body.events : [])
          return send(200, { ok: true, events: saved })
        }
        return send(405, { ok: false, error: 'method not allowed' }, { allow: 'GET, POST, PUT' })
      } catch (e) {
        return send(400, { ok: false, error: String((e && e.message) || e) })
      }
    },
  })
  return typeof dispose === 'function' ? dispose : () => {}
}

/* ── 静态图：节气 / 节日专属实景图 ─────────────────────────── */

const ART_DIR = path.join(HERE, 'src', 'art')

function listArt() {
  const out = { jieqi: [], fest: [] }
  for (const g of ['jieqi', 'fest']) {
    try {
      out[g] = fs
        .readdirSync(path.join(ART_DIR, g))
        .filter((f) => f.endsWith('.webp'))
        .map((f) => f.slice(0, -5))
    } catch {
      /* 目录不存在就当没有 */
    }
  }
  return out
}

function mountArtRoute(ctx) {
  const web = svc(ctx, 'webServer')
  if (!web || typeof web.register !== 'function') return () => {}
  const dispose = []
  try {
    dispose.push(
      web.register({
        kind: 'exact',
        path: '/wish-bubble/art.json',
        handler: (req, res) => {
          if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
            res.writeHead(405, { 'content-type': 'application/json; charset=utf-8' })
            return res.end('{"ok":false,"error":"method not allowed"}')
          }
          const text = JSON.stringify(listArt())
          res.writeHead(200, {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
            'content-length': Buffer.byteLength(text),
          })
          res.end(text)
        },
      }),
    )
    dispose.push(
      web.register({
        kind: 'prefix',
        path: '/wish-bubble/art',
        handler: (req, res) => {
          const notFound = () => {
            res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
            res.end('not found')
          }
          if (req.method && req.method !== 'GET' && req.method !== 'HEAD') return notFound()
          let rel = ''
          try {
            rel = decodeURIComponent(String((req.url || '').split('?')[0]))
          } catch {
            return notFound()
          }
          const m = /^\/wish-bubble\/art\/(jieqi|fest)\/([^/\\]+)\.webp$/.exec(rel)
          if (!m) return notFound()
          const name = m[2]
          if (!/^[\p{Script=Han}A-Za-z0-9_-]{1,24}$/u.test(name)) return notFound()
          let buf = null
          try {
            buf = fs.readFileSync(path.join(ART_DIR, m[1], name + '.webp'))
          } catch {
            return notFound()
          }
          res.writeHead(200, {
            'content-type': 'image/webp',
            'cache-control': 'public, max-age=604800',
            'content-length': buf.length,
          })
          res.end(req.method === 'HEAD' ? undefined : buf)
        },
      }),
    )
  } catch {
    /* 路由重复注册等异常：不影响插件其它部分 */
  }
  return () => {
    for (const d of dispose) {
      try {
        d()
      } catch {
        /* ignore */
      }
    }
  }
}

/* ── 工具 ─────────────────────────────────────────────────── */

function textView(value) {
  return [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }]
}

function registerTools(ctx) {
  const tools = svc(ctx, 'tools')
  if (!tools || typeof tools.register !== 'function') return () => {}
  const disposers = []

  disposers.push(tools.register({
    name: 'wish_today',
    description: '读取"许愿气泡"的今日状态：公历/农历/干支、今日或最近的节气与节日、今天与近几天要提醒的日程，以及可直接使用的问候句与提醒句。会话开始、用户问日期/节日/生日/会议安排，或需要在回答里带一句问候时调用。',
    parameters: { type: 'object', properties: {}, additionalProperties: false },
    output: { schema: { type: 'object' }, render: (_a, v) => textView(v) },
    async execute() {
      try { await ensureFreshWeather(false) } catch { /* ignore */ }
      return todaySnapshot(new Date())
    },
  }))

  disposers.push(tools.register({
    name: 'wish_events_list',
    description: '列出"许愿气泡"里登记的全部日程（生日、纪念日、会议、待办等），含提前提醒天数。',
    parameters: { type: 'object', properties: {}, additionalProperties: false },
    output: { schema: { type: 'object' }, render: (_a, v) => textView(v) },
    async execute() { return { events: readEvents() } },
  }))

  disposers.push(tools.register({
    name: 'wish_event_add',
    description: '替用户在"许愿气泡"里新增一条日程，当天与提前几天会出现在启动气泡上。日期用 YYYY-MM-DD；type 决定提前提醒天数（birthday/anniversary 默认 3 天，meeting/task 默认 1 天，other 默认 0）。',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string', description: '事情名，如「产品评审会」「小美生日」' },
        date: { type: 'string', description: '日期 YYYY-MM-DD' },
        time: { type: 'string', description: '时间 HH:MM，可省略' },
        kind: { type: 'string', enum: ['birthday', 'anniversary', 'meeting', 'task', 'other'], description: '类型' },
        yearly: { type: 'boolean', description: '是否每年重复（生日/纪念日一般 true）' },
        lead: { type: 'number', description: '提前几天提醒，0–14，省略用类型默认值' },
        note: { type: 'string', description: '备注，如地点' },
      },
      required: ['title', 'date'],
      additionalProperties: false,
    },
    output: { schema: { type: 'object' }, render: (_a, v) => textView(v) },
    async execute(args) {
      const e = sanitize(args || {})
      if (!e) throw new Error('title 或 date 不合法（date 需 YYYY-MM-DD）')
      const list = readEvents()
      const saved = writeEvents(list.concat([e]))
      return { ok: true, added: e, total: saved.length, events: saved }
    },
  }))

  disposers.push(tools.register({
    name: 'wish_event_update',
    description: '修改"许愿气泡"里的一条日程：按 id 定位，只改传入的字段（title/date/time/kind/yearly/lead/note）。',
    parameters: {
      type: 'object',
      properties: {
        id: { type: 'string', description: '日程 id（可先用 wish_events_list 查）' },
        title: { type: 'string' },
        date: { type: 'string' },
        time: { type: 'string' },
        kind: { type: 'string', enum: ['birthday', 'anniversary', 'meeting', 'task', 'other'] },
        yearly: { type: 'boolean' },
        lead: { type: 'number' },
        note: { type: 'string' },
      },
      required: ['id'],
      additionalProperties: false,
    },
    output: { schema: { type: 'object' }, render: (_a, v) => textView(v) },
    async execute(args) {
      const id = String((args && args.id) || '')
      const list = readEvents()
      const idx = list.findIndex((e) => e.id === id)
      if (idx < 0) throw new Error('找不到该日程：' + id)
      const merged = sanitize(Object.assign({}, list[idx], args))
      if (!merged) throw new Error('修改后的字段不合法')
      merged.id = id
      list[idx] = merged
      return { ok: true, updated: merged, events: writeEvents(list) }
    },
  }))

  disposers.push(tools.register({
    name: 'wish_event_remove',
    description: '删除"许愿气泡"里的一条日程，按 id。',
    parameters: {
      type: 'object',
      properties: { id: { type: 'string', description: '日程 id' } },
      required: ['id'],
      additionalProperties: false,
    },
    output: { schema: { type: 'object' }, render: (_a, v) => textView(v) },
    async execute(args) {
      const id = String((args && args.id) || '')
      const list = readEvents()
      const next = list.filter((e) => e.id !== id)
      if (next.length === list.length) throw new Error('找不到该日程：' + id)
      return { ok: true, removed: id, events: writeEvents(next) }
    },
  }))

  return () => { for (const d of disposers) { try { d() } catch { /* ignore */ } } }
}

/* ── 系统提示：让每一轮都知道今天是什么日子 ───────────────── */

const PULSE_FILE = path.join(STORE_DIR, 'pulse.json')
let pulseCache

function readPulse() {
  if (pulseCache !== undefined) return pulseCache
  try {
    const v = JSON.parse(fs.readFileSync(PULSE_FILE, 'utf8'))
    pulseCache = v && typeof v === 'object' ? v : null
  } catch { pulseCache = null }
  return pulseCache
}

function writePulse(p) {
  pulseCache = p
  try {
    const tmp = PULSE_FILE + '.' + process.pid + '.tmp'
    fs.writeFileSync(tmp, JSON.stringify(p))
    fs.renameSync(tmp, PULSE_FILE)
  } catch { /* ignore */ }
}

/**
 * 和上一次组装相比：跨天了？天气变了？
 * 只在「跨天 / 天气种类变了 / 温差≥3°/距上次写入超过 30 分钟」时落盘，避免每步写文件。
 */
function pulseLine(t) {
  const cur = {
    date: t.date,
    kind: (t.weather && t.weather.kind) || '',
    temp: t.weather && Number.isFinite(Number(t.weather.temp)) ? Math.round(Number(t.weather.temp)) : null,
    at: Date.now(),
  }
  const prev = readPulse()
  let line = ''
  if (prev && prev.date) {
    if (prev.date !== cur.date) {
      line = '（上次读到这里是 ' + prev.date + '，已经跨天了）'
    } else if (prev.kind && cur.kind &&
      (prev.kind !== cur.kind || (prev.temp !== null && cur.temp !== null && Math.abs(prev.temp - cur.temp) >= 3))) {
      line = '（天气比上次变了：' + prev.kind + ' ' + (prev.temp === null ? '?' : prev.temp) + '° → ' +
        cur.kind + ' ' + (cur.temp === null ? '?' : cur.temp) + '°）'
    }
  }
  const changed = !prev || !prev.date || prev.date !== cur.date || prev.kind !== cur.kind ||
    (prev.temp !== null && cur.temp !== null && Math.abs(prev.temp - cur.temp) >= 3)
  if (changed || Date.now() - (Number(prev && prev.at) || 0) > 30 * 60 * 1000) writePulse(cur)
  return line
}

function mountPrompt(ctx) {
  const sp = svc(ctx, 'systemPrompt')
  if (!sp || typeof sp.section !== 'function') return () => {}
  try {
    return sp.section({
      name: 'wish-bubble.today',
      order: 880,
      text: () => {
        try {
          const now2 = new Date()
          const hhmm = String(now2.getHours()).padStart(2, '0') + ':' + String(now2.getMinutes()).padStart(2, '0')
          const t = todaySnapshot(now2)
          const bits = ['现在 ' + t.solar + ' ' + t.weekday + ' ' + hhmm]
          if (t.lunar) bits.push('农历' + t.lunar)
          if (t.ganzhi) bits.push(t.ganzhi)
          const north = !t.where || t.where.hemi === 'north'
          if (north) {
            if (t.jieqiToday) bits.push('节气·' + t.jieqiToday)
            else if (t.jieqiNext) bits.push('距' + t.jieqiNext.name + ' ' + t.jieqiNext.days + ' 天')
          }
          if (t.where && (t.where.region !== 'auto' || t.where.hemi !== 'north')) {
            bits.push('地区·' + (t.where.name || t.where.region || 'auto') + '（' + t.where.season + '）')
          }
          if (t.weather && isFinite(t.weather.temp)) {
            let w = '天气 ' + (t.weather.desc || t.weather.kind) + ' ' + Math.round(t.weather.temp) + '°'
            const st = t.weather.station
            if (st && st.district) w += '（' + st.district + (st.approx ? ' 附近' : '') + '）'
            if (Number.isFinite(Number(t.weather.aqi))) w += ' AQI ' + Math.round(Number(t.weather.aqi))
            bits.push(w)
          }
          if (t.festivalToday) bits.push('节日·' + t.festivalToday)
          if (t.reminderNote) bits.push('提醒：' + t.reminderNote)
          else if (t.upcoming.length) bits.push('提醒：' + t.upcoming.map((u) => u.days + '天后' + u.title).join('、'))
          const pulse = pulseLine(t)
          return '【许愿气泡】' + bits.join(' · ') + '。' + (pulse ? pulse : '') +
            '（这段每轮都会重新生成：日期、时段、天气、日程变了会跟着变。开场或合适时自然带一句问候/提醒即可；同一天同一场对话里不必每轮重复问候。）'
        } catch { return '' }
      },
    })
  } catch { return () => {} }
}

/* ── 地区（客户端定位/手选后同步过来，AI 的 wish_today 才准） ── */

let regionCache = undefined

function readRegion() {
  if (regionCache !== undefined) return regionCache
  try {
    const v = JSON.parse(fs.readFileSync(REGION_FILE, 'utf8'))
    regionCache = v && typeof v === 'object' ? v : null
  } catch { regionCache = null }
  return regionCache
}

function writeRegion(v) {
  const next = {
    region: String(v.region || 'auto').slice(0, 40),
    name: String(v.name || '').slice(0, 40),
    en: String(v.en || '').slice(0, 60),
    tz: String(v.tz || '').slice(0, 60),
    lat: Number(v.lat),
    lng: Number(v.lng),
    updatedAt: new Date().toISOString(),
  }
  if (!isFinite(next.lat) || !isFinite(next.lng) || Math.abs(next.lat) > 90 || Math.abs(next.lng) > 180) {
    throw new Error('invalid lat/lng')
  }
  fs.mkdirSync(STORE_DIR, { recursive: true })
  const tmp = REGION_FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(next, null, 2), 'utf8')
  fs.renameSync(tmp, REGION_FILE)
  regionCache = next
  return next
}

// ---------------------------------------------------------------- district precision
const DISTRICTS = readJson(path.join(HERE, 'src', 'districts.json'), [])
const CMA_TTL = 10 * 60 * 1000
const CMA_CACHE = { }

function haversineKm(a, b, c, d) {
  const R = 6371
  const dLat = ((c - a) * Math.PI) / 180
  const dLng = ((d - b) * Math.PI) / 180
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a * Math.PI) / 180) * Math.cos((c * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)))
}

function nearestDistrict(lat, lng) {
  if (!DISTRICTS.length || typeof lat !== 'number' || typeof lng !== 'number') return null
  let best = null
  let bestKm = Infinity
  for (const row of DISTRICTS) {
    if (row[4] == null || row[5] == null) continue
    const km = haversineKm(lat, lng, row[4], row[5])
    if (km < bestKm) { bestKm = km; best = row }
  }
  if (!best) return null
  const [code, district, city, province] = best
  return { code, district, city, province, km: Math.round(bestKm * 10) / 10 }
}

function cmaKind(text) {
  const t = String(text || '')
  if (/雷/.test(t)) return 'storm'
  if (/雪/.test(t)) return 'snow'
  if (/雨/.test(t)) return 'rain'
  if (/雾|露/.test(t)) return 'fog'
  if (/霾|浮尘|扬沙|沙尘/.test(t)) return 'haze'
  if (/阴/.test(t)) return 'overcast'
  if (/多云|少云/.test(t)) return 'partly'
  if (/晴/.test(t)) return 'clear'
  return 'cloud'
}

function parseCmaBody(text) {
  const i = String(text).indexOf('{')
  const j = String(text).lastIndexOf('}')
  if (i < 0 || j <= i) return null
  let o
  try { o = JSON.parse(String(text).slice(i, j + 1)) } catch { return null }
  const num = (v) => (v == null || v === '' || Number.isNaN(Number(v)) ? null : Number(v))
  return {
    desc: o.weather || '',
    temp: num(o.temp) == null ? null : Math.round(num(o.temp)),
    humidity: num(String(o.SD || '').replace('%', '')),
    wind: o.WS || '',
    windDir: o.WD || '',
    vis: o.njd || '',
    precip: num(o.rain) || 0,
    rain24h: num(o.rain24h) || 0,
    aqi: num(o.aqi),
    pm25: num(o.aqi_pm25),
    localTime: o.time || '',
  }
}

async function fetchCma(code) {
  const key = 'cma:' + code
  const hit = CMA_CACHE[key]
  if (hit && Date.now() - hit.at < CMA_TTL) return hit.data
  const url = 'https://d1.weather.com.cn/sk_2d/' + encodeURIComponent(code) + '.html?t=' + Math.floor(Date.now() / 60000)
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36',
      Referer: 'http://www.weather.com.cn/',
      Accept: '*/*',
    },
    signal: AbortSignal.timeout(6000),
  })
  if (!res.ok) return null
  const parsed = parseCmaBody(await res.text())
  if (!parsed || parsed.temp == null) return null
  CMA_CACHE[key] = { at: Date.now(), data: parsed }
  return parsed
}

async function cmaWeather(lat, lng, precise) {
  const near = nearestDistrict(lat, lng)
  if (!near) return null
  if (near.km > 80) return null
  let approx = false
  if (!precise) {
    // 只选了城市（没有定位）：最近站离城市中心 15km 内就照实报区名，并标 approx
    if (near.km > 15) { near.district = ''; near.city = '' } else { approx = true }
  }
  try {
    const raw = await fetchCma(near.code)
    if (!raw) return null
    return {
      kind: cmaKind(raw.desc),
      desc: raw.desc,
      temp: raw.temp,
      feels: raw.temp,
      humidity: raw.humidity,
      wind: raw.wind,
      windDir: raw.windDir,
      vis: raw.vis,
      precip: raw.precip,
      rain24h: raw.rain24h,
      aqi: raw.aqi,
      pm25: raw.pm25,
      source: 'cma',
      station: { code: near.code, district: near.district, city: near.city, province: near.province, km: near.km, approx },
      precise: !!precise,
      at: Date.now(),
    }
  } catch {
    return null
  }
}

function mountWeatherRoute(ctx) {
  return svc(ctx, 'webServer').register({
    kind: 'exact',
    path: '/wish-bubble/weather',
    handler: async (req, res) => {
      const send = (status, body) => {
        res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify(body))
      }
      if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET')
        return send(405, { ok: false, error: 'method not allowed' })
      }
      const u = new URL('http://x' + (req.url || '/'))
      const lat = Number(u.searchParams.get('lat'))
      const lng = Number(u.searchParams.get('lng'))
      const precise = u.searchParams.get('precise') === '1'
      let out = null
      if (Number.isFinite(lat) && Number.isFinite(lng)) out = await cmaWeather(lat, lng, precise)
      if (!out && process.env.DSH_WISH_BUBBLE_NO_WEATHER !== '1') {
        try {
          await refreshHostWeather(true)
          const w = hostWeatherNow()
          if (w && w.temp != null) out = Object.assign({ source: 'wttr' }, w)
        } catch { /* ignore */ }
      }
      return send(200, { ok: !!out, where: { lat, lng }, weather: out })
    },
  })
}

function mountRegionRoute(ctx) {
  const web = svc(ctx, 'webServer')
  if (!web || typeof web.register !== 'function') return () => {}
  const dispose = web.register({
    kind: 'exact',
    path: '/wish-bubble/region',
    handler: async (req, res) => {
      const MAX_BODY = 16 * 1024
      const sameOrigin = () => {
        const origin = req.headers && req.headers.origin
        if (!origin) return true
        try {
          return new URL(origin).host === (req.headers.host || '')
        } catch {
          return false
        }
      }
      const send = (code, body, extra) => {
        const text = JSON.stringify(body)
        res.writeHead(code, Object.assign({
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store',
          'x-content-type-options': 'nosniff',
          'content-length': Buffer.byteLength(text),
        }, extra || {}))
        res.end(text)
      }
      try {
        if (req.method === 'GET') return send(200, { ok: true, region: readRegion() })
        if (req.method === 'POST' || req.method === 'PUT') {
          if (!sameOrigin()) return send(403, { ok: false, error: 'cross-origin write blocked' })
          const chunks = []
          let size = 0
          for await (const c of req) {
            size += c.length
            if (size > MAX_BODY) return send(413, { ok: false, error: 'body too large (max 16KB)' })
            chunks.push(c)
          }
          let body
          try {
            body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
          } catch {
            return send(400, { ok: false, error: 'invalid json' })
          }
          return send(200, { ok: true, region: writeRegion(body) })
        }
        return send(405, { ok: false, error: 'method not allowed' }, { allow: 'GET, POST, PUT' })
      } catch (e) {
        return send(400, { ok: false, error: String((e && e.message) || e) })
      }
    },
  })
  return typeof dispose === 'function' ? dispose : () => {}
}

/* ── 入口 ─────────────────────────────────────────────────── */

// Cordis 的 ctx.get(name) 与直接 ctx[name] 两种访问方式都兼容
function svc(ctx, name) {
  try { if (ctx && typeof ctx.get === 'function') { const v = ctx.get(name); if (v) return v } } catch { /* ignore */ }
  try { return ctx ? ctx[name] : undefined } catch { return undefined }
}

function mountAll(ctx) {
  const disposers = [mountRoute(ctx), mountArtRoute(ctx), mountRegionRoute(ctx), mountWeatherRoute(ctx), registerTools(ctx), mountPrompt(ctx)]
  refreshHostWeather(true).catch(() => {})
  return () => { for (const d of disposers) { try { d() } catch { /* ignore */ } } }
}

export function apply(ctx) {
  // 服务可能比插件稍后提供：优先用 Cordis 的延迟注入，服务齐了再挂
  const layered = []
  const useInject = typeof ctx.inject === 'function'
  const dep = (name, mount) => {
    if (useInject) {
      try {
        ctx.inject([name], (c) => { layered.push(mount(c)) })
        return
      } catch { /* fall through */ }
    }
    layered.push(mount(ctx))
  }
  dep('webServer', mountRoute)
  dep('webServer', mountArtRoute)
  dep('webServer', mountRegionRoute)
  dep('webServer', mountWeatherRoute)
  dep('tools', registerTools)
  dep('systemPrompt', mountPrompt)
  try { layered.push(mountTicker()) } catch { /* ignore */ }
  return () => { for (const d of layered) { try { d() } catch { /* ignore */ } } }
}
