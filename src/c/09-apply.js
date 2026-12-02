/* ═══════════ 状态机 + 插件接口 ═══════════ */

var EVENTS_URL = '/wish-bubble/events'

// —— 与 Host 半边共享同一份日程文件；预览环境没有宿主，静默回落 localStorage ——
function pullEventsFromHost() {
  if (typeof fetch !== 'function') return
  try {
    fetch(EVENTS_URL, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null })
      .then(function (data) {
        if (!data || !data.events) return
        ui.events = cleanEvents(data.events)
        saveEvents(ui.events)
        ui.emit()
      })
      .catch(function () {})
  } catch (e) {}
}

function pushEventsToHost(list) {
  if (typeof fetch !== 'function') return
  try {
    fetch(EVENTS_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ events: list }),
    }).catch(function () {})
  } catch (e) {}
}

function syncWeather() {
  if (weatherFresh()) return
  try {
    refreshWeather().then(function () { ui.set({ tick: ui.tick + 1 }) })
  } catch (e) {}
}

var ui = {
  phase: 'closed',      // closed | greet | fortune | identity
  closing: false,
  fortune: null,
  drewToday: false,
  tone: 'light',
  tick: 0,
  shown: false,
  identity: loadIdentity(),
  behavior: loadBehavior(),
  events: loadEvents(),
  notice: null,         // 存储失败等提示文案（null = 不显示）
  lang: UI_LANG,
  region: regionPref(),
  listeners: [],

  sub: function (fn) {
    ui.listeners.push(fn)
    return function () { ui.listeners = ui.listeners.filter(function (f) { return f !== fn }) }
  },
  emit: function () {
    var ls = ui.listeners.slice()
    for (var i = 0; i < ls.length; i++) { try { ls[i]() } catch (e) {} }
  },
  set: function (patch) {
    var prevPhase = ui.phase
    for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) ui[k] = patch[k]
    // 切换页面时清掉上一条提示（同一次 patch 里显式给了 notice 就不清）
    if (patch.phase && patch.phase !== prevPhase && !Object.prototype.hasOwnProperty.call(patch, 'notice')) ui.notice = null
    ui.emit()
  },

  open: function () {
    ui.shown = true
    ui.set({
      phase: 'greet',
      closing: false,
      notice: null,
      fortune: dailyFortune(new Date(), ui.identity),
      drewToday: false,
      tick: ui.tick + 1,
    })
    syncWeather()
  },
  close: function () {
    if (ui.phase === 'closed') return
    ui.set({ closing: true, notice: null })
    window.setTimeout(function () { ui.set({ phase: 'closed', closing: false, notice: null }) }, CLOSE_MS)
  },
  // 摇签：先摇筒，再落签
  draw: function () {
    if (ui.shakeTimer) window.clearTimeout(ui.shakeTimer)
    var reuseToday = !ui.drewToday && ui.phase !== 'fortune'
    var next = reuseToday ? ui.fortune : null
    ui.set({ phase: 'fortune', closing: false, fortune: null })
    ui.shakeTimer = window.setTimeout(function () {
      ui.shakeTimer = null
      if (ui.phase !== 'fortune') return
      ui.drewToday = true
      ui.set({ fortune: next || randomFortune(ui.fortune ? ui.fortune.id : null) })
    }, SHAKE_MS)
  },
  redraw: function () {
    if (ui.shakeTimer) window.clearTimeout(ui.shakeTimer)
    ui.set({ fortune: null })
    ui.shakeTimer = window.setTimeout(function () {
      ui.shakeTimer = null
      if (ui.phase !== 'fortune') return
      ui.set({ fortune: randomFortune(null) })
    }, SHAKE_MS)
  },
  openIdentity: function () { ui.set({ phase: 'identity', closing: false }) },
  openEvents: function () { ui.set({ phase: 'events', closing: false }) },
  saveEventsList: function (list) {
    var clean = cleanEvents(list)
    var ok = saveEvents(clean)
    ui.events = clean
    pushEventsToHost(clean)
    ui.set({ notice: ok ? null : T('notice.quota') })
    return ok
  },
  saveIdentity: function (id) {
    var clean = sanitizeIdentity(id)
    var ok = saveIdentity(clean)
    if (ok) ui.identity = clean
    ui.set({ notice: ok ? null : T('notice.quota') })
    return ok
  },
  saveBehavior: function (b) {
    ui.behavior = Object.assign({ autoShow: true, showOrb: true }, b)
    lsSet(LS_BEHAVIOR, JSON.stringify(ui.behavior))
    ui.emit()
  },
  saveLang: function (v) {
    var l = setUiLang(v)
    ui.lang = l
    ui.set({ lang: l })
  },
  saveRegion: function (v) {
    var pref = v || 'auto'
    lsSet(LS_REGION, pref)
    var geo = regionGeo()
    syncRegionToHost({
      region: pref, name: geo.name, en: geo.en, tz: geo.tz, lat: geo.lat, lng: geo.lng,
    })
    ui.region = pref
    ui.set({ region: pref })
  },
}

/* 控制台 / 其他插件可以这样拿：window.__dshWishBubble */
if (!window.__dshWishBubble) {
  window.__dshWishBubble = {
    version: '0.4.2',
    open: function () { ui.open() },
    close: function () { ui.close() },
    openIdentity: function () { ui.openIdentity() },
    openFortune: function () { ui.draw() },
    openEvents: function () { ui.openEvents() },
    getEvents: function () {
      return ui.events.map(function (e) { return Object.assign({}, e) })
    },
    addEvent: function (e) {
      ui.saveEventsList(ui.events.concat([e]))
      return ui.events.slice()
    },
    updateEvent: function (e) {
      ui.saveEventsList(ui.events.map(function (x) { return (e && x.id === e.id) ? e : x }))
      return ui.events.slice()
    },
    removeEvent: function (id) {
      ui.saveEventsList(ui.events.filter(function (e) { return e.id !== id }))
      return ui.events.slice()
    },
    eventsForToday: function () { return eventsOn(ui.events, new Date()) },
    eventsUpcoming: function (days) {
      var d = typeof days === 'number' ? days : 7
      return upcomingEvents(ui.events, new Date()).filter(function (u) { return u.days <= d })
    },
    syncEvents: function () { pullEventsFromHost(); return ui.events.length },
    getIdentity: function () { return Object.assign({}, ui.identity) },
    setIdentity: function (id) { ui.saveIdentity(id); return Object.assign({}, ui.identity) },
    resetIdentity: function () { ui.saveIdentity(Object.assign({}, DEFAULT_IDENTITY)); return Object.assign({}, ui.identity) },
    getBehavior: function () { return Object.assign({}, ui.behavior) },
    setBehavior: function (b) { ui.saveBehavior(b) },
    today: function () { return resolveDay(new Date(), ui.events) },
    drawFortune: function () { return randomFortune(null) },
    getRegion: function () { return regionPref() },
    setRegion: function (v) { ui.saveRegion(v) },
    where: function () { return regionGeo() },
    getWeather: function () { return weatherNow() },
    refreshWeather: function () { return refreshWeather() },
    state: function () {
      return {
        phase: ui.phase, shown: ui.shown, tone: ui.tone,
        region: regionPref(), where: regionGeo(),
        identity: Object.assign({}, ui.identity),
        behavior: Object.assign({}, ui.behavior),
        events: ui.events.length,
        today: eventsOn(ui.events, new Date()).length,
        weather: weatherNow(),
      }
    },
    storageKey: LS_ID,
  }
}

// 启动时向宿主要一次「有哪些专属图」，拿到后触发一次重渲染。
// 把地区同步给宿主（AI 的 wish_today 也就准了）；失败静默，纯前端照样能跑
function syncRegionToHost(payload) {
  try {
    if (typeof fetch !== 'function') return
    fetch('/wish-bubble/region', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload || {}),
    }).catch(function () { /* 预览环境没有宿主路由 */ })
  } catch (e) { /* ignore */ }
}

function loadRemoteArt() {
  var url = EVENTS_URL.replace(/\/events$/, '/art.json')
  try {
    fetch(url, { cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null })
      .then(function (j) {
        if (!j) return
        var map = {}
        ;['jieqi', 'fest'].forEach(function (g) {
          ;(j[g] || []).forEach(function (n) { map[g + '/' + n] = true })
        })
        REMOTE_ART = map
        ui.set({ artTick: Date.now() })
      })
      .catch(function () { /* 宿主没这个路由：保持季节图 */ })
  } catch (e) { /* ignore */ }
}

return {
  inject: ['slots'],
  apply: function (ctx) {
    var mount = function () {
      var run = function () {
        if (typeof console !== 'undefined' && console.info) console.info('[dsh-wish-bubble] v0.1.0 已挂载到 shell.overlay')
        return ctx.slots.inject('shell.overlay', function () {
          return ctx.slots.register({ name: 'shell.overlay', id: 'wish-bubble', order: 80 }, WishBubble)
        })
      }
      // 旧版宿主没有 shell.overlay 时安静降级，不要拖垮整个客户端加载
      try { return run() } catch (e) {
        if (typeof console !== 'undefined' && console.warn) console.warn('[dsh-wish-bubble] 挂载失败：', e)
        return function () {}
      }
    }
    if (typeof ctx.effect === 'function') ctx.effect(mount)
    else mount()
    try { pullEventsFromHost() } catch (e) {}
    try { loadRemoteArt() } catch (e) {}
    try { syncWeather() } catch (e) {}
  },
}
