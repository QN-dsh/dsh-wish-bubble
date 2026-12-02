/**
 * 天气模块的离线单测：只测纯函数（不打网络）。
 * 运行：node test/weather.test.mjs
 */
import fs from 'node:fs'
import assert from 'node:assert/strict'

const src = fs.readFileSync(new URL('../src/c/01c-weather.js', import.meta.url), 'utf8')

const store = {}
let lang = 'zh'
const deps = {
  lsGet: (k) => store[k],
  lsSet: (k, v) => { store[k] = v; return true },
  hashStr: (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) } return h >>> 0 },
  dayKey: (d) => d.toISOString().slice(0, 10),
  regionGeo: () => ({ mode: 'city', name: '杭州', en: 'Hangzhou', tz: 'Asia/Shanghai', lat: 30.27, lng: 120.15 }),
  window: {},
  fetch: () => Promise.reject(new Error('offline')),
  UI_LANG: 'zh',
}
const factory = new Function(
  ...Object.keys(deps),
  src + '\nreturn { weatherKind, tempBand, weatherLine, weatherChipText, normalizeWeather, normalizeHostWeather, W_LOOK, W_TIP, getLang: function () { return UI_LANG }, setLang: function (v) { UI_LANG = v } }'
)
const w = factory(...Object.values(deps))

/* ── 天气种类 ─────────────────────────────────────────── */
const kindCases = [
  // desc, want, precip, cloud
  ['Smoky haze', 'haze'], ['Light rain', 'rain', 0.6], ['Patchy heavy snow', 'snow', 1.2],
  ['Sunny', 'clear'], ['Overcast', 'cloud'], ['Thunderstorm', 'storm'], ['Mist', 'fog'],
  ['Clear ', 'clear'], ['Partly cloudy', 'partly'], ['', 'cloud'],
  // 关键词经常出现在「附近」，不能当成头顶在下雨
  ['Patchy rain nearby', 'nearby', 0.0], ['Light rain nearby', 'nearby', 0.05],
  ['Patchy rain nearby', 'rain', 0.8],
  ['Light drizzle', 'cloud', 0.0],
  // 纯云量兜底
  ['', 'clear', 0, 10], ['', 'partly', 0, 60], ['', 'cloud', 0, 92],
]
for (const [desc, want, precip, cloud] of kindCases) {
  assert.equal(w.weatherKind(desc, precip, cloud), want, 'kind: ' + desc + ' / precip=' + precip + ' / cloud=' + cloud)
}

/* ── 新种类（附近有雨 / 多云）也要能出文案 ───────────── */
for (const kind of ['nearby', 'partly', 'cloud']) {
  const line = w.weatherLine({ temp: 18, kind: kind, light: 'day' }, new Date('2026-12-02T10:00:00+08:00'))
  assert.ok(line && line.text.length > 8, kind + ' 应有文案: ' + (line && line.text))
  assert.ok(line.icon, kind + ' 应有图标')
}

/* ── 宿主载荷（中国天气网区级站点）归一 ───────────────── */
const host = w.normalizeHostWeather({
  kind: 'haze', desc: '霾', temp: 19, feels: 19, humidity: 57, wind: '2级', windDir: '西风',
  precip: 0, rain24h: 0, aqi: 102, pm25: 102, source: 'cma',
  station: { code: '101260110', district: '云岩', city: '贵阳', province: '贵州', km: 0.1 },
}, { mode: 'city', name: '贵阳', en: 'Guiyang', lat: 26.647, lng: 106.628 })
assert.ok(host, '宿主载荷应能归一')
assert.equal(host.kind, 'haze')
assert.equal(host.aqi, 102)
assert.equal(host.station.district, '云岩')
assert.equal(Math.round(host.temp), 19)
const hostLine = w.weatherLine(host, new Date('2026-12-02T10:00:00+08:00'))
assert.ok(/霾|空气|灰/.test(hostLine.text) || hostLine.text.length > 8, '宿主天气也应出文案: ' + hostLine.text)

/* ── 温度段 ───────────────────────────────────────────── */
const bandCases = [[-2, 'freezing'], [0, 'freezing'], [5, 'cold'], [8, 'cold'], [12, 'cool'], [20, 'mild'], [27, 'warm'], [33, 'hot']]
for (const [t, want] of bandCases) assert.equal(w.tempBand(t), want, 'band: ' + t)

/* ── 每日一句：稳定、可读 ─────────────────────────────── */
const d = new Date('2026-12-02T10:00:00+08:00')
const a = w.weatherLine({ temp: 18, kind: 'clear', light: 'day' }, d)
const b = w.weatherLine({ temp: 18, kind: 'clear', light: 'day' }, d)
assert.ok(a && a.text.length > 6, '应有天气文案')
assert.equal(a.text, b.text, '同一天同一时段应稳定不跳')
assert.equal(a.icon, '☀️')
assert.ok(/晴|太阳|阳光|天/.test(a.text), '晴天文案应提到晴/太阳/阳光: ' + a.text)

const night = w.weatherLine({ temp: 18, kind: 'clear', light: 'night' }, d)
assert.equal(night.icon, '🌙')
assert.ok(/星|月|夜/.test(night.text), '夜色晴天应提到星/月/夜: ' + night.text)

/* ── 每个种类 × 每个温度段都有句子（zh/en） ─────────────── */
const bands = ['freezing', 'cold', 'cool', 'mild', 'warm', 'hot']
for (const L of ['zh', 'en']) {
  w.setLang(L)
  for (const kind of Object.keys(w.W_LOOK[L])) {
    const table = w.W_LOOK[L][kind]
    for (const band of bands) {
      assert.ok(Array.isArray(table[band]) ? table[band].length > 0 : true, `${L}.${kind}.${band} 空`)
    }
    const line = w.weatherLine({ temp: 10, kind, light: 'day' }, d)
    assert.ok(line && line.text.length > 8, `${L}.${kind} 组句为空`)
  }
  for (const kind of Object.keys(w.W_TIP[L])) {
    const tip = w.weatherLine({ temp: 10, kind, light: 'day' }, d)
    assert.ok(tip && tip.text.length > 8, `${L}.${kind} 建议为空`)
  }
}
w.setLang('zh')

/* ── 小徽标 ───────────────────────────────────────────── */
assert.equal(w.weatherChipText({ temp: 18, kind: 'rain', light: 'day' }), '🌧️ 18°')
assert.equal(w.weatherChipText({ temp: -3, kind: 'snow', light: 'day' }), '❄️ -3°')
assert.equal(w.weatherChipText(null), '')

/* ── wttr.in j1 解析 ──────────────────────────────────── */
const j = {
  current_condition: [{ temp_C: '9', FeelsLikeC: '7', humidity: '80', windspeedKmph: '12', weatherDesc: [{ value: 'Light rain' }] }],
  weather: [{ maxtempC: '11', mintempC: '5', hourly: [{ chanceofrain: '80' }] }],
}
const nw = w.normalizeWeather(j, 'Hangzhou')
assert.equal(nw.temp, 9)
assert.equal(nw.feels, 7)
assert.equal(nw.kind, 'rain')
assert.equal(nw.max, 11)
assert.equal(nw.min, 5)
assert.equal(nw.rain, 80)
assert.equal(nw.where, 'Hangzhou')
assert.equal(w.normalizeWeather({}, 'x'), null)
assert.equal(w.normalizeWeather({ current_condition: [{}] }, 'x'), null)

console.log('✓ weather.test: kind/band/line/chip/normalize 全部通过')
