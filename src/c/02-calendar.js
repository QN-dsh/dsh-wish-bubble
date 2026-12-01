/* ═══════════ 日历查询（全部离线，数据在 calendar.json）═══════════ */

function mdOfDate(d) { return [d.getMonth() + 1, d.getDate()] }
function dateOfMD(y, m, d) { return new Date(y, m - 1, d) }

// 农历年 L 的正月初一（公历）
function lunarYearStart(L) {
  var e = CAL.lunar[L]
  if (!e) return null
  return dateOfMD(L, e[0][0], e[0][1])
}

// 公历 date → 农历 { lunarYear, month, day, isLeap }
function lunarOf(date) {
  var y = date.getFullYear()
  var startThis = lunarYearStart(y)
  var L = startThis && date >= startThis ? y : y - 1
  var start = lunarYearStart(L)
  if (!start) return null
  var months = CAL.lunar[L][1]
  var off = daysBetween(start, date)
  if (off < 0) return null
  for (var i = 0; i < months.length; i++) {
    var m = months[i][0], dim = months[i][1]
    if (off < dim) {
      return { lunarYear: L, month: Math.abs(m), day: off + 1, isLeap: m < 0 }
    }
    off -= dim
  }
  return null
}

function lunarText(date) {
  var l = lunarOf(date)
  if (!l) return ''
  return (l.isLeap ? '闰' : '') + LUNAR_MONTH_CN[l.month] + LUNAR_DAY_CN[l.day]
}

// 干支 + 生肖（按农历年切换，春节前仍是上一年）
function ganzhiOf(date) {
  var l = lunarOf(date)
  var y = l ? l.lunarYear : date.getFullYear()
  var g = CAL.ganzhi[y] || CAL.ganzhi[date.getFullYear()]
  if (!g) return null
  return { gan: g[0], zhi: g[1], gz: g[0], sx: g[1], text: g[0] + '·' + g[1] + '年' }
}

// 当天是否是某个节气
function jieqiOf(date) {
  var y = date.getFullYear()
  var arr = CAL.jieqi[y]
  if (!arr) return null
  var code = mdCode(date)
  for (var i = 0; i < arr.length; i++) {
    if (arr[i] === code) return { name: JIEQI[i], index: i }
  }
  return null
}

// 下一个节气（今天之后），返回 { name, days, date }
function nextJieqi(date) {
  var y = date.getFullYear()
  var code = mdCode(date)
  var arr = CAL.jieqi[y]
  var i, d
  for (i = 0; i < arr.length; i++) {
    if (arr[i] > code) {
      d = dateOfMD(y, Math.floor(arr[i] / 100), arr[i] % 100)
      return { name: JIEQI[i], days: daysBetween(date, d), date: d }
    }
  }
  var next = CAL.jieqi[y + 1]
  if (!next) return null
  d = dateOfMD(y + 1, Math.floor(next[0] / 100), next[0] % 100)
  return { name: JIEQI[0], days: daysBetween(date, d), date: d }
}

// 上一个节气（含今天之前）
function prevJieqi(date) {
  var y = date.getFullYear()
  var code = mdCode(date)
  var arr = CAL.jieqi[y]
  var i, d
  for (i = arr.length - 1; i >= 0; i--) {
    if (arr[i] < code) {
      d = dateOfMD(y, Math.floor(arr[i] / 100), arr[i] % 100)
      return { name: JIEQI[i], days: daysBetween(d, date), date: d }
    }
  }
  var prev = CAL.jieqi[y - 1]
  if (!prev) return null
  var last = prev[prev.length - 1]
  d = dateOfMD(y - 1, Math.floor(last / 100), last % 100)
  return { name: JIEQI[23], days: daysBetween(d, date), date: d }
}

function festivalsOf(date) {
  var arr = CAL.fest[date.getFullYear()]
  if (!arr) return []
  var code = mdCode(date)
  var out = []
  for (var i = 0; i < arr.length; i++) if (arr[i][0] * 100 + arr[i][1] === code) out.push(arr[i][2])
  return out
}

// 下一个节日（今天之后）
function nextFestival(date) {
  var y = date.getFullYear()
  var code = mdCode(date)
  var arr = CAL.fest[y]
  if (!arr) return null
  for (var i = 0; i < arr.length; i++) {
    var c = arr[i][0] * 100 + arr[i][1]
    if (c > code) {
      var d = dateOfMD(y, arr[i][0], arr[i][1])
      return { name: arr[i][2], days: daysBetween(date, d), date: d }
    }
  }
  var next = CAL.fest[y + 1]
  if (!next) return null
  var d2 = dateOfMD(y + 1, next[0][0], next[0][1])
  return { name: next[0][2], days: daysBetween(date, d2), date: d2 }
}

var WEEKDAY_CN = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

function seasonOf(date) {
  var m = date.getMonth() + 1
  if (m >= 3 && m <= 5) return 'spring'
  if (m >= 6 && m <= 8) return 'summer'
  if (m >= 9 && m <= 11) return 'autumn'
  return 'winter'
}
