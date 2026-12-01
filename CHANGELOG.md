# 更新记录

## 0.1.1

### 修复

- **节气/节日专属图 404**：宿主前缀路由注册成 `/wish-bubble/art/`（带尾斜杠），而 DSH 的前缀匹配是 `pathname.startsWith(prefix + '/')`，导致图片永远命中不到。改为注册 `/wish-bubble/art`。
- **开场不自动弹出**：启动 effect 在宿主重复执行时会被 `ui.shown` 提前 return 且计时器已被清理。改为模块级单例计时器，重复执行无副作用。
- **点击被吞**：移除整屏透明 catcher，改用 document 级 `mousedown`（capture、不 `preventDefault`），点卡片外收起时不影响正常点击。

### 新增

- **测试与 CI**：`test/host.test.mjs` 用假 ctx 覆盖 5 个 AI 工具、3 条路由、系统提示段，以及跨源写入 / 非法 JSON / 超大 body / 目录穿越等边界；GitHub Actions 在 Node 20、22 上跑构建 + 语法检查 + 测试。
- **存储失败提示**：`localStorage` 写入失败（配额满、隐私模式）不再静默，卡片上给出提示并保留编辑内容。
- **无障碍**：摇签结果区 `aria-live="polite"`，卡片 `aria-modal="false"`（非阻塞浮层）。
- **数据文件位置可覆盖**：环境变量 `DSH_WISH_BUBBLE_STORE` 可改写日程存储路径（测试与迁移用）。
- **安全加固**：`/wish-bubble/events` 写入只接受同源 `Origin`，请求体上限 256 KB，JSON 解析失败返回 400，405 带 `Allow` 头。

### 文档

- README 补英文简介、「已知限制」与「跑测试」；新增本 CHANGELOG。

## 0.1.0

首个公开版本：玻璃气泡启动问候（节气/节日/四季 53 张专属背景）、时段祝福、观音灵签 100 支、可编辑身份卡（emoji 或上传图片）、日程卡（当天 + 提前 N 天提醒）、AI 读写工具 5 个、宿主按需供图路由、深浅两套配色。
