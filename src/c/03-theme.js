/* ═══════════ 日期 → 背景卡主题（调色板 · 母题）═══════════
   每个特殊日子给一套自己的色板与母题水印；平日用当季那套。
   from/to = 卡片内的柔光渐变；ink = 强强调色（浅色卡上的小字/细线）；
   accent = 母题与徽章的颜色（深色卡上也能读）。
─────────────────────────────────────────────────────────── */

function TH(from, to, ink, accent, motif) {
  return { from: from, to: to, ink: ink, accent: accent, motif: motif }
}

var SEASON_THEME = {
  spring: TH('#F7DCE6', '#EAF3DA', '#8C5C74', '#C98FA8', 'blossom'),
  summer: TH('#FBEBC0', '#DCEFD6', '#7A6A2E', '#C6A24A', 'sun'),
  autumn: TH('#F9E2C4', '#F2D8AE', '#8A5A2B', '#C98A3C', 'leaf'),
  winter: TH('#DFEBF6', '#EEF4FA', '#4A6A82', '#8FB4CE', 'snowflake'),
}

var JIEQI_THEME = {
  小寒: TH('#E5E9F4', '#F3E6EC', '#5A6079', '#8E7FA0', 'plum'),
  大寒: TH('#DFE7F2', '#EFF3F8', '#4E5C6E', '#9AA9BC', 'snowflake'),
  立春: TH('#E7F3DC', '#FDF3D2', '#5F7A45', '#9DBE6A', 'blossom'),
  雨水: TH('#E3F1EE', '#EAF5E9', '#4E7A6E', '#8FC3B4', 'drop'),
  惊蛰: TH('#E6F0E2', '#F0F6E4', '#5A7A4A', '#A3C47F', 'drop'),
  春分: TH('#FBEBDD', '#F6E7EF', '#8A6A55', '#E0A98D', 'blossom'),
  清明: TH('#E8F1E6', '#EDF4EE', '#54705C', '#93B79A', 'drop'),
  谷雨: TH('#E9F2DE', '#F2F6E2', '#5C7A45', '#A9C77A', 'wheat'),
  立夏: TH('#E4F2DC', '#F6F2D7', '#4F7A46', '#8CBF6A', 'leaf'),
  小满: TH('#EFF3D2', '#E4EFD9', '#6E7A33', '#BCC75E', 'wheat'),
  芒种: TH('#F3EFD0', '#EAF0D8', '#78803A', '#C6C56A', 'wheat'),
  夏至: TH('#FDF2CC', '#E9F2DA', '#8A7426', '#E0BE53', 'sun'),
  小暑: TH('#FDF0C6', '#F5E9CF', '#8F6E2A', '#E5B868', 'sun'),
  大暑: TH('#FCE7BE', '#F7E9CE', '#8E6023', '#E4A255', 'sun'),
  立秋: TH('#F7EBCF', '#EFEFD7', '#877043', '#CBA96A', 'leaf'),
  处暑: TH('#F8EDD2', '#F1E7D4', '#8A6E44', '#D0A86A', 'leaf'),
  白露: TH('#EBEFF2', '#F2EFE6', '#5E7180', '#A6B7BF', 'drop'),
  秋分: TH('#F7E9CE', '#F2DFC2', '#8C6531', '#D9A85E', 'fruit'),
  寒露: TH('#F3E7D3', '#EFE4CE', '#7E6240', '#C79A63', 'leaf'),
  霜降: TH('#F1E9DE', '#EDE7DE', '#77685A', '#BFA98F', 'leaf'),
  立冬: TH('#E7EEF3', '#EDF1F4', '#4F6474', '#96AEBD', 'snowflake'),
  小雪: TH('#E4EDF5', '#EEF4F8', '#4B6377', '#9DB7C9', 'snowflake'),
  大雪: TH('#DEEAF5', '#EDF4FA', '#456075', '#8FB0C9', 'snowflake'),
  冬至: TH('#E3E6F2', '#F0EAF0', '#4E5169', '#9A93B8', 'moon'),
}

var FEST_THEME = {
  春节: TH('#FBE3D2', '#F7D2BE', '#A1422E', '#D9634A', 'lantern'),
  元宵节: TH('#FBE8D8', '#F9DCCB', '#A4532F', '#E08B4F', 'lantern'),
  龙抬头: TH('#E6F1E3', '#F0F4E4', '#4F7350', '#8FB77E', 'cloud'),
  上巳节: TH('#E9F2E8', '#F4EFF6', '#5A7360', '#9FBFA4', 'blossom'),
  清明节: TH('#E8F0EA', '#F2F0EA', '#54705C', '#9BB79D', 'drop'),
  端午节: TH('#E4EFDE', '#F2EAD4', '#4E7548', '#93B96F', 'leaf'),
  七夕节: TH('#E6E6F4', '#F5E8F0', '#565681', '#9E9BC8', 'star'),
  中元节: TH('#E7E9F0', '#EFEAE6', '#56606E', '#9AA3B3', 'moon'),
  中秋节: TH('#F3EBD7', '#EDE7E9', '#7A6234', '#C9A85F', 'moon'),
  重阳节: TH('#F6E8CE', '#F1DFC6', '#8A5F2C', '#D49A55', 'chrys'),
  寒衣节: TH('#EDE9E2', '#E9E6DF', '#6F6455', '#B0A18D', 'leaf'),
  下元节: TH('#E7EAF1', '#EDEFF4', '#556171', '#98A6B8', 'moon'),
  腊八节: TH('#EFE5D6', '#E9E1D8', '#7A5F3E', '#C2A075', 'wheat'),
  小年: TH('#F7E3D2', '#F1D9C6', '#9C4E31', '#D4814F', 'lantern'),
  除夕: TH('#F4DCD2', '#EDCFC5', '#9B3A2C', '#CE5B47', 'firework'),
  元旦: TH('#E3E9F6', '#F3E8EE', '#4B5878', '#8D97C4', 'firework'),
  情人节: TH('#FAE0E4', '#F7E3EA', '#A04E62', '#E08DA0', 'blossom'),
  妇女节: TH('#FAE6EC', '#F7E9DF', '#9C5468', '#D997A8', 'blossom'),
  植树节: TH('#E4F0DC', '#EFF3DC', '#4C7344', '#8FBE70', 'leaf'),
  愚人节: TH('#EDEBF6', '#F3ECF3', '#5A5578', '#A79CC4', 'star'),
  劳动节: TH('#F6E7D8', '#F0E9DC', '#8A6238', '#C79C6B', 'sun'),
  青年节: TH('#E7EEF6', '#F0EAF2', '#4C6480', '#8FA9C7', 'star'),
  母亲节: TH('#FBE6E4', '#F7E9DA', '#A0554E', '#DE9B8F', 'blossom'),
  父亲节: TH('#E9EDF3', '#EDE9E3', '#55636F', '#9DA9B4', 'leaf'),
  儿童节: TH('#FDF0CC', '#F3EADB', '#8C6E24', '#E2BF5C', 'star'),
  教师节: TH('#F3EADA', '#EDE9E0', '#7A6440', '#C2A87A', 'wheat'),
  国庆节: TH('#FBE0D6', '#F5DCD3', '#A03A2C', '#D0654B', 'firework'),
  万圣夜: TH('#EDE6F2', '#E7E4EE', '#5C4A6E', '#A292BB', 'moon'),
  平安夜: TH('#E2EDEA', '#E8EFE6', '#3F6A5E', '#8CB8A4', 'snowflake'),
  圣诞节: TH('#E9E4EE', '#F2E3E4', '#6E4E63', '#C08FA0', 'snowflake'),
  感恩节: TH('#F7E7D2', '#F0E4D4', '#8A5F33', '#CFA06E', 'fruit'),
}

// 文案兜底：数据里没有的日子也要有话可说
var BLESS_FALLBACK = {
  jieqi: { line: '时节自有它的次序，你只管走你的路。', bless: '愿这一段路，冷暖都合身。' },
  festival: { line: '今天是个有名字的日子。', bless: '愿你今天要办的事，都顺顺当当。' },
}
var EXTRA_BLESS = {
  中元节: { line: '河灯顺着水走远了，念想留在岸上。', bless: '该记得的记得，该放下的也就放下。' },
  万圣夜: { line: '夜里起风，影子被吹得歪歪扭扭。', bless: '今天可以理直气壮地，贪一点甜。' },
}
var SEASON_BLESS_FALLBACK = [
  { line: '季节换了颜色，日子还在原来的节奏里。', bless: '愿你手头的事，一件一件有着落。' },
]

var FESTIVAL_LABEL = '节日'
var JIEQI_LABEL = '节气'

/* 把「今天」解析成一张背景卡的全部信息 */
function resolveMoment(date) {
  var geo = regionGeo()
  var hemi = hemisphereOf(geo.lat)
  var season = seasonOf(date)
  var slot = slotFor(date, geo)
  var jq = jieqiOf(date)
  var fests = festivalsOf(date)
  var kind = 'season'
  var theme = SEASON_THEME[season]
  var parts = []
  var blessSrc = null

  if (jq) {
    kind = 'jieqi'
    theme = JIEQI_THEME[jq.name] || SEASON_THEME[season]
    parts.push(dispJieqi(jq.name))
  }
  if (fests.length) {
    var fn = fests[0]
    var ft = FEST_THEME[fn]
    if (ft) { kind = 'festival'; theme = ft }
    if (parts.length) parts.unshift(dispFest(fn))   // 节日在前：龙抬头 · 春分
    else parts.push(dispFest(fn))
    blessSrc = BLESS.festivals && BLESS.festivals[fn]
    if (!blessSrc) blessSrc = EXTRA_BLESS[fn]
  }
  if (kind === 'jieqi' && !blessSrc) {
    blessSrc = (BLESS.jieqi && BLESS.jieqi[parts[0]]) || BLESS_FALLBACK.jieqi
  }
  // 南半球 / 热带：节气物候文案是按北半球写的（雪、腊梅、冰花），换成当季文案
  if (kind === 'jieqi' && hemi !== 'north') {
    var seasonPool = (BLESS.seasons && BLESS.seasons[season]) || SEASON_BLESS_FALLBACK
    blessSrc = seasonPool[hashStr(dayKey(date)) % seasonPool.length] || SEASON_BLESS_FALLBACK[0]
  }
  if (kind === 'season') {
    var list = (BLESS.seasons && BLESS.seasons[season]) || SEASON_BLESS_FALLBACK
    var idx = hashStr(dayKey(date)) % list.length
    blessSrc = list[idx] || SEASON_BLESS_FALLBACK[0]
  }
  if (!blessSrc) blessSrc = BLESS_FALLBACK[kind] || BLESS_FALLBACK.jieqi

  // 分时段祝福：同一时段内按日期固定，换时段自动换一句
  var timePool = BLESS.time && BLESS.time[slot] && BLESS.time[slot][season]
  var timePick = timePool && timePool.length
    ? timePool[hashStr(dayKey(date) + '#' + slot) % timePool.length]
    : ''
  if (kind === 'season' && timePick) {
    blessSrc = { line: blessSrc.line, bless: timePick }
  }

  // 英文界面优先用 en.json 的原创英文文案，缺则自动回落中文
  if (UI_LANG === 'en') {
    var enB = kind === 'festival' ? enFestBless(fests[0])
      : kind === 'jieqi' ? enJieqiBless(jq && jq.name)
        : enSeasonBless(season, date)
    var enT = enTimeBless(slot, season, date)
    if (kind === 'season') {
      var base = enB || blessSrc
      blessSrc = { line: base.line, bless: enT || base.bless }
    } else if (enB) {
      blessSrc = enB
    }
    if (enT) timePick = enT
  }

  var l = lunarOf(date)
  var gz = ganzhiOf(date)

  return {
    date: date,
    season: season,
    kind: kind,
    name: parts.join(' · '),
    theme: theme,
    artKey: season,
    artKeys: (function () {
      var ks = []
      if (fests.length) ks.push({ kind: 'fest', name: fests[0] })
      if (jq && hemi === 'north') ks.push({ kind: 'jieqi', name: jq.name })
      return ks
    })(),
    line: blessSrc.line,
    bless: blessSrc.bless,
    slot: slot,
    slotLabel: slotLabelLang(slot),
    timeBless: timePick,
    lunarText: lunarTextLang(l),
    ganzhiText: ganzhiTextLang(gz),
    monthDay: monthDayLang(date),
    weekday: weekdayOf(date),
    nextJq: hemi === 'north' ? nextNamed(nextJieqi(date), 'jieqi') : null,
    nextFest: nextNamed(nextFestival(date), 'fest'),
    prevJq: prevJieqi(date),
    hello: UI_LANG === 'en' ? greetingOf(date.getHours()) : helloFor(date, geo),
    weather: (function () {
      var w = weatherNow()
      if (!w) return null
      return { temp: w.temp, feels: w.feels, kind: w.kind, desc: w.desc, hum: w.hum, wind: w.wind, rain: w.rain, max: w.max, min: w.min, aqi: w.aqi, station: w.station, source: w.source, where: w.where, light: lightPhase(date, geo) }
    })(),
    where: {
      name: geo.name, en: geo.en, tz: geo.tz, lat: geo.lat, lng: geo.lng,
      mode: geo.mode, near: geo.near, nearEn: geo.nearEn, km: geo.km,
      hemi: hemi, manual: geo.manual, light: lightPhase(date, geo),
      district: (function () { var w = weatherNow(); return (w && w.station && w.station.district) || '' })(),
    },
  }
}
