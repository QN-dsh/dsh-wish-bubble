// 地区内核单测：季节（南北半球/热带）、日出日落、天光、时段纠正、问候纠正
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = ['src/c/01-head.js', 'src/c/01b-geo.js'].map((p) => readFileSync(join(ROOT, p), 'utf8')).join('\n')
const CITIES = JSON.parse(readFileSync(join(ROOT, 'src/cities.json'), 'utf8'))

const store = new Map()
const fakeWindow = { localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) } }
const factory = new Function('window', 'localStorage', 'CITIES', src + '\nreturn { seasonFor, sunTimes, lightPhase, slotFor, helloFor, hemisphereOf, regionGeo, REGION_CITIES, regionPref, searchCities, nearestCity, cityById, setGeoLoc }')
let api = factory(fakeWindow, fakeWindow.localStorage, CITIES)

const realIntl = globalThis.Intl
const cases = []
function ok(name, cond, extra) {
  cases.push({ name, cond, extra })
  if (!cond) console.log('FAIL', name, extra == null ? '' : JSON.stringify(extra))
}
const D = (y, m, d, h = 12, mi = 0) => new Date(y, m - 1, d, h, mi, 0)
const near = (a, b, tol) => Math.abs(a - b) <= tol

// 1) 季节：南半球半年对调
ok('sydney Dec = summer', api.seasonFor(D(2026, 12, 2), -33.9) === 'summer', api.seasonFor(D(2026, 12, 2), -33.9))
ok('sydney Jun = winter', api.seasonFor(D(2026, 6, 21), -33.9) === 'winter', api.seasonFor(D(2026, 6, 21), -33.9))
ok('melbourne Mar = autumn', api.seasonFor(D(2026, 3, 20), -37.8) === 'autumn', api.seasonFor(D(2026, 3, 20), -37.8))
// 2) 北半球不变
ok('london Dec = winter', api.seasonFor(D(2026, 12, 2), 51.5) === 'winter')
ok('shanghai Apr = spring', api.seasonFor(D(2026, 4, 10), 31.2) === 'spring')
// 3) 热带没有冬天
ok('singapore Dec != winter', api.seasonFor(D(2026, 12, 2), 1.35) === 'autumn', api.seasonFor(D(2026, 12, 2), 1.35))
ok('hemisphere tropical', api.hemisphereOf(1.35) === 'tropical')

// 4) 日出日落：伦敦 12/2 白天约 8 小时；悉尼 12/2 白天约 14 小时
const london = api.sunTimes(D(2026, 12, 2), 51.5, -0.13)
const londonDay = (london.sunset - london.sunrise) / 3600000
ok('london daylight ~8h', near(londonDay, 8.0, 0.6), londonDay.toFixed(2))
const sydney = api.sunTimes(D(2026, 12, 2), -33.9, 151.2)
const sydneyDay = (sydney.sunset - sydney.sunrise) / 3600000
ok('sydney daylight ~14h', near(sydneyDay, 14.2, 0.8), sydneyDay.toFixed(2))
// 极昼极夜
const tromsoJun = api.sunTimes(D(2026, 6, 21), 69.6, 18.9)
ok('tromso Jun polar day', tromsoJun.polar === 'day', tromsoJun)
const tromsoDec = api.sunTimes(D(2026, 12, 21), 69.6, 18.9)
ok('tromso Dec polar night', tromsoDec.polar === 'night', tromsoDec)

// 5) 天光（用绝对时刻：伦敦正午 = 12:00Z）
ok('london 12:00Z = day', api.lightPhase(new Date(Date.UTC(2026, 11, 2, 12, 0)), { lat: 51.5, lng: -0.13 }) === 'day', api.lightPhase(new Date(Date.UTC(2026, 11, 2, 12, 0)), { lat: 51.5, lng: -0.13 }))
ok('london 02:00Z = night', api.lightPhase(new Date(Date.UTC(2026, 11, 2, 2, 0)), { lat: 51.5, lng: -0.13 }) === 'night')
ok('london 07:50Z = dawn', api.lightPhase(new Date(Date.UTC(2026, 11, 2, 7, 50)), { lat: 51.5, lng: -0.13 }) === 'dawn', api.lightPhase(new Date(Date.UTC(2026, 11, 2, 7, 50)), { lat: 51.5, lng: -0.13 }))

// 6) 时段：伦敦 12 月 07:00 天还黑 → morning 纠正为 night
const geoL = { lat: 51.5, lng: -0.13 }
ok('07:00 london slot -> night', api.slotFor(D(2026, 12, 2, 7), geoL) === 'night', api.slotFor(D(2026, 12, 2, 7), geoL))
ok('13:00 london slot -> afternoon', api.slotFor(D(2026, 12, 2, 13), geoL) === 'afternoon')
// 高纬度夏夜：特罗姆瑟 6/21 23:30 仍白天 → night 纠正为 evening
ok('23:30 tromso polar-day slot -> evening', api.slotFor(D(2026, 6, 21, 23, 30), { lat: 69.6, lng: 18.9 }) === 'evening', api.slotFor(D(2026, 6, 21, 23, 30), { lat: 69.6, lng: 18.9 }))
// 7) 问候：伦敦 12 月 07:00 → 天还黑着
ok('07:00 london hello', api.helloFor(D(2026, 12, 2, 7), geoL) === '天还黑着', api.helloFor(D(2026, 12, 2, 7), geoL))
ok('12:00 london hello = 中午好', api.helloFor(D(2026, 12, 2, 12), geoL) === '中午好')

// 8) 时区推断：默认 auto 用 Intl 时区
globalThis.Intl = { DateTimeFormat: function () { return { resolvedOptions: () => ({ timeZone: 'Australia/Sydney' }) } } }
const g = factory(fakeWindow, fakeWindow.localStorage, CITIES).regionGeo()
ok('auto tz -> sydney lat', near(g.lat, -33.9, 0.2) && g.id === 'auto' && g.manual === false, g)
globalThis.Intl = realIntl
// 9) 手选地区覆盖
store.set('dsh.wish-bubble.region', 'sydney')
const g2 = factory(fakeWindow, fakeWindow.localStorage, CITIES).regionGeo()
ok('manual region sydney', g2.manual === true && near(g2.lat, -33.9, 0.2), g2)
ok('cities have sydney', api.REGION_CITIES.some((c) => c.id === 'sydney' && c.lat < 0))

// 10) 城市库与搜索
ok('city db size >= 400', CITIES.length >= 400, CITIES.length)
ok('search 杭州 hits hangzhou', api.searchCities('杭州').some((c) => c.id === 'hangzhou'), api.searchCities('杭州').slice(0, 2))
ok('search Hangzhou hits', api.searchCities('hangzhou').some((c) => c.id === 'hangzhou'))
ok('search 悉尼 hits', api.searchCities('悉尼')[0].lat < 0, api.searchCities('悉尼')[0])
ok('nearest to Shanghai', api.nearestCity(31.23, 121.47).city.id === 'shanghai', api.nearestCity(31.23, 121.47))
ok('nearest to Urumqi area', api.nearestCity(43.8, 87.6).city.name.length > 0, api.nearestCity(43.8, 87.6).city.name)
// 11) 定位模式
api.setGeoLoc(-33.87, 151.21)
store.set('dsh.wish-bubble.region', 'geo')
const g3 = factory(fakeWindow, fakeWindow.localStorage, CITIES).regionGeo()
ok('geo mode -> sydney', g3.mode === 'geo' && Math.abs(g3.lat + 33.87) < 0.01 && /Sydney|悉尼/.test(g3.near), g3)
store.set('dsh.wish-bubble.region', 'city:hangzhou')
const g4 = factory(fakeWindow, fakeWindow.localStorage, CITIES).regionGeo()
ok('city:hangzhou', g4.mode === 'city' && Math.abs(g4.lat - 30.3) < 0.4, g4)

const bad = cases.filter((c) => !c.cond)
console.log(`geo.test: ${cases.length - bad.length}/${cases.length} passed`)
if (bad.length) process.exit(1)
