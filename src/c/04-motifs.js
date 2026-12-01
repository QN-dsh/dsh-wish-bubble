/* ═══════════ 母题（背景卡上的小图形）═══════════
   全部是 64×64 的线描 SVG，颜色走 currentColor，由主题色驱动。
──────────────────────────────────────────────────── */

function pth(d, o) {
  return h('path', Object.assign({
    d: d, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7,
    strokeLinecap: 'round', strokeLinejoin: 'round',
  }, o || {}))
}
function cir(cx, cy, r, o) {
  return h('circle', Object.assign({ cx: cx, cy: cy, r: r, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7 }, o || {}))
}
function ell(cx, cy, rx, ry, rot, o) {
  return h('ellipse', Object.assign({
    cx: cx, cy: cy, rx: rx, ry: ry, fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.6, transform: 'rotate(' + rot + ' 32 32)',
  }, o || {}))
}
function dot(cx, cy, r) { return h('circle', { cx: cx, cy: cy, r: r, fill: 'currentColor', stroke: 'none' }) }

var MOTIFS = {
  // 梅：五片小圆 + 中蕊 + 一段枝
  plum: function () {
    var a = []
    for (var i = 0; i < 5; i++) {
      var ang = (i * 72 - 90) * Math.PI / 180
      a.push(cir(32 + Math.cos(ang) * 13, 32 + Math.sin(ang) * 13, 7.2))
    }
    a.push(dot(32, 32, 2.2))
    a.push(pth('M6 58 C18 52 22 42 30 36'))
    return a
  },
  // 雪：六向，每向两撇
  snowflake: function () {
    var a = []
    for (var i = 0; i < 6; i++) {
      var ang = i * 60 * Math.PI / 180
      var c = Math.cos(ang), s = Math.sin(ang)
      a.push(pth('M32 32 L' + (32 + c * 24) + ' ' + (32 + s * 24)))
      var bx = 32 + c * 15, by = 32 + s * 15
      var px = -s * 7, py = c * 7
      a.push(pth('M' + bx + ' ' + by + ' L' + (bx + px + c * 4) + ' ' + (by + py + s * 4)))
      a.push(pth('M' + bx + ' ' + by + ' L' + (bx - px + c * 4) + ' ' + (by - py + s * 4)))
    }
    a.push(dot(32, 32, 2))
    return a
  },
  // 花：五瓣 + 蕊
  blossom: function () {
    var a = []
    for (var i = 0; i < 5; i++) a.push(ell(32, 20, 6.4, 9.4, i * 72))
    a.push(dot(32, 32, 2.6))
    return a
  },
  // 雨滴
  drop: function () {
    return [
      pth('M32 9 C32 9 46 27 46 37 A14 14 0 1 1 18 37 C18 27 32 9 32 9 Z'),
      pth('M26 38 C26 42 28 45 31 46', { strokeWidth: 1.3, opacity: 0.6 }),
    ]
  },
  // 太阳
  sun: function () {
    var a = [h('circle', { cx: 32, cy: 32, r: 12, fill: 'currentColor', opacity: 0.16 })]
    a.push(cir(32, 32, 12))
    for (var i = 0; i < 12; i++) {
      var ang = i * 30 * Math.PI / 180
      a.push(pth('M' + (32 + Math.cos(ang) * 18) + ' ' + (32 + Math.sin(ang) * 18) +
        ' L' + (32 + Math.cos(ang) * (i % 2 ? 23 : 26)) + ' ' + (32 + Math.sin(ang) * (i % 2 ? 23 : 26)),
        { strokeWidth: 1.5 }))
    }
    return a
  },
  // 叶：叶片 + 叶脉
  leaf: function () {
    return [
      pth('M50 12 C32 14 14 26 15 42 C16 53 27 54 38 48 C50 41 54 24 50 12 Z', { fill: 'currentColor', fillOpacity: 0.12 }),
      pth('M50 12 C42 20 30 34 16 48', { strokeWidth: 1.4 }),
      pth('M38 26 C34 28 31 32 30 36', { strokeWidth: 1.1, opacity: 0.7 }),
      pth('M44 19 C40 21 37 24 35 28', { strokeWidth: 1.1, opacity: 0.7 }),
    ]
  },
  // 果实：柿子
  fruit: function () {
    return [
      cir(32, 38, 16, { fill: 'currentColor', fillOpacity: 0.14 }),
      pth('M32 22 L32 14'),
      pth('M32 20 C26 16 20 17 17 20 C22 23 28 23 32 20 Z', { strokeWidth: 1.3 }),
      pth('M32 20 C38 16 44 17 47 20 C42 23 36 23 32 20 Z', { strokeWidth: 1.3 }),
    ]
  },
  // 麦穗
  wheat: function () {
    var a = [pth('M32 56 L32 20')]
    for (var i = 0; i < 4; i++) {
      var y = 24 + i * 7
      a.push(ell(26, y, 3.6, 6, 28, { transform: 'rotate(24 26 ' + y + ')' }))
      a.push(ell(38, y, 3.6, 6, -28, { transform: 'rotate(-24 38 ' + y + ')' }))
    }
    a.push(pth('M32 18 C32 12 30 9 27 6', { strokeWidth: 1.4 }))
    return a
  },
  // 月：一弯月 + 两颗星
  moon: function () {
    return [
      pth('M40 12 A20 20 0 1 0 40 52 A16 16 0 1 1 40 12 Z', { fill: 'currentColor', fillOpacity: 0.14 }),
      dot(47, 18, 1.6), dot(53, 27, 1.2),
    ]
  },
  // 四角星
  star: function () {
    return [
      pth('M32 8 C34 24 40 30 56 32 C40 34 34 40 32 56 C30 40 24 34 8 32 C24 30 30 24 32 8 Z',
        { fill: 'currentColor', fillOpacity: 0.12 }),
      dot(48, 16, 1.7), dot(17, 46, 1.3),
    ]
  },
  // 烟花
  firework: function () {
    var a = []
    for (var i = 0; i < 8; i++) {
      var ang = i * 45 * Math.PI / 180
      a.push(pth('M' + (32 + Math.cos(ang) * 10) + ' ' + (32 + Math.sin(ang) * 10) +
        ' L' + (32 + Math.cos(ang) * 24) + ' ' + (32 + Math.sin(ang) * 24), { strokeWidth: 1.5 }))
      a.push(dot(32 + Math.cos(ang) * 27, 32 + Math.sin(ang) * 27, 1.5))
    }
    return a
  },
  // 云 + 雨丝
  cloud: function () {
    return [
      pth('M18 40 A9 9 0 0 1 20 22 A12 12 0 0 1 43 21 A9 9 0 0 1 46 40 Z', { fill: 'currentColor', fillOpacity: 0.1 }),
      pth('M22 47 L20 53', { strokeWidth: 1.3, opacity: 0.75 }),
      pth('M32 47 L30 53', { strokeWidth: 1.3, opacity: 0.75 }),
      pth('M42 47 L40 53', { strokeWidth: 1.3, opacity: 0.75 }),
    ]
  },
  // 灯笼
  lantern: function () {
    return [
      pth('M32 8 L32 14'),
      pth('M24 14 L40 14'),
      pth('M24 14 C16 22 16 38 24 46 L40 46 C48 38 48 22 40 14 Z', { fill: 'currentColor', fillOpacity: 0.12 }),
      pth('M30 15 L30 45', { strokeWidth: 1.2, opacity: 0.65 }),
      pth('M34 15 L34 45', { strokeWidth: 1.2, opacity: 0.65 }),
      pth('M25 46 L39 46'),
      pth('M32 46 L32 56', { strokeWidth: 1.3 }),
    ]
  },
  // 菊：八条细瓣
  chrys: function () {
    var a = [dot(32, 32, 2.4)]
    for (var i = 0; i < 8; i++) {
      var ang = i * 45 * Math.PI / 180
      a.push(pth('M' + (32 + Math.cos(ang) * 8) + ' ' + (32 + Math.sin(ang) * 8) +
        ' Q' + (32 + Math.cos(ang) * 18) + ' ' + (32 + Math.sin(ang) * 18) +
        ' ' + (32 + Math.cos(ang) * 23) + ' ' + (32 + Math.sin(ang) * 23), { strokeWidth: 1.4 }))
    }
    return a
  },
}

function motifSvg(name, size, extraProps) {
  var draw = MOTIFS[name] || MOTIFS.blossom
  return h('svg', Object.assign({
    viewBox: '0 0 64 64', width: size || 24, height: size || 24,
    className: 'wb-motif-svg', 'aria-hidden': 'true',
  }, extraProps || {}), draw())
}

// Host 路由提供的专属图清单（'jieqi/大雪' -> true）。没有宿主时保持 null，全部回落季节图。
var REMOTE_ART = null

function remoteArtOf(moment) {
  if (!REMOTE_ART || !moment) return ''
  var keys = moment.artKeys || []
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i]
    if (k && REMOTE_ART[k.kind + '/' + k.name]) {
      return '/wish-bubble/art/' + k.kind + '/' + encodeURIComponent(k.name) + '.webp'
    }
  }
  return ''
}

function artOf(moment) {
  if (!moment) return ''
  var remote = remoteArtOf(moment)
  if (remote) return remote
  var keys = moment.artKeys || []
  for (var i = 0; i < keys.length; i++) {
    var group = ART[keys[i].kind]
    if (group && group[keys[i].name]) return group[keys[i].name]
  }
  return ART[moment.season] || ART[moment.artKey] || ''
}

function artLayer(moment) {
  var art = artOf(moment)
  if (!art) return null
  if (art.slice(0, 5) === 'data:' || art.charAt(0) === '/') {
    return h('div', {
      className: 'wb-art wb-art-photo',
      'aria-hidden': 'true',
      style: { backgroundImage: 'url(' + art + ')' },
    })
  }
  return h('div', { className: 'wb-art', 'aria-hidden': 'true', dangerouslySetInnerHTML: { __html: art } })
}
