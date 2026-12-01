/* ═══════════ 摇签：100 支观音签（离线数据）═══════════
   第一次开是「今日签」（同一天同一身份固定），之后每次再摇都是随机。
────────────────────────────────────────────────────── */

var FORTUNE_LEVEL = {
  上上: { rank: 3, tint: '#B5852B', label: '上上' },
  大吉: { rank: 3, tint: '#B5852B', label: '大吉' },
  上吉: { rank: 2, tint: '#B7733C', label: '上吉' },
  上中: { rank: 2, tint: '#B7733C', label: '上中' },
  上平: { rank: 2, tint: '#B7733C', label: '上平' },
  上: { rank: 2, tint: '#B7733C', label: '上' },
  中吉: { rank: 2, tint: '#B7733C', label: '中吉' },
  中上: { rank: 2, tint: '#B7733C', label: '中上' },
  中平: { rank: 1, tint: '#6A8494', label: '中平' },
  中中: { rank: 1, tint: '#6A8494', label: '中中' },
  中: { rank: 1, tint: '#6A8494', label: '中' },
  平: { rank: 1, tint: '#6A8494', label: '平' },
  平平: { rank: 1, tint: '#6A8494', label: '平平' },
  下: { rank: 0, tint: '#7C8394', label: '下' },
  下下: { rank: 0, tint: '#7C8394', label: '下下' },
}

var YI_POOL_EN = ['finish the thing you keep putting off', 'say it plainly', 'see someone you miss',
  'write the first line', 'take a road you never took', 'clear your desk',
  'leave the phone in a drawer for two hours', 'cook yourself a real meal',
  'open the window and let the air in', 'settle the numbers', 'go to bed early', 'write the idea down']
var JI_POOL_EN = ["jump to conclusions", 'reply while angry', 'pull an all-nighter to catch up',
  'change the plan on a whim', 'fight the schedule', 'overpromise',
  'reopen an old argument', 'decide on an empty stomach']

function levelInfo(level) {
  if (FORTUNE_LEVEL[level]) return FORTUNE_LEVEL[level]
  var s = String(level || '')
  if (s.indexOf('大') >= 0 || s.indexOf('上上') >= 0) return FORTUNE_LEVEL['上上']
  if (s.indexOf('上') >= 0) return FORTUNE_LEVEL['上吉']
  if (s.indexOf('中') >= 0 || s.indexOf('平') >= 0) return FORTUNE_LEVEL['中平']
  return FORTUNE_LEVEL['下']
}

var YI_POOL = [
  '把一直拖着的那件事做掉', '把话说清楚', '见一个想见的人', '动手写第一行',
  '走一条没走过的路', '整理一次桌面', '把手机放下两小时', '给自己煮顿像样的饭',
  '把窗户打开吹吹风', '把账算清楚', '早点睡', '把想法写下来',
]
var JI_POOL = [
  '急着下结论', '在气头上回消息', '熬夜补昨天的事', '临时改计划',
  '跟进度较劲', '把话说满', '和旧账纠缠', '空着肚子做决定',
]

function pickSome(pool, rnd, n) {
  var copy = pool.slice()
  var out = []
  for (var i = 0; i < n && copy.length; i++) out.push(copy.splice(Math.floor(rnd() * copy.length), 1)[0])
  return out
}

function poemLines(poem) {
  return String(poem || '')
    .split(/[，,。；;！!？?]/)
    .map(function (s) { return s.trim() })
    .filter(Boolean)
    .slice(0, 4)
}

// 展示哪几项仙机
var ITEM_KEYS = ['求财', '婚姻', '自身', '行人', '家宅', '疾病', '失物', '交易']

function buildFortune(idx, rnd) {
  var raw = FORT[idx]
  var lv = levelInfo(raw.level)
  var items = []
  var src = raw.items || {}
  for (var i = 0; i < ITEM_KEYS.length; i++) {
    var k = ITEM_KEYS[i]
    if (src[k]) items.push([itemLabel(k), src[k]])
  }
  return {
    id: raw.id,
    title: raw.title,
    level: UI_LANG === 'en' ? T('fortune.level.' + lv.rank) : lv.label,
    levelRaw: raw.level,
    rank: lv.rank,
    tint: lv.tint,
    poem: poemLines(raw.poem),
    gloss: raw.gloss,
    xiang: raw.xiang,
    items: items.slice(0, 6),
    yi: pickSome(UI_LANG === 'en' ? YI_POOL_EN : YI_POOL, rnd, 2),
    ji: pickSome(UI_LANG === 'en' ? JI_POOL_EN : JI_POOL, rnd, 1),
  }
}

// 今日签：同一天 + 同一身份 → 同一支
function dailyFortune(date, identity) {
  var seed = hashStr(dayKey(date) + '|' + (identity && identity.name ? identity.name : ''))
  return buildFortune(Math.floor(mulberry32(seed)() * FORT.length), mulberry32(seed ^ 0x9e3779b9))
}

// 再摇：随机，且不比刚摇到的那支重复
function randomFortune(prevId) {
  var rnd = mulberry32((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0)
  var idx = Math.floor(rnd() * FORT.length)
  if (prevId != null && FORT[idx].id === prevId && FORT.length > 1) idx = (idx + 1 + Math.floor(rnd() * 7)) % FORT.length
  return buildFortune(idx, rnd)
}

var FORTUNE_COUNT = FORT.length
