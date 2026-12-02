/* 天气：问候从天气出发
   数据来源 wttr.in（免费、免 key、允许跨域），失败就静默不出天气行。
   文案按「天气种类 × 温度段 × 当天」确定性抽取，同一天同一时段不会跳。 */

var LS_WEATHER = 'dsh.wish-bubble.weather'
var WEATHER_TTL = 20 * 60 * 1000
var WEATHER = { data: null, at: 0, busy: false }

var WK_ORDER = ['nearby', 'storm', 'snow', 'rain', 'fog', 'haze', 'cloud', 'partly', 'clear']
var WK_RE = {
  storm: /thunder|storm|squall|tornado/i,
  snow: /snow|sleet|blizzard|ice|freez|hail/i,
  rain: /rain|shower|drizzle|precip|monsoon/i,
  fog: /fog|mist/i,
  haze: /haze|smoke|dust|sand|smog|ash/i,
  clear: /clear|sunny|fair/i,
  cloud: /cloud|overcast/i
}

/* 判定天气种类：文字之外还看降水量与云量，
   否则 wttr 的「Patchy rain nearby / 附近有阵雨」会被误当成头顶在下雨。 */
function weatherKind(text, precip, cloud) {
  var s = String(text || '')
  var wet = isFinite(precip) ? Number(precip) : NaN
  if (/nearby|附近/i.test(s) && !(wet >= 0.1)) return 'nearby'
  if (/thunder|storm|squall|tornado|雷/i.test(s)) return 'storm'
  if (/snow|sleet|blizzard|freez|hail|雪/i.test(s)) return 'snow'
  if (/rain|shower|drizzle|precip|monsoon|雨/i.test(s)) {
    if (!isFinite(wet)) return 'rain'
    return wet >= 0.1 ? 'rain' : 'cloud'
  }
  if (/fog|mist|雾/i.test(s)) return 'fog'
  if (/haze|smoke|dust|sand|smog|ash|霾|尘|沙/i.test(s)) return 'haze'
  if (/overcast|阴/i.test(s)) return 'cloud'
  if (/partly|多云|少云/i.test(s)) return 'partly'
  if (/clear|sunny|fair|晴/i.test(s)) return 'clear'
  if (isFinite(cloud)) {
    if (cloud >= 88) return 'cloud'
    if (cloud >= 45) return 'partly'
    return 'clear'
  }
  return 'cloud'
}

var WK_ZH = { nearby: '附近有雨', storm: '雷雨', snow: '雪', rain: '雨', fog: '雾', haze: '霾', clear: '晴', cloud: '阴', partly: '多云' }
var WK_EN = { nearby: 'rain nearby', storm: 'thunder', snow: 'snow', rain: 'rain', fog: 'fog', haze: 'haze', clear: 'clear', cloud: 'overcast', partly: 'partly cloudy' }

function WK_ICON(kind, light) {
  if (kind === 'clear') return light === 'night' || light === 'dusk' ? '🌙' : '☀️'
  if (kind === 'partly') return light === 'night' || light === 'dusk' ? '☁️' : '⛅'
  if (kind === 'nearby') return '🌦️'
  if (kind === 'cloud') return '☁️'
  if (kind === 'rain') return '🌧️'
  if (kind === 'snow') return '❄️'
  if (kind === 'storm') return '⛈️'
  if (kind === 'fog' || kind === 'haze') return '🌫️'
  return '🌤️'
}

function tempBand(t) {
  if (!isFinite(t)) return 'mild'
  if (t <= 0) return 'freezing'
  if (t <= 8) return 'cold'
  if (t <= 15) return 'cool'
  if (t <= 23) return 'mild'
  if (t <= 30) return 'warm'
  return 'hot'
}

/* 观察句：先说天气长什么样（种类 × 温度段，缺的段回落 mild） */
var W_LOOK = {
  zh: {
    clear: {
      night: ['夜里晴得干净，天上能看见星星', '月亮很亮，影子拖得很长', '夜里晴着，风是凉的'],
      freezing: ['天蓝得干净，就是冷得发脆', '太阳挂着，光落在雪上有点晃眼', '晴是晴，风像小刀子'],
      cold: ['太阳出来了，风还是凉的', '天很透，光线低低地铺在地上', '晴得干脆，手指有点僵'],
      cool: ['太阳底下暖，背阴里凉', '天很亮，云薄得几乎看不见', '光斜着过来，窗台先热了'],
      mild: ['天很干净，太阳晒着刚好', '云被风推得很远，天一片白亮', '阳光落在桌上，慢慢挪'],
      warm: ['太阳有点力道了，影子也短了', '天蓝得发白，风是热的', '光一整天都黏在墙上了'],
      hot: ['太阳一出来就烫', '天白得晃眼，空气都不动', '地面在返热，蝉声铺满一条街']
    },
    cloud: {
      freezing: ['云压得很低，冷是往骨头里钻的', '天灰着，风从缝里漏下来', '云层厚得像被子，可一点也不暖'],
      cold: ['云铺了一天，光很淡', '天是灰白的，风里带点湿', '云走得慢，屋里显得更安静'],
      cool: ['云不厚，光漏下来一块一块', '天阴着，风还算温和', '云把太阳挡了一半'],
      mild: ['云刚好，太阳时不时露一下', '天浅灰着，风是软的', '云影从窗前慢慢过去'],
      warm: ['云堆着，闷热攒在里头', '天灰白，热气贴在皮肤上', '云没散，风也停了'],
      hot: ['云压着热气，闷得慌', '天灰得发闷，雨意还没下来', '云层像盖着的锅盖']
    },
    rain: {
      freezing: ['雨点落下来就快冻住了', '雨里全是冷气，地面滑', '雨不大，却冷得透'],
      cold: ['外面在下雨，空气是湿的', '雨丝细，风一吹就斜', '雨敲在窗上，一阵一阵'],
      cool: ['雨下得不大，路是湿的', '雨声很均匀，像有人在远处筛沙', '天亮着，雨把颜色洗淡了'],
      mild: ['雨落得慢，地面先亮了起来', '雨点打在叶子上，声音很碎', '雨把空气洗了一遍'],
      warm: ['热天里的雨，落下来是温的', '雨来得急，屋檐下挤着躲雨的人', '雨停了又下，像没商量好'],
      hot: ['雨没把热气冲走，反而更闷', '雨下在烫的地面上，起了白气', '雷雨压着，风先到']
    },
    snow: {
      freezing: ['雪落得很密，声音被吸走了', '雪把路埋了一层白', '风卷着雪，脸是疼的'],
      cold: ['雪落下来就化了，地面湿冷', '细雪飘着，落在袖子上就没了', '雪不大，天却很亮'],
      cool: ['雪到半空就成了雨', '雪夹着水，路上泥泞', '树枝上挂了薄薄一层'],
      mild: ['高处的雪还没化，山是白的', '雪早停了，只剩湿冷', '雪在远处，近处是雨'],
      warm: ['雪线退到很远的山上', '化雪的天，风是凉的', '雪水顺着屋檐滴'],
      hot: ['只有山顶还留着雪', '化雪的水声在沟里响', '雪成了远处的白点']
    },
    fog: {
      freezing: ['雾结了霜，树上全是白的', '雾里看不清十米外的路', '呼吸都是白气，雾没散'],
      cold: ['雾压在低处，路灯晕成一团', '雾不大，远处的楼只剩轮廓', '雾里传来的声音都变轻了'],
      cool: ['雾贴着地面走，草上全是水', '雾薄薄一层，太阳半小时后能化开', '雾气和晨光混在一起'],
      mild: ['雾起了，玻璃上蒙了一层', '雾把远处的树洗成灰', '雾散得很慢，像还有人没醒'],
      warm: ['热雾贴着江面，风也黏', '雾白得发亮，影子很软', '雾里带着草味'],
      hot: ['湿热成了雾，衣服贴在背上', '雾把太阳糊成一块白', '雾一整天都没散']
    },
    haze: {
      freezing: ['霾压着冷气，天是灰黄的', '太阳只剩一个白盘', '远处的楼在灰里浮着'],
      cold: ['天灰着，太阳没棱角', '霾把远处的颜色都吃掉了', '空气有点重，风也不动'],
      cool: ['天不算蓝，光有点浊', '远处的山只剩一层影子', '霾不重，但天是灰的'],
      mild: ['天灰白，太阳像隔了层纱', '霾让傍晚的光发黄', '远处的楼慢慢看不清'],
      warm: ['热气裹着灰，天不透', '太阳白得晃眼，天没有蓝', '霾和热一起压着'],
      hot: ['热气浮在空中，天是灰的', '太阳一整天都是白的', '风停了，霾更明显']
    },
    storm: {
      freezing: ['雷声远，雪里带着电光', '天一下子暗下来，风先到', '雷雨里夹着冰粒'],
      cold: ['雷声滚过来，雨是横着下的', '天暗得像傍晚，云在翻', '雨点很大，打在窗上啪啪响'],
      cool: ['远处有雷，风突然大起来', '云压得很低，天一下黑了', '雨要来，先把窗关小'],
      mild: ['雷在远处滚，风是凉的', '雨来得急，雷声也密', '云团推过来，光暗了一半'],
      warm: ['闷了一整天，雷终于响了', '雨砸下来，热气往上翻', '雷声一阵一阵，风把雨吹斜'],
      hot: ['热极了的雷，砸得地面起白气', '雷雨来得快去得也快', '云压得低，蝉声突然停了']
    }
  },
  en: {
    clear: {
      night: ['Clear night, stars are out', 'The moon is bright, shadows run long', 'Clear night, and the wind is cool'],
      freezing: ['The sky is clean and the cold is brittle', 'Sun on snow, bright enough to squint', 'Clear above, wind like a small knife'],
      cold: ['The sun is out, but the wind is still cold', 'Light lies low across the ground', 'Clear and dry, fingers a little stiff'],
      cool: ['Warm in the sun, cold in the shade', 'A bright day, clouds paper-thin', 'The light leans in and warms the sill'],
      mild: ['Clean sky and just enough sun', 'Wind pushed the clouds far away', 'Sunlight moving slowly across the desk'],
      warm: ['The sun has some weight now', 'Pale blue, and the wind is hot', 'Light stuck to the wall all day'],
      hot: ['The sun scorches the moment it rises', 'White glare, not a breath of air', 'Heat off the ground, cicadas filling the street']
    },
    cloud: {
      freezing: ['Low cloud, and cold that gets into the bone', 'Grey sky, wind slipping through the gaps', 'Cloud thick as a quilt, and no warmth in it'],
      cold: ['Cloud all day and hardly any light', 'Grey-white sky, damp in the wind', 'Slow clouds, the room feels quieter'],
      cool: ['Thin cloud, light coming down in patches', 'Overcast, and the wind is gentle', 'Clouds covering half the sun'],
      mild: ['Just enough cloud, sun breaking through', 'Pale grey sky, soft wind', 'Cloud shadows crossing the window'],
      warm: ['Cloud piling up with the heat inside it', 'Grey-white, warmth sticking to skin', 'Clouds stayed, wind stopped'],
      hot: ['Cloud pressing the heat down', 'Grey and heavy, rain not yet falling', 'Cloud like a lid on a pot']
    },
    rain: {
      freezing: ['Drops freezing almost as they land', 'Cold in the rain, ground slick', 'Not much rain, but cold all the way through'],
      cold: ['Rain outside, damp in the air', 'Fine rain, slanting in the wind', 'Rain on the window, on and off'],
      cool: ['Light rain, streets wet', 'Even rain sound, like sand sifting far off', 'Still bright out, colours washed thin'],
      mild: ['Slow rain, the ground turning glossy', 'Drops on leaves, a small broken sound', 'Rain rinsing the air'],
      warm: ['Rain in hot weather lands lukewarm', 'Sudden rain, people crowded under the eaves', 'Rain stops and starts like it never agreed'],
      hot: ['Rain that leaves the heat where it was', 'Rain on scorched ground, steam rising', 'Thunder holding back, wind first']
    },
    snow: {
      freezing: ['Dense snow, and the sound swallowed', 'Snow burying the road in white', 'Wind-driven snow, stinging face'],
      cold: ['Snow turning to slush as it lands', 'Fine snow, gone the moment it touches', 'Not much snow, but a very bright sky'],
      cool: ['Snow that becomes rain halfway down', 'Sleet, and the road muddy', 'A thin layer on the branches'],
      mild: ['Old snow on the hills, still white', 'Snow stopped, only the damp cold left', 'Snow far off, rain up close'],
      warm: ['The snow line has retreated far up the hills', 'Melting day, and the wind is cool', 'Snowmelt dripping from the eaves'],
      hot: ['Only the peaks still hold snow', 'Meltwater loud in the ditch', 'Snow reduced to white dots far away']
    },
    fog: {
      freezing: ['Fog froze, everything white with rime', 'Can not see ten metres through it', 'Breath is white, fog has not lifted'],
      cold: ['Fog lying low, streetlights blurred', 'Thin fog, distant buildings only outlines', 'Sound comes softer through the fog'],
      cool: ['Fog walking along the ground, wet grass', 'A thin fog the sun will burn off', 'Fog and morning light mixed together'],
      mild: ['Fog, and the glass fogs with it', 'Fog washing the far trees grey', 'Fog slow to lift, like someone still asleep'],
      warm: ['Warm fog on the river, the wind sticky', 'Fog bright white, shadows soft', 'Fog carrying the smell of grass'],
      hot: ['Heat turned to fog, shirt stuck to your back', 'Fog blurring the sun to a white patch', 'Fog that never lifted all day']
    },
    haze: {
      freezing: ['Haze holding the cold, sky grey-yellow', 'The sun just a white disc', 'Distant buildings floating in grey'],
      cold: ['Grey sky, sun without edges', 'Haze eating the distant colours', 'Air heavy, wind still'],
      cool: ['Not quite blue, the light a bit turbid', 'Far hills down to a single shadow', 'Haze light, but the sky is grey'],
      mild: ['Grey-white, sun behind gauze', 'Haze turning the evening light yellow', 'Distant buildings slowly going soft'],
      warm: ['Heat wrapped in dust, sky opaque', 'White sun, no blue left', 'Haze and heat pressing together'],
      hot: ['Heat floating in the air, sky grey', 'The sun stayed white all day', 'Wind stopped and the haze thickened']
    },
    storm: {
      freezing: ['Thunder far off, lightning inside the snow', 'Sky darkening all at once, wind first', 'Thunderstorm with ice in it'],
      cold: ['Thunder rolling in, rain coming sideways', 'Dark as dusk, the clouds turning over', 'Big drops, hard on the window'],
      cool: ['Thunder in the distance, wind picking up', 'Clouds low, light gone in a minute', 'Storm coming, close the window a little'],
      mild: ['Thunder rolling far off, wind cool', 'Rain sudden and thunder close behind', 'The cloud bank pushed in, half the light gone'],
      warm: ['After a stifling day the thunder finally came', 'Rain hammering down, heat rising off it', 'Thunder in waves, rain slanting in the wind'],
      hot: ['Thunder after real heat, steam off the ground', 'Storm quick to come and quick to go', 'Clouds low, cicadas suddenly silent']
    }
  }
}

/* 建议句：种类 → 一句实用的；clear 再按温度段细分 */
var W_TIP = {
  zh: {
    storm: ['雷声近的时候先别出门', '雨大的那阵先等一等，别抢那几分钟', '窗户关小一点，别站在窗边'],
    snow: ['路上滑，步子放小一点', '出门多穿一层，手套戴上', '鞋底防滑，下台阶扶一下'],
    rain: ['出门把伞带上，路上慢一点', '鞋选一双不怕水的', '回来记得把伞撑开晾着'],
    fog: ['开车的把雾灯打开', '过马路多看一眼', '走路别贴着马路边'],
    haze: ['窗先别开太大，出门戴个口罩', '今天不适合晾衣服', '户外的事能挪就挪一挪'],
    cloud: ['出门带件外套，阴天不显暖', '云厚的时候光弱，眼睛别太累', '适合做点安静的事', '外套带上，风比看着冷'],
    partly: ['云散开一点，太阳偶尔露头', '这种天最容易被晒到，也最容易着凉', '风一阵一阵的，外套披着'],
    nearby: ['雨在附近打转，带把伞不亏', '抬头看看云往哪边走', '阳台的衣服先收一收', '路上可能会赶上，别走太远'],
    clear: {
      freezing: ['太阳好，但风是刀，帽子围巾都戴上', '手露在外面一会儿就僵了', '出门前先把手套找出来'],
      cold: ['外套穿厚一点，别只看太阳', '风是凉的，围上脖子', '晒被子可以，人别晒太久'],
      cool: ['出门带件外套，早晚差得多', '太阳底下可以少穿一层', '走快一点就不冷了'],
      mild: ['适合开窗透透气', '要是能走一段路就走一段', '现在出门最舒服'],
      warm: ['记得喝水，别在太阳底下站太久', '出门带上帽子', '午后最热，能歇就歇一下'],
      hot: ['尽量避开正午出门', '水随身带着，别等渴了才喝', '太阳底下别待太久']
    }
  },
  en: {
    storm: ['Stay in while the thunder is close', 'Wait out the heavy part, those minutes are not worth it', 'Close the window some, keep away from the glass'],
    snow: ['Roads are slippy, take smaller steps', 'One more layer and gloves', 'Watch the steps, soles will not grip'],
    rain: ['Take an umbrella and go slower', 'Pick shoes that do not mind water', 'Open the umbrella to dry when you are back'],
    fog: ['Fog lights on if you are driving', 'Look twice at the crossing', 'Walk away from the kerb'],
    haze: ['Keep the windows mostly shut, wear a mask outside', 'Not a day for drying laundry', 'Move outdoor plans if you can'],
    cloud: ['Take a jacket, overcast does not feel warm', 'The light is weak when cloud is thick', 'A good day for quiet things', 'Bring a layer, the wind is colder than it looks'],
    partly: ['Cloud breaks now and then, sun comes through', 'Easy to catch the sun, easy to catch a chill', 'The wind comes in gusts, keep a layer on'],
    nearby: ['Rain is drifting nearby, an umbrella is cheap insurance', 'Look up and see which way the cloud is going', 'Bring the laundry in before you leave', 'You might catch it on the road, do not go too far'],
    clear: {
      freezing: ['Sun is good, the wind is not: hat and scarf', 'Hands go stiff in a minute out there', 'Find the gloves before you leave'],
      cold: ['Wear the thicker coat, do not trust the sun', 'The wind is cold, cover your neck', 'Good day for the duvet, less for standing about'],
      cool: ['Take a jacket, mornings and evenings differ a lot', 'One layer less is fine in the sun', 'Walk a little faster and you will be warm'],
      mild: ['A good day to open a window and air the room', 'Walk part of the way if you can', 'Right now is the best time to be outside'],
      warm: ['Drink water, do not stand in the sun too long', 'Take a hat if you go out', 'The afternoon is hottest, rest if you can'],
      hot: ['Avoid going out around midday', 'Carry water, do not wait until you are thirsty', 'Do not stay long in the sun']
    }
  }
}

function pickOne(list, seed) {
  if (!list || !list.length) return ''
  return list[hashStr(seed) % list.length]
}

function weatherLook(w, date) {
  var pack = W_LOOK[UI_LANG] || W_LOOK.zh
  var table = pack[w.kind] || pack.cloud || {}
  var band = tempBand(w.temp)
  var dark = w.light === 'night' || w.light === 'dusk'
  var list = (dark && table.night) ? table.night : (table[band] || table.mild || [])
  return pickOne(list, 'look#' + w.kind + '#' + band + '#' + dayKey(date))
}

function weatherTip(w, date) {
  var table = (W_TIP[UI_LANG] || W_TIP.zh)[w.kind]
  if (!table) return ''
  var list = Array.isArray(table) ? table : (table[tempBand(w.temp)] || table.mild || [])
  return pickOne(list, 'tip#' + w.kind + '#' + tempBand(w.temp) + '#' + dayKey(date))
}

/* 主入口：一行「观察 + 建议」+ 一个小徽标文案 */
function weatherLine(w, date) {
  if (!w) return null
  var look = weatherLook(w, date)
  var tip = weatherTip(w, date)
  var air = ''
  if (isFinite(w.aqi) && w.aqi >= 100) {
    air = UI_LANG === 'en'
      ? (w.aqi >= 200 ? 'air is very poor, stay indoors if you can' : w.aqi >= 150 ? 'air is poor, wear a mask outside' : 'air is a little off, mask up if you are sensitive')
      : (w.aqi >= 200 ? '空气很糟，尽量待在室内' : w.aqi >= 150 ? '空气不太好，出门戴口罩' : '空气有点糟，鼻子敏感的话戴口罩')
  }
  var text = [look, tip, air].filter(Boolean).join(UI_LANG === 'en' ? '. ' : '，')
  if (UI_LANG === 'en' && text) text = text.charAt(0).toUpperCase() + text.slice(1) + '.'
  return {
    icon: WK_ICON(w.kind, w.light),
    text: text,
    temp: w.temp,
    kind: w.kind,
    label: (UI_LANG === 'en' ? WK_EN : WK_ZH)[w.kind]
  }
}

function weatherChipText(w) {
  if (!w || !isFinite(w.temp)) return ''
  return WK_ICON(w.kind, w.light) + ' ' + Math.round(w.temp) + '°'
}

/* 从 wttr.in 的 j1 结构里取需要的字段 */
function normalizeWeather(j, where) {
  try {
    var c = (j.current_condition || [])[0]
    if (!c) return null
    var day = (j.weather || [])[0] || {}
    var desc = ''
    try { desc = c.weatherDesc[0].value } catch (e) { desc = '' }
    var temp = Number(c.temp_C)
    if (!isFinite(temp)) return null
    var feels = Number(c.FeelsLikeC)
    var cloud = Number(c.cloudcover)
    var precip = Number(c.precipMM)
    return {
      temp: temp,
      feels: isFinite(feels) ? feels : temp,
      kind: weatherKind(desc, precip, cloud),
      desc: String(desc || '').replace(/\s+/g, ' ').trim(),
      cloud: isFinite(cloud) ? cloud : null,
      precip: isFinite(precip) ? precip : null,
      aqi: null,
      source: 'wttr',
      station: null,
      hum: Number(c.humidity) || 0,
      wind: Number(c.windspeedKmph) || 0,
      rain: Number((((day.hourly || [])[0] || {}).chanceofrain)) || 0,
      max: Number(day.maxtempC),
      min: Number(day.mintempC),
      where: where || '',
      at: Date.now()
    }
  } catch (e) {
    return null
  }
}

/* 宿主路由 /wish-bubble/weather 的返回（中国天气网区级站点） */
function normalizeHostWeather(h, geo) {
  if (!h || !isFinite(Number(h.temp))) return null
  var temp = Number(h.temp)
  var wind = Number(String(h.wind == null ? '' : h.wind).replace(/[^\d.]/g, ''))
  return {
    temp: temp,
    feels: isFinite(Number(h.feels)) ? Number(h.feels) : temp,
    kind: h.kind || 'cloud',
    desc: h.desc || '',
    cloud: null,
    precip: h.precip == null ? null : Number(h.precip),
    rain24h: h.rain24h == null ? null : Number(h.rain24h),
    aqi: h.aqi == null ? null : Number(h.aqi),
    hum: h.humidity == null ? 0 : Number(h.humidity),
    wind: isFinite(wind) ? wind : 0,
    windDir: h.windDir || '',
    source: h.source || 'host',
    station: h.station || null,
    where: weatherQuery(geo),
    at: Date.now()
  }
}

function fetchHostWeather(geo) {
  if (!geo || !isFinite(geo.lat) || !isFinite(geo.lng)) return Promise.resolve(null)
  var url = '/wish-bubble/weather?lat=' + encodeURIComponent(geo.lat) + '&lng=' + encodeURIComponent(geo.lng)
    + (geo.mode === 'geo' ? '&precise=1' : '')
  try {
    return fetch(url, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null })
      .then(function (o) { return o && o.ok && o.weather ? normalizeHostWeather(o.weather, geo) : null })
      .catch(function () { return null })
  } catch (e) {
    return Promise.resolve(null)
  }
}

function weatherQuery(geo) {
  if (!geo) return ''
  if (geo.mode === 'city' && geo.en) return geo.en
  if (geo.mode === 'geo' && geo.nearEn) return geo.nearEn
  if (geo.en && !/[/_]/.test(geo.en)) return geo.en
  var near = typeof nearestCity === 'function' ? nearestCity(geo.lat, geo.lng) : null
  return near && near.city ? near.city.en : ''
}

function readWeatherCache() {
  try {
    var raw = lsGet(LS_WEATHER)
    if (!raw) return null
    var o = JSON.parse(raw)
    if (!o || !o.data || !o.at) return null
    if (Date.now() - o.at > 3 * 3600 * 1000) return null
    if (o.q && o.q !== weatherQuery(regionGeo()) && !(o.data && o.data.station)) return null
    return o.data
  } catch (e) {
    return null
  }
}

function weatherNow() {
  if (typeof window !== 'undefined' && window.__WB_WEATHER) return window.__WB_WEATHER
  if (!WEATHER.data) {
    var cached = readWeatherCache()
    if (cached) {
      WEATHER.data = cached
      WEATHER.at = cached.at
    }
  }
  return WEATHER.data
}

function weatherFresh() {
  return !!(WEATHER.data && Date.now() - (WEATHER.at || 0) < WEATHER_TTL)
}

function refreshWeather() {
  if (WEATHER.busy) return Promise.resolve(WEATHER.data)
  if (typeof window !== 'undefined' && window.__WB_WEATHER) return Promise.resolve(window.__WB_WEATHER)
  var geo = regionGeo()
  var q = weatherQuery(geo)
  WEATHER.busy = true
  var done = function (w) {
    if (w) {
      WEATHER.data = w
      WEATHER.at = w.at || Date.now()
      try { lsSet(LS_WEATHER, JSON.stringify({ at: WEATHER.at, q: q, data: w })) } catch (e) { /* ignore */ }
    }
    WEATHER.busy = false
    return WEATHER.data
  }
  return fetchHostWeather(geo).then(function (hostW) {
    if (hostW) return hostW
    if (!q) return null
    return fetch('https://wttr.in/' + encodeURIComponent(q) + '?format=j1', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null })
      .then(function (j) { return j ? normalizeWeather(j, q) : null })
      .catch(function () { return null })
  }).then(done).catch(function () { WEATHER.busy = false; return WEATHER.data })
}
