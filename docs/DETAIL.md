# 许愿气泡

一个只在 Web 界面浮起来的启动问候。它不占侧栏、不进设置页，Harness 一启动，玻璃气泡就从右下角升起来，用你身份卡上的名字跟你说第一句话。

## 头像图片

`sanitizeIdentity()` 允许 `avatar` 是 `data:image/...`（≤120000 字符），渲染统一走 `AvatarNode()`：图片走 `<img>`，其余当文字。上传流程：`<input type=file accept="image/*">` → `FileReader` → `Image` → `canvas 160×160` 居中裁切（cover）→ `toDataURL('image/jpeg', 0.86)`。全部在本地完成，不上传、不联网。

## AI 接口（Host 半边）

`index.js` 是插件的 Host 入口，职责三件：

0. **地区**：客户端选完地区后 `POST /wish-bubble/region`（JSON，≤16KB，校验 lat/lng），存在 `~/.dsh/wish-bubble/region.json`；`GET` 取回。AI 的 `wish_today` 用它算季节/天光/节气。
1. **唯一的日程存储**：`~/.dsh/wish-bubble/events.json`（tmp+rename 原子写，最多 60 条）。客户端不再只依赖 localStorage，启动时 `GET /wish-bubble/events` 拉文件、保存时 `POST` 回去；预览环境（无宿主）静默回落 localStorage。
2. **5 个 AI 工具**：`wish_today` / `wish_events_list` / `wish_event_add` / `wish_event_update` / `wish_event_remove`，schema 里写明字段与默认提前提醒天数。
3. **系统提示注入**：`systemPrompt.section({ name: 'wish-bubble.today', order: 880 })` 每轮给出今天节点与提醒，让 agent 在对话开始或合适时机带一句问候。

Host 侧自己实现了农历/节气/节日/干支换算（读构建期的 `src/calendar.json`），不依赖客户端，也不联网。日期口径：公历按本地时区；农历节日取 `fest` 表；提前提醒用 `daysUntil()`（每年重复按 MM-DD 推到今年或明年，单次按整天）。

## 天气接口（Host 半边，0.4.0）

- `GET /wish-bubble/weather?lat=<lat>&lng=<lng>[&precise=1]` → `{ ok, where:{lat,lng}, weather }`。
  - 先按坐标找最近的**中国天气网区县站**（`src/districts.json`，3221 条，坐标最近的 ≤80km），拉 `d1.weather.com.cn/sk_2d/<站号>.html`（需 `Referer: http://www.weather.com.cn/`），解析 `dataSK`：`temp/weather/humidity/aqi/pm25/wind/vis/rain/rain24h`。
  - `precise=1`（用户点过「定位到我」）才回 `station.district`；只选城市时，若最近站离市中心 ≤15km 也报区名并带 `station.approx=true`（明确是近似），>15km 不报区名。
  - 区县站取不到（境外/超时）→ 回退 `wttr.in/<城市>?format=j1`，`source:'wttr'`。
  - 10 分钟（区级）/ 20 分钟（wttr）缓存；`DSH_WISH_BUBBLE_NO_WEATHER=1` 可整体关闭（测试用）。
- 客户端优先调这个接口（同源、无跨域），失败才自己请求 `wttr.in`；两条都失败则静默跳过。

## 一张卡里有什么

- **今天**：公历日期、星期、农历、干支生肖、离下一个节气还有几天。
- **此刻的卡**：节日 > 节气 > 季节 三级取景。春节是灯笼红，中秋是月色，大雪是雪夜，平常日子就按当季——春天樱花枝、夏天逆光绿叶、秋天银杏柿子、冬天雪松冷月——四张都是本地 AI 出图的实景照片，不是贴图矢量。同一天既是节日又是节气时，两张徽章并排，例如「节日 · 父亲节」+「节气 · 夏至」。24 个节气、29 个节日还各有一张专属实景背景（清明杏花、霜降柿子、春节红灯笼、中秋月饼……），图在就自动换上，没出到的先回落当季照片。
- **一句话**：每个节气/节日/季节都有自己的物候短句和祝福，85 条文案；祝福语之外还有一层「时段」文案——清早、午后、傍晚、深夜 × 四季共 96 条，所以同一天里早上和晚上读到的是不同的句子（同日同段内固定，换时段自动换）。
- **玻璃**：真模糊（`backdrop-filter`）后面的界面，不是贴图。深色浅色两套配色自动跟随主题。

## 日程提醒

生日、纪念日、会议、待办都能登记（问候页「日程」按钮，或 `__dshWishBubble.addEvent({...})`）。可以登记多条（上限 60，同一类型不限），表单按钮是「添加 · 可继续」，加完一条表单保留日期与类型，接着填下一条即可。
到了那天，气泡在标题下面多出一块提醒清单：最新的标题「今天 N 件事」，最多逐条列出 3 条，每条带**日期与时间**和备注，多于 3 条显示「还有 N 项」；徽章换成日程类型，问候语在生日当天变成「生日快乐」，诗句和祝福也换成该类型的专属文案（28 条）。生日/纪念日默认每年重复（只比 MM-DD），会议/待办默认单次。存 `localStorage["dsh.wish-bubble.events"]`，只在本机。

## 摇一签

点「摇一签」，签筒摇 1.2 秒，出一支观音灵签：签号、等级（上上/上吉/中平……）、签题、四句诗、解曰、仙机六项（求财、婚姻、自身、行人、家宅、疾病），外加今天的两条「宜」和一条「忌」。100 支签文全量内置，离线可用。

## 身份卡

称呼、头像（emoji）、头衔、一句签名。改完保存，下次启动气泡就用新身份开口。
存在 `localStorage["dsh.wish-bubble.identity"]`；界面上可改、可恢复默认、可复制 JSON，控制台也可以用 `__dshWishBubble.setIdentity({...})` 改。

## 设置

气泡里的身份卡页有两个开关：

- **每次启动都弹出这张气泡**（默认开）——关掉后只能用右下角浮动入口或 API 打开。
- **收起后留一个浮动入口**（默认开）——关掉后连小圆钮也不留，气泡只从 API 打开。

收起方式：右上角 ✕、`Esc`、点气泡外的任意位置。

## 数据与隐私

- 日历（节气/农历节日/干支）在构建时用 lunar-javascript 离线算好，运行时不联网。
- 签文数据来自 MIT 授权的公开灵签数据集（详见 README 的「数据与授权」）。
- 不读取会话内容、不上传任何数据；身份卡只在本机 localStorage 里。

## 兼容

纯客户端插件（`platform: web`），挂 `shell.overlay` 槽位，不改 Host、不动会话。不支持移动端以外的问题请提 issue。

## 地区感知（0.3.0）

- `regionGeo()`：`auto` 时读 `Intl.DateTimeFormat().resolvedOptions().timeZone`，查 `TZ_GEO` 约 70 个时区取 `[lat, lng]`；未知时区按 UTC 偏移估经度、纬度取 35。手选存 `localStorage["dsh.wish-bubble.region"]`（24 个城市）。
- `seasonFor(date, lat)`：南半球 `spring↔autumn / summer↔winter`，热带 `winter→autumn`。
- `sunTimes(date, lat, lng)`：NOAA 简化算法，返回 `{sunrise, sunset, polar}`，`polar` 为 `'day' | 'night'`。
- `lightPhase(date, geo)`：`dawn | day | dusk | night`（日出日落前后各 45 分钟算 dawn/dusk）。
- `slotFor(date, geo)`：以钟点时段为主，`morning && night → night`、`night && day → evening` 纠正。
- `helloFor(date, geo)`：`dawn && 4–10 点 → 天刚亮`、`night && 5–8 点 → 天还黑着`、`day && 19–23 点 → 天还亮着`，其余走 `timeGreeting(hour)`。
- 节气流：`hemi !== 'north'` 时改用 `blessings.seasons[season]` 文案、不加节气图、`nextJq = null`。
