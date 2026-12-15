# 《木槿与砚》已确认框架

用户于 2026-12-15 确认框架并补充要求：**手机端与电脑端都要做，直接开始。**

## 改编基准

- 唯一剧情基准：`docs/source-original.md`（用户提供的原文）。旧试写剧情全部弃用。
- 第一人称叙述者“我”＝方槿；弟弟方砚小五岁。
- 保留全部关键原话、时间线、母亲欺骗两人都进戒同所的真相、单主线悲剧结局。
- 亲兄弟关系与原文亲吻、相恋事实保留；以光影、剪影、克制留白呈现，不含露骨内容。
- 家暴、电棒逼问、自尽等一律意象化：阴影、倒下的椅子、冷白灯、照片、电流声、手腕淤青、天台背影、灰白天空、栏杆、飘落衣角、渐黑定格；不出现直白血腥、电击细节或坠落画面。
- 结局保留原文末尾三行独白；不添加获救、和解或第二结局。

## 章节与节点（共 118）

| 章节 | 章节 id | 目标节点 | 核心内容 |
|---|---|---:|---|
| 序章 · 槿与砚 | `prologue` | 10 | 方槿介绍自己与小五岁的弟弟；名字由来（妈妈爱木槿取“槿”，阿砚取“浣珠槿艳”的同音字）；阿砚从小黏哥哥、亲戚问喜欢谁他说喜欢哥哥。开篇短信的正式出现与伪选择保留在第四章 |
| 第一章 · 我错了 | `ch1` | 13 | 父亲赌博、醉酒家暴；方槿护住阿砚；“我错了”的反复与困惑 |
| 第二章 · 别丢下我 | `ch2` | 14 | 15岁父母离婚；方槿主动选父亲；阿砚拉衣角哭；求母亲收留；“我不要钱，我可以去赚” |
| 第三章 · 哥哥养大的孩子 | `ch3` | 15 | 母亲失职索钱；方槿辍学打工、供学费、开家长会；22岁阿砚亲嘴角告白、回吻、躲房间接吻；畅想高考远走私奔 |
| 第四章 · 恶心 | `ch4` | 17 | 高考后母亲发现；辱骂；母亲扇方槿一巴掌；两人争相揽责；分开关；短信伪选项（让阿砚去→3节点愧疚→强制【我去吧】）；“阿砚怕痛，他受不了的”；结尾以门缝/走廊一闪呼应阿砚也被带走 |
| 第五章 · 白房间 | `ch5` | 25 | 17 主干＋8 分支：戒同所三个月；照片逼问与电棒（意象化）；为阿砚撑住、为出去装痊愈；两次【撑住／假装痊愈】点击互动，各选项 2 节点独白后汇合；三个月后获释 |
| 第六章 · 别碰我 | `ch6` | 16 | 跑回家见阿砚收拾行李；想抱被甩开“别碰我！”；发现手背淤青疤痕；“哥哥？恶心！我没有哥哥”；“我不回去……”；意识到母亲骗局；“断绝关系……陌生人”；阿砚拉行李箱不回头离开 |
| 终章 · 风停之后 | `finale` | 8 | 打电话质问母亲；“我这都是为了你们好”；“骗子”“我恨你们”；崩溃自责；天台；原文结局与最终独白；渐黑定格 3 秒后出标题与独白；BE 结局页 |

## 伪选项

- 短信：`我去吧` / `让阿砚去`。选后者仅触发内心卑劣念头与愧疚独白（3 节点），最后强制单按钮【我去吧】回到同一主线。
- 戒同所：两次 `撑住` / `假装痊愈`，只切换不同痛苦独白，每条选项 2 节点，共 8 个分支节点；全部汇回原文主线。

## 可用素材 ID

- 背景（14，含标题）：`title, home_dusk, home_night, school_gate, workshop, rain_room, riverside, home_confront, alley_night, facility_corridor, facility_room, return_home, street_rain, rooftop`。故事节点使用除 `title` 外的 13 个。
- BGM：`bgm_childhood, bgm_abuse, bgm_siblings, bgm_romance, bgm_institution, bgm_rooftop`。
- SFX：`slap, message, electric, wind, heartbeat, door, suitcase, static, tap`。
- 立绘：方槿 look `teen/work/patient/return`，expression `protective/surprised/feigned/broken/empty`；方砚 look `child/school/injured/leaving`，expression `cry/confession/frightened/angry`。共 6 基础造型＋11 关键差分/终局造型。

## 工程要求

- Vite + 原生 HTML/CSS/JS；多文件；`base: './'`。
- 手机端：9:16 全屏、`100dvh`、安全区、横屏提示；电脑端：居中 9:16 画框与氛围背景、键鼠与键盘可操作。
- 功能：打字机、Auto、快进已读、历史、4 槽本地存档/读档、自动存档、设置、重置进度、PWA。
- 素材生成：本地脚本生成占位美术与音频；`scripts/generate-assets.mjs` 支持火山引擎 Seedream 5.5 生图，密钥只在被忽略的 `.env`；运行时零 AI 调用；失败自动保留本地占位并写报告。
- 交付：源码、`dist/`、PWA/SW、README（本地运行、生图/音频替换、Cloudflare Pages/GitHub Pages/Vercel、Capacitor 安卓锁竖屏）。

## 火山引擎实测（2026-12-15）

- `GET /api/v3/models`：HTTP 200，返回 50 个模型。
- `POST /api/v3/chat/completions`：HTTP 200。
- `POST /api/v3/images/generations`：路由可达、鉴权有效；空请求体返回 MissingParameter(model)，无凭据返回 401。
- 可用生图模型：`doubao-seedream-5-5-261028`、`doubao-seedream-5-0-flash-260915`、`doubao-seedream-5-0-pro-260628`、`doubao-seedream-4-0-20260415`。
- 默认推荐：`doubao-seedream-5-5-261028`。
