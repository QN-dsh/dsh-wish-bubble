/* ═══════════ 通用小工具 / 常量 ═══════════ */

var LS_ID = 'dsh.wish-bubble.identity'      // 身份卡持久化键（可被外部读写）
var LS_BEHAVIOR = 'dsh.wish-bubble.behavior' // 开关：自动弹出 / 浮动入口

var JIEQI = ['小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至',
  '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至']

var SEASON_CN = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' }

// 一天里的问候语：按小时切
function timeGreeting(hour) {
  if (hour >= 0 && hour < 5) return '夜深了'
  if (hour < 9) return '早上好'
  if (hour < 11) return '上午好'
  if (hour < 13) return '中午好'
  if (hour < 17) return '下午好'
  if (hour < 19) return '傍晚好'
  if (hour < 23) return '晚上好'
  return '夜深了'
}

// 一天四段：祝福语跟着时段走（清晨 / 午后 / 傍晚 / 深夜）
var SLOT_RANGES = [
  { key: 'morning', from: 5, to: 10 },
  { key: 'afternoon', from: 11, to: 16 },
  { key: 'evening', from: 17, to: 21 },
  { key: 'night', from: 22, to: 4 },
]

function slotOf(hour) {
  for (var i = 0; i < SLOT_RANGES.length; i++) {
    var r = SLOT_RANGES[i]
    if (r.from <= r.to) {
      if (hour >= r.from && hour <= r.to) return r.key
    } else if (hour >= r.from || hour <= r.to) return r.key
  }
  return 'night'
}

var SLOT_LABEL = { morning: '清早', afternoon: '午后', evening: '傍晚', night: '深夜' }

function pad2(n) { return n < 10 ? '0' + n : '' + n }

function dayKey(d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate())
}

// 只按「本地日的 0 点」比较，避开夏令时/时分秒
function midnight(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() }

function daysBetween(a, b) { return Math.round((midnight(b) - midnight(a)) / 86400000) }

function mdCode(d) { return (d.getMonth() + 1) * 100 + d.getDate() }

function hashStr(s) {
  var h = 2166136261
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}

// 小而稳的伪随机（同一天同一身份 → 同一支「今日签」）
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    var t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function clamp(n, lo, hi) { return n < lo ? lo : n > hi ? hi : n }

function lsGet(key) {
  try { return window.localStorage.getItem(key) } catch (e) { return null }
}
function lsSet(key, val) {
  try {
    if (val == null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, val)
    return true
  } catch (e) { return false }
}
function lsJSON(key, fallback) {
  var raw = lsGet(key)
  if (!raw) return fallback
  try { var v = JSON.parse(raw); return v && typeof v === 'object' ? v : fallback } catch (e) { return fallback }
}

/* ── 身份卡 ───────────────────────────────────────────────
   默认是「朋友」；可在气泡里的身份卡页修改，也可在控制台读写：
     JSON.parse(localStorage['dsh.wish-bubble.identity'])
     __dshWishBubble.getIdentity() / setIdentity({...}) / openIdentity()
   字段：name 称呼 · title 身份 · avatar 头像(1–2 字或一个 emoji) · motto 一句签名
──────────────────────────────────────────────────────────── */

var DEFAULT_IDENTITY = {
  name: '朋友',
  title: '掌舵人',
  avatar: '🧭',
  motto: '把想做的事，做成正在做的事。',
}

function sanitizeIdentity(raw) {
  var src = raw && typeof raw === 'object' ? raw : {}
  var out = {}
  out.name = String(src.name == null ? '' : src.name).trim().slice(0, 12) || DEFAULT_IDENTITY.name
  out.title = String(src.title == null ? '' : src.title).trim().slice(0, 16) || DEFAULT_IDENTITY.title
  var av = String(src.avatar == null ? '' : src.avatar).trim()
  // 头像可以是 1–2 字 / emoji，也可以是上传后压成的 data:image/... base64（≤120KB 字符）
  if (av.slice(0, 11) === 'data:image/') {
    out.avatar = av.length <= 120000 ? av : DEFAULT_IDENTITY.avatar
  } else {
    out.avatar = av.slice(0, 4) || DEFAULT_IDENTITY.avatar
  }
  out.motto = String(src.motto == null ? '' : src.motto).trim().slice(0, 40) || DEFAULT_IDENTITY.motto
  return out
}

function loadIdentity() {
  var base = UI_LANG === 'en' ? DEFAULT_IDENTITY_EN : DEFAULT_IDENTITY
  return sanitizeIdentity(Object.assign({}, base, lsJSON(LS_ID, null)))
}
function saveIdentity(id) {
  var clean = sanitizeIdentity(id)
  return lsSet(LS_ID, JSON.stringify(clean))
}
function loadBehavior() {
  return Object.assign({ autoShow: true, showOrb: true }, lsJSON(LS_BEHAVIOR, null))
}

/* ── 农历显示 ─────────────────────────────────────────────── */

var LUNAR_MONTH_CN = ['', '正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月']
var LUNAR_DAY_CN = ['', '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十']
