/**
 * 宿主半边（index.js）的离线冒烟测试。
 *
 * 不启动真实 DSH：用假 ctx 收集 tools / webServer / systemPrompt 的注册，
 * 再用一个与 dsh-host-webserver 语义一致的分发器（exact 优先，然后最长前缀，
 * 前缀匹配要求 url === path 或 url.startsWith(path + '/')）来打路由。
 *
 * 运行：node test/host.test.mjs
 */

import { Readable } from 'node:stream'
import os from 'node:os'
import path from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const TMP_STORE = path.join(os.tmpdir(), 'dsh-wish-bubble-test-' + process.pid + '.json')
process.env.DSH_WISH_BUBBLE_STORE = TMP_STORE
process.env.DSH_WISH_BUBBLE_NO_WEATHER = '1'   // 测试不联网
try { fs.rmSync(TMP_STORE, { force: true }) } catch { /* ignore */ }

const { apply } = await import('../index.js')

/* ── 假 ctx ─────────────────────────────────────────────── */

const tools = []
const routes = []
const sections = []

const svc = {
  tools: { register: (def) => { tools.push(def); return () => {} } },
  webServer: { register: (route) => { routes.push(route); return () => {} } },
  systemPrompt: { section: (sec) => { sections.push(sec); return () => {} } },
}

const ctx = {
  get: (name) => svc[name],
  inject(names, cb) { cb(ctx); return () => {} },
  effect(fn) { return fn() },
  on() { return () => {} },
}

const dispose = apply(ctx)
assert.equal(typeof dispose, 'function', 'apply 要返回清理函数')

/* ── 路由分发器（与真实实现同语义） ─────────────────────── */

function dispatch(url, { method = 'GET', headers = {}, body = null } = {}) {
  const pathname = url.split('?')[0]
  const exact = routes.find((r) => r.kind === 'exact' && r.path === pathname)
  let route = exact
  if (!route) {
    const prefixes = routes
      .filter((r) => r.kind === 'prefix')
      .sort((a, b) => b.path.length - a.path.length)
    for (const p of prefixes) {
      if (pathname === p.path || pathname.startsWith(p.path + '/')) { route = p; break }
    }
  }
  if (!route) return Promise.resolve({ code: 404, body: '', headers: {} })

  const chunks = []
  const req = Readable.from(body == null ? [] : [Buffer.isBuffer(body) ? body : Buffer.from(body)])
  req.method = method
  req.url = url
  req.headers = headers

  return new Promise((resolve) => {
    const res = {
      statusCode: 200,
      headers: {},
      setHeader(k, v) { this.headers[String(k).toLowerCase()] = v },
      getHeader(k) { return this.headers[String(k).toLowerCase()] },
      writeHead(code, hdrs) { this.statusCode = code; this.headers = Object.assign(this.headers, hdrs || {}) },
      end(buf) { resolve({ code: this.statusCode, body: buf == null ? '' : String(buf), headers: this.headers || {} }) },
    }
    Promise.resolve(route.handler(req, res)).catch((e) => resolve({ code: 500, body: String(e), headers: {} }))
  })
}

/* ── 断言：注册项 ───────────────────────────────────────── */

const toolNames = tools.map((t) => t.name).sort()
assert.deepEqual(toolNames, [
  'wish_event_add', 'wish_event_remove', 'wish_event_update', 'wish_events_list', 'wish_today',
])
for (const t of tools) {
  assert.ok(t.description && t.description.length > 8, t.name + ' 缺少 description')
  assert.equal(typeof t.parameters, 'object', t.name + ' 缺少 parameters schema')
  assert.equal(typeof t.execute, 'function', t.name + ' 缺少 execute')
  assert.equal(typeof t.output?.render, 'function', t.name + ' 缺少 output.render')
}

const exactPaths = routes.filter((r) => r.kind === 'exact').map((r) => r.path).sort()
assert.deepEqual(exactPaths, ['/wish-bubble/art.json', '/wish-bubble/events', '/wish-bubble/region', '/wish-bubble/weather'])
assert.deepEqual(routes.filter((r) => r.kind === 'prefix').map((r) => r.path), ['/wish-bubble/art'],
  '前缀路由必须是 /wish-bubble/art（末尾不能带 /）')

assert.equal(sections.length, 1)
assert.equal(sections[0].name, 'wish-bubble.today')
assert.equal(sections[0].order, 880)
const promptText = typeof sections[0].text === 'function' ? sections[0].text() : sections[0].text
assert.ok(promptText.includes('现在') || promptText.includes('今天'), '系统提示段要包含当前日期')

/* ── 断言：wish_today ───────────────────────────────────── */

const today = await tools.find((t) => t.name === 'wish_today').execute({}, {})
assert.ok('weather' in today, 'wish_today 应带 weather 字段（离线可为 null）')
for (const key of ['date', 'weekday', 'lunar', 'ganzhi', 'season', 'slot', 'jieqiNext', 'festivalNext']) {
  assert.ok(key in today, 'wish_today 缺少字段 ' + key)
}
assert.match(today.date, /^\d{4}-\d{2}-\d{2}$/)

/* ── 断言：events 路由 ──────────────────────────────────── */

let r = await dispatch('/wish-bubble/events')
assert.equal(r.code, 200)
assert.ok(Array.isArray(JSON.parse(r.body).events))

// 跨站写入被拒
r = await dispatch('/wish-bubble/events', {
  method: 'POST',
  headers: { origin: 'https://evil.example', host: '127.0.0.1:1234' },
  body: JSON.stringify({ events: [] }),
})
assert.equal(r.code, 403)

// 非法 JSON
r = await dispatch('/wish-bubble/events', {
  method: 'POST', headers: { host: '127.0.0.1:1234' }, body: '{oops',
})
assert.equal(r.code, 400)

// 超大 body
r = await dispatch('/wish-bubble/events', {
  method: 'POST', headers: { host: '127.0.0.1:1234' }, body: 'x'.repeat(300 * 1024),
})
assert.equal(r.code, 413)

// 同源写入 → 落盘 → 再读回
const sample = [
  { title: '验收会', date: '2026-12-05', time: '15:00', kind: 'meeting', lead: 2 },
  { title: '生日', date: '1990-06-01', kind: 'birthday', yearly: true },
]
r = await dispatch('/wish-bubble/events', {
  method: 'POST', headers: { host: '127.0.0.1:1234' }, body: JSON.stringify({ events: sample }),
})
assert.equal(r.code, 200)
const saved = JSON.parse(r.body).events
assert.equal(saved.length, 2)
assert.equal(saved[0].title, '验收会')
assert.equal(saved[0].lead, 2)
assert.equal(saved[1].yearly, true)
assert.ok(fs.existsSync(TMP_STORE), '数据文件应写进 DSH_WISH_BUBBLE_STORE')

r = await dispatch('/wish-bubble/events')
assert.equal(JSON.parse(r.body).events.length, 2)

// 405
r = await dispatch('/wish-bubble/events', { method: 'DELETE' })
assert.equal(r.code, 405)
assert.equal(JSON.parse(r.body).ok, false)

/* ── 断言：art 路由 ────────────────────────────────────── */

r = await dispatch('/wish-bubble/art.json')
assert.equal(r.code, 200)
const artList = JSON.parse(r.body)
assert.ok(artList.jieqi.includes('冬至'), 'art.json 应包含节气图')
assert.ok(artList.fest.includes('中秋节'), 'art.json 应包含节日图')
assert.equal(artList.jieqi.length, 24)
assert.equal(artList.fest.length, 29)

r = await dispatch('/wish-bubble/art/fest/' + encodeURIComponent('中秋节') + '.webp')
assert.equal(r.code, 200)
assert.ok(r.body.length > 1000, '图片应有内容')

// 目录穿越 / 越界 / 缺图
for (const bad of [
  '/wish-bubble/art/..%2F..%2Fpackage.json',
  '/wish-bubble/art/jieqi/%2e%2e%2f%2e%2e%2fpackage.json',
  '/wish-bubble/art/other/冬至.webp',
  '/wish-bubble/art/jieqi/不存在.webp',
]) {
  r = await dispatch(bad)
  assert.equal(r.code, 404, '应 404: ' + bad)
}

/* ── 断言：region 路由（客户端把定位/手选城市同步给宿主） ── */

r = await dispatch('/wish-bubble/region')
assert.equal(r.code, 200)
assert.equal(JSON.parse(r.body).ok, true)

r = await dispatch('/wish-bubble/region', {
  method: 'POST',
  headers: { host: '127.0.0.1:1234' },
  body: JSON.stringify({ region: 'city:sydney', name: '悉尼', en: 'Sydney', tz: 'Australia/Sydney', lat: -33.87, lng: 151.21 }),
})
assert.equal(r.code, 200)
assert.equal(JSON.parse(r.body).region.lat, -33.87)
assert.equal(JSON.parse(r.body).region.en, 'Sydney')

r = await dispatch('/wish-bubble/region')
assert.equal(JSON.parse(r.body).region.region, 'city:sydney')

r = await dispatch('/wish-bubble/region', {
  method: 'PUT', headers: { host: '127.0.0.1:1234' }, body: JSON.stringify({ lat: 999 }),
})
assert.equal(r.code, 400, 'lat 越界应 400')

r = await dispatch('/wish-bubble/region', { method: 'DELETE' })
assert.equal(r.code, 405)

r = await dispatch('/wish-bubble/region', {
  method: 'POST', headers: { host: '127.0.0.1:1234' }, body: 'x'.repeat(20 * 1024),
})
assert.equal(r.code, 413)

/* ── 断言：清理 ────────────────────────────────────────── */

assert.equal(typeof dispose(), 'undefined')

try { fs.rmSync(TMP_STORE, { force: true }) } catch { /* ignore */ }

/* ── 区级天气路由（中国天气网 + wttr 回退） ───────────── */
const realFetch = globalThis.fetch
const seen = []
globalThis.fetch = async (url) => {
  const u = String(url)
  seen.push(u)
  if (u.includes('d1.weather.com.cn')) {
    return new Response('var dataSK={"cityname":"贵阳","temp":"19.1","SD":"57%","WS":"2级","WD":"西风","njd":"9km","rain":"0","rain24h":"0","aqi":"102","aqi_pm25":"102","weather":"霾","time":"13:15"};', { status: 200 })
  }
  if (u.includes('wttr.in')) {
    return new Response(JSON.stringify({
      current_condition: [{ temp_C: '19', FeelsLikeC: '19', humidity: '62', windspeedKmph: '9', cloudcover: '72', precipMM: '0.0', weatherDesc: [{ value: 'Patchy rain nearby' }] }],
      weather: [{ maxtempC: '22', mintempC: '12', hourly: [{ chanceofrain: '10' }] }],
    }), { status: 200 })
  }
  throw new Error('unexpected fetch: ' + u)
}
try {
  const gz = await dispatch('/wish-bubble/weather?lat=26.583&lng=106.712&precise=1')
  const gj = JSON.parse(gz.body)
  assert.equal(gj.ok, true, '天气路由应成功')
  assert.equal(gj.weather.source, 'cma', '国内坐标应走中国天气网')
  assert.equal(gj.weather.kind, 'haze')
  assert.equal(gj.weather.aqi, 102)
  assert.ok(gj.weather.station && gj.weather.station.district, 'precise=1 应带区名: ' + JSON.stringify(gj.weather.station))
  assert.ok(seen.some((x) => x.includes('d1.weather.com.cn')), '应请求 d1.weather.com.cn')

  const gz2 = JSON.parse((await dispatch('/wish-bubble/weather?lat=26.583&lng=106.712')).body)
  assert.equal(gz2.weather.station.approx, true, '非 precise 但离城市近时应标 approx')
  assert.ok(gz2.weather.station.district, '非 precise 也应能报区名（approx）')

  const saved = process.env.DSH_WISH_BUBBLE_NO_WEATHER
  delete process.env.DSH_WISH_BUBBLE_NO_WEATHER
  const tk = JSON.parse((await dispatch('/wish-bubble/weather?lat=35.68&lng=139.69')).body)
  if (saved === undefined) delete process.env.DSH_WISH_BUBBLE_NO_WEATHER
  else process.env.DSH_WISH_BUBBLE_NO_WEATHER = saved
  assert.equal(tk.weather.source, 'wttr', '境外坐标应回退 wttr')
  assert.equal(tk.weather.kind, 'nearby', 'Patchy rain nearby 且 0mm 应判为附近有雨')
} finally {
  globalThis.fetch = realFetch
}

/* ── 提示词每轮刷新 + wish_today ─────────────────────── */

const promptFresh = sections[0].text({})
assert.ok(promptFresh.includes('每轮'), '提示词要说明每轮重算: ' + promptFresh.slice(0, 80))
assert.ok(/现在 \d{4}年\d+月\d+日/.test(promptFresh), '提示词要带「现在」与日期: ' + promptFresh.slice(0, 60))
assert.ok(promptFresh.includes('不必每轮重复'), '提示词要说明不必每轮重复问候')

const todayTool = tools.find((t) => t.name === 'wish_today')
assert.ok(todayTool, 'wish_today 应存在')
const snap = await todayTool.execute({}, {})
assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(snap.date), 'wish_today 返回日期: ' + snap.date)
assert.ok(snap.weather === null || typeof snap.weather === 'object', 'wish_today 的 weather 字段形状')

console.log('✓ host.test: 5 tools / 4 exact routes / 1 prefix route / 1 prompt section')
console.log('✓ events route: GET 200, 403 cross-origin, 400 bad json, 413 too large, 405 method')
console.log('✓ art route: art.json 200 (24+29), webp 200, traversal/unknown 404')
