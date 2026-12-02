# 安全说明 / Security

## 支持的版本

| 版本 | 状态 |
| --- | --- |
| 0.4.x | 接收安全报告 |
| < 0.4 | 不接收（请先升级） |

## 这个插件会做什么

dsh-wish-bubble 是一个纯 Web UI + 少量 Host 路由的插件。它不执行 shell 命令、不读写工作区外的任意路径、不加载远程脚本、没有遥测和第三方 SDK。

### 文件

只读写下面这些路径（都在 DSH 用户目录内）：

- `~/.dsh/wish-bubble/events.json` —— 日程（可用环境变量 `DSH_WISH_BUBBLE_STORE` 改位置）
- `~/.dsh/wish-bubble/region.json` —— 选定的城市 / 坐标
- `~/.dsh/wish-bubble/pulse.json` —— AI 每轮脉搏用的一天一条对比记录
- `~/.dsh/wish-bubble/weather.json` —— 天气缓存（10–20 分钟）

写入都是「临时文件 + rename」的原子写；单文件上限 256 KB。

### 网络

运行期只访问两个公开天气服务，且都可以关闭：

- `https://wttr.in` —— 城市级天气（境外/兜底）
- `https://d1.weather.com.cn` —— 中国天气网**区县级页面接口**（非官方开放 API，可能随时失效；失效时自动回落到 wttr）

请求内容只有城市名或经纬度；**不会发送你的称呼、日程、对话内容或任何账号信息**。设置 `DSH_WISH_BUBBLE_NO_WEATHER=1` 可完全关闭天气（Host 与客户端都不再请求）。

### 浏览器侧

`localStorage` 里只存界面状态：`dsh.wish-bubble.identity`、`.events`、`.region`、`.lang`、`.behavior`、`.weather`。头像会被压到 160×160、约 ≤120 KB，超出会提示换小图。

### HTTP 路由

Host 侧按站点根路径注册：

| 路由 | 方法 | 说明 |
| --- | --- | --- |
| `/wish-bubble/events` | GET / POST / PUT | 读写日程 |
| `/wish-bubble/region` | GET / POST / PUT | 读写地区 |
| `/wish-bubble/weather` | GET | 区级/城市天气（只读） |
| `/wish-bubble/art.json` | GET | 专属图索引 |
| `/wish-bubble/art/<group>/<name>.webp` | GET | 专属背景图（白名单文件名） |

写接口都做同源校验（`Origin` 的 host 必须一致，无 Origin 的 curl 放行）、请求体上限、方法白名单；文件名校验仅允许汉字/字母/数字/`_-`，拒绝 `..` 穿越。

## 报告安全问题

请不要在公开 issue 里贴密钥或个人路径。优先用 GitHub 的 [Report a vulnerability](https://github.com/QN-dsh/dsh-wish-bubble/security/advisories/new)（Security Advisory），或发 issue 说明复现步骤与影响面。

## 数据删除

卸载插件后，`~/.dsh/wish-bubble/` 目录与浏览器里 `dsh.wish-bubble.*` 的 `localStorage` 键都可以直接删除；卸载不会自动清它们（留着方便你重装后恢复）。
