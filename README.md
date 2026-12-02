# 许愿气泡 · dsh-wish-bubble

[![ci](https://github.com/QN-dsh/dsh-wish-bubble/actions/workflows/ci.yml/badge.svg)](https://github.com/QN-dsh/dsh-wish-bubble/actions/workflows/ci.yml)

启动 DeepSeek Harness 后，屏幕右下角浮起一枚玻璃气泡：报时、报节气、报节日，送上此刻的一句祝福。
祝福语跟时间走——清早、午后、傍晚、深夜各一组，再按当季挑一句，所以早上和晚上看到的不是同一句话。
点「摇一签」抽一支观音灵签，点「身份卡」改称呼、头像、头衔与签名——下次启动它就用这个身份跟你打招呼。
点「日程」登记生日、纪念日、会议、待办；到了那天，气泡会把这件事连同时间摆在你面前提醒你。

> 只在 Harness Web 界面生效（`platform: "web"`），数据全部留在本机：身份卡存 `localStorage`，日程存 `~/.dsh/wish-bubble/events.json`。唯一的对外请求是读你所在位置的天气（中国天气网区级站，境外回退 `wttr.in`，都无 key），不发任何本地数据，取不到就安静跳过。

**English** — A glass-morphism greeting bubble for DeepSeek Harness: it greets you by time of day, shows the lunar date, solar terms and festivals, invites a Guanyin oracle draw, keeps an editable identity card, and reminds you of birthdays and meetings. It ships 53 locally generated seasonal/festival background photos. Everything stays on your machine (`localStorage` + `~/.dsh/wish-bubble/events.json`); the only outbound requests are public weather lookups (wttr.in / China Weather district pages) carrying just a city name or coordinates — no keys, nothing about you. Install with `npx @deepseek-ai/dsh plugin --profile web add github:QN-dsh/dsh-wish-bubble` (the UI is bilingual: 中文 / English, switchable in the identity card).


## 截图

问候页会跟着日历变：同一个界面，节气、节日、时段、季节不同，底图和句子都不同。

![春节 · 红灯笼](docs/preview-spring-festival.png)

| | |
| --- | --- |
| ![清早 · 冬季](docs/preview-greeting-light.png) | ![深夜 · 深色](docs/preview-greeting-dark.png) |
| ![中秋 · 月饼](docs/preview-midautumn.png) | ![四季对照](docs/preview-seasons.png) |
| ![摇一签](docs/preview-fortune.png) | ![身份卡](docs/preview-identity.png) |
| ![日程提醒](docs/preview-events.png) | ![提前提醒](docs/preview-ahead.png) |

界面支持中英双语（身份卡里切换 自动 / 中文 / English），英文不是机翻：节气、节日、四季 × 时段、日程提醒共 375 条英文文案都是独立写的。

| English UI | |
| --- | --- |
| ![English greeting](docs/preview-en-greeting.png) | ![English identity card](docs/preview-en-identity.png) |
| ![English fortune](docs/preview-en-fortune.png) | 切到 English 后日期写成 `Dec 1 · Tuesday`、`Lunar 10/23`、`Bing Wu · Horse Year`、`in 3 days` |


## 它长什么样

| 场景 | 背景卡 | 内容 |
| --- | --- | --- |
| 节气（24 个） | 每个节气一套配色 + 一枚对应母题水印（立春梅、大雪雪、夏至叶……）+ 当季实景照片 | 物候短句 + 祝福 |
| 节日（29 个） | 每个节日一套配色 + 母题（春节灯笼、中秋月、圣诞雪……） | 祝福语 |
| 普通日子 | 按当前季节换底：春·樱花枝 / 夏·逆光绿叶 / 秋·银杏柿子 / 冬·雪松冷月（本地 AI 实景出图） | 当季问候 |
| 同一天撞上节日+节气 | 两张徽章并排（如「节日·父亲节 · 节气·夏至」），节日配色优先 | 节日祝福 |
| 祝福语（每日） | —— | 按「时段 × 季节」取句：清早 05–10 / 午后 11–16 / 傍晚 17–21 / 深夜 22–04；节日与节气当天保留专属祝福，另加一行更淡的「此刻」时段问候 |
| 节气/节日专属图 | 24 节气 + 29 节日各有自己的实景背景（本地出图，按物候/节日意象：清明杏花、霜降柿子、春节红灯笼、中秋月饼……） | 用到哪张取哪张；还没出到的先回落当季照片，不影响使用 |
| 界面语言 | —— | 身份卡里可切「自动 / 中文 / English」；自动跟随 Harness 语言。英文界面的日期、农历、干支、提前天数、日程时间全部英文写法 |
| 天气 | —— | 问候从天气出发：卡头标 `☀️ 18°`，正文一句「今天的天气 + 一句建议」（雨带伞、雪防滑、霾关窗、晴天喝水）；国内按坐标取**中国天气网区级站**（能精确到区，带 AQI），境外回退 `wttr.in`；10–20 分钟缓存，取不到就只显示原来的节气/时段祝福 |
| 地区 | —— | 自动按系统时区分辨南北半球与热带（南半球 12 月是夏天、热带没有冬天）；可**搜 447 个城市**（含港澳台与 100 个国外主要城市）或一键「定位到我」，自动取最近城市；节气倒计时只在北半球显示，天光参与问候（天还黑着 / 天还亮着） |
| 自定义日程 | 沿用当天底图，换用该日程的主题色与母题 | 徽章显示类型（生日/纪念日/会议/待办/日程），卡片中部弹出一条提醒：事情 + 时间 + 备注；生日当场把问候换成「生日快乐」，再配该类型专属的一诗一祝 |

玻璃质感靠 `backdrop-filter` 模糊真实界面 + 双层内高光 + 柔光阴影 + 右下角指向浮动入口的气泡尾。
深色/浅色主题自动跟随 Harness 的 `--dsw-alias-*` token 判定，卡片文字配色两套。

## 安装

需要 DeepSeek Harness（桌面版或 `dsh web`）+ Node 22.19+（或 24+）。

**一行安装**（从 GitHub 直接装）：

```bash
npx @deepseek-ai/dsh plugin --profile web add github:QN-dsh/dsh-wish-bubble
```

装完重启 DSH。想让界面先出来、Host 路由与 AI 工具稍后随重启生效也可以，两者都会在启动时注册。

**从源码安装**（改代码/贡献）：

```bash
git clone https://github.com/QN-dsh/dsh-wish-bubble.git
# 然后在 DSH 会话里（需 danger-full-access）：
plugin_manager action=install_bundle target=<克隆下来的目录绝对路径>
```

也可以在 DSH 的「插件」面板里选本地目录安装。装完**重启 DSH**（Host 路由与 AI 工具只在启动时注册）；界面刷新页面即可。

- **升级**：`git pull` 后重启 DSH。`link:` 安装不需要重新 install。
- **卸载**：`plugin_manager action=remove_bundle target=dsh-wish-bubble`。

## 环境要求

| 项 | 要求 |
| --- | --- |
| DeepSeek Harness | 带 Web UI 的版本（`platform: "web"` 的插件才生效） |
| Node | `^22.19.0` 或 `>=24.0.0` |
| 安装权限 | 宿主的 danger-full-access |
| 网络 | 只有天气要联网：国内 `GET https://d1.weather.com.cn/sk_2d/<区县站号>.html`（需 Referer，无 key），境外/失败时回退 `GET https://wttr.in/<城市>?format=j1`；都不传本地数据，失败自动跳过。背景图走宿主本地路由 `/wish-bubble/art/`，不联网 |
| 写入范围 | 只写 `~/.dsh/wish-bubble/events.json`，其余都在 `localStorage` |

## 用法

- **启动自动弹**：默认开。想关掉：点气泡里的身份条 → 身份卡 → 关「每次启动都弹出这张气泡」。
- **收起**：右上角 ✕、`Esc`、或点气泡外的任意位置。
- **浮动入口**：收起后留一枚小圆钮（右下角，在输入框右侧、不挡发送键），点它随时重新打开；不想要就关「收起后留一个浮动入口」。
- **摇一签**：签筒摇 1.2 秒 → 出一支签，含签号/等级/签题/四句诗/解曰/仙机（求财·婚姻·自身·行人·家宅·疾病）/今天的宜忌。再摇一次换一支。
- **每日固定签**：同一天、同一个身份，`__dshWishBubble.today()` 永远是同一支——它是「今天的签」，不是随机数。
- **日程提醒**：问候页点「日程」→ 填事情 / 日期 / 时间 / 类型 / 提前 N 天 → 点「添加 · 可继续」可以一条接一条地加（最多 60 条，同类型不限几条）。生日、纪念日默认「每年重复」，会议和待办默认单次；列表里点 × 删除。
  - **当天**（单次按整天、每年按 MM-DD 比对）：气泡以「今天 N 件事」列出最多 3 条（按时间排序，多出的显示「还有 N 项」），每条都带日期与时间。
  - **提前提醒**：每条可以设 `提前 N 天`（0–14，类型各有默认值——生日/纪念日 3 天、会议/待办 1 天）。离得近时气泡里多一行「还有 3 天 · 🎂 小美生日」，明天到期的写「明天」。
  - 身份卡里也有「日程卡」入口。日程存在 `~/.dsh/wish-bubble/events.json`，界面与 AI 共用这一份。

## 身份卡

存 `localStorage["dsh.wish-bubble.identity"]`，改成什么都行（称呼 12 字、头衔 16 字、签名 40 字）。

**头像**两种都行：
- 直接填 1–2 个字或一个 emoji（🍂 🧭 🐟 …）；
- 点「头像 → 图片」选一张本地图片：会自动居中裁成方形、缩到 160×160、压成 JPEG 存进 `localStorage`（约 10KB，不用担心撑爆），气泡里显示为圆形头像。想换回 emoji，把右侧输入框填上字符即可覆盖。
三种改法：

1. 界面上改：气泡 →「身份卡」→ 填 → 保存（保存后回到问候页，立刻能看到新称呼）。
2. 控制台改：
   ```js
   __dshWishBubble.getIdentity()                 // { name, title, avatar, motto }
   __dshWishBubble.setIdentity({ name: '小明' }) // 合并式，只改传了的字段
   __dshWishBubble.resetIdentity()               // 恢复默认
   ```
3. 备份/迁移：「复制 JSON」把当前身份卡复制走，粘回来手工写 localStorage 即可。

## 对外接口

页面上挂了一个小 API，方便脚本或别的插件驱动：

```js
__dshWishBubble.version            // '0.1.0'
__dshWishBubble.open()             // 打开问候
__dshWishBubble.close()
__dshWishBubble.openFortune()      // 直接抽签
__dshWishBubble.drawFortune()      // 返回这次抽到的签对象
__dshWishBubble.openIdentity()
__dshWishBubble.openEvents()       // 打开日程卡
__dshWishBubble.getEvents()        // [{ id, title, date, time, yearly, kind, note }]
__dshWishBubble.addEvent({ title: '产品评审会', date: '2026-12-03', time: '10:30', kind: 'meeting' })
__dshWishBubble.removeEvent(id)
__dshWishBubble.updateEvent({ id, lead: 5 })  // 改一条（合并式）
__dshWishBubble.eventsForToday()   // 今天命中的日程（含每年重复）
__dshWishBubble.eventsUpcoming(7)  // 未来 7 天内命中"提前提醒"的日程 [{ event, days }]
__dshWishBubble.syncEvents()       // 手动从宿主文件拉一次
__dshWishBubble.state()            // 调试用：{ phase, tone, identity, behavior, events, today }
__dshWishBubble.getBehavior()      // { autoShow, showOrb }
__dshWishBubble.setBehavior({ autoShow: false })
__dshWishBubble.storageKey         // 'dsh.wish-bubble.identity'
__dshWishBubble.today()            // 今天该显示的那张卡（含节气/节日/季节解析结果）
```

## 天气（问候从天气出发）

问候语大多是从天气出发的，所以选城市主要是为了让「天气」对得上：

- 卡头会标一个天气小徽标，例如 `杭州 · 🌧️ 9°`（夜里晴天是 `🌙`）。
- 正文在「此刻 · …」那行下面多一句：**天气长什么样 + 一句实用建议**，按「种类 × 温度段 × 当天」确定性抽取（同一天不会乱跳）。
  - 雨：「雨下得不大，路是湿的，出门把伞带上，路上慢一点。」
  - 雪：「雪落得很密，声音被吸走了，路上滑，步子放小一点。」
  - 霾：「太阳只剩一个白盘，窗先别开太大，出门戴个口罩。」
  - 晴冷：「太阳出来了，风还是凉的，帽子围巾都戴上。」
- **国内走中国天气网的区级站**：`src/districts.json` 收了 **3221 个区县站**的站号与坐标（89% 有坐标），按坐标就近匹配（>80km 视为越界不报区名），能显示到「贵阳 · 南明」，并带上 **AQI/PM2.5**（AQI ≥100 会多一句空气提醒）。只选了城市、没点定位时，最近站离市中心 ≤15km 也会报区名，但标为近似（`station.approx`）。
- 境外或区县站取不到时回退 [wttr.in](https://wttr.in)（免费、无 key），**只发送城市名/坐标**；两条链路都失败就静默跳过。
- 缓存 10 分钟（区级站）/ 20 分钟（wttr）；`Patchy rain nearby` 这类「附近有雨」会单独判成 `nearby`，不会再被说成「头顶在下雨」。
- AI 的 `wish_today` 也会带上同一份天气（含区名、AQI），所以它开口时和卡面是一致的。
- 中文/英文都有自己的文案表（`src/c/01c-weather.js` 的 `W_LOOK` / `W_TIP`）。

<p align="center">
  <img src="docs/preview-weather.png" alt="Weather in the greeting" width="330">
  <img src="docs/preview-weather-rain.png" alt="Rainy day greeting" width="330">
  <img src="docs/preview-weather-district.png" alt="District-level weather with AQI" width="330">
  <img src="docs/preview-weather-nearby.png" alt="Rain nearby, not overhead" width="330">
</p>

## 地区（南北半球 / 热带）

问候会跟着你所在的地区走，不只是跟着钟点走：

- **季节**：按设备时区推断纬度。南半球冬天就是 6–8 月，`12 月` 会显示夏天；热带没有冬天（winter → autumn）。
- **节气**：`24 节气` 是中国日历，南半球用户不再显示「距大雪 N 天」，改用当季文案和季节图。
- **天光**：用当地经纬度算日出日落，`07:00`（天还黑着）会说「天还黑着」，`19:30`（天还亮着）会说「天还亮着」；高纬度极昼极夜自动识别。
- **精确到城市**：身份卡「地区」里可以直接搜城市（`杭州` / `Hangzhou` 都行，447 个，含港澳台与 100 个国外主要城市），选中后卡面标 `🌏 杭州`；点「📍 定位到我」会用浏览器定位取**最近的城市**，卡面标 `📍 悉尼 附近`。
- **回退**：定位被拒或没有权限时给一句提示，随时可以点「↺ 自动」回到系统时区推断。
- 也可直接控制台：`__dshWishBubble.getRegion()` / `setRegion('sydney')` / `setRegion('auto')`。

<p align="center">
  <img src="docs/preview-hemisphere.png" alt="Southern hemisphere autumn card" width="330">
  <img src="docs/preview-region.png" alt="Region picker in the identity card" width="330">
</p>

<p align="center">
  <img src="docs/preview-city-search.png" alt="Search a city" width="300">
  <img src="docs/preview-city.png" alt="City-level card" width="300">
  <img src="docs/preview-geo-nearby.png" alt="Nearby city from geolocation" width="300">
</p>

### AI 每轮都拿到一份「今日脉搏」

系统提示里有一段会**每轮重新生成**，大致长这样：

```
【许愿气泡】现在 2026年12月2日 星期三 13:47 · 农历十月廿四 · 丙午年 · 马 · 距大雪 5 天 · 地区·贵阳（winter） · 天气 多云 20° AQI 103。
（上次读到这里是 2026-12-01，已经跨天了）（这段每轮都会重新生成：日期、时段、天气、日程变了会跟着变。
开场或合适时自然带一句问候/提醒即可；同一天同一场对话里不必每轮重复问候。）
```

所以同一场对话里：**跨天、换时段、天气变了，AI 下一轮就能看到**（并且能看到「上次是几号 / 天气怎么变」的对比）。天气在启动后立刻暖一次、之后每 15 分钟刷新，`wish_today` 调用前还会按需刷新，不会拿到几小时前的数据。

## AI 也能读写日程

Host 半边注册了 5 个工具，你（或任何会话里的 agent）直接用自然语言就能查和改，不用点界面：

| 工具 | 作用 |
|---|---|
| `wish_today` | 今天是什么日子：公历/农历/干支、今日或最近的节气与节日、今天与近几天的日程，外加可直接用的问候句/提醒句 |
| `wish_events_list` | 列出全部日程（含提前提醒天数） |
| `wish_event_add` | 加一条：`title`、`date`(YYYY-MM-DD)、`time`、`kind`(birthday/anniversary/meeting/task/other)、`yearly`、`lead`、`note` |
| `wish_event_update` | 按 `id` 改任意字段 |
| `wish_event_remove` | 按 `id` 删 |

例：「帮我把 12 月 5 号下午 2 点半的验收会加进去，提前一天提醒」→ agent 调 `wish_event_add`，气泡当晚就认得这条。

另外 Host 通过 `systemPrompt.section` 注入一行今日脉搏（`wish-bubble.today`，order 880）：

```
【许愿气泡】今天 2026年12月1日 星期二 · 农历十月廿三 · 距大雪 6 天 · 提醒：还有 1 天就是「小美生日」。可以在开场或合适的时候自然地带一句问候或提醒，不必每轮重复。
```

这样我在 harness 里干活时，本来就知道今天是什么节气、有没有生日或会议，能顺手带一句，不用你每次提醒。数据文件 `~/.dsh/wish-bubble/events.json` 是唯一真相，界面通过 `/wish-bubble/events` 读写它，AI 直接读写文件。

## 开发

```
src/
  c/01-head.js      常量、时间文案、随机数、身份卡读写
  c/02-calendar.js  农历、干支、节气、节日、季节（读 calendar.json）
  c/03-theme.js     24 节气 + 31 节日 + 4 季节的调色板与母题，resolveMoment()
  c/04-motifs.js    14 个 64×64 线描母题 + 季节画面层（位图 data URI，缺图回落到 SVG）
  c/05-fortune.js   签文等级归一、每日固定签、随机签
  c/06-css.js       全部样式（玻璃、动画、明暗两套变量）
  c/07-ui.js        React 组件：卡片 / 问候 / 签 / 身份卡 / 日程卡 / 浮动入口
  c/08-events.js    自定义日程：读写 localStorage、按日期命中、日程专属文案
  c/09-apply.js     状态机、window API、插件 apply
  calendar.json     2023–2046 节气/农历节日/干支（构建期内联）
  fortune.json      观音灵签 100 支
  blessings.json    85 条文案（24 节气 + 29 节日 + 四季各 8）
  timebless.json    96 条时段文案（清早/午后/傍晚/深夜 × 四季各 6）
  eventbless.json   28 条日程文案（生日 8 / 纪念日 5 / 会议 5 / 待办 5 / 日程 5）
  art/catalog.json  53 条节气/节日专属图提示词（scene + prompt）
  art/season-*.webp 四张季节实景照片（本地 Agnes 出图，800×1066，单张 25–60KB）
  art/jieqi/*.webp  24 节气专属图（有则用，缺则回落季节图）
  art/fest/*.webp   29 节日专属图（同上）
  ↑ 这两类图**不内联进 client.js**，由 Host 路由 `/wish-bubble/art/` 按需提供，
    客户端启动时拉 `/wish-bubble/art.json` 清单；出图/换图不用重新打包。
  art/season-*.svg  同题材矢量兜底（原创，透明底）
build.mjs           把 src 拼成单文件 client.js（内联 JSON + 位图/SVG，产出后 node --check）
```

改完重建：

```bash
node build.mjs          # → client.js（约 480 KB，含 4 张内联季节图），自动语法检查
```

**跑测试**（离线，不需要启动 DSH）：

```bash
npm test          # 三套：host（5 工具 / 4 exact 路由 / 1 prefix 路由 / 提示段）
                  # + geo（南北半球、极昼极夜、时段纠正）
                  # + weather（种类判定、文案表、区级归一）
```
重建后重启 DSH 生效（link 安装不需要重新 install）。

## 已知限制

- **日历数据覆盖 2023–2046**（`calendar.json` 是构建期离线生成的静态表）。超出范围不会报错：节气/节日/农历退回「按季节」的卡，依旧可用。
- **`locale/*.json` 只覆盖插件在「插件」页里的名称与简介**；界面文案本身走内置中英双语（`src/c/02b-i18n.js` + `src/en.json`，375 条英文）。
- **需要 DSH Web 界面**（`dsh web` 或桌面版）。宿主没起来时，背景图会自动回落到打包在 `client.js` 里的当季图，其它功能照常。
- **路由按站点根路径注册**（`/wish-bubble/events`、`/wish-bubble/art*`）。如果把 Harness 部署在子路径下，需要同步改 `index.js` 与 `src/c/04-motifs.js` 里的前缀。
- **头像是 `localStorage` 里的图片**，因此限制在约 120 KB（客户端会先裁到 160×160 JPEG）；超出会提示换小图，不会静默失败。
- 气泡是**非阻塞浮层**：不抢焦点、不做焦点陷阱，`Esc` 或点卡片外收起。日程写入只允许同源请求（`Origin` 校验），单次请求体上限 256 KB。

## 数据与授权

- **观音灵签 100 支**：数据取自 [shuxidemosheng/dsh-almanac](https://github.com/shuxidemosheng/dsh-almanac)（MIT），其来源标注为 [yumi966/guanyin-lingqian](https://github.com/yumi966/guanyin-lingqian)（MIT），已由该仓库完成繁转简。`fortune.json` 保留原字段结构。
- **节气/农历/干支**：构建期用 [6tail/lunar-javascript](https://github.com/6tail/lunar-javascript)（MIT）离线生成 `calendar.json`，运行时不依赖它、不联网。
- **背景图**：`src/art/season-*.webp` 与 `src/art/{jieqi,fest}/*.webp` 都是本机文生图产出（四季用 Agnes `agnes-image-2.5-flash`；节气/节日 53 张用本地 ComfyUI + Z-Image Turbo，8 步、约 10 秒一张），无第三方素材、无人物、无字体内嵌，随本插件 MIT 授权；`src/art/season-*.svg` 为原创矢量兜底。53 条节气/节日提示词见 `src/art/catalog.json`。
- **时段与日程文案**：`timebless.json`（96 条）、`eventbless.json`（28 条）、`blessings.json`（85 条）均为本插件原创，MIT。
- **提示词配方**（可复现）：主体压右侧、左侧留大片留白、柔焦浅景深、低饱和、无文字无边框；秋=银杏+柿子，冬=薄雪松枝+淡月，春=樱花枝，夏=逆光嫩绿+光斑。
- **字体**：只用系统字体栈（中文衬线/无衬线各一条），不分发字体文件。
- 未使用任何付费模板或来源不明的素材。

同类别里也看过 [AIfarmer-001/dsh-today-fortune](https://github.com/AIfarmer-001/dsh-today-fortune)、[steventango/guan-yin-ling-qian](https://github.com/steventango/guan-yin-ling-qian)、[gyx205/guanyinlingqian-qoder](https://github.com/gyx205/guanyinlingqian-qoder)：它们的签文数据与 dsh-almanac 同源，取数据 + 自写界面比整包改造更省事。

- **天气源**：`d1.weather.com.cn` 的 `sk_2d` 是**中国天气网的区县级页面接口，不是官方开放 API**，可能随时改版或失效；失效时自动回落到 `wttr.in`，两者都不可用就只显示「无天气」而不影响问候。
- **地理定位**：点「定位到我」才会请求浏览器 geolocation，且只用于把坐标换算成最近城市；坐标只在本地与天气请求中使用，不上传（天气请求只发城市名或经纬度给上面两个天气服务）。

## 权限与副作用

安装前值得知道它到底动了什么：

| 方面 | 实际情况 |
| --- | --- |
| Shell | 不执行任何命令 |
| 文件 | 只读写 `~/.dsh/wish-bubble/` 下的 4 个 JSON（可用 `DSH_WISH_BUBBLE_STORE` 改位置） |
| 网络 | 只访问 `wttr.in` 与 `d1.weather.com.cn`（公开天气，无 key，不发个人信息）；`DSH_WISH_BUBBLE_NO_WEATHER=1` 可全关 |
| 浏览器 | 只在 `localStorage` 存界面状态与身份卡/日程缓存（键前缀 `dsh.wish-bubble.*`） |
| DSH 路由 | `/wish-bubble/events`、`/wish-bubble/region`、`/wish-bubble/weather`、`/wish-bubble/art*`；写接口同源校验 + 256 KB 请求体上限 |
| AI 工具 | 只暴露日程/日历读写（`wish_today` 等 5 个），改文件仅限上面的 `events.json` |
| 遥测 | 无 |

细节与漏洞报告方式见 [SECURITY.md](SECURITY.md)。

## 已验证版本

| 项 | 版本 |
| --- | --- |
| DeepSeek Harness 桌面版 | 0.2.2-rc.5（Windows） |
| Node | 24.x（DSH 自带运行时） |
| 浏览器 | Chromium 内核（Edge/Chrome，桌面版内嵌 WebView 与 `dsh web` 均验证） |
| 系统 | Windows 11（macOS/Linux 未实测，欢迎 issue 反馈） |

已验证路径：GitHub 直装（`dsh plugin add github:…`）→ 重启宿主 → 开场弹窗、摇签、身份卡（含头像上传）、日程（含 AI 工具读写）、53 张专属图路由、区级天气与 AQI、中英切换。

## 许可

MIT。见 `LICENSE`。
