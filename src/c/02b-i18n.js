/* ── 界面文案：中英双语 ─────────────────────────────────────
   语言优先级：localStorage 设置 → navigator.language（zh* 中文，其余英文）
   内容文案（节气/节日/时段/日程祝福）来自 src/en.json，构建时注入 var EN。
   T() 读模块级 UI_LANG，切语言时 setUiLang() + ui.set({lang}) 触发重渲染。 */

var LS_LANG = 'dsh.wish-bubble.lang'

var I18N = {
  zh: {
    'app.name': '许愿气泡',
    'bubble.title': '启程问候',
    'close': '收起',

    'btn.sign': '摇一签',
    'btn.again': '再摇一签',
    'btn.identity': '身份卡',
    'btn.schedule': '日程',
    'btn.save': '保存身份卡',
    'btn.reset': '恢复默认',
    'btn.copy': '复制 JSON',
    'btn.add': '添加 · 可继续',
    'btn.back': '返回',
    'btn.delete': '删除',
    'btn.image': '图片',

    'ident.title': '身份卡',
    'ident.intro': '启动问候里的称呼、头衔与签名都从这里来',
    'ident.name': '称呼',
    'ident.avatar': '头像',
    'ident.role': '身份',
    'ident.motto': '一句签名',
    'ident.emoji': '也可以直接填一个 emoji',
    'ident.avatarPick': '上传一张头像图片',
    'ident.storage': '存储位置',
    'ident.console': '控制台可用',
    'ident.start': '每次启动都弹出这张气泡',
    'ident.orb': '收起后留一个浮动入口',
    'ident.edit': '编辑身份卡',
    'ident.lang': '语言',

    'moment.jieqi': '节气',
    'moment.fest': '节日',
    'moment.here': '此刻',
    'moment.before': '距',
    'moment.days': '{n} 天',

    'fortune.sign': '第 {n} 签 / 100',
    'fortune.shaking': '签筒摇动中…',
    'fortune.gloss': '解 曰',
    'fortune.xiang': '仙机',
    'fortune.yi': '宜',
    'fortune.ji': '忌',
    'fortune.note': '签诗与释义为中文原文',
    'fortune.level.3': '上上',
    'fortune.level.2': '中上',
    'fortune.level.1': '中平',
    'fortune.level.0': '平平',

    'ev.title': '日程卡',
    'ev.tagline': '共 {n} 条 · 生日、纪念日、会议、待办；当天出现在气泡里，还能提前 N 天提醒',
    'ev.empty': '还没有登记任何日子。下面填一条，那天启动时就会在气泡里提醒你；一条一条加，不限于一条。',
    'ev.what': '事情',
    'ev.whatPh': '比如：产品评审会 / 她的生日',
    'ev.date': '日期',
    'ev.time': '时间',
    'ev.lead': '提前 N 天',
    'ev.leadHint': '0 = 当天才提醒',
    'ev.kind': '类型',
    'ev.yearly': '每年重复（生日、纪念日勾上）',
    'ev.storage': '时间会显示在卡片上当提醒；存储位置',
    'ev.today': '今天 {n} 件事',
    'ev.tomorrow': '明天',
    'ev.inDays': '还有 {n} 天',
    'ev.more': '还有 {n} 项',
    'ev.yearlyText': '每年',
    'ev.leadDays': '提前 {n} 天',
    'ev.andMore': ' 等 ',

    'kind.birthday': '生日',
    'kind.anniversary': '纪念日',
    'kind.meeting': '会议',
    'kind.task': '待办',
    'kind.other': '日程',

    'notice.quota': '保存失败：浏览器存储空间不足',
    'notice.quotaAvatar': '保存失败：浏览器存储空间不足（头像图片可能太大，试试换小图）',
    'notice.avatar': '头像处理失败，换一张图片试试',
    'hello.birthday': '生日快乐',

    'lunar.prefix': '农历',
    'lunar.unknown': '农历未知',
  },

  en: {
    'app.name': 'Wish Bubble',
    'bubble.title': 'Greeting',
    'close': 'Hide',

    'btn.sign': 'Draw a slip',
    'btn.again': 'Draw again',
    'btn.identity': 'Identity',
    'btn.schedule': 'Schedule',
    'btn.save': 'Save',
    'btn.reset': 'Reset',
    'btn.copy': 'Copy JSON',
    'btn.add': 'Add · keep going',
    'btn.back': 'Back',
    'btn.delete': 'Delete',
    'btn.image': 'Image',

    'ident.title': 'Identity',
    'ident.intro': 'Your name, title and signature — used in the greeting.',
    'ident.name': 'Name',
    'ident.avatar': 'Avatar',
    'ident.role': 'Title',
    'ident.motto': 'Signature',
    'ident.emoji': 'or type an emoji',
    'ident.avatarPick': 'Upload an avatar image',
    'ident.storage': 'Stored in',
    'ident.console': 'Console API',
    'ident.start': 'Show this bubble on every start',
    'ident.orb': 'Keep a floating button after closing',
    'ident.edit': 'Edit identity',
    'ident.lang': 'Language',

    'moment.jieqi': 'Solar term',
    'moment.fest': 'Festival',
    'moment.here': 'Now',
    'moment.before': 'before',
    'moment.days': '{n}d',

    'fortune.sign': 'Slip {n} / 100',
    'fortune.shaking': 'Shaking the cylinder…',
    'fortune.gloss': 'Reading',
    'fortune.xiang': 'Lots',
    'fortune.yi': 'Do',
    'fortune.ji': 'Skip',
    'fortune.note': 'Poem and reading are in Chinese.',
    'fortune.level.3': 'Great',
    'fortune.level.2': 'Good',
    'fortune.level.1': 'Fair',
    'fortune.level.0': 'Modest',

    'ev.title': 'Schedule',
    'ev.tagline': '{n} entries · birthdays, anniversaries, meetings, to-dos. Shown on the day, and up to N days ahead.',
    'ev.empty': 'Nothing yet. Add one below and it will show up in the bubble that day — add as many as you like.',
    'ev.what': 'What',
    'ev.whatPh': 'e.g. Product review / her birthday',
    'ev.date': 'Date',
    'ev.time': 'Time',
    'ev.lead': 'Remind N days early',
    'ev.leadHint': '0 = only on the day',
    'ev.kind': 'Type',
    'ev.yearly': 'Repeat yearly (birthdays, anniversaries)',
    'ev.storage': 'Times are shown on the card; stored in',
    'ev.today': '{n} today',
    'ev.tomorrow': 'Tomorrow',
    'ev.inDays': 'In {n} days',
    'ev.more': '{n} more',
    'ev.yearlyText': 'yearly',
    'ev.leadDays': '{n}d early',
    'ev.andMore': ' & ',

    'kind.birthday': 'Birthday',
    'kind.anniversary': 'Anniversary',
    'kind.meeting': 'Meeting',
    'kind.task': 'To-do',
    'kind.other': 'Event',

    'notice.quota': 'Couldn\u2019t save: browser storage is full',
    'notice.quotaAvatar': 'Couldn\u2019t save: storage full (avatar too large — try a smaller image)',
    'notice.avatar': 'Couldn\u2019t process that image, try another one',
    'hello.birthday': 'Happy birthday',

    'lunar.prefix': 'Lunar',
    'lunar.unknown': 'lunar date unavailable',
  },
}

var WEEKDAY_NAMES = {
  zh: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
}

var STEM_PINYIN = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui']
var STEM_ZH = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
var BRANCH_PINYIN = ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai']
var BRANCH_ZH = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
var ANIMAL_EN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig']

var UI_LANG = 'zh'   // 占位；真正取值在 detectLang 定义之后（函数声明会提升）

function detectLang() {
  var saved = lsGet(LS_LANG)
  if (saved === 'zh' || saved === 'en') return saved
  try {
    return String(window.navigator.language || 'zh').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'
  } catch (e) {
    return 'zh'
  }
}

function setUiLang(v) {
  UI_LANG = v === 'en' ? 'en' : 'zh'
}

function getLangPref() {
  var saved = lsGet(LS_LANG)
  return saved === 'zh' || saved === 'en' ? saved : 'auto'
}

var FORTUNE_ITEMS_EN = {
  '求财': 'Wealth', '婚姻': 'Marriage', '自身': 'Self', '家宅': 'Home',
  '交易': 'Business', '行人': 'Traveler', '疾病': 'Illness', '失物': 'Lost items',
  '移徒': 'Moving', '六甲': 'Childbirth', '山坟': 'Burial', '讼词': 'Lawsuit',
  '田蚕': 'Harvest', '寻人': 'Missing person', '六畜': 'Livestock',
}

function itemLabel(zh) {
  if (UI_LANG !== 'en') return zh
  return FORTUNE_ITEMS_EN[zh] || zh
}

function saveLangPref(v) {
  return lsSet(LS_LANG, v === 'auto' ? null : v)
}

UI_LANG = detectLang()

function T(key, vars) {
  var pack = I18N[UI_LANG] || I18N.zh
  var s = pack[key]
  if (s == null) s = I18N.zh[key]
  if (s == null) return key
  if (vars) {
    s = s.replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] == null ? '' : String(vars[k])
    })
  }
  return s
}

function enBlock(name) {
  return (EN && EN[name]) || null
}

function dispJieqi(name) {
  if (UI_LANG === 'en') {
    var map = (EN && EN.names && EN.names.jieqi) || {}
    if (map[name]) return map[name]
  }
  return name
}

function dispFest(name) {
  if (UI_LANG === 'en') {
    var map = (EN && EN.names && EN.names.fest) || {}
    if (map[name]) return map[name]
  }
  return name
}

function kindLabel(kind) {
  return T('kind.' + (kind || 'other'))
}

function weekdayOf(date) {
  return WEEKDAY_NAMES[UI_LANG === 'en' ? 'en' : 'zh'][date.getDay()]
}

function lunarTextLang(date) {
  var l = lunarOf(date)
  if (!l) return T('lunar.unknown')
  if (UI_LANG === 'en') return T('lunar.prefix') + ' ' + l.month + '/' + l.day
  return l.text
}

function ganzhiTextLang(date) {
  var g = ganzhiOf(date)
  if (!g) return ''
  if (UI_LANG === 'en') {
    var stem = STEM_ZH.indexOf(g[0].charAt(0))
    var branch = BRANCH_ZH.indexOf(g[0].charAt(1))
    var animal = ANIMAL_EN[(BRANCH_ZH.indexOf(g[1]) + 12) % 12] || 'Horse'
    var pinyin = (STEM_PINYIN[stem] || '') + (BRANCH_PINYIN[branch] || '')
    return pinyin + ' · ' + animal
  }
  return g[0] + '年 · ' + g[1]
}

function enBlessOf(group, key) {
  var b = enBlock('blessings')
  if (!b || !b[group]) return null
  return b[group][key] || null
}

function enTimeBless(slot, season) {
  var t = enBlock('timebless')
  if (!t || !t[slot] || !t[slot][season]) return null
  return t[slot][season]
}

function enEventBless(kind, seed) {
  var e = enBlock('eventbless')
  var arr = e && e[kind]
  if (!arr || !arr.length) return null
  return arr[Math.abs(seed) % arr.length]
}


/* ═══ 语言相关显示助手（后定义，覆盖前面的占位实现）═══ */

Object.assign(I18N.zh, {
  'app.name': '许愿气泡',
  'bubble.title': '启程问候',
  'close': '收起',
  'btn.sign': '摇一签',
  'btn.identity': '身份卡',
  'btn.schedule': '日程',
  'btn.again': '再摇一签',
  'btn.add': '添加 · 可继续',
  'btn.back': '返回',
  'btn.save': '保存身份卡',
  'btn.reset': '恢复默认',
  'btn.copy': '复制 JSON',
  'btn.pick': '图片',
  'btn.pickTitle': '上传一张头像图片',
  'moment.fest': '节日',
  'moment.jieqi': '节气',
  'moment.before': '距',
  'moment.days': '{n} 天',
  'moment.here': '此刻',
  'ev.today': '今天 {n} 件事',
  'ev.more': '还有 {n} 项',
  'ev.tomorrow': '明天',
  'ev.inDays': '还有 {n} 天',
  'ev.yearlyText': '每年',
  'ev.lead': '提前 {n} 天',
  'ev.title': '日程卡',
  'ev.tagline': '共 {n} 条 · 生日、纪念日、会议、待办；当天出现在气泡里，还能提前 N 天提醒',
  'ev.empty': '还没有登记任何日子。下面填一条，那天启动时就会在气泡里提醒你；一条一条加，不限于一条。',
  'ev.f.title': '事情',
  'ev.f.date': '日期',
  'ev.f.time': '时间',
  'ev.f.lead': '提前 N 天',
  'ev.f.kind': '类型',
  'ev.f.yearly': '每年重复（生日、纪念日勾上）',
  'ev.ph.title': '比如：产品评审会 / 她的生日',
  'ev.leadTip': '0 = 当天才提醒',
  'ev.del': '删除',
  'ev.hint': '时间会显示在卡片上当提醒；存储位置 ',
  'ev.api': '控制台可用 ',
  'ident.title': '身份卡',
  'ident.tagline': '启动问候里的称呼、头衔与签名都从这里来',
  'ident.f.name': '称呼',
  'ident.f.avatar': '头像',
  'ident.f.title': '身份',
  'ident.f.motto': '一句签名',
  'ident.ph.name': '朋友',
  'ident.ph.title': '掌舵人',
  'ident.ph.motto': '把想做的事，做成正在做的事。',
  'ident.ph.emoji': '🧭',
  'ident.autoShow': '每次启动都弹出这张气泡',
  'ident.showOrb': '收起后留一个浮动入口',
  'ident.edit': '编辑身份卡',
  'ident.lang': '界面语言',
  'lang.auto': '跟随系统',
  'fortune.shaking': '签筒摇动中…',
  'fortune.sign': '第 {n} 签 / {total}',
  'fortune.gloss': '解 曰',
  'fortune.yi': '宜',
  'fortune.ji': '忌',
  'fortune.level.3': '上上',
  'fortune.level.2': '上',
  'fortune.level.1': '中',
  'fortune.level.0': '下',
  'fortune.classical': '签诗为中文古体，下面的解释即其意',
  'hello.birthday': '生日快乐',
  'notice.quota': '保存失败：浏览器存储空间不足（头像图片可能太大，试试换小图）'
})

Object.assign(I18N.en, {
  'app.name': 'Wish Bubble',
  'bubble.title': 'Welcome back',
  'close': 'Close',
  'btn.sign': 'Draw a slip',
  'btn.identity': 'Identity',
  'btn.schedule': 'Schedule',
  'btn.again': 'Draw again',
  'btn.add': 'Add · keep going',
  'btn.back': 'Back',
  'btn.save': 'Save identity',
  'btn.reset': 'Reset',
  'btn.copy': 'Copy JSON',
  'btn.pick': 'Image',
  'btn.pickTitle': 'Upload an avatar image',
  'moment.fest': 'Festival',
  'moment.jieqi': 'Solar term',
  'moment.before': 'in',
  'moment.days': '{n}d',
  'moment.here': 'Now',
  'ev.today': '{n} thing(s) today',
  'ev.more': 'and {n} more',
  'ev.tomorrow': 'Tomorrow',
  'ev.inDays': 'in {n} days',
  'ev.yearlyText': 'yearly',
  'ev.lead': '{n}d ahead',
  'ev.title': 'Schedule',
  'ev.tagline': '{n} entries · birthdays, anniversaries, meetings, tasks — shown in the bubble on the day, with an N-day heads-up',
  'ev.empty': 'Nothing saved yet. Add one below and it will greet you on that day — add as many as you like.',
  'ev.f.title': 'What',
  'ev.f.date': 'Date',
  'ev.f.time': 'Time',
  'ev.f.lead': 'Heads-up (days)',
  'ev.f.kind': 'Type',
  'ev.f.yearly': 'Repeat every year (for birthdays / anniversaries)',
  'ev.ph.title': 'e.g. design review / her birthday',
  'ev.leadTip': '0 = only on the day',
  'ev.del': 'Delete',
  'ev.hint': 'The time appears on the card as a reminder. Stored in ',
  'ev.api': 'Console API ',
  'ident.title': 'Identity card',
  'ident.tagline': 'The name, title and motto used in the startup greeting come from here',
  'ident.f.name': 'Name',
  'ident.f.avatar': 'Avatar',
  'ident.f.title': 'Title',
  'ident.f.motto': 'One line',
  'ident.ph.name': 'Friend',
  'ident.ph.title': 'Helmsman',
  'ident.ph.motto': 'Make what you want the thing you are doing.',
  'ident.ph.emoji': '🧭',
  'ident.autoShow': 'Show this bubble on every startup',
  'ident.showOrb': 'Leave a floating button when closed',
  'ident.edit': 'Edit identity card',
  'ident.lang': 'Language',
  'lang.auto': 'System',
  'fortune.shaking': 'Shaking the cylinder…',
  'fortune.sign': 'Lot {n} / {total}',
  'fortune.gloss': 'Reading',
  'fortune.yi': 'Do',
  'fortune.ji': "Don't",
  'fortune.level.3': 'Excellent',
  'fortune.level.2': 'Good',
  'fortune.level.1': 'Fair',
  'fortune.level.0': 'Low',
  'fortune.classical': 'The verse and its reading are in Chinese; the rest of the card is translated.',
  'hello.birthday': 'happy birthday',
  'notice.quota': 'Save failed: browser storage is full (the avatar image may be too large — try a smaller one)'
})

var MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
var WEEKDAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
var ANIMAL_LIST = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪']

function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s }

function slotLabelLang(slot) {
  if (UI_LANG === 'en') {
    return ({ morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Late night' })[slot] || ''
  }
  return SLOT_LABEL[slot] || ''
}

function weekdayOf(date) {
  return UI_LANG === 'en' ? WEEKDAY_EN[date.getDay()] : WEEKDAY_CN[date.getDay()]
}

function monthDayLang(date) {
  var d = date.getDate()
  if (UI_LANG === 'en') return MONTH_EN[date.getMonth()] + ' ' + d
  return (date.getMonth() + 1) + '月' + d + '日'
}

function lunarTextLang(l) {
  if (!l) return ''
  if (UI_LANG === 'en') return 'Lunar ' + l.month + '/' + l.day
  return (l.isLeap ? '闰' : '') + (LUNAR_MONTH_CN[l.month] || '') + (LUNAR_DAY_CN[l.day] || '')
}

function ganzhiTextLang(gz) {
  if (!gz) return ''
  if (UI_LANG === 'en') {
    var gzStr = String(gz.gz || '')
    var stem = STEM_PINYIN[STEM_ZH.indexOf(gzStr.charAt(0))] || ''
    var branch = BRANCH_PINYIN[BRANCH_ZH.indexOf(gzStr.charAt(1))] || ''
    var animal = ANIMAL_EN[ANIMAL_LIST.indexOf(String(gz.sx || ''))] || ''
    var head = (capitalize(stem) + (branch ? ' ' + branch : '')).trim() || 'Year'
    return head + ' · ' + (animal ? capitalize(animal) + ' Year' : '')
  }
  return gz.text || ''
}

function nextNamed(o, kind) {
  if (!o) return o
  var c = {}
  for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) c[k] = o[k]
  c.name = kind === 'jieqi' ? dispJieqi(o.name) : dispFest(o.name)
  return c
}

function greetingOf(hour) {
  return UI_LANG === 'en' ? timeGreetingEn(hour) : timeGreeting(hour)
}

function enPick(pool, seed) {
  return pool && pool.length ? pool[seed % pool.length] : null
}

function enSeasonBless(season, date) {
  var pool = EN.blessings && EN.blessings.seasons && EN.blessings.seasons[season]
  var pick = enPick(pool, hashStr(dayKey(date)))
  return pick ? { line: pick.line, bless: pick.bless } : null
}

function enJieqiBless(name) {
  var row = EN.blessings && EN.blessings.jieqi && EN.blessings.jieqi[name]
  return row ? { line: row.line, bless: row.bless } : null
}

function enFestBless(name) {
  var row = EN.blessings && EN.blessings.festivals && EN.blessings.festivals[name]
  return row ? { line: row.line, bless: row.bless } : null
}

function enTimeBless(slot, season, date) {
  var pool = EN.timebless && EN.timebless[slot] && EN.timebless[slot][season]
  return enPick(pool, hashStr(dayKey(date) + '#' + slot)) || ''
}

function timeGreetingEn(hour) {
  var h = hour == null ? new Date().getHours() : hour
  if (h >= 0 && h < 5) return 'still up'
  if (h < 9) return 'good morning'
  if (h < 11) return 'morning'
  if (h < 13) return 'good noon'
  if (h < 17) return 'good afternoon'
  if (h < 19) return 'good evening'
  if (h < 23) return 'evening'
  return 'late night'
}

var DEFAULT_IDENTITY_EN = { name: 'Friend', title: 'Helmsman', avatar: '🧭', motto: 'Do the thing you want to do.' }


/* ── 地区（0.3.0 起） ── */
Object.assign(I18N.zh, {
  'where.f': '地区',
  'where.auto': '自动（按系统时区）',
  'where.search': '搜城市，如 杭州 / Hangzhou',
  'where.locate': '定位到我',
  'where.locating': '定位中…',
  'where.denied': '定位被拒绝，可以手动搜城市',
  'where.noGeo': '这个环境不支持定位，请手动搜城市',
  'where.fail': '定位失败，请手动搜城市',
  'where.noResult': '没找到这座城市',
  'where.locNear': '📍 {n} 附近',
  'where.south': '南半球',
  'where.tropics': '热带',
  'season.spring': '春', 'season.summer': '夏', 'season.autumn': '秋', 'season.winter': '冬',
})
Object.assign(I18N.en, {
  'where.f': 'Region',
  'where.auto': 'Auto (system time zone)',
  'where.search': 'Search a city (杭州 / Hangzhou)',
  'where.locate': 'Use my location',
  'where.locating': 'Locating…',
  'where.denied': 'Location denied — search a city instead',
  'where.noGeo': 'Geolocation is not available here',
  'where.fail': 'Locate failed — search a city instead',
  'where.noResult': 'No such city',
  'where.locNear': '📍 near {n}',
  'where.south': 'Southern hemisphere',
  'where.tropics': 'Tropics',
  'season.spring': 'Spring', 'season.summer': 'Summer', 'season.autumn': 'Autumn', 'season.winter': 'Winter',
})
function seasonWord(season) { return T('season.' + season) }
