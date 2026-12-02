# 参与开发 / Contributing

欢迎 issue 和 PR。改之前请先跑一遍测试，PR 里附上改动说明；UI 改动最好带一张截图。

## 环境

- Node `^22.19.0 || >=24.0.0`（DSH 桌面版自带的运行时即可）
- 不需要装依赖：`build.mjs` 只用 Node 内置模块，`test/*.mjs` 只用 `node:assert`
- 调试 UI 需要 DSH 桌面版或 `dsh web`（插件挂载在 `shell.overlay` 槽位）

## 构建与测试

```bash
npm run build     # src/c/*.js + JSON → 单文件 client.js，并 node --check
npm run check     # 只做语法检查
npm test          # host（假 ctx，5 工具 / 4 exact 路由 / 1 prefix 路由 / 1 提示段）
                  # → geo（30 条：南北半球、极昼极夜、时段纠正）
                  # → weather（种类判定、文案表、区级归一）
```

`client.js` 是**构建产物但需要提交**：从 GitHub 安装的用户不会跑构建；发布前一定先 `npm run build` 再 commit。

## 目录结构

```
index.js        Host 侧：工具、路由、系统提示段、天气/地区/日程存储
client.js       构建产物（不要手改）
build.mjs       把 src/c/*.js 按顺序拼进单文件，并内联 src/*.json 与 src/art/*
src/c/01-head.js      常量、localStorage、身份卡
src/c/01b-geo.js      城市表、经纬度、南北半球、日出日落、时段
src/c/01c-weather.js  天气种类/文案/缓存/宿主取用
src/c/02-calendar.js  节气、节日、农历、干支
src/c/03-theme.js     每个日子的主题与文案（resolveMoment）
src/c/04-motifs.js    母题水印与背景图层
src/c/05-fortune.js   观音签
src/c/06-css.js       WB_CSS（字符串数组）
src/c/07-ui.js        所有 React 组件
src/c/08-events.js    日程数据层
src/c/09-apply.js     插件入口（slot 注册 + 对外 API）
```

`build.mjs` 的 `parts` 数组就是执行顺序：**新增 `src/c/*.js` 必须同步加进去**，否则不会被包进 `client.js`。

## 几个已知的坑

- **行尾混杂**：`index.js`、`src/c/06-css.js`、`07-ui.js`、`08-events.js`、`09-apply.js`、`01c-weather.js`、`test/host.test.mjs` 是 CRLF，其它文件是 LF。改这些文件时保持原行尾，否则 diff 会整片变红。
- **`WB_CSS` 是字符串数组**：加规则要作为新的数组元素（`',\n  '` 分隔），不要把裸换行塞进字符串。
- **`T` 是 i18n 函数**，主题构造器叫 `TH`（历史原因改过名，别再撞）。
- **路由前缀**：DSH webserver 的前缀路由匹配是 `pathname.startsWith(prefix + '/')`，前缀本身不能带尾斜杠（`/wish-bubble/art` 而不是 `/wish-bubble/art/`）。
- **天气**：中国天气网区级站是非官方页面接口（需要 `Referer` 头），失效要做好回落，别让它阻塞问候。

## 提交与发布

- commit 用 `feat:` / `fix:` / `docs:` / `chore:` 前缀，一句话说清改了什么。
- 改了行为就动 `package.json` 的版本号并写 `CHANGELOG.md`（语义化版本）。
- 发布：`npm run build && npm test` 全绿 → commit → 推 GitHub → 建 release（tag 与版本号一致）。

## 隐私红线

不要提交：真实密钥 / token / 私钥、个人账号、本机绝对路径、内网地址、对话原文。`PROGRESS.md` 与 `_lab/` 已在 `.gitignore` 里，别把它们加进仓库。
