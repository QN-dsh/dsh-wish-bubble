/* ═══════════ 组件 ═══════════ */

var useEffect = React.useEffect
var useState = React.useState
var useMemo = React.useMemo
var useCallback = React.useCallback
var useRef = React.useRef

var SHOW_DELAY = 820
var autoShowTimer = null          // 启动后多久弹出
var CLOSE_MS = 260            // 收起动画时长
var SHAKE_MS = 1180           // 摇签筒时长

/* ── 图标 ── */

function IconX() {
  return h('svg', { viewBox: '0 0 24 24' },
    h('path', { d: 'M6 6 L18 18 M18 6 L6 18', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', fill: 'none' }))
}
function IconSign() {
  return h('svg', { viewBox: '0 0 24 24' },
    h('path', { d: 'M9 3.2 L10.6 14.4 M14 3 L14.4 14.2', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', fill: 'none' }),
    h('path', { d: 'M6.4 13.6 h11.2 a1 1 0 0 1 1 1.1 l-.7 5.6 a1.6 1.6 0 0 1-1.6 1.4 H8.1 a1.6 1.6 0 0 1-1.6-1.4 l-.7-5.6 a1 1 0 0 1 1-1.1 Z', stroke: 'currentColor', strokeWidth: 1.5, fill: 'none' }))
}
function IconCard() {
  return h('svg', { viewBox: '0 0 24 24' },
    h('rect', { x: 3.2, y: 5, width: 17.6, height: 14, rx: 2.6, stroke: 'currentColor', strokeWidth: 1.5, fill: 'none' }),
    h('circle', { cx: 9, cy: 10.6, r: 1.9, stroke: 'currentColor', strokeWidth: 1.4, fill: 'none' }),
    h('path', { d: 'M5.8 16.4 c.9-1.6 4.7-1.6 5.6 0 M14.4 9.6 h4.2 M14.4 13 h3.2', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', fill: 'none' }))
}
function IconChevron() {
  return h('svg', { viewBox: '0 0 24 24', width: 11, height: 11 },
    h('path', { d: 'M9 5 L16 12 L9 19', stroke: 'currentColor', strokeWidth: 2, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' }))
}

/* 签筒 */
function ShakerCan(props) {
  return h('svg', {
    viewBox: '0 0 80 104', className: 'wb-can' + (props.shaking ? ' wb-shaking' : ''), 'aria-hidden': 'true',
  },
    h('g', { stroke: 'currentColor', fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' },
      // 签
      h('path', { d: 'M30 14 L27 44', strokeWidth: 2.4, opacity: 0.9 }),
      h('path', { d: 'M40 8 L40 44', strokeWidth: 2.4, opacity: 0.9 }),
      h('path', { d: 'M50 16 L53 44', strokeWidth: 2.4, opacity: 0.9 }),
      h('path', { d: 'M40 8 L46 6 L47 12 Z', strokeWidth: 1.4, fill: 'currentColor', fillOpacity: 0.25 }),
      // 筒身
      h('path', { d: 'M20 44 h40 l-3.4 46 a5 5 0 0 1-5 4.4 H28.4 a5 5 0 0 1-5-4.4 Z', strokeWidth: 2 }),
      h('path', { d: 'M20 44 a20 5 0 0 1 40 0', strokeWidth: 2 }),
      h('path', { d: 'M26.5 60 h27 M25 76 h30', strokeWidth: 1.2, opacity: 0.35 }),
      h('path', { d: 'M40 44 v46', strokeWidth: 1.1, opacity: 0.28 }),
    ))
}

/* ── 主题明暗判定 ── */

function parseColor(str) {
  if (!str) return null
  var s = String(str).trim()
  var m = s.match(/^#([0-9a-f]{3})$/i)
  if (m) { var x = m[1]; return [parseInt(x[0] + x[0], 16), parseInt(x[1] + x[1], 16), parseInt(x[2] + x[2], 16), 1] }
  m = s.match(/^#([0-9a-f]{6})$/i)
  if (m) { var v = parseInt(m[1], 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255, 1] }
  m = s.match(/rgba?\(([^)]+)\)/i)
  if (m) {
    var p = m[1].split(/[,\s\/]+/).filter(Boolean).map(Number)
    if (p.length >= 3) return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]
  }
  return null
}

function luminance(rgb) {
  var f = function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4) }
  return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2])
}

function detectTone() {
  try {
    var de = document.documentElement
    var flag = (de.getAttribute('data-theme') || de.getAttribute('data-tone') || de.className || '') + ' ' +
      ((document.body && document.body.className) || '')
    if (/dark/i.test(flag)) return 'dark'
    if (/(^|\s)(light|day)(\s|$)/i.test(flag)) return 'light'
    var probe = getComputedStyle(de)
    var candidates = ['--dsw-alias-bg-base', '--dsw-alias-bg-overlay', '--dsw-alias-bg-layer-1']
    for (var i = 0; i < candidates.length; i++) {
      var c = parseColor(probe.getPropertyValue(candidates[i]))
      if (c && c[3] > 0.05) return luminance(c) < 0.42 ? 'dark' : 'light'
    }
    var els = [document.body, de]
    for (var j = 0; j < els.length; j++) {
      if (!els[j]) continue
      var bg = parseColor(getComputedStyle(els[j]).backgroundColor)
      if (bg && bg[3] > 0.4) return luminance(bg) < 0.42 ? 'dark' : 'light'
    }
  } catch (e) {}
  try { if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark' } catch (e) {}
  return 'light'
}

/* ── 小部件 ── */

function MetaBadge(props) { return h('span', { key: props.k, className: 'wb-badge' }, props.children) }

function ThemeStyle(moment) {
  return {
    '--wb-from': moment.theme.from,
    '--wb-to': moment.theme.to,
    '--wb-accent': moment.theme.accent,
  }
}

function CardShell(props) {
  var moment = props.moment
  // 提示条插在 HeaderMeta 之后（四个视图的第一个子节点都是 HeaderMeta）
  var kids = props.children
  if (props.notice) {
    kids = React.Children.toArray(kids)
    kids.splice(kids.length > 1 ? 1 : 0, 0,
      h('div', { key: 'wb-notice', className: 'wb-notice', role: 'status' }, props.notice))
  }
  return h('div', { className: 'wb-card' + (props.closing ? ' wb-closing' : '') + (props.mod ? ' ' + props.mod : ''), style: ThemeStyle(moment), role: 'dialog', 'aria-modal': 'false', 'aria-label': T('bubble.title') },
    h('div', { className: 'wb-tint' }),
    artLayer(moment),
    h('div', { className: 'wb-watermark' }, motifSvg(moment.theme.motif, 168)),
    h('div', { className: 'wb-sheen' }),
    h('div', { className: 'wb-tail' }),
    h('div', { className: 'wb-body' },
      h('div', { className: 'wb-content' }, kids),
      props.onClose ? h('button', { className: 'wb-close', onClick: props.onClose, 'aria-label': T('close'), title: T('close') }, IconX()) : null
    )
  )
}

function regionHint(m) {
  var w = m.where
  if (!w) return ''
  if (w.district) return (UI_LANG === 'en' ? (w.en || w.name) : w.name) + ' · ' + w.district
  if (w.mode === 'geo' || w.near) return T('where.locNear', { n: UI_LANG === 'en' ? (w.nearEn || w.en || w.name) : (w.near || w.name) })
  if (w.manual) return UI_LANG === 'en' ? (w.en || w.name) : w.name
  if (w.hemi === 'south') return T('where.south')
  if (w.hemi === 'tropical') return T('where.tropics')
  return ''
}

// 地区选择：搜城市 / 一键定位 / 回到自动
function RegionPicker(props) {
  var st = React.useState('')
  var q = st[0]
  var setQ = st[1]
  var bs = React.useState(false)
  var busy = bs[0]
  var setBusy = bs[1]
  var ms = React.useState('')
  var msg = ms[0]
  var setMsg = ms[1]

  var pref = regionPref()
  var geo = regionGeo()
  var curLabel = pref === 'geo'
    ? T('where.locNear', { n: UI_LANG === 'en' ? (geo.nearEn || geo.en) : (geo.near || geo.name) })
    : pref.indexOf('city:') === 0
      ? (UI_LANG === 'en' ? geo.en || geo.name : geo.name)
      : T('where.auto')

  function choose(v) {
    if (props.onRegion) props.onRegion(v)
    setQ('')
    setMsg('')
  }
  function locate() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setMsg(T('where.noGeo'))
      return
    }
    setBusy(true)
    setMsg(T('where.locating'))
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        setGeoLoc(pos.coords.latitude, pos.coords.longitude)
        setBusy(false)
        setMsg('')
        if (props.onRegion) props.onRegion('geo')
      },
      function (err) {
        setBusy(false)
        setMsg(err && err.code === 1 ? T('where.denied') : T('where.fail'))
      },
      { timeout: 8000, maximumAge: 600000 }
    )
  }

  var results = q ? searchCities(q) : []
  return h('div', { className: 'wb-field' },
    h('label', null, T('where.f') + ' · ' + curLabel),
    h('div', { className: 'wb-city-row' },
      h('input', {
        className: 'wb-input wb-city-input',
        value: q,
        placeholder: T('where.search'),
        onChange: function (e) { setQ(e.target.value) },
      }),
      h('button', {
        type: 'button', className: 'wb-btn wb-btn-ghost wb-locate',
        onClick: locate, disabled: busy,
      }, '📍 ' + T('where.locate'))
    ),
    q ? h('div', { className: 'wb-city-list' },
      results.length
        ? results.map(function (c) {
          return h('button', {
            type: 'button', key: c.id, className: 'wb-city-item',
            onClick: function () { choose('city:' + c.id) },
          }, (UI_LANG === 'en' ? c.en : c.name) + (UI_LANG === 'en' ? ' · ' + c.name : ''))
        })
        : h('div', { className: 'wb-city-empty' }, T('where.noResult'))
    ) : null,
    h('button', {
      type: 'button', className: 'wb-city-auto',
      onClick: function () { choose('auto') },
    }, '↺ ' + T('where.auto')),
    msg ? h('div', { className: 'wb-region-msg' }, msg) : null
  )
}

function HeaderMeta(props) {
  var m = props.moment
  var special = m.kind !== 'season'
  return h('div', { className: 'wb-head' },
    h('div', { className: 'wb-chip' }, motifSvg(m.theme.motif, 22)),
    h('div', { className: 'wb-meta' },
      h('div', { className: 'wb-meta-top' }, m.monthDay + ' · ' + m.weekday,
        regionHint(m) ? h('span', { className: 'wb-region' }, ' · 🌏 ' + regionHint(m)) : null,
        m.weather && isFinite(m.weather.temp) ? h('span', { className: 'wb-wchip' }, ' · ' + weatherChipText(m.weather)) : null),
      h('div', { className: 'wb-meta-sub' },
        h('span', null, m.lunarText || '——'),
        h('span', { className: 'wb-sep' }, '·'),
        h('span', null, m.ganzhiText || ''),
        special
          ? h(MetaBadge, { k: 'sp' }, m.kind === 'event'
            ? ((m.calKind && m.calKind !== 'season')
              ? (m.calKind === 'festival' ? T('moment.fest') : T('moment.jieqi')) + ' · ' + m.calName + ' · '
              : '') + kindLabel(m.eventKindKey)
            : (m.kind === 'festival' ? T('moment.fest') : T('moment.jieqi')) + ' · ' + m.name)
          : (m.nextJq ? h(MetaBadge, { k: 'nq' }, T('moment.before') + ' ' + m.nextJq.name + ' ' + T('moment.days', { n: m.nextJq.days })) : null)
      )
    )
  )
}

/* 头像：emoji 或上传的图片都走这一个渲染器 */
function isImageAvatar(v) { return typeof v === 'string' && v.slice(0, 11) === 'data:image/' }

function AvatarNode(props) {
  var v = props.value || ''
  return h('div', { className: props.className || 'wb-avatar' },
    isImageAvatar(v) ? h('img', { src: v, alt: '', draggable: false }) : v
  )
}

/* ── 问候页 ── */

function GreetingView(props) {
  var m = props.moment, id = props.identity
  var hour = props.now.getHours()
  return h(CardShell, { moment: m, closing: props.closing, onClose: props.onClose, notice: props.notice },
    h(HeaderMeta, { moment: m }),
    h('div', { className: 'wb-hello' }, id.name + (UI_LANG === 'en' ? ', ' : '，') + (m.hello || greetingOf(hour))),
    h('div', { className: 'wb-tagline' }, (id.title || '') + ' · ' + (id.motto || '')),
    m.kind === 'event' ? h('div', { className: 'wb-remind' },
      h('div', { className: 'wb-remind-head' }, T('ev.today', { n: m.events.length })),
      m.events.slice(0, 3).map(function (ev) {
        return h('div', { key: ev.id, className: 'wb-remind-row' },
          h('span', { className: 'wb-remind-icon' }, eventKind(ev.kind).icon),
          h('div', { className: 'wb-remind-body' },
            h('div', { className: 'wb-remind-title' }, ev.title),
            h('div', { className: 'wb-remind-when' }, eventWhen(ev) + (ev.note ? ' · ' + ev.note : ''))
          )
        )
      }),
      m.events.length > 3
        ? h('div', { className: 'wb-remind-more' }, T('ev.more', { n: m.events.length - 3 }))
        : null
    ) : null,
    m.ahead && m.ahead.length
      ? h('div', { className: 'wb-ahead' },
        m.ahead.slice(0, 2).map(function (u) {
          return h('div', { key: u.event.id, className: 'wb-ahead-row' },
            h('span', { className: 'wb-ahead-days' }, u.days === 1 ? T('ev.tomorrow') : T('ev.inDays', { n: u.days })),
            h('span', { className: 'wb-ahead-title' },
              eventKind(u.event.kind).icon + ' ' + u.event.title +
              (u.event.time ? ' · ' + u.event.time : '') +
              (u.event.yearly ? ' · ' + T('ev.yearlyText') : ''))
          )
        })
      ) : null,
    h('div', { className: 'wb-quote' }, m.line),
    h('div', { className: 'wb-bless' }, m.bless),
    m.kind !== 'season' && m.timeBless
      ? h('div', { className: 'wb-timebless' }, T('moment.here') + ' · ' + m.timeBless)
      : null,
    (function () {
      var wl = m.weather ? weatherLine(m.weather, new Date()) : null
      return wl ? h('div', { className: 'wb-weather' },
        h('span', { className: 'wb-weather-icon' }, wl.icon),
        h('span', null, wl.text)) : null
    })(),
    h('div', { className: 'wb-actions' },
      h('button', { className: 'wb-btn wb-btn-primary', onClick: props.onDraw }, IconSign(), T('btn.sign')),
      h('button', { className: 'wb-btn wb-btn-ghost', onClick: props.onIdentity }, IconCard(), T('btn.identity')),
      h('button', { className: 'wb-btn wb-btn-ghost', onClick: props.onEvents }, T('btn.schedule'))
    ),
    h('div', {
      className: 'wb-idstrip', onClick: props.onIdentity, role: 'button', tabIndex: 0,
      onKeyDown: function (e) { if (e.key === 'Enter' || e.key === ' ') props.onIdentity() },
      title: T('ident.edit'),
    },
      AvatarNode({ className: 'wb-avatar', value: id.avatar }),
      h('div', null,
        h('div', { className: 'wb-idname' }, id.name),
        h('div', { className: 'wb-idtitle' }, id.title)
      ),
      h('div', { className: 'wb-idmotto' }, id.motto),
      h('div', { className: 'wb-idgo' }, IconChevron())
    )
  )
}

/* ── 签页 ── */

function FortuneView(props) {
  var f = props.fortune
  var m = props.moment
  if (!f) {
    return h(CardShell, { moment: m, closing: props.closing, notice: props.notice },
      h(HeaderMeta, { moment: m }),
      h('div', { className: 'wb-shaker' },
        h(ShakerCan, { shaking: true }),
        h('div', { className: 'wb-shaker-hint' }, T('fortune.shaking'))
      )
    )
  }
  return h(CardShell, { moment: m, closing: props.closing, onClose: props.onClose, notice: props.notice },
    h(HeaderMeta, { moment: m }),
    h('div', { className: 'wb-fortune', 'aria-live': 'polite' },
      h('div', { className: 'wb-sign-top' },
        h('span', { className: 'wb-sign-no' }, T('fortune.sign', { n: f.id, total: FORTUNE_COUNT })),
        h('span', { className: 'wb-level', style: { color: f.tint } }, f.level)
      ),
      h('div', { className: 'wb-sign-title' }, '「' + f.title + '」'),
      h('div', { className: 'wb-poem' },
        f.poem.map(function (line, i) { return h('div', { key: i, className: 'wb-poem-line' }, line) })
      ),
      UI_LANG === 'en' ? h('div', { className: 'wb-fortune-note' }, T('fortune.classical')) : null,
      h('div', { className: 'wb-rule' }, h('span', null, T('fortune.gloss'))),
      h('div', { className: 'wb-gloss' }, f.gloss),
      UI_LANG === 'en' ? null : (f.xiang ? h('div', { className: 'wb-xiang' }, f.xiang) : null),
      UI_LANG === 'en' ? null : h('div', { className: 'wb-grid' },
        f.items.map(function (it, i) {
          return h('div', { key: i, className: 'wb-grid-item' }, h('b', null, it[0]), h('i', null, it[1]))
        })
      ),
      h('div', { className: 'wb-yiji' },
        f.yi.map(function (t, i) { return h('span', { key: 'y' + i, className: 'wb-chipyi', 'data-k': 'yi' }, h('b', null, T('fortune.yi')), t) }),
        f.ji.map(function (t, i) { return h('span', { key: 'j' + i, className: 'wb-chipyi', 'data-k': 'ji' }, h('b', null, T('fortune.ji')), t) })
      ),
      h('div', { className: 'wb-sign-foot' },
        h('button', { className: 'wb-btn wb-btn-primary', onClick: props.onRedraw }, IconSign(), T('btn.again')),
        h('button', { className: 'wb-btn wb-btn-ghost', onClick: props.onClose }, T('close'))
      )
    )
  )
}

/* ── 日程卡 ── */

function EventsView(props) {
  var m = props.moment
  var list = props.events || []
  var fs = useState({ title: '', date: dayKey(new Date()), time: '', yearly: true, kind: 'birthday', note: '', lead: 3 })
  var form = fs[0], setForm = fs[1]

  function upd(patch) { var n = Object.assign({}, form, patch); setForm(n) }
  function field(label, node) { return h('div', { className: 'wb-field' }, h('label', null, label), node) }
  function commit(next) {
    if (props.onChange) props.onChange(next)
  }
  function add() {
    var e = sanitizeEvent(form)
    if (!e) return
    commit(list.concat([e]))
    var n = Object.assign({}, form)
    n.title = ''
    n.note = ''
    setForm(n)
  }
  function del(id) {
    commit(list.filter(function (e) { return e.id !== id }))
  }

  var sorted = list.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0 })

  return h(CardShell, { moment: m, closing: props.closing, onClose: props.onClose, mod: 'wb-mod-events', notice: props.notice },
    h(HeaderMeta, { moment: m }),
    h('div', { className: 'wb-hello', style: { fontSize: '20px', marginTop: '13px' } }, T('ev.title')),
    h('div', { className: 'wb-tagline' }, T('ev.tagline', { n: sorted.length })),
    sorted.length
      ? h('div', { className: 'wb-evlist' },
        sorted.map(function (e) {
          var k = eventKind(e.kind)
          return h('div', { key: e.id, className: 'wb-evrow' },
            h('span', { className: 'wb-evrow-icon' }, k.icon),
            h('div', { className: 'wb-evrow-main' },
              h('div', { className: 'wb-evrow-title' }, e.title),
              h('div', { className: 'wb-evrow-when' },
                eventWhen(e) + (e.lead ? ' · ' + T('ev.lead', { n: e.lead }) : '') + (e.note ? ' · ' + e.note : ''))
            ),
            h('button', { className: 'wb-ev-del', title: T('ev.del'), onClick: function () { del(e.id) } }, '×')
          )
        })
      )
      : h('div', { className: 'wb-hint' }, T('ev.empty')),
    h('div', { className: 'wb-form' },
      field(T('ev.f.title'), h('input', {
        className: 'wb-input', value: form.title, placeholder: T('ev.ph.title'), maxLength: 24,
        onChange: function (e) { upd({ title: e.target.value }) },
      })),
      h('div', { className: 'wb-row3' },
        field(T('ev.f.date'), h('input', {
          className: 'wb-input', type: 'date', value: form.date,
          onChange: function (e) { upd({ date: e.target.value }) },
        })),
        field(T('ev.f.time'), h('input', {
          className: 'wb-input', type: 'time', value: form.time,
          onChange: function (e) { upd({ time: e.target.value }) },
        })),
        field(T('ev.f.lead'), h('input', {
          className: 'wb-input', type: 'number', min: 0, max: 14, value: form.lead,
          title: T('ev.leadTip'),
          onChange: function (e) { upd({ lead: e.target.value === '' ? 0 : Number(e.target.value) }) },
        }))
      ),
      field(T('ev.f.kind'), h('div', { className: 'wb-select-wrap' },
        h('select', {
          className: 'wb-select', value: form.kind,
          onChange: function (e) {
            var k = e.target.value
            upd({ kind: k, yearly: k === 'birthday' || k === 'anniversary' })
          },
        }, EVENT_ORDER.map(function (k) {
          return h('option', { key: k, value: k }, EVENT_KINDS[k].icon + ' ' + EVENT_KINDS[k].label)
        })),
        h('span', { className: 'wb-select-caret' }, '▾')
      )),
      h('label', { className: 'wb-toggle' },
        h('input', {
          type: 'checkbox', checked: !!form.yearly,
          onChange: function (e) { upd({ yearly: e.target.checked }) },
        }),
        T('ev.f.yearly')
      )
    ),
    h('div', { className: 'wb-hint' },
      T('ev.hint'),
      h('code', null, 'localStorage["' + LS_EVENTS + '"]'),
      h('br'),
      T('ev.api'),
      h('code', null, '__dshWishBubble.getEvents()'),
      ' / ',
      h('code', null, 'addEvent({...})'),
      ' / ',
      h('code', null, 'openEvents()')
    ),
    h('div', { className: 'wb-form-foot' },
      h('button', { className: 'wb-btn wb-btn-primary', onClick: add }, T('btn.add')),
      h('button', { className: 'wb-btn wb-btn-ghost', onClick: function () { props.onSaved() } }, T('btn.back'))
    )
  )
}

/* ── 身份卡 ── */

function IdentityView(props) {
  var m = props.moment
  var st = useState(props.identity)
  var draft = st[0], setDraft = st[1]
  var be = useState(props.behavior)
  var behavior = be[0], setBehavior = be[1]
  var copied = useState(false)[0]
  var fileRef = React.useRef(null)

  // 选图 → 居中裁成方形 → 缩到 160px → 压成 jpeg dataURL，避免撑爆 localStorage
  function pickAvatar(e) {
    var file = e.target && e.target.files && e.target.files[0]
    if (!file) return
    if (!/^image\//.test(file.type)) return
    var reader = new FileReader()
    reader.onload = function () {
      var img = new Image()
      img.onload = function () {
        try {
          var S = 160
          var cv = document.createElement('canvas')
          cv.width = S; cv.height = S
          var ctx2 = cv.getContext('2d')
          var side = Math.min(img.width, img.height)
          var sx = (img.width - side) / 2
          var sy = (img.height - side) / 2
          ctx2.drawImage(img, sx, sy, side, side, 0, 0, S, S)
          var d = Object.assign({}, draft)
          d.avatar = cv.toDataURL('image/jpeg', 0.86)
          setDraft(d)
        } catch (err) {
          if (typeof console !== 'undefined' && console.warn) console.warn('[dsh-wish-bubble] 头像处理失败：', err)
        }
      }
      img.onerror = function () {}
      img.src = String(reader.result || '')
    }
    reader.readAsDataURL(file)
    if (e.target) e.target.value = ''
  }

  function field(key, label, placeholder, max) {
    return h('div', { className: 'wb-field' },
      h('label', null, label),
      h('input', {
        className: 'wb-input', value: draft[key] == null ? '' : draft[key], placeholder: placeholder, maxLength: max,
        onChange: function (e) { var d = Object.assign({}, draft); d[key] = e.target.value; setDraft(d) },
      })
    )
  }

  function commit() {
    // ui.saveIdentity 写失败时返回 false 并自己设提示条；此时不要关掉身份卡
    var ok = props.onSave ? props.onSave(draft) : saveIdentity(draft)
    if (ok !== false && props.onSaved) props.onSaved()
  }

  return h(CardShell, { moment: m, closing: props.closing, onClose: props.onClose, mod: 'wb-mod-identity', notice: props.notice },
    h(HeaderMeta, { moment: m }),
    h('div', { className: 'wb-hello', style: { fontSize: '20px', marginTop: '13px' } }, T('ident.title')),
    h('div', { className: 'wb-tagline' }, T('ident.tagline')),
    h('div', { className: 'wb-form' },
      field('name', T('ident.f.name'), T('ident.ph.name'), 12),
      h('div', { className: 'wb-row2' },
        h('div', { className: 'wb-field' },
          h('label', null, T('ident.f.avatar')),
          h('div', { className: 'wb-avatar-row' },
            AvatarNode({ className: 'wb-avatar wb-avatar-lg', value: draft.avatar }),
            h('button', {
              className: 'wb-btn wb-btn-ghost wb-avatar-btn',
              title: T('btn.pickTitle'),
              onClick: function () { if (fileRef.current) fileRef.current.click() },
            }, T('btn.pick')),
            h('input', {
              className: 'wb-input wb-input-emoji',
              value: isImageAvatar(draft.avatar) ? '' : (draft.avatar || ''),
              placeholder: T('ident.ph.emoji'), maxLength: 4, title: T('ident.f.avatar'),
              onChange: function (e) { var d = Object.assign({}, draft); d.avatar = e.target.value; setDraft(d) },
            }),
            h('input', {
              type: 'file', accept: 'image/*', ref: fileRef, style: { display: 'none' },
              onChange: pickAvatar,
            })
          )
        ),
        field('title', T('ident.f.title'), T('ident.ph.title'), 16)
      ),
      field('motto', T('ident.f.motto'), T('ident.ph.motto'), 40),
      h('div', { className: 'wb-field' },
        h('label', null, T('ident.lang')),
        h('div', { className: 'wb-select-wrap' },
          h('select', {
            className: 'wb-select', value: getLangPref(),
            onChange: function (e) { if (props.onLang) props.onLang(e.target.value) },
          },
            h('option', { key: 'auto', value: 'auto' }, T('lang.auto')),
            h('option', { key: 'zh', value: 'zh' }, '中文'),
            h('option', { key: 'en', value: 'en' }, 'English')
          ),
          h('span', { className: 'wb-select-caret' }, '▾')
        )
      ),
      h(RegionPicker, { onRegion: props.onRegion }),
      h('label', { className: 'wb-toggle' },
        h('input', {
          type: 'checkbox', checked: !!behavior.autoShow,
          onChange: function (e) {
            var b = Object.assign({}, behavior, { autoShow: e.target.checked })
            setBehavior(b); props.onBehavior(b)
          },
        }),
        T('ident.autoShow')
      ),
      h('label', { className: 'wb-toggle' },
        h('input', {
          type: 'checkbox', checked: !!behavior.showOrb,
          onChange: function (e) {
            var b = Object.assign({}, behavior, { showOrb: e.target.checked })
            setBehavior(b); props.onBehavior(b)
          },
        }),
        T('ident.showOrb')
      )
    ),
    h('div', { className: 'wb-hint' },
      T('ev.hint'),
      h('code', null, 'localStorage["' + LS_ID + '"]'),
      h('br'),
      T('ev.api'),
      h('code', null, '__dshWishBubble.getIdentity()'),
      ' / ',
      h('code', null, 'setIdentity({...})'),
      ' / ',
      h('code', null, 'openIdentity()')
    ),
    h('div', { className: 'wb-form-foot' },
      h('button', { className: 'wb-btn wb-btn-primary', onClick: commit }, T('btn.save')),
      h('button', {
        className: 'wb-btn wb-btn-ghost wb-mini',
        onClick: function () {
          var d = Object.assign({}, DEFAULT_IDENTITY)
          setDraft(d)
          if (props.onSave) props.onSave(d)
          else saveIdentity(d)
        },
      }, T('btn.reset')),
      h('button', { className: 'wb-btn wb-btn-ghost wb-mini', onClick: props.onEvents }, T('btn.schedule')),
      h('button', {
        className: 'wb-btn wb-btn-ghost wb-mini',
        onClick: function () {
          try {
            navigator.clipboard.writeText(JSON.stringify(draft, null, 2))
          } catch (e) {}
        },
      }, T('btn.copy'))
    )
  )
}

/* ── 浮动入口 ── */

function Orb(props) {
  var m = props.moment
  return h('div', {
    className: 'wb-orb', style: ThemeStyle(m), role: 'button', tabIndex: 0, title: T('app.name'),
    onClick: props.onOpen,
    onKeyDown: function (e) { if (e.key === 'Enter' || e.key === ' ') props.onOpen() },
  }, motifSvg(m.theme.motif, 22))
}

/* ── 主组件 ── */

function WishBubble() {
  var tick = useState(0)
  var bump = tick[1]
  useEffect(function () {
    return ui.sub(function () { bump(function (n) { return n + 1 }) })
  }, [])

  var tone = useState(detectTone())
  var setTone = tone[1]
  useEffect(function () {
    var t = window.setInterval(function () { var next = detectTone(); if (next !== ui.tone) ui.set({ tone: next }) }, 2200)
    if (ui.tone !== tone[0]) ui.set({ tone: tone[0] })
    return function () { window.clearInterval(t) }
  }, [])

  // 启动延时弹出：模块级计时器，重复挂载（严格模式 / HMR）也只排一次
  useEffect(function () {
    if (!ui.behavior.autoShow) return
    if (ui.shown || autoShowTimer) return
    autoShowTimer = window.setTimeout(function () {
      autoShowTimer = null
      ui.shown = true
      try { ui.open() } catch (e) { if (window.console) window.console.warn('[dsh-wish-bubble] 开场失败：', e) }
    }, SHOW_DELAY)
  }, [])

  // Esc 收起
  useEffect(function () {
    function onKey(e) {
      if (e.key === 'Escape' && ui.phase !== 'closed') { e.stopPropagation(); ui.close() }
    }
    window.addEventListener('keydown', onKey, true)
    return function () { window.removeEventListener('keydown', onKey, true) }
  }, [])

  // 点卡片外收起（capture 只读不拦，App 自己的点击不受影响）
  useEffect(function () {
    function onDown(e) {
      if (ui.phase === 'closed' || ui.closing) return
      var t = e.target
      if (t && t.closest && t.closest('.wb-card')) return
      ui.close()
    }
    document.addEventListener('mousedown', onDown, true)
    return function () { document.removeEventListener('mousedown', onDown, true) }
  }, [])

  var open = ui.phase !== 'closed'
  var moment = useMemo(function () { return resolveDay(new Date(), ui.events) }, [ui.phase, ui.tick, ui.events, ui.lang, ui.region])
  var now = new Date()

  var nodes = [h('style', { key: 'css' }, WB_CSS)]

  if (open) {
    var closing = ui.closing
    var view
    if (ui.phase === 'fortune') {
      view = h(FortuneView, {
        key: 'fortune', moment: moment, fortune: ui.fortune, closing: closing, notice: ui.notice,
        onClose: ui.close, onRedraw: ui.redraw,
      })
    } else if (ui.phase === 'identity') {
      view = h(IdentityView, {
        key: 'identity', moment: moment, identity: ui.identity, behavior: ui.behavior, closing: closing, notice: ui.notice,
        onClose: ui.close, onSave: ui.saveIdentity, onBehavior: ui.saveBehavior, onEvents: ui.openEvents,
        onLang: ui.saveLang, onRegion: ui.saveRegion,
        onSaved: function () { ui.set({ phase: 'greet', closing: false }) },
      })
    } else if (ui.phase === 'events') {
      view = h(EventsView, {
        key: 'events', moment: moment, events: ui.events, closing: closing, notice: ui.notice,
        onClose: ui.close, onChange: ui.saveEventsList,
        onSaved: function () { ui.set({ phase: 'greet', closing: false }) },
      })
    } else {
      view = h(GreetingView, {
        key: 'greet', moment: moment, identity: ui.identity, closing: closing, notice: ui.notice, now: now,
        onClose: ui.close, onDraw: ui.draw, onIdentity: ui.openIdentity, onEvents: ui.openEvents,
      })
    }
    nodes.push(h('div', {
      key: 'root', className: 'wb-root', 'data-tone': ui.tone, 'data-open': '1',
    },
      h('div', { className: 'wb-veil' }),
      h('div', { className: 'wb-stage' }, view)
    ))
  } else if (ui.behavior.showOrb) {
    nodes.push(h('div', { key: 'root', className: 'wb-root', 'data-tone': ui.tone, 'data-open': '0' },
      h(Orb, { moment: moment, onOpen: ui.open })
    ))
  }

  return h(React.Fragment, null, nodes)
}
