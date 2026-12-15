# 木槿与砚 · 短篇竖屏视觉小说

> 槿花朝开暮落，砚中旧墨未干。

《木槿与砚》是一部**手机端与电脑端都可阅读**的短篇剧情向视觉小说：9:16 竖屏舞台、序章、六章与终章共 118 个剧情节点、单主线悲剧结局（BE）。手机浏览器里是全屏竖屏体验，电脑浏览器里是居中的竖屏画框与氛围背景；同时提供可安装、可离线阅读的 PWA，并附带 Capacitor 套壳 Android 的完整接入步骤。

阅读约 10 分钟。带有打字机、Auto、快进已读、历史回顾、4 槽本地存档/读档、自动存档、设置与内容预警页；六段本地循环 BGM 与 Web Audio 合成音效；素材全部随包本地化，**游戏运行时零 AI 调用、零外部接口依赖**。

## 项目简介与原著说明

- **改编基准**：唯一剧情基准是用户于 2026-12-15 提供的原文 [docs/source-original.md](docs/source-original.md)，已确认框架见 [docs/framework-confirmation.md](docs/framework-confirmation.md)。旧试写剧情已弃用。
- **故事**：十五岁那年父母离婚，哥哥方槿主动选择跟父亲，只为让怕痛的弟弟方砚留在母亲身边；他辍学打工把阿砚养大。高考之后，两人的感情被母亲发现，一条“戒同所你们俩必须去一个”的短信，让方槿说出“我去吧，阿砚怕痛，他受不了的”。三个月后他装成“痊愈”回家，等来的却是阿砚恐惧厌恶的“别碰我”……真相是母亲骗了两个人。
- **改编原则**：保留原文关键原话、时间线、母亲欺骗两人都进戒同所的真相与单主线悲剧结局；第一人称“我”＝方槿，弟弟方砚小五岁。家暴、戒同所、天台等情节一律意象化（阴影、倒地椅子、冷白走廊、闪烁灯管、门缝光、手腕淤青、天台空景与栏杆、灰白天空、飘落衣角等），以光影、剪影与克制留白呈现，不含露骨或血腥画面。
- **阅读提示**：本作含家庭暴力、歧视与强制“矫治”创伤、自我终结与死亡等主题，完整预警见 [内容预警与致谢](#内容预警与致谢) 与游戏内预警页。

## 双端特性与功能清单

**手机端**

- 9:16 竖屏全屏舞台，`100dvh` 动态视口与刘海/底部安全区适配；触控点击推进对话。
- 触屏横屏时显示“建议竖屏游玩”提示，可一键继续横屏浏览；PWA 清单声明 `orientation: portrait-primary`。
- 可安装到主屏幕（Android Chrome / iOS Safari“添加到主屏幕”），独立窗口、无地址栏，首次在线打开后可离线阅读。

**电脑端**

- 居中 9:16 画框 + 两侧氛围背景，宽屏下保持竖屏构图；鼠标点击推进对话，键盘空格/回车可补全或推进当前句，Esc 可关闭面板；按钮可用 Tab 聚焦并回车触发（快捷键详见 `src/main.js`）。
- 大屏下字体、留白与立绘比例自适应；可选择静音或调节音量。

**功能清单**

- 标题页、内容预警页、开场、结局页与终章渐黑定格演出。
- 序章、六章与终章共 118 个剧情节点（序章 · 槿与砚 → 终章 · 风停之后），保留原文关键对白。
- 伪选项：短信“我去吧 / 让阿砚去”（后者只触发愧疚独白并强制回到“我去吧”主线）；戒同所的“撑住 / 假装痊愈”各带分支独白后汇回主线，不产生第二结局。
- 打字机文本、自动播放（Auto）、快进已读、历史记录回顾、跳过/继续等阅读控制。
- 4 槽本地存档/读档 + 自动存档、继续上次、设置与重置进度；数据存放在浏览器本地存储。
- 完整音频：6 段本地循环 BGM（[src/audio.js](src/audio.js) 管理）与 Web Audio 实时合成音效（掌掴、短信、门、心跳、风、静电等）。
- 两层背景交叉淡入、左右立绘位、雨天/落花粒子与氛围滤镜、手机短信卡片与伪选项层。
- 素材加载降级：缺图时背景使用本地渐变 + 剪影 SVG、立绘使用透明剪影 SVG；BGM 缺失时静默；任一文件 404 都不会白屏。
- 可访问性：语义化地标、对话框 `aria-live`、可见焦点与键盘操作、`prefers-reduced-motion` 支持（以 `src/style.css` 为准）。
- PWA：Web App Manifest + 离线 Service Worker（详见 [PWA 安装与离线](#pwa-安装与离线)）。

## 目录结构

```text
game/
├─ index.html                     单页入口：标题 / 预警 / 舞台 / 对话框 / 面板 / 结局
├─ src/
│  ├─ main.js                     引擎：打字机、选项、演出、快捷键、SW 注册
│  ├─ story.js                    剧情数据（序章＋六章＋终章共 118 节点，见文件头字段说明）
│  ├─ audio.js                    BGM 播放控制 + Web Audio 合成 SFX
│  ├─ storage.js                  本地存档、设置、已读记录
│  ├─ assets-manifest.js          背景 / 立绘 / BGM 映射与缺图缺音降级 SVG
│  └─ style.css                   手机端 + 电脑端响应式样式
├─ public/
│  ├─ manifest.webmanifest        PWA 清单（name、icons、portrait-primary）
│  ├─ sw.js                       Service Worker（预缓存、导航回退、SWR）
│  └─ assets/
│     ├─ images/bg/bg_<id>.webp   14 张背景，1080×1920
│     ├─ images/sprites/<name>.webp 17 张立绘，720×1080（推荐透明）
│     ├─ icons/                   icon-192.png / icon-512.png / icon-maskable-512.png / apple-touch-icon.png
│     ├─ audio/bgm/               6 段 BGM：bgm_childhood / bgm_abuse / bgm_siblings / bgm_romance / bgm_institution / bgm_rooftop（.mp3）
│     ├─ generate-report.json     最近一次火山生图 / dry-run 报告（脚本生成）
│     └─ local-generation-report.json 本地占位美术生成清单（脚本生成）
├─ scripts/
│  ├─ generate-assets.mjs         开发期火山方舟 Seedream 生图脚本（可选）
│  ├─ generate-local-assets.mjs   本地原创 SVG → WebP/PNG 占位美术与图标
│  ├─ generate-audio.mjs          本地合成 BGM
│  └─ art/                        backgrounds.mjs / sprites.mjs / icons.mjs 程序化绘画源码
├─ tests/                         单元测试（node:test）与 E2E（playwright-core）
├─ docs/                          用户原文与已确认框架
├─ .env.example                   火山生图配置模板（不含密钥）
├─ .gitignore                     .env 已被忽略，仅保留 .env.example
├─ vite.config.js                 Vite 配置（base: './'，输出 dist）
└─ package.json
```

## 快速开始

环境：推荐 **Node.js 24**（本项目脚本以 Node v24.16.0 自测；Vite 8 需要较新的 Node，建议 20.19+ / 22.12+，更旧版本请先升级）与 npm。

```bash
npm install        # 安装依赖（vite、sharp、playwright-core、Noto Serif SC 字体等）
npm run dev        # 本地开发：http://localhost:5173 （监听 0.0.0.0，可手机同局域网访问）
npm run build      # 生产构建到 dist/
npm run preview    # 预览构建产物：http://localhost:4173
npm test           # 单元测试（node --test tests/*.test.mjs）
npm run test:e2e   # 端到端测试（node tests/e2e.mjs，playwright-core 驱动）
```

- `npm run dev` 为开发模式，**不注册 Service Worker**；要体验 PWA/离线，请使用 `npm run preview` 或部署后的 HTTPS 站点。
- 首次 `npm install` 后如缺少素材，可先执行 `npm run generate:local` 与 `npm run generate:audio` 生成本地占位美术与音频。
- 自动化测试说明见 [测试说明](#测试说明)。

## 本次交付素材状态（2026-12-15）

游戏运行时只读取随包的本地静态素材，下面区分“本次已由火山引擎生成”与“本地程序化生成”的部分：

| 素材 | 本次交付状态 | 说明 |
|---|---|---|
| 背景 / CG 14 张 | **已全部由 Seedream 5.5 生成**并转为 WebP（1080×1920） | `bg_title.webp` 由同模型实测生成；其余 13 张用 `scripts/generate-assets.mjs --only=…` 批量生成，`public/assets/generate-report.json` 记录了该批次 13/13 成功。14 张合计约 3.4MB。 |
| 立绘 17 张（6 基础＋11 差分） | **本地原创透明绘制稿**（720×1080 WebP，保留 alpha） | 目前作为风格化立绘与缺图兜底；`generate-assets.mjs` 已配好对应的 17 条提示词、固定 seed 与锚点/参考图顺序，可按上文配置后同名替换。 |
| BGM 6 段 | **本地 Node 代码合成**（MP3 128kbps，28–30 秒） | 合计约 2.69MB；`scripts/generate-audio.mjs` 可重复生成。 |
| 图标 4 个 | **本地 SVG → PNG** | `public/assets/icons/` 下 192、512、maskable-512 与 apple-touch-icon。 |
| SFX | **运行时 Web Audio 实时合成** | 耳光、手机震动、电流、风、心跳、关门、行李箱轮子、噪点、轻触。 |

> `generate-report.json` 记录的是**最近一次生图批次**（13 张背景）。重新执行 `npm run generate:local` 会把背景覆盖成本地程序绘制的占位；若要保留已生成背景，请先备份或之后用 `generate-assets.mjs` 重新生成。

## 本地素材与音频重生成

背景 / 立绘的兜底占位与图标由原创程序绘制，BGM 由本地代码合成，不依赖外部图库或音频服务，可反复离线重建；本次已用 Seedream 5.5 生成的 14 张背景无需重新运行本地生成脚本。

```bash
npm run generate:local     # 重新生成 14 背景 + 17 立绘 + PWA 图标（SVG → sharp → WebP/PNG）
npm run generate:audio     # 重新合成 6 段本地循环 BGM（写入 public/assets/audio/bgm/）
```

- **美术占位**：`generate:local` 调用 [scripts/generate-local-assets.mjs](scripts/generate-local-assets.mjs)，把 [scripts/art/backgrounds.mjs](scripts/art/backgrounds.mjs)、[scripts/art/sprites.mjs](scripts/art/sprites.mjs)、[scripts/art/icons.mjs](scripts/art/icons.mjs) 的程序化 SVG 转为：背景 `bg_<id>.webp`（1080×1920）、立绘 `<name>.webp`（720×1080，带透明通道）、PWA 图标（`icon-192.png`、`icon-512.png`、`icon-maskable-512.png`、`apple-touch-icon.png`）。也支持局部重建，例如 `npm run generate:local -- --only=bg:title`、`--only=sprite:fangjin_return`、`--only=icons`。
- **本地音频**：`generate:audio` 运行 `scripts/generate-audio.mjs`，在本地合成六段 20–40 秒循环 BGM 并写入 `public/assets/audio/bgm/`；游戏内音效由 Web Audio 合成，无需音频文件。
- **占位 ≠ 最终美术**：程序绘制稿是风格统一的意象化美术占位与兜底，用来保证文本、音频与画面节奏可以在没有 API Key、没有网络时完整试玩。本次 14 张背景已由火山生图同名替换（见上节与下节）；立绘与音频可按同一机制继续替换为你的成品。
- **替换规则**：保持文件名、目录、尺寸与清单一致，无需改动 `src/`。生成器重跑会覆盖同名 WebP 与图标，**在运行 `generate:local` / `generate:audio` 前请先备份你替换过的成品**。替换同名素材后记得递增 `public/sw.js` 的 `VERSION`，让离线缓存失效更新。

## 火山引擎 Seedream 生图（开发期可选）

`scripts/generate-assets.mjs` 可在开发机上调用火山方舟图片生成接口，把 31 张占位美术（14 背景 + 17 立绘）**同名替换**为 Seedream 生成图。它是可选的本地工具脚本：浏览器前端、`dist` 产物与游戏运行时都不会引用它，也不会发起任何 AI 请求。

### 1. 配置密钥（仅本地 .env）

1. 在火山方舟控制台开通支持图片生成的模型（推荐 `doubao-seedream-5-5-261028`），创建 API Key。
2. 复制模板并填写密钥：

   ```powershell
   # Windows PowerShell / CMD
   copy .env.example .env
   ```

   ```bash
   # macOS / Linux / Git Bash
   cp .env.example .env
   ```

3. 只在本机 `.env` 的 `VOLCENGINE_API_KEY=` 后填入真实 Key。[.gitignore](.gitignore) 已忽略 `.env` 与 `.env.*`（仅保留 `.env.example`）。请不要把 Key 写进源码、README、截图或 issue。

### 2. 变量表

| 变量 | 必填 | 说明 | 默认值 / 示例 |
|---|---|---|---|
| `VOLCENGINE_API_KEY` | 实际生成时必填 | 火山方舟 API Key，仅存本机 `.env`；dry-run 可留空。脚本不会打印它，也不会把它放进报告；错误信息脱敏。 | （空） |
| `VOLCENGINE_MODEL_ID` | 可选 | 模型 ID 或推理接入点 ID（`ep-...`）。 | `doubao-seedream-5-5-261028`（推荐）；可替代 `doubao-seedream-5-0-flash-260915` |
| `VOLCENGINE_ENDPOINT` | 可选 | 图片生成接口完整地址。报告中的 `endpoint` 只保留协议/主机/路径，去掉查询串与凭据。 | `https://ark.cn-beijing.volces.com/api/v3/images/generations` |
| `VOLCENGINE_IMAGE_BASE_URL` | 可选 | 参考图公网基底地址，指向部署后的 `public/` 根目录（包含 `assets/` 的那一层，脚本自动补结尾 `/`）。留空则不发 `image` 字段。 | 例：`https://your-site.pages.dev/` |
| `VOLCENGINE_ONLY` | 可选 | 只处理部分资产，逗号分隔；接受资产 id 或输出文件名（去掉 `.webp`）。命令行 `--only=<...>` 优先。 | 例：`bg_title,fangjin_teen,fangjin_teen_protective` |
| `VOLCENGINE_DRY_RUN` | 可选 | `1`/`true` 为 dry-run；命令行 `--dry-run` 优先。 | `0` |
| `VOLCENGINE_TIMEOUT_MS` | 可选 | 单次请求超时（毫秒），含读取响应与下载结果图。 | `180000` |

进程环境变量优先于 `.env` 文件；`.env` 由脚本手写解析（支持 `KEY=VALUE`、引号、行内注释、`export` 前缀与 CRLF）。

### 3. 先 dry-run，再实际生成

```bash
# 不调用 API、不覆盖图片：打印 31 项计划（提示词、seed、参考图、输出路径）并写入报告
npm run generate:assets -- --dry-run

# 只预览其中几项（title 与 bg_title 等价，后者是输出文件名去掉 .webp）
npm run generate:assets -- --dry-run --only=bg_title,fangjin_teen

# 只实际生成标题背景（无参考图依赖，直接文生图；会消耗一次模型调用额度）
npm run generate:assets -- --only=bg_title

# 生成全部 31 项：6 基础锚点 → 2 终局造型 → 9 表情差分 → 14 背景
npm run generate:assets
```

- `--only` 选择器：背景可用资产 id（`title`、`home_dusk`……）或文件名（`bg_title`、`bg_home_dusk`……）；立绘直接用 id（`fangjin_teen`……）。报告里的 `id` 始终是资产 id（例如 `--only=bg_title` 对应报告 `id: "title"`）。
- 缺 `.env` 时 dry-run 仍可运行，并提示“未找到”；`npm run generate:assets -- --help` 可查看用法与全部资产 id。
- dry-run 的退出码为 0，报告 `dryRun: true`、各项 `status: "skipped"`、`reason: "dry-run"`，不产生任何图片请求。

### 4. 模型、请求尺寸与参数

推荐模型 `doubao-seedream-5-5-261028`（Seedream 5.5，支持透明背景原生 RGBA）；可替代模型 `doubao-seedream-5-0-flash-260915`。2026-12-15 在本项目实测：`doubao-seedream-5-5-261028` 以 `size: "1440x2560"` 请求返回 HTTP 200（约 19 秒），响应包含 `data[0].b64_json`（PNG），脚本据此解码并用 sharp 处理。

**请求尺寸统一为 `1440x2560`**（9:16，3,686,400 像素），不直接请求 `1080x1920`，避免低于模型的最小边 / 最小像素限制；生成后再由 sharp 输出最终目标尺寸：

| 阶段 | 请求 `size` | 最终输出（sharp → WebP） |
|---|---|---|
| 14 背景 | `1440x2560` | `public/assets/images/bg/bg_<id>.webp`，cover 居中裁切/缩放到 **1080×1920**，不透明，quality 88 |
| 17 立绘 | `1440x2560` | `public/assets/images/sprites/<name>.webp`，**720×1080**，quality 90 |
| 立绘含透明像素（alpha） | — | 保持 alpha，`contain` 居中放入 720×1080 透明画布 |
| 立绘不含透明像素（opaque） | — | `cover` 居中裁切到 720×1080，移除 alpha，报告该项标记 `opaque: true` |

- **Seedream 5.5 立绘**会额外附带 `background: "transparent"` 与 `output_format: "png"`，请求原生 RGBA（[火山方舟 Doubao-Seedream-5.5 教程](https://docs.volcengine.com/docs/ark/seedream-5-5?lang=zh)：5.5 支持文生图/图生图生成带透明通道的 PNG）。若透明确实返回，脚本保留 alpha；若模型给出的图仍不透明（例如替代模型、自定义接入点或返回格式变化），则按上表 cover 裁切并在报告标记 `opaque: true`，占位不会被误删。
- **Seedream 5.0 flash** 等替代模型不带上述原生透明字段，只发送基础字段；同样由 sharp 缩到目标尺寸，立绘通常是 `opaque: true`。需要带 alpha 的立绘时优先使用 5.5。
- 启动时会按模型家族校验请求尺寸（9:16、宽高比 `[1/16, 16]`、总像素范围）：5.5 的显式宽高范围为 `[1280×720, 2880×2880]`，5.0 系列最小总像素为 `2560×1440`，`1440x2560` 均满足。若模型 ID 不匹配 5.5，则不会发送 5.5 专属的透明字段。

请求体（实际生成时 `POST` 到 `VOLCENGINE_ENDPOINT`，请求头带 `Authorization: Bearer <key>` 与 `Content-Type: application/json`）：

```json
{
  "model": "doubao-seedream-5-5-261028",
  "prompt": "（中文提示词，见脚本内 ASSET_PLAN）",
  "size": "1440x2560",
  "response_format": "b64_json",
  "watermark": false,
  "seed": 261001,
  "background": "transparent",
  "output_format": "png",
  "image": [
    "https://your-site.pages.dev/assets/images/sprites/fangjin_patient.webp"
  ]
}
```

- `background` / `output_format` 仅在 5.5 的立绘请求中出现；背景请求不带。`image` 仅在配置了 `VOLCENGINE_IMAGE_BASE_URL` 且参考图可用时出现（数组）。实际生成的 `prompt` 每项不同，完整内容见脚本 `SPRITE_DEFS` / `BG_DEFS` 或 dry-run 输出与报告。
- `seed`：每个资产在脚本内写死固定值（方槿立绘 `261001`–`261033`、方砚立绘 `261101`–`261131`、背景 `262001`–`262014`），用于复现与保持系列一致。按项目约定 `seed` 始终随请求发送；官方文档标明该参数仅在部分 Seedream 版本生效。若所选模型或接入点对 `seed` 返回参数错误，该错误会如实记入报告并保留占位，可换用兼容的模型/接入点。
- 响应兼容：优先 `data[0].b64_json`（支持 `data:image/...;base64,` 前缀），否则读取 `data[0].url` 并下载（下载生成结果时不发送 `Authorization`）。HTTP 非 2xx、根级 `error`、`data[0].error`（例如审核未通过）、空 `data`、非 JSON、超时与网络错误都会转成单条可读错误。

### 5. 生成顺序、角色锚点与参考图流程

| 阶段 | 资产（共 31） | `references`（参考图资产 id） |
|---|---|---|
| ① 基础锚点 6 张 | `fangjin_teen`、`fangjin_work`、`fangjin_patient`、`fangyan_child`、`fangyan_school`、`fangyan_injured` | 无（仅文字提示词 + 固定 seed） |
| ② 终局造型 2 张 | `fangjin_return`、`fangyan_leaving` | 分别引用 `fangjin_patient`、`fangyan_school` |
| ③ 表情/状态差分 9 张 | `fangjin_teen_protective`→`fangjin_teen`；`fangjin_work_surprised`→`fangjin_work`；`fangjin_patient_feigned`→`fangjin_patient`；`fangjin_return_broken`→`fangjin_return`；`fangjin_return_empty`→`fangjin_return`；`fangyan_child_cry`→`fangyan_child`；`fangyan_school_confession`→`fangyan_school`；`fangyan_school_frightened`→`fangyan_school`；`fangyan_injured_angry`→`fangyan_injured` | 各引用其基础造型 1 张 |
| ④ 背景 14 张 | `title` 先生成；其余 13 张（`home_dusk`、`home_night`、`school_gate`、`workshop`、`rain_room`、`riverside`、`home_confront`、`alley_night`、`facility_corridor`、`facility_room`、`return_home`、`street_rain`、`rooftop`）引用 `title` 的配色/光影/画风 | `title` 无；其余引用 `title` |

角色与画面锚点（写进每张中文提示词，完整文本见脚本）：

- 方槿：黑褐微长碎发、偏瘦、沉静隐忍；服装阶段：少年旧校服 → 青年深青灰衬衫外套（挽袖）→ 戒同所灰白病号服 → 归家时憔悴的深色旧外套。
- 方砚（阿砚）：黑发、冷白清秀，比方槿小五岁；服装阶段：童年洗旧圆领衫 → 高中深蓝校服外套配浅色连帽衫 → 创伤后灰蓝病号服与手腕薄纱布 → 离开时深灰长外套、拉着旧行李箱。
- 统一风格：竖屏 9:16、统一电影感叙事插画、墨青 / 暖金 / 木槿胭脂配色、柔和逆光、细腻人物与服饰纹理。每张提示词都写明画面无文字、水印、logo、血迹、电击器械与坠落画面；家暴、戒同所、天台全部意象化（阴影、倒地椅子、冷白走廊、闪烁灯管、门缝光、淤青手腕、灰白天空、栏杆、飘落衣角等）。
- 背景人物规则：`rooftop` 为灰白空旷天台空景（栏杆、飘落衣角与花瓣、远处城市剪影，无人物背影/攀爬/坠落），因为运行时会在该背景上叠加方槿立绘；`return_home` 为初秋旧屋餐厅（木桌、两只碗筷、旧砚、打包到一半的行李箱/纸箱、空椅子、窗外木槿枝与淡金斜光、尘埃，无人物）；`street_rain` 为雨夜旧街、亮着红色尾灯远去的公交车、路面倒影、候车亭与孤零零的行李箱，无清晰人脸；`home_dusk` 为黄昏客厅木桌、旧砚、院中木槿与暖金斜光。`fangjin_patient_feigned` 以侧头躲避、嫌恶表情与用力泛白的手指表现“装痊愈”，不画照片文字或器械。

**参考图（`image` 数组）启用步骤**

1. 先用 `npm run generate:assets -- --only=fangjin_teen,fangjin_work,fangjin_patient,fangyan_child,fangyan_school,fangyan_injured`（或直接全量）生成基础锚点；本地文件位于 `public/assets/images/...`。
2. 让这些锚点能被火山接口公网访问：把 `public/` 部署到站点（如 Cloudflare Pages / GitHub Pages，地址形如 `https://your-site.pages.dev/`），或同步到任意公网可读的 HTTPS 镜像，保持 `assets/images/...` 相对路径不变。
3. 在 `.env` 设置 `VOLCENGINE_IMAGE_BASE_URL=https://your-site.pages.dev/`（指向包含 `assets/` 的那一层，脚本自动补结尾 `/`）。
4. 再运行需要的差分/场景（如 `npm run generate:assets -- --only=fangjin_teen_protective,home_confront`）。脚本会为每个引用拼接 `VOLCENGINE_IMAGE_BASE_URL + assets/images/.../<文件>`，作为 `image` 数组发给模型；同时仍发送完整的中文提示词与固定 `seed`。
5. 跳过规则：`VOLCENGINE_IMAGE_BASE_URL` 留空时不发 `image`；某参考图本地文件不存在，或本轮该参考图生成失败（`failed_fallback`）时，该参考图被略过（仅文字 + seed），其余参考图照常发送。参考图必须公网可访问（模型侧要能下载）；生成结果替换同名文件后，部署站点同步更新即可让后续批次使用新锚点。

### 6. 失败降级与报告 `public/assets/generate-report.json`

任何单项失败（网络、超时、HTTP 非 2xx、审核未通过、空结果、JSON 解析失败、b64/URL 缺失、图片解码失败、输出尺寸校验失败等）都**不会中断整个批次**：脚本记录该条为 `failed_fallback`，继续下一项，并在批次结束后给出汇总与退出码。

| `status` | 含义 | 附带字段 |
|---|---|---|
| `generated` | 成功：已原子写入同名 WebP（先写临时文件再重命名，成功后覆盖占位） | `file`、`seed`、`references`、`requestSize`、`width`、`height`；立绘另有 `opaque: true/false` |
| `failed_fallback` | 失败降级：本地同名文件已存在时原样保留，`fallback: "local-placeholder"`；同名文件不存在时即时生成简单渐变/剪影 SVG 占位 WebP，`fallback: "generated-placeholder"`；极端情况下占位也未能生成时为 `fallback: "none"` 并附 `fallbackError` | `error`（已脱敏、限长）、`fallback`，可选 `fallbackError` |
| `skipped` | 仅 dry-run：不调用 API、不保存图片 | `reason: "dry-run"`、`prompt`、`seed`、`references`、`requestSize` |

报告结构示例（字段随真实运行写入）：

```json
{
  "version": 1,
  "generatedAt": "2026-12-15T14:50:16.846Z",
  "model": "doubao-seedream-5-5-261028",
  "endpoint": "https://ark.cn-beijing.volces.com/api/v3/images/generations",
  "requestSize": "1440x2560",
  "dryRun": false,
  "results": [
    {
      "id": "fangjin_teen",
      "group": "fangjin",
      "kind": "sprite",
      "status": "generated",
      "file": "public/assets/images/sprites/fangjin_teen.webp",
      "seed": 261001,
      "references": [],
      "requestSize": "1440x2560",
      "width": 720,
      "height": 1080,
      "opaque": false
    },
    {
      "id": "home_night",
      "group": "scene",
      "kind": "background",
      "status": "failed_fallback",
      "file": "public/assets/images/bg/bg_home_night.webp",
      "seed": 262003,
      "references": ["title"],
      "requestSize": "1440x2560",
      "error": "HTTP 429：...",
      "fallback": "local-placeholder"
    }
  ],
  "summary": { "total": 2, "generated": 1, "failed_fallback": 1, "skipped": 0 }
}
```

- `file` 为相对项目根的 POSIX 路径；`endpoint` 已去掉查询串、锚点与用户名密码；报告与日志都不会包含 API Key 或 `Authorization` 头。`error` 文本经过脱敏（密钥替换为 `***`、`Bearer ...` 打码）并截断。
- 每处理完一项都会刷新报告（先写临时文件再重命名），即使中途中断也能看到已完成的结果；最终汇总在 `summary`。
- 退出码：`0` 表示全部成功或 dry-run 完成；`1` 表示配置错误（例如非法 endpoint、`--only` 全部未知）、实际生成缺 `VOLCENGINE_API_KEY`、存在 `failed_fallback` 或报告写入失败。
- 想回到纯本地占位：执行 `npm run generate:local` 即可重新生成全部本地 WebP（会覆盖同名 AI 图，先备份）。

### 7. 密钥与运行时边界

- 只有 `scripts/generate-assets.mjs`（Node 开发脚本）读取 `.env`；它不会进入 Vite 构建图，`dist/` 不会包含 `.env` 或任何火山变量。
- 浏览器端 `src/**`、`index.html`、`public/**`（除 `generate-report.json` 这类不含密钥的报告）、`dist/**` 均不含密钥、不发送生图请求；游戏运行时**零 AI、零外部 API 依赖**。
- 生图脚本不会打印 Key 或请求头；dry-run 仅显示“API Key：已配置（不显示）”或“未配置”；不要把 `.env` 提交到版本库或附在分发压缩包中。
- 调用真实 API 会产生火山方舟费用并返回模型生成内容，建议先 dry-run 核对提示词，再用 `--only` 小批量验证，最后全量生成；生成的图片请自行检查是否符合预期。

## 自定义剧情 / 素材 / 音频

**剧情**：编辑 [src/story.js](src/story.js)。文件头说明了节点字段：`id, chapter, speaker, text, bg, sprite, expression, sfx, bgm, effect, next, choice`。修改时保持节点 `next` 链路完整、无悬空 id；新增立绘/背景/BGM 时同步更新 [src/assets-manifest.js](src/assets-manifest.js) 的映射；伪选项需要最后汇回主线；改动后运行 `npm test` / `npm run test:e2e` 回归。

**素材**：按同名覆盖替换即可，无需改动前端代码。

- 背景：`public/assets/images/bg/bg_<id>.webp`，建议 **1080×1920** WebP。14 个 id：`title, home_dusk, home_night, school_gate, workshop, rain_room, riverside, home_confront, alley_night, facility_corridor, facility_room, return_home, street_rain, rooftop`（story 节点使用除 `title` 外的 13 个）。
- 立绘：`public/assets/images/sprites/<name>.webp`，建议 **720×1080** 透明背景 WebP。17 个 name：`fangjin_teen, fangjin_teen_protective, fangjin_work, fangjin_work_surprised, fangjin_patient, fangjin_patient_feigned, fangjin_return, fangjin_return_broken, fangjin_return_empty, fangyan_child, fangyan_child_cry, fangyan_school, fangyan_school_confession, fangyan_school_frightened, fangyan_injured, fangyan_injured_angry, fangyan_leaving`。
- PWA 图标：`public/assets/icons/icon-192.png`、`icon-512.png`、`icon-maskable-512.png`（另有 `apple-touch-icon.png` 供 Apple 设备）。清单 [public/manifest.webmanifest](public/manifest.webmanifest) 使用相对路径 `assets/icons/...`。
- 新增素材 id：同时修改 `src/assets-manifest.js` 与 `src/story.js`。替换后递增 `public/sw.js` 的 `VERSION`，避免旧缓存继续提供旧图。

**音频**：

- BGM 位于 `public/assets/audio/bgm/`，文件名：`bgm_childhood.mp3`（八音盒里的旧院）、`bgm_abuse.mp3`（门后的低弦）、`bgm_siblings.mp3`（那碗没有吃完的饭）、`bgm_romance.mp3`（十八岁的晚霞）、`bgm_institution.mp3`（白房间的嗡鸣）、`bgm_rooftop.mp3`（风停之后）。替换同名 MP3（或同名文件，保持引用一致）即可；`npm run generate:audio` 会重新合成并覆盖同名文件，请先备份自定义音频。
- 音效由 `src/audio.js` 的 Web Audio 实时合成（`slap, message, electric, wind, heartbeat, door, suitcase, static, tap`），无需音频文件；可调映射与合成参数在 `src/audio.js` 与 `src/assets-manifest.js` 的 `SYNTH_SFX`。

## 部署

构建命令统一为 `npm run build`，产物目录为 **`dist/`**；[vite.config.js](vite.config.js) 已设置 `base: './'`，同一份 `dist` 可部署在域名根路径或任意子路径下。站点为纯静态、单页无后端，不需要配置任何环境变量或密钥。

### Cloudflare Pages

1. 将仓库推送到 GitHub/GitLab，并在 Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git 选择该仓库。
2. 构建配置：Framework preset 选 None 或 Vite（等价）；**Build command：`npm run build`**；**Build output directory：`dist`**；根目录为 `game`（若仓库根即项目则留空）。
3. 环境变量可加 `NODE_VERSION=24`（或平台可用的较新 Node 版本，Vite 8 需要现代 Node）；无需添加任何火山变量。
4. 保存并部署，HTTPS 由 `*.pages.dev` 自动提供；之后每次推送自动构建。参考：[Cloudflare Pages 文档](https://developers.cloudflare.com/pages/)。

### Vercel

1. Vercel Dashboard → Add New → Project → 导入仓库。
2. Framework Preset 选 Vite（或 Other），**Build Command：`npm run build`**，**Output Directory：`dist`**，Install Command：`npm install`（仓库含 `package-lock.json`，Vercel 会优先用 `npm ci` 也可）。
3. Settings → Node.js Version 选择 24.x（或平台可用的较新版本）；无需环境变量。
4. Deploy 即可，HTTPS 自动提供。参考：[Vercel 文档](https://vercel.com/docs)。

### GitHub Pages（子路径兼容）

`vite.config.js` 的 `base: './'`、`index.html` 的相对清单链接、`main.js` 的 `navigator.serviceWorker.register('./sw.js')` 与 `public/sw.js` 内按 `self.registration.scope` 解析的缓存键共同保证：部署到 `https://<用户名>.github.io/<仓库名>/` 时资源与离线缓存都在该子路径作用域内正常工作，无需改 `base`。

1. 把代码推送到 GitHub 仓库的 `main` 分支（默认分支不同时改下面的 `branches`）。
2. 在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
3. 新建 `.github/workflows/deploy.yml`（文件内容如下，注意缩进）：

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

4. 推送到 `main` 后 Actions 会构建并部署，页面的 `page_url` 即访问地址。若项目位于仓库子目录而不是仓库根，请在各 `run` 步骤配置 `working-directory`，并把 `upload-pages-artifact` 的 `path` 指向该子目录下的 `dist`。参考：[GitHub Pages 自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。

## PWA 安装与离线

- **清单**：[public/manifest.webmanifest](public/manifest.webmanifest) 声明 `name`/`short_name` 为“木槿与砚”、`lang: zh-CN`、`start_url`/`scope`/`id` 均为 `'./'`（兼容 GitHub Pages 子路径）、`display: standalone`、`orientation: portrait-primary`、`background_color: #081013`、`theme_color: #111a1c`、`categories: ["games","entertainment"]`，图标引用 `assets/icons/icon-192.png`、`icon-512.png`、`icon-maskable-512.png`。`index.html` 已包含 manifest 链接、theme-color 与 apple 相关 meta。
- **Service Worker**：[public/sw.js](public/sw.js) 是经典脚本，由 [src/main.js](src/main.js) 在生产构建中调用 `navigator.serviceWorker.register('./sw.js')` 注册（开发模式不注册）。缓存版本常量 `VERSION = 'v1.0.0'`，缓存名前缀 `mujin-yuyan-`。
  - `install`：容错预缓存 `./`、`./index.html`、`./manifest.webmanifest` 与 3 个 PWA 图标（`Promise.allSettled`，任一文件缺失/失败都不会阻止安装），随后 `skipWaiting()`。
  - 导航请求（`mode === 'navigate'` 或 `destination === 'document'`）：**network-first**，成功则把最新页面壳写入 `index.html` 缓存键；离线或网络失败回退缓存的 `index.html`，两者都没有时返回 503 离线提示页。
  - 同源静态资源（CSS/JS/JSON/图片/字体/音频等，排除 `sw.js`）：**stale-while-revalidate**，先返回缓存并后台更新；仅缓存状态 200 的同源响应。
  - 跨域请求、非 GET 请求、带 `Range` 的请求（音频拖动/分段）直接放行，不经过缓存层。缓存键全部基于 `self.registration.scope` 解析相对路径，因此根路径和 GitHub Pages 子路径都适用。
  - `activate`：删除同前缀的旧版本缓存并执行 `clients.claim()`。
- **安装方法**（需 HTTPS 或 `localhost`，本地可用 `npm run preview` 的 `http://localhost:4173`）：
  - 电脑 Chrome / Edge：地址栏右侧“安装”图标，或菜单 →“保存并分享 / 安装页面为应用”→“安装”。安装后从开始菜单/程序坞以独立窗口启动，锁定竖屏比例画框。
  - Android Chrome：打开站点 → 右上角菜单 →“安装应用”或“添加到主屏幕”。
  - iOS Safari：分享按钮 →“添加到主屏幕”。
- **离线说明**：首次在线访问后，页面壳（HTML/JS/CSS 通过运行时缓存）与访问过的静态资源可离线使用；尚未缓存的大图/BGM 缺失时由游戏自身的 SVG 占位与静默降级兜底。更新素材或代码后递增 `public/sw.js` 的 `VERSION`；新 SW 安装并 `skipWaiting` 后，下一次激活会清理旧缓存。若要在桌面 PWA 中彻底刷新，可关闭所有该应用窗口后重新打开，或在 DevTools → Application → Service Workers 点击 Update。
- **排查**：确认通过 HTTPS/`localhost` 访问、使用生产构建（`npm run build` 后 `npm run preview` 或部署地址）、浏览器未禁用站点存储；`dist/sw.js`、`dist/manifest.webmanifest` 与 `dist/assets/icons/*` 应随 `public/` 一起复制进 `dist/`。

## Capacitor 套壳 Android 并锁定竖屏

本项目交付的是 Web/PWA 源码与 `dist/`，**不包含已打包的 APK 或 `android/` 工程**；需要原生安装包时，可按下面步骤在你自己的机器上生成。Capacitor 会把 `dist/` 整体打包进 Android 应用，因此套壳后无需网络即可离线阅读；原生 WebView 内也不必依赖 Service Worker。

**前置条件**：Node.js 24、Android Studio（含 Android SDK 与模拟器/真机）、JDK。JDK 版本随 Capacitor 大版本而异（Capacitor 6 使用 JDK 17，Capacitor 7 起要求 JDK 21），以所安装版本的 [Capacitor 官方文档](https://capacitorjs.com/docs/getting-started) 为准。

```bash
# 1) 在项目根目录安装 Capacitor（会写入 package.json / package-lock.json，这一步按需执行）
npm install @capacitor/core @capacitor/cli @capacitor/android

# 2) 先构建 Web 产物
npm run build

# 3) 初始化 Capacitor（项目只需一次；appName 与 appId 可改成你自己的包名）
npx cap init "木槿与砚" com.example.mujinyuyan --web-dir dist

# 4) 添加 Android 平台（生成 android/ 工程，只需一次）
npx cap add android

# 5) 把最新的 dist 同步进 Android 工程
npx cap sync android

# 6) 用 Android Studio 打开原生工程
npx cap open android
```

**`capacitor.config.ts`（`npx cap init` 生成后可改成如下内容）**

```ts
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.mujinyuyan',
  appName: '木槿与砚',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
```

要点：`webDir` 必须是 `dist`（与 Vite 输出目录一致）；`appId` 使用自己的反向域名包名并在首次上架后保持不变；`appName` 为桌面显示名。若 `npx cap init` 生成的是 `capacitor.config.json`，保持 `webDir: "dist"` 即可，或在确认后改用上面的 TS 配置。

**在 `android/app/src/main/AndroidManifest.xml` 中锁定竖屏**

打开 `npx cap add android` 生成的 `AndroidManifest.xml`，找到 `<activity android:name=".MainActivity" ...>`，为其加上 `android:screenOrientation="portrait"`（保留模板已有的 `configChanges`、`launchMode`、`exported`、`theme` 等属性）：

```xml
<activity
    android:name=".MainActivity"
    android:screenOrientation="portrait"
    android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode"
    android:exported="true"
    android:launchMode="singleTask">
    <!-- 模板原有的 intent-filter 等保持不变 -->
</activity>
```

- `portrait`：只允许正向竖屏（手机顶部朝上），不随 180° 倒置翻转；最贴近“锁竖屏”。
- `sensorPortrait`：允许正向与倒置两种竖屏方向，由重力/陀螺仪传感器决定是否翻转；同样保持竖屏，适合希望用户倒拿时也能正显的场景。
- PWA 清单里的 `orientation: portrait-primary` 只是浏览器安装应用的提示；Android 原生壳需要在 `AndroidManifest.xml` 设置 `android:screenOrientation` 才能真正锁定方向。
- 其他 `<activity>`（如模板里可能存在的 `MainActivity` 之外的组件）保持默认即可；`android:configChanges` 中保留 `orientation|screenSize` 可避免旋转配置变化时重建 Activity。

**后续每次修改 Web 代码后**：`npm run build` → `npx cap sync android`（或仅拷贝资源的 `npx cap copy android`）→ 在 Android Studio 中运行。**打包 APK**：在 Android Studio 中选择 `Build → Build Bundle(s) / APK(s) → Build APK(s)`，或在 `android/` 目录运行 `./gradlew assembleDebug`（Windows 使用 `gradlew.bat assembleDebug`），调试包输出在 `android/app/build/outputs/apk/debug/`。正式发布需要使用自己的 keystore 配置签名并构建 release APK / AAB；APK 打包依赖 Android Studio、JDK 与 Android SDK 环境，**本次交付不强制打包**。

## 测试说明

- **单元测试**：`npm test` 运行 `node --test tests/*.test.mjs`，覆盖剧情结构/关键原文与节点链、素材清单与文件约束、PWA 清单与 Service Worker 约定、生图脚本的纯函数（`.env` 解析、选择器、请求体、尺寸校验等）等可自动化验证项（具体以 `tests/` 内实际用例为准）。
- **端到端测试**：`npm run test:e2e` 运行 `node tests/e2e.mjs`，使用 `playwright-core` 驱动本机 Chromium 内核浏览器（Chrome 或 Edge；若本机没有，请先安装对应浏览器后重试），验证桌面宽屏与手机竖屏两支主流程、选择支线、存档/读档、设置，以及生产构建下的 PWA 清单、Service Worker 激活与版本化缓存（实机 iOS/Android 与整局断网离线未纳入自动化验收）。
- **生图脚本自检**（不消耗 API 额度）：

  ```bash
  node --check scripts/generate-assets.mjs
  node --check public/sw.js
  npm run generate:assets -- --dry-run
  npm run generate:assets -- --dry-run --only=bg_title
  ```

  dry-run 会在不发起任何 HTTP 请求、不覆盖任何图片的前提下打印计划并写入 `public/assets/generate-report.json`（`dryRun: true`）；真实生图验证需你在本机 `.env` 填入自己的 Key 后运行。
- 本次交付门禁（2026-12-16）：`npm test` **19/19 通过**；`npm run test:e2e` **182/182 项检查通过**（0 failures、0 pageerror/console.error、40 张截图、约 106 秒；手机 390×844 路线 A 实际经过 111 个节点，桌面 1366×900 路线 B 实际经过 114 个节点，两条路线均到达唯一 BE）；`npm run build` 成功（Vite 8.4.3，JS 72.54kB / CSS 155.02kB）。本地详细报告在 `test-results/qa-report.md` 与 `test-results/e2e/report.json`（验证产物已 gitignore）。如遇浏览器路径不同，可按 `tests/e2e.mjs` 内的说明设置可执行文件路径。

## 素材与字体说明

- **程序绘制稿（立绘与兜底美术）**：17 张透明立绘、4 个 PWA/Apple 图标，以及本地兜底用的 14 张背景，来自 `scripts/art/*.mjs` 中的原创 SVG 矢量绘制代码（墨青、暖金、木槿胭脂色调，意象化叙事），由 `scripts/generate-local-assets.mjs` 经 sharp 转为 WebP/PNG。本次交付时 14 张背景已由 Seedream 5.5 生成的同名 WebP 覆盖；如需恢复纯程序绘制版本，可在备份后运行 `npm run generate:local`（或 `--only=bg:<id>`）。它们不抓取、不内嵌任何第三方图片，可作为没有生图额度时的完整可玩美术，也可作为美术风格底稿。
- **可选 AI 替换**：`npm run generate:assets` 用火山方舟 Seedream 生成的同名 WebP 覆盖占位（背景 1080×1920、立绘 720×1080；透明立绘保留 alpha，不透明结果 cover 裁切并标注）。生成图与提示词属于开发期产物，请遵守火山方舟服务条款并自行审查画面；提交到仓库前确认体量与分发意愿。
- **本地合成音频**：`scripts/generate-audio.mjs` 在本地合成六段循环 BGM；音效由 Web Audio 在运行时实时合成。两者均为本项目程序化原创，无第三方采样。
- **字体**：使用随依赖打包的 **Noto Serif SC Variable**（npm 包 `@fontsource-variable/noto-serif-sc`，SIL Open Font License 1.1），字体文件随 Vite 构建进入 `dist`，中文排版不依赖外网字体服务。OFL 允许随软件分发与嵌入，再分发字体时请保留字体许可与版权声明（见 `node_modules/@fontsource-variable/noto-serif-sc/` 内的 LICENSE / 包元数据）。参考：[Fontsource Noto Serif SC](https://fontsource.org/fonts/noto-serif-sc)、[SIL OFL](https://openfontlicense.org/)。
- **工具链**：Vite、sharp、playwright-core、Capacitor、火山方舟 Seedream 均为各自权利方所有，遵循其各自许可。

## 内容预警与致谢

**内容预警**

本作是一部**虚构的悲剧向视觉小说**，包含以下可能引起不适的情节描写：

- **家庭暴力**：辱骂、体罚、赌博与原生家庭创伤；
- **创伤与歧视**：针对同性情感的歧视、强制“矫治”与精神压迫；
- **轻生与死亡**：结局涉及自我终结的暗示与死亡。

相关画面均以阴影、空房间、冷光、雨、剪影、走廊灯管、飘落衣角等意象表现，不含露骨、血腥、电击细节或坠落画面。剧情为虚构创作，不代表对任何暴力或“矫治”的认同。游戏开始前会显示内容预警页。

如果你正在经历相似困境，请向身边可信任的人或当地专业机构求助。你不必独自承受。

**致谢**

- 感谢用户提供原文《戒同所你们俩必须去一个》（[docs/source-original.md](docs/source-original.md)）并确认手机端与电脑端的改编框架；原著的悲痛、留白与克制是改编的起点。
- 感谢 Noto Serif SC 字体作者与 Fontsource 社区，以及 SIL Open Font License。
- 感谢 Vite、sharp、playwright-core、Capacitor、火山方舟 Seedream 等开源项目与服务提供方。
- 感谢所有参与文本、视觉、音频、引擎、测试与交付的协作者。槿花朝开暮落，愿每一次认真读完都被温柔接住。
