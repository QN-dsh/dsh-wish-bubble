/* ═══════════ 自定义日程：生日 / 纪念日 / 会议 / 待办 / 其它 ═══════════ */

var LS_EVENTS = 'dsh.wish-bubble.events'
var MAX_EVENTS = 60

var EVENT_KINDS = {
  birthday: { label: '生日', icon: '🎂', accent: '#c9617d', hello: '生日快乐', lead: 3 },
  anniversary: { label: '纪念日', icon: '💐', accent: '#b8863f', hello: '', lead: 3 },
  meeting: { label: '会议', icon: '📅', accent: '#4b7fb8', hello: '', lead: 1 },
  task: { label: '待办', icon: '✅', accent: '#3f8f6b', hello: '', lead: 1 },
  other: { label: '日程', icon: '✨', accent: '#7d6bc4', hello: '', lead: 0 },
}
var EVENT_ORDER = ['birthday', 'anniversary', 'meeting', 'task', 'other']
var EVENT_FALLBACK = { line: '今天有一件事，被你自己记了下来。', bless: '做完它，今天就算没白过。' }
var EVENT_FALLBACK_EN = { line: 'You wrote a small thing down for today.', bless: 'Do it, and today counts.' }

function eventKind(k) { return EVENT_KINDS[k] || EVENT_KINDS.other }

function sanitizeEvent(e) {
  if (!e || typeof e !== 'object') return null
  var date = String(e.date || '').slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  var time = String(e.time || '').slice(0, 5)
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) time = ''
  var kind = EVENT_KINDS[e.kind] ? e.kind : 'other'
  var title = String(e.title || '').replace(/\s+/g, ' ').trim().slice(0, 24)
  var leadRaw = (e.lead === undefined || e.lead === null || e.lead === '') ? eventKind(kind).lead : Number(e.lead)
  var lead = isFinite(leadRaw) ? Math.max(0, Math.min(14, Math.round(leadRaw))) : eventKind(kind).lead
  return {
    id: String(e.id || ('e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6))),
    title: title || eventKind(kind).label,
    date: date,
    time: time,
    yearly: typeof e.yearly === 'boolean' ? e.yearly : (kind === 'birthday' || kind === 'anniversary'),
    lead: lead,
    kind: kind,
    note: String(e.note || '').trim().slice(0, 60),
  }
}

function loadEvents() {
  var raw = lsGet(LS_EVENTS)
  if (!raw) return []
  try {
    var arr = JSON.parse(raw)
    if (!Array.isArray(arr)) return []
    return arr.map(sanitizeEvent).filter(Boolean).slice(0, MAX_EVENTS)
  } catch (err) { return [] }
}

function cleanEvents(list) {
  return (list || []).map(sanitizeEvent).filter(Boolean).slice(0, MAX_EVENTS)
}

// 返回 true = 已写入；false = localStorage 写失败（如配额不足）
function saveEvents(list) {
  return lsSet(LS_EVENTS, JSON.stringify(cleanEvents(list)))
}

// 今天命中的日程：每年重复只看「月-日」，单次看完整日期
function eventsOn(list, date) {
  if (!list || !list.length) return []
  var md = pad2(date.getMonth() + 1) + '-' + pad2(date.getDate())
  var full = dayKey(date)
  return list.filter(function (e) {
    return e.yearly ? e.date.slice(5) === md : e.date === full
  }).sort(function (a, b) {
    if (a.time && b.time) return a.time < b.time ? -1 : a.time > b.time ? 1 : 0
    if (a.time) return -1
    if (b.time) return 1
    return EVENT_ORDER.indexOf(a.kind) - EVENT_ORDER.indexOf(b.kind)
  })
}

// 距离下一个「月-日」或那天还有几天
function daysUntil(e, date) {
  var today = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  if (e.yearly) {
    var mm = Number(e.date.slice(5, 7)), dd = Number(e.date.slice(8, 10))
    var t = new Date(today.getFullYear(), mm - 1, dd)
    if (t < today) t = new Date(today.getFullYear() + 1, mm - 1, dd)
    return Math.round((t - today) / 86400000)
  }
  var parts = e.date.split('-')
  var d2 = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
  return Math.round((d2 - today) / 86400000)
}

// 提前提醒：0 < 天数 <= 该条的 lead
function upcomingEvents(list, date) {
  if (!list || !list.length) return []
  var out = []
  for (var i = 0; i < list.length; i++) {
    var e = list[i]
    var d = daysUntil(e, date)
    var lead = typeof e.lead === 'number' ? e.lead : eventKind(e.kind).lead || 0
    if (d > 0 && d <= lead) out.push({ event: e, days: d })
  }
  out.sort(function (a, b) { return a.days - b.days })
  return out
}

function eventBless(e, date) {
  var seed = hashStr(dayKey(date) + '#' + e.id)
  if (UI_LANG === 'en') {
    var enPool = EN.eventbless && EN.eventbless[e.kind]
    var enRow = enPool && enPool.length ? enPool[seed % enPool.length] : null
    if (enRow) return enRow
  }
  var pool = EVENTBLESS && EVENTBLESS[e.kind]
  if (pool && pool.length) return pool[seed % pool.length]
  return UI_LANG === 'en' ? EVENT_FALLBACK_EN : EVENT_FALLBACK
}

function eventWhen(e) {
  var mm = String(Number(e.date.slice(5, 7)))
  var dd = String(Number(e.date.slice(8, 10)))
  if (UI_LANG === 'en') {
    var de = MONTH_EN[Number(e.date.slice(5, 7)) - 1] + ' ' + dd + (e.yearly ? '' : ', ' + e.date.slice(0, 4))
    return (e.time ? e.time + ' · ' : '') + de + (e.yearly ? ' · ' + T('ev.yearlyText') : '')
  }
  var d = mm + '月' + dd + '日'
  if (!e.yearly) d = e.date.slice(0, 4) + '年' + d
  return (e.time ? e.time + ' · ' : '') + d + (e.yearly ? ' · 每年' : '')
}

// 当天的卡片数据：日历解析结果 + 自定义日程叠加（日程优先）
function resolveDay(date, events) {
  var m = resolveMoment(date)
  var ahead = upcomingEvents(events, date)
  var list = eventsOn(events, date)
  if (!list.length) {
    if (!ahead.length) return m
    var only = {}
    for (var k0 in m) if (Object.prototype.hasOwnProperty.call(m, k0)) only[k0] = m[k0]
    only.ahead = ahead
    return only
  }
  var main = list[0]
  var k = eventKind(main.kind)
  var b = eventBless(main, date)
  var out = {}
  for (var key in m) if (Object.prototype.hasOwnProperty.call(m, key)) out[key] = m[key]
  out.kind = 'event'
  out.calKind = m.kind
  out.calName = m.name
  out.event = main
  out.events = list
  out.eventKind = k
  out.eventKindKey = main.kind
  out.chip = kindLabel(main.kind)
  out.name = (main.title || kindLabel(main.kind)) + (list.length > 1 ? (UI_LANG === 'en' ? ' +' + (list.length - 1) : ' 等 ' + list.length + ' 项') : '')
  out.hello = main.kind === 'birthday' ? T('hello.birthday') : ''
  out.line = b.line
  out.bless = b.bless
  out.note = main.note || ''
  out.ahead = ahead
  out.theme = {
    from: m.theme.from, to: m.theme.to, motif: m.theme.motif,
    ink: m.theme.ink, accent: k.accent || m.theme.accent,
  }
  return out
}
