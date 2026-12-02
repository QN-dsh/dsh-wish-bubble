# 插件市场提交材料（dshhub.dev）

> 用法：打开 <https://dshhub.dev/submit>（或按站点当期提示），把下面「中文简介 / 一句话」整段贴进描述框，仓库地址填最后一行。站点也会自动扫描带 `dsh-plugin` topic 的仓库。

## 名称

许愿气泡 · dsh-wish-bubble

## 一句话

启动 DSH 时在右下角浮起一枚玻璃气泡：按节气、节日、时段与季节换背景和祝福，可摇一支观音签，身份卡可改，还能记住生日和会议并提前提醒。

## 详细简介

许愿气泡是一个挂在 DSH Web 界面上的生活化插件。每次打开新会话，它会用你设定的称呼打招呼，同时报出公历、农历、干支、最近的节气或节日，并配一张专属实景背景卡——24 节气、29 节日、四季各一张，共 53 张，全部本地生成。

祝福语跟时间走：清早、午后、傍晚、深夜四组，每组再按当季挑一句，所以早上和晚上看到的不是同一句话；节日和节气当天保留专属祝福，另加一行「此刻」。

点「摇一签」抽一支观音灵签（100 支，同一称呼同一天结果固定），点「身份卡」改称呼、头像（emoji 或上传图片）、头衔与签名，点「日程」登记生日、纪念日、会议、待办——当天会带着时间出现在气泡里，也能提前 N 天提醒。

给 Agent 也留了接口：`wish_today`、`wish_events_list`、`wish_event_add`、`wish_event_update`、`wish_event_remove` 五个工具可以直接读写日程，系统提示里还会带一句「今天是什么日子」，让它在干活时自然地提你一句。

数据全部留在本机：身份卡在 `localStorage`，日程在 `~/.dsh/wish-bubble/events.json`；运行期唯一的对外请求是公开天气接口（`wttr.in` 与中国天气网区县级页面接口，只发城市名或坐标、无 key、不发送任何个人信息，可用 `DSH_WISH_BUBBLE_NO_WEATHER=1` 关闭）。

## 分类建议

Web UI / 生活（Life）

## 平台

web（DSH 桌面版与 `dsh web` 均可）

## 安装命令

```bash
npx @deepseek-ai/dsh plugin --profile web add github:QN-dsh/dsh-wish-bubble
```

## 仓库

https://github.com/QN-dsh/dsh-wish-bubble

## 许可

MIT（© 2026 QN-dsh）

## 截图

- 问候（浅色）：https://raw.githubusercontent.com/QN-dsh/dsh-wish-bubble/main/docs/preview-greeting-light.png
- 问候（深色）：https://raw.githubusercontent.com/QN-dsh/dsh-wish-bubble/main/docs/preview-greeting-dark.png
- 春节专属卡：https://raw.githubusercontent.com/QN-dsh/dsh-wish-bubble/main/docs/preview-spring-festival.png
- 中秋专属卡：https://raw.githubusercontent.com/QN-dsh/dsh-wish-bubble/main/docs/preview-midautumn.png
- 摇签：https://raw.githubusercontent.com/QN-dsh/dsh-wish-bubble/main/docs/preview-fortune.png
- 身份卡：https://raw.githubusercontent.com/QN-dsh/dsh-wish-bubble/main/docs/preview-identity.png
- 日程卡：https://raw.githubusercontent.com/QN-dsh/dsh-wish-bubble/main/docs/preview-events.png
- 四季对照：https://raw.githubusercontent.com/QN-dsh/dsh-wish-bubble/main/docs/preview-seasons.png

## 标签

`dsh-plugin` `dsh` `deepseek-harness` `chinese-calendar` `solar-terms` `glassmorphism` `fortune` `web-ui`

## English blurb

A glass-morphism greeting bubble for DeepSeek Harness. It greets you by time of day, reports the lunar date, solar terms and festivals with 53 locally generated background photos, offers a Guanyin oracle draw, keeps an editable identity card (name, avatar, title, signature) and reminds you of birthdays, anniversaries, meetings and to-dos — including `N`-days-ahead reminders. Five agent tools expose the calendar to the model so it can read and edit reminders conversationally. Your data stays local; the only outbound requests are public weather lookups (wttr.in / China Weather district pages) carrying just a city name or coordinates — no key, no personal data. MIT.
